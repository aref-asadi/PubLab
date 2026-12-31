#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const args = process.argv.slice(2);
const noTts = args.includes('--no-tts');
const forceTts = args.includes('--force-tts');
const noEnhance = args.includes('--no-enhance');
const inputArg = args.find((a) => !a.startsWith('--'));

if (!inputArg) {
  console.error(
    'Usage: npm run render -- ../workspace/<book-slug>/content/<reel>.json [--no-enhance] [--no-tts] [--force-tts]'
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

function autoDetectSingleVoiceFile() {
  const candidates = [];
  if (data.audio) {
    candidates.push(path.resolve(mediaSourceDir, data.audio), path.resolve(contentDir, data.audio));
  }
  for (const ext of ['mp3', 'wav', 'm4a', 'ogg', 'aac']) {
    candidates.push(path.join(mediaSourceDir, `${reelSlug}.${ext}`));
    candidates.push(path.join(mediaSourceDir, `voice.${ext}`));
  }
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function autoDetectSubtitleFile(voicePath) {
  const candidates = [
    path.join(mediaSourceDir, `${reelSlug}.srt`),
    path.join(mediaSourceDir, `${reelSlug}.vtt`),
  ];
  if (voicePath) {
    const base = voicePath.replace(/\.[^.]+$/, '');
    candidates.push(`${base}.srt`, `${base}.vtt`);
  }
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function getAudioDurationSec(audioPath) {
  const res = spawnSync('ffmpeg', ['-i', audioPath], { encoding: 'utf8', stdio: 'pipe' });
  const text = `${res.stdout || ''}\n${res.stderr || ''}`;
  const m = text.match(/Duration:\s*(\d{2}):(\d{2}):(\d{2})\.(\d{2})/);
  if (!m) return null;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 100;
}

/**
 * Applies studio broadcast mastering to self-recorded voice audio via FFmpeg:
 * highpass (80Hz) -> gentle denoise -> warmth/clarity EQ -> smooth compressor -> -14 LUFS loudness.
 */
function enhanceVoiceAudio(rawVoicePath, outEnhancedPath) {
  const ffmpegCheck = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' });
  if (ffmpegCheck.status !== 0) {
    console.warn('[Audio] System "ffmpeg" not found in PATH — using raw voice recording without enhancement.');
    return rawVoicePath;
  }

  console.log(`[Audio] Applying studio voice enhancement (EQ + denoise + compression + -14 LUFS)...`);
  const filterChain = [
    'highpass=f=80',
    'afftdn=nf=-25',
    'equalizer=f=180:t=q:w=1:g=2',
    'equalizer=f=3200:t=q:w=1.2:g=2.5',
    'acompressor=threshold=-18dB:ratio=3:attack=5:release=60',
    'loudnorm=I=-14:TP=-1.5:LRA=11',
  ].join(',');

  const res = spawnSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      rawVoicePath,
      '-af',
      filterChain,
      '-c:a',
      'libmp3lame',
      '-b:a',
      '160k',
      outEnhancedPath,
    ],
    { stdio: 'pipe', encoding: 'utf8' }
  );

  if (res.status !== 0 || !fs.existsSync(outEnhancedPath)) {
    console.warn('[Audio] Enhancement filter failed — falling back to raw voice recording.');
    return rawVoicePath;
  }

  return outEnhancedPath;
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
resolvedData.resolvedMusic = stageMediaFile(resolvedData.music);

const slides = [
  { key: 'hook', obj: resolvedData.hook },
  ...resolvedData.scenes.map((scene, idx) => ({
    key: `scene-${String(idx + 1).padStart(2, '0')}`,
    obj: scene,
  })),
  { key: 'outro', obj: resolvedData.outro },
];

// Stage any explicit per-slide media/audio
for (const { obj } of slides) {
  obj.resolvedMedia = stageMediaFile(obj.media);
  obj.resolvedAudio = stageMediaFile(obj.audio);
}

// Mode 3 (Preferred): Self-Recorded Single Voice File + Studio Enhancement + Editable .srt Sync
const singleVoicePath = autoDetectSingleVoiceFile();
if (singleVoicePath) {
  const enhancedDir = path.resolve(engineDir, 'out', '.audio-cache', bookSlug);
  fs.mkdirSync(enhancedDir, { recursive: true });
  const enhancedPath = path.join(enhancedDir, `${reelSlug}.enhanced.mp3`);
  const finalVoicePath = noEnhance
    ? singleVoicePath
    : enhanceVoiceAudio(singleVoicePath, enhancedPath);

  resolvedData.resolvedAudio = stageAbsoluteFile(finalVoicePath, `voice-${reelSlug}.mp3`);

  // Load editable .srt / .vtt subtitles if present
  const subPath = autoDetectSubtitleFile(singleVoicePath);
  let targetTotalSec = getAudioDurationSec(finalVoicePath);

  if (subPath) {
    console.log(`[Subtitles] Loading editable subtitles from ${path.relative(engineDir, subPath)}`);
    const globalWords = parseSubtitlesToWords(subPath);
    if (globalWords.length > 0) {
      resolvedData.globalCaptions = globalWords;
      const lastWordEnd = globalWords[globalWords.length - 1].endSec + 0.6;
      if (!targetTotalSec || lastWordEnd > targetTotalSec) {
        targetTotalSec = lastWordEnd;
      }
    }
  } else {
    console.log(
      `[Subtitles] Tip: Run "npm run transcribe -- ${inputArg}" to generate an editable .srt file for your voice.`
    );
  }

  // Proportionally scale slide durations to match exact recorded voice duration
  if (targetTotalSec && targetTotalSec > 2) {
    const plannedTotal = slides.reduce((acc, s) => acc + (Number(s.obj.durationSec) || 6), 0);
    if (plannedTotal > 0) {
      const ratio = targetTotalSec / plannedTotal;
      for (const { obj } of slides) {
        obj.durationSec = Number(Math.max(2, (Number(obj.durationSec) || 6) * ratio).toFixed(2));
      }
    }
  }
} else {
  // Optional fallback: local edge-tts only when no self-recorded voice exists and --no-tts is not passed
  const needsAutoTts =
    !noTts &&
    !resolvedData.resolvedAudio &&
    slides.some((s) => !s.obj.resolvedAudio && s.obj.narration?.trim());

  if (needsAutoTts) {
    const ttsBin = detectEdgeTts();
    const voice = resolvedData.voice || 'fa-IR-FaridNeural';
    if (ttsBin) {
      const cacheDir = path.resolve(engineDir, 'out', '.tts-cache', bookSlug, reelSlug);
      fs.mkdirSync(cacheDir, { recursive: true });
      console.log(`[Voiceover] No recorded voice found; using local fallback TTS (${voice})...`);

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
          if (res.status !== 0) continue;
        }

        if (fs.existsSync(absMp3)) {
          obj.resolvedAudio = stageAbsoluteFile(absMp3, `tts-${key}.mp3`);
          const parsedWords = parseSubtitlesToWords(absSub);
          if (parsedWords.length > 0) {
            obj.captions = parsedWords;
            obj.durationSec = Number(
              Math.max(2.5, parsedWords[parsedWords.length - 1].endSec + 0.65).toFixed(2)
            );
          }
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
