#!/usr/bin/env node
/**
 * PubLab Self-Voice Subtitle Generator (Zero API, Zero Malware)
 *
 * Usage:
 *   npm run transcribe -- ../workspace/<book-slug>/content/<reel>.json [--model small|medium|large-v3]
 *
 * 1. Locates your voice file inside workspace/<book-slug>/content/media/
 *    (checks data.audio, <reel>.mp3/.wav/.m4a, or voice.mp3/.wav/.m4a).
 * 2. If local `whisper` CLI (or `python -m whisper`) is installed, runs offline Persian
 *    transcription with `--word_timestamps True` & `--max_words_per_line 4` for exact
 *    Instagram-synced `.srt` cues.
 * 3. Otherwise, falls back to building a pre-timed editable `.srt` from JSON narration.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const inputArg = args.find((a) => !a.startsWith('--'));
const modelIdx = args.indexOf('--model');
const whisperModel = modelIdx !== -1 && args[modelIdx + 1] ? args[modelIdx + 1] : 'medium';

if (!inputArg) {
  console.error(
    'Usage: npm run transcribe -- ../workspace/<book-slug>/content/<reel>.json [--model small|medium|large-v3]'
  );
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
  if (data.audio) {
    candidates.push(path.resolve(mediaDir, data.audio), path.resolve(contentDir, data.audio));
  }
  for (const ext of ['mp3', 'wav', 'm4a', 'ogg', 'aac']) {
    candidates.push(path.join(mediaDir, `${reelSlug}.${ext}`));
    candidates.push(path.join(mediaDir, `voice.${ext}`));
  }
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function detectWhisperRunner() {
  const runners = [
    { cmd: 'whisper', prefix: [] },
    { cmd: 'python3', prefix: ['-m', 'whisper'] },
    { cmd: 'python', prefix: ['-m', 'whisper'] },
    { cmd: 'py', prefix: ['-m', 'whisper'] },
  ];
  for (const r of runners) {
    const check = spawnSync(r.cmd, [...r.prefix, '--help'], { stdio: 'ignore' });
    if (check.status === 0) return r;
  }
  return null;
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
      `Place your voice file as "${reelSlug}.mp3" (or ".wav" / ".m4a" / "voice.mp3") inside that folder and try again.\n`
  );
  process.exit(1);
}

fs.mkdirSync(mediaDir, { recursive: true });
const outSrtPath = path.join(mediaDir, `${reelSlug}.srt`);

// Option A: Use local offline OpenAI Whisper with word-level timestamps (tight 4-word Instagram cues)
const whisperRunner = detectWhisperRunner();
if (whisperRunner) {
  console.log(
    `[Transcribe] Running offline Whisper (${whisperModel}, Persian, word-level sync) on ${path.basename(voicePath)}...`
  );
  const baseFlags = [
    ...whisperRunner.prefix,
    voicePath,
    '--language',
    'fa',
    '--model',
    whisperModel,
    '--output_format',
    'srt',
    '--output_dir',
    mediaDir,
  ];

  // Try with exact word timestamps + 4-word cue splitting first
  let res = spawnSync(
    whisperRunner.cmd,
    [...baseFlags, '--word_timestamps', 'True', '--max_words_per_line', '4', '--max_line_count', '1'],
    { stdio: 'inherit' }
  );

  // Fallback for older whisper builds without --max_words_per_line
  if (res.status !== 0) {
    console.warn('[Transcribe] Retrying Whisper without --max_words_per_line...');
    res = spawnSync(whisperRunner.cmd, [...baseFlags, '--word_timestamps', 'True'], {
      stdio: 'inherit',
    });
  }

  if (res.status === 0) {
    const generated = path.join(mediaDir, `${path.basename(voicePath, path.extname(voicePath))}.srt`);
    if (fs.existsSync(generated) && generated !== outSrtPath) {
      fs.renameSync(generated, outSrtPath);
    }
    console.log(`\nExact speech-synced Persian subtitles ready:\n  ${outSrtPath}\n`);
    console.log('Review/edit any spelling in VS Code, then render:');
    console.log(`  npm run render -- ${inputArg} --no-enhance\n`);
    process.exit(0);
  }
}

// Option B: Fallback — build clean editable SRT directly from JSON narration + exact audio duration
const measuredSec = getAudioDurationSec(voicePath);
const slides = [data.hook, ...(data.scenes || []), data.outro].filter(Boolean);
const fullScript =
  slides
    .map((s) => s.narration?.trim())
    .filter(Boolean)
    .join(' ') ||
  data.narration ||
  '';

const words = fullScript.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
if (words.length === 0) {
  console.error('Error: No narration text found in JSON to build subtitles.');
  process.exit(1);
}

const totalSec =
  measuredSec || slides.reduce((acc, s) => acc + (Number(s.durationSec) || 6), 0);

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
  `\n[Transcribe] Local "whisper" CLI was not found (install with: pip install -U openai-whisper).\n` +
    `             Generated estimated Persian SRT from script (${totalSec.toFixed(1)}s — may drift on pauses):\n` +
    `             ${outSrtPath}\n\n` +
    `Install Whisper for exact speech-level sync, or adjust timestamps manually in VS Code.\n`
);
