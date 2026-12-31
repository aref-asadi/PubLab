#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const inputArg = process.argv.slice(2).find((a) => !a.startsWith('--'));

if (!inputArg) {
  console.error('Usage: npm run render -- ../workspace/<book-slug>/content/<reel>.json');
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
const activePublicDir = path.join(engineDir, 'public', '_active');
fs.rmSync(activePublicDir, { recursive: true, force: true });
fs.mkdirSync(activePublicDir, { recursive: true });

function stageMediaFile(relFile) {
  if (!relFile) return undefined;
  const candidate = fs.existsSync(path.resolve(mediaSourceDir, relFile))
    ? path.resolve(mediaSourceDir, relFile)
    : path.resolve(contentDir, relFile);
  if (!fs.existsSync(candidate)) {
    console.warn(`[Media] File not found: ${relFile} (expected inside ${mediaSourceDir})`);
    return undefined;
  }
  const destName = path.basename(candidate);
  fs.copyFileSync(candidate, path.join(activePublicDir, destName));
  return `_active/${destName}`;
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
  return words;
}

const resolvedData = JSON.parse(JSON.stringify(data));
resolvedData.resolvedAudio = stageMediaFile(resolvedData.audio);
resolvedData.resolvedMusic = stageMediaFile(resolvedData.music);

const slides = [resolvedData.hook, ...resolvedData.scenes, resolvedData.outro];
for (const slide of slides) {
  slide.resolvedMedia = stageMediaFile(slide.media);
  slide.resolvedAudio = stageMediaFile(slide.audio);

  // If a matching .vtt or .srt subtitle file exists next to slide.audio, parse exact word timings
  if (slide.audio && (!slide.captions || slide.captions.length === 0)) {
    const baseName = slide.audio.replace(/\.[^.]+$/, '');
    const vttPath = path.resolve(mediaSourceDir, `${baseName}.vtt`);
    const srtPath = path.resolve(mediaSourceDir, `${baseName}.srt`);
    const subFile = fs.existsSync(vttPath) ? vttPath : fs.existsSync(srtPath) ? srtPath : null;
    if (subFile) {
      const parsed = parseSubtitlesToWords(subFile);
      if (parsed.length > 0) {
        slide.captions = parsed;
        slide.durationSec = Number(Math.max(2.5, parsed[parsed.length - 1].endSec + 0.6).toFixed(2));
      }
    }
  }
}

const bookSlug = path.basename(path.dirname(contentDir));
const reelSlug = path.basename(jsonPath, '.json');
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
  console.error('Error: Could not resolve @remotion/cli. Run "npm install" inside reels-engine/.', err.message);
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
