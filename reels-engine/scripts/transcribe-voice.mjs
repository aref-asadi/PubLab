#!/usr/bin/env node
/**
 * PubLab Self-Voice Subtitle Generator (Zero API, Zero Malware)
 *
 * Usage:
 *   npm run transcribe -- ../workspace/<book-slug>/content/<reel>.json
 *
 * 1. Locates your recorded voice file inside workspace/<book-slug>/content/media/
 *    (checks data.audio, <reel>.mp3/.wav/.m4a, or voice.mp3/.wav/.m4a).
 * 2. If local `whisper` CLI is installed, runs offline Persian transcription to generate
 *    an editable `.srt` file next to the voice recording.
 * 3. Otherwise, measures exact audio duration via FFmpeg and generates a clean,
 *    pre-timed editable `.srt` directly from the JSON narration so you can review/edit
 *    any line in VS Code before running `npm run render`.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const inputArg = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!inputArg) {
  console.error('Usage: npm run transcribe -- ../workspace/<book-slug>/content/<reel>.json');
  process.exit(1);
}

const engineDir = process.cwd();
const jsonPath = path.resolve(engineDir, inputArg);
if (!fs.existsSync(jsonPath)) {
  console.error(`Error: JSON file not found at ${jsonPath}`);
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const contentDir = path.dirname(jsonPath);
const mediaDir = path.join(contentDir, 'media');
const reelSlug = path.basename(jsonPath, '.json');

function findVoiceFile() {
  const candidates = [];
  if (data.audio) candidates.push(path.resolve(mediaDir, data.audio), path.resolve(contentDir, data.audio));
  for (const ext of ['mp3', 'wav', 'm4a', 'ogg', 'aac']) {
    candidates.push(path.join(mediaDir, `${reelSlug}.${ext}`));
    candidates.push(path.join(mediaDir, `voice.${ext}`));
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

function formatSrtTime(sec) {
  const totalMs = Math.max(0, Math.round(sec * 1000));
  const ms = totalMs % 1000;
  const totalSec = Math.floor(totalMs / 1000);
  const s = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const m = totalMin % 60;
  const h = Math.floor(totalMin / 60);
  const pad = (n, len = 2) => String(n).padStart(len, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms, 3)}`;
}

const voicePath = findVoiceFile();
if (!voicePath) {
  console.error(
    `\nError: No recorded voice file found in:\n  ${mediaDir}\n\n` +
      `Place your recorded voice as "${reelSlug}.mp3" (or ".wav" / ".m4a" / "voice.mp3") inside that folder and try again.\n`
  );
  process.exit(1);
}

fs.mkdirSync(mediaDir, { recursive: true });
const outSrtPath = path.join(mediaDir, `${reelSlug}.srt`);

// Option A: Use local offline OpenAI Whisper CLI if installed
const whisperCheck = spawnSync('whisper', ['--help'], { stdio: 'ignore' });
if (whisperCheck.status === 0) {
  console.log(`[Transcribe] Running local offline Whisper (Persian) on ${path.basename(voicePath)}...`);
  const res = spawnSync(
    'whisper',
    [
      voicePath,
      '--language',
      'fa',
      '--model',
      'medium',
      '--output_format',
      'srt',
      '--output_dir',
      mediaDir,
    ],
    { stdio: 'inherit' }
  );
  if (res.status === 0) {
    const generated = path.join(mediaDir, `${path.basename(voicePath, path.extname(voicePath))}.srt`);
    if (fs.existsSync(generated) && generated !== outSrtPath) {
      fs.renameSync(generated, outSrtPath);
    }
    console.log(`\nEditable Persian subtitles ready:\n  ${outSrtPath}\n`);
    console.log('Review/edit any mistakes in VS Code, then run:');
    console.log(`  npm run render -- ${inputArg}\n`);
    process.exit(0);
  }
}

// Option B: Fallback — build clean editable SRT directly from JSON narration + exact audio duration
const measuredSec = getAudioDurationSec(voicePath);
const slides = [data.hook, ...(data.scenes || []), data.outro].filter(Boolean);
const fullScript = slides
  .map((s) => s.narration?.trim())
  .filter(Boolean)
  .join(' ') || data.narration || '';

const words = fullScript.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
if (words.length === 0) {
  console.error('Error: No narration text found in JSON to build subtitles.');
  process.exit(1);
}

const totalSec =
  measuredSec ||
  slides.reduce((acc, s) => acc + (Number(s.durationSec) || 6), 0);

// Group into clean 4-word subtitle cues for easy manual review/editing
const cues = [];
for (let i = 0; i < words.length; i += 4) {
  cues.push(words.slice(i, i + 4).join(' '));
}

const weights = cues.map((c) => Math.max(4, c.length));
const totalWeight = weights.reduce((a, b) => a + b, 0);
let cursor = 0.15;
const usableSec = Math.max(1, totalSec - 0.35);

const srtBlocks = cues.map((cueText, idx) => {
  const span = (weights[idx] / totalWeight) * usableSec;
  const start = cursor;
  const end = cursor + span;
  cursor = end;
  return `${idx + 1}\n${formatSrtTime(start)} --> ${formatSrtTime(end)}\n${cueText}`;
});

fs.writeFileSync(outSrtPath, `${srtBlocks.join('\n\n')}\n`, 'utf8');
console.log(
  `\n[Transcribe] Local "whisper" CLI was not found (optional: pip install openai-whisper).\n` +
    `             Generated editable pre-timed Persian SRT from your script (${totalSec.toFixed(1)}s):\n` +
    `             ${outSrtPath}\n\n` +
    `Review/edit any line in VS Code, then render with studio voice enhancement:\n` +
    `  npm run render -- ${inputArg}\n`
);
