#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const args = process.argv.slice(2);
const noTts = args.includes('--no-tts');
const forceTts = args.includes('--force-tts');
const inputArg = args.find((a) => !a.startsWith('--'));

if (!inputArg) {
  console.error(
    'Usage: npm run render -- ../workspace/<book-slug>/content/<reel>.json [--no-tts] [--force-tts]'
  );
  process.exit(1);
}

const engineDir = process.cwd();
const jsonPath = path.resolve(engineDir, inputArg);
if (!fs.existsSync(jsonPath)) {
  console.error(`Error: JSON file not found at ${jsonPath}`);
  process.exit(1);
}

let data;
try {
  data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
} catch (err) {
  console.error(`Error: Invalid JSON in ${inputArg}:`, err.message);
  process.exit(1);
}

const required = ['id', 'book', 'theme', 'fps', 'hook', 'scenes', 'outro'];
for (const key of required) {
  if (!data[key]) {
    console.error(`Error: Missing required field "${key}" in ${inputArg}`);
    process.exit(1);
  }
}

const contentDir = path.dirname(jsonPath);
const mediaSourceDir = path.join(contentDir, 'media');
const bookSlug = path.basename(path.dirname(contentDir));
const reelSlug = path.basename(jsonPath, '.json');

const activePublicDir = path.join(engineDir, 'public', '_active');
fs.rmSync(activePublicDir, { recursive: true, force: true });
fs.mkdirSync(activePublicDir, { recursive: true });

function stageAbsoluteFile(absPath, targetName) {
  if (!absPath || !fs.existsSync(absPath)) return undefined;
  const destName = targetName || path.basename(absPath);
  fs.copyFileSync(absPath, path.join(activePublicDir, destName));
  return `_active/${destName}`;
}

function stageMediaFile(relFile) {
  if (!relFile) return undefined;
  const candidate = fs.existsSync(path.resolve(mediaSourceDir, relFile))
    ? path.resolve(mediaSourceDir, relFile)
    : path.resolve(contentDir, relFile);
  if (!fs.existsSync(candidate)) {
    console.warn(`[Media] File not found: ${relFile} (expected inside ${mediaSourceDir})`);
    return undefined;
  }
  return stageAbsoluteFile(candidate);
}

function detectEdgeTts() {
  const candidates = [
    { cmd: 'edge-tts', prefix: [] },
    { cmd: 'python', prefix: ['-m', 'edge_tts'] },
    { cmd: 'py', prefix: ['-m', 'edge_tts'] },
    { cmd: 'python3', prefix: ['-m', 'edge_tts'] },
  ];
  for (const c of candidates) {
    const res = spawnSync(c.cmd, [...c.prefix, '--version'], { stdio: 'ignore' });
    if (res.status === 0) return c;
  }
  return null;
}

function timestampToSec(h, m, s, ms) {
  return Number(h) * 3600 + Number(m) * 60 + Number(s) + Number(ms) / 1000;
}

function parseSubtitlesToWords(subPath) {
  if (!fs.existsSync(subPath)) return [];
  const content = fs.readFileSync(subPath, 'utf8').replace(/\r\n/g, '\n');
  const blocks = content.split(/\n{2,}/);
  const words = [];
  const tsRegex = /(\d{2}):(\d{2}):(\d{2})[.,](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[.,](\d{3})/;

  for (const block of blocks) {
    const lines = block.trim().split('\n').filter(Boolean);
    const tsIdx = lines.findIndex((l) => tsRegex.test(l));
    if (tsIdx === -1) continue;
    const match = lines[tsIdx].match(tsRegex);
    if (!match) continue;

    const startSec = timestampToSec(match[1], match[2], match[3], match[4]);
    const endSec = timestampToSec(match[5], match[6], match[7], match[8]);
    const text = lines
      .slice(tsIdx + 1)
      .join(' ')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!text) continue;

    const tokens = text.split(' ').filter(Boolean);
    if (tokens.length === 1) {
      words.push({
        text: tokens[0],
        startSec: Number(startSec.toFixed(3)),
        endSec: Number(Math.max(startSec + 0.08, endSec).toFixed(3)),
      });
    } else {
      const span = Math.max(0.15, endSec - startSec);
      const weights = tokens.map((t) => Math.max(2, t.length));
      const totalWeight = weights.reduce((a, b) => a + b, 0);
      let cursor = startSec;
      for (let i = 0; i < tokens.length; i++) {
        const wSpan = (weights[i] / totalWeight) * span;
        words.push({
          text: tokens[i],
          startSec: Number(cursor.toFixed(3)),
          endSec: Number((cursor + wSpan).toFixed(3)),
        });
        cursor += wSpan;
      }
    }
  }
  return words;
}

const resolvedData = JSON.parse(JSON.stringify(data));
resolvedData.resolvedAudio = stageMediaFile(resolvedData.audio);
resolvedData.resolvedMusic = stageMediaFile(resolvedData.music);

const slides = [
  { key: 'hook', obj: resolvedData.hook },
  ...resolvedData.scenes.map((scene, idx) => ({
    key: `scene-${String(idx + 1).padStart(2, '0')}`,
    obj: scene,
  })),
  { key: 'outro', obj: resolvedData.outro },
];

// 1. Stage explicit local media & pre-made audio files (if present in workspace/<book>/content/media/)
for (const { obj } of slides) {
  obj.resolvedMedia = stageMediaFile(obj.media);
  obj.resolvedAudio = stageMediaFile(obj.audio);

  if (obj.audio && (!obj.captions || obj.captions.length === 0)) {
    const baseName = obj.audio.replace(/\.[^.]+$/, '');
    const vttPath = path.resolve(mediaSourceDir, `${baseName}.vtt`);
    const srtPath = path.resolve(mediaSourceDir, `${baseName}.srt`);
    const subFile = fs.existsSync(vttPath) ? vttPath : fs.existsSync(srtPath) ? srtPath : null;
    if (subFile) {
      const parsed = parseSubtitlesToWords(subFile);
      if (parsed.length > 0) {
        obj.captions = parsed;
        obj.durationSec = Number(Math.max(2.5, parsed[parsed.length - 1].endSec + 0.6).toFixed(2));
      }
    }
  }
}

// 2. Automatic zero-API Persian voiceover + exact word-level viral captions (cached in reels-engine/out/.tts-cache/)
const needsAutoTts =
  !noTts &&
  !resolvedData.resolvedAudio &&
  slides.some((s) => !s.obj.resolvedAudio && s.obj.narration?.trim());

if (needsAutoTts) {
  const ttsBin = detectEdgeTts();
  const voice = resolvedData.voice || 'fa-IR-FaridNeural';

  if (!ttsBin) {
    console.warn(
      '\n[Voiceover] Free zero-API "edge-tts" is not installed on this machine.\n' +
        '            Install once with: pip install edge-tts\n' +
        '            Continuing render with animated viral captions (no voiceover)...\n'
    );
  } else {
    const cacheDir = path.resolve(engineDir, 'out', '.tts-cache', bookSlug, reelSlug);
    fs.mkdirSync(cacheDir, { recursive: true });
    console.log(`[Voiceover] Synthesizing Persian voiceover (${voice}) + syncing viral captions...`);

    for (const { key, obj } of slides) {
      if (obj.resolvedAudio) continue;
      const text = obj.narration?.trim();
      if (!text) continue;

      const absMp3 = path.join(cacheDir, `${key}.mp3`);
      const absSub = path.join(cacheDir, `${key}.vtt`);

      if (forceTts || !fs.existsSync(absMp3) || !fs.existsSync(absSub)) {
        const res = spawnSync(
          ttsBin.cmd,
          [
            ...ttsBin.prefix,
            '--voice',
            voice,
            '--text',
            text,
            '--write-media',
            absMp3,
            '--write-subtitles',
            absSub,
          ],
          { stdio: 'pipe', encoding: 'utf8' }
        );

        if (res.status !== 0) {
          console.warn(
            `[Voiceover] Could not synthesize "${key}" (${res.stderr?.trim() || 'network/CLI error'}). Using estimated caption timing.`
          );
          continue;
        }
      }

      if (fs.existsSync(absMp3)) {
        obj.resolvedAudio = stageAbsoluteFile(absMp3, `tts-${key}.mp3`);
        const parsedWords = parseSubtitlesToWords(absSub);
        if (parsedWords.length > 0) {
          obj.captions = parsedWords;
          const endSec = parsedWords[parsedWords.length - 1].endSec;
          obj.durationSec = Number(Math.max(2.5, endSec + 0.65).toFixed(2));
        }
      }
    }
  }
}

const outPath = path.resolve(engineDir, 'out', bookSlug, `${reelSlug}.mp4`);
fs.mkdirSync(path.dirname(outPath), { recursive: true });

const tmpDir = path.resolve(engineDir, 'out', '.tmp');
fs.mkdirSync(tmpDir, { recursive: true });
const resolvedPropsPath = path.resolve(tmpDir, `${resolvedData.id}.resolved.json`);
fs.writeFileSync(resolvedPropsPath, JSON.stringify(resolvedData, null, 2), 'utf8');

console.log(`Rendering "${resolvedData.id}" -> ${path.relative(engineDir, outPath)}`);

const require = createRequire(import.meta.url);
let remotionBin;
try {
  const cliPkgPath = require.resolve('@remotion/cli/package.json');
  const cliPkg = JSON.parse(fs.readFileSync(cliPkgPath, 'utf8'));
  const binRel = typeof cliPkg.bin === 'string' ? cliPkg.bin : cliPkg.bin?.remotion;
  remotionBin = path.resolve(path.dirname(cliPkgPath), binRel);
} catch (err) {
  console.error(
    'Error: Could not resolve @remotion/cli. Run "npm install" inside reels-engine/.',
    err.message
  );
  process.exit(1);
}

execFileSync(
  process.execPath,
  [
    remotionBin,
    'render',
    'src/index.ts',
    'BookReel',
    outPath,
    `--props=${resolvedPropsPath}`,
  ],
  { stdio: 'inherit' }
);

console.log(`Done! Video saved to: ${outPath}`);
