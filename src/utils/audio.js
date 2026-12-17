// utils/audio.js — High fidelity audio engine (static audioMap + ElevenLabs + Web Audio effects)
import audioMap from './audioMap.js';

let isMuted = false;
let currentAudio = null;
let audioQueue = [];
let currentPlaybackSession = 0;

let audioCtx = null;

function getAudioContext() {
  if (!audioCtx && typeof window !== 'undefined') {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtx = new AudioContext();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playClickSound() {
  if (isMuted) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(840, ctx.currentTime + 0.04);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  } catch {
    // ignore
  }
}

export function playCorrectChime() {
  if (isMuted) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.12, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.25);
    });
  } catch {
    // ignore
  }
}

export function playWrongBuzz() {
  if (isMuted) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(170, now + 0.16);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  } catch {
    // ignore
  }
}

export function setMuted(muted) {
  isMuted = muted;
  if (isMuted) {
    stopNarration();
  }
}

export function isAudioMuted() {
  return isMuted;
}

export function stopNarration() {
  currentPlaybackSession++;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.src = '';
    currentAudio = null;
  }
  audioQueue = [];
}

export const stopAudio = stopNarration;

const dynamicAudioCache = new Map();
const ELEVENLABS_VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const API_KEY = import.meta.env?.VITE_ELEVENLABS_API_KEY || '';

export function getAudioUrl(text) {
  if (!text) return null;
  if (audioMap && audioMap[text]) {
    return audioMap[text];
  }
  if (dynamicAudioCache.has(text)) {
    return dynamicAudioCache.get(text);
  }
  return null;
}

export async function resolveAudioUrl(text) {
  if (!text) return null;
  const staticUrl = getAudioUrl(text);
  if (staticUrl) return staticUrl;
  if (!API_KEY) return null;

  try {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}`, {
      method: 'POST',
      headers: {
        'xi-api-key': API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: { stability: 0.6, similarity_boost: 0.8 }
      })
    });
    if (res.ok) {
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      dynamicAudioCache.set(text, blobUrl);
      return blobUrl;
    }
  } catch {
    // silent skip
  }
  return null;
}

export function narrate(segments, audioEnabledOrRestart = true) {
  // Support both narrate(segments, true/false) where false may mean muted in old callers
  if (isMuted || audioEnabledOrRestart === false) {
    return Promise.resolve();
  }
  stopNarration();
  if (!segments || segments.length === 0) return Promise.resolve();

  const queue = Array.isArray(segments) ? [...segments] : [segments];
  audioQueue = queue;

  return new Promise((resolve) => {
    playNextInQueue(resolve);
  });
}

async function playNextInQueue(onComplete) {
  if (isMuted || audioQueue.length === 0) {
    currentAudio = null;
    if (onComplete) onComplete();
    return;
  }

  const sessionId = currentPlaybackSession;

  const item = audioQueue.shift();
  const text = typeof item === 'string' ? item : item?.text;
  if (!text) {
    playNextInQueue(onComplete);
    return;
  }

  let url = getAudioUrl(text);
  if (!url) {
    url = await resolveAudioUrl(text);
  }

  if (sessionId !== currentPlaybackSession) {
    if (onComplete) onComplete();
    return;
  }

  if (!url) {
    playNextInQueue(onComplete);
    return;
  }

  if (currentAudio) {
    currentAudio.pause();
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio = null;
  }

  try {
    const audio = new Audio(url);
    currentAudio = audio;
    audio.onended = () => {
      if (sessionId === currentPlaybackSession) {
        currentAudio = null;
        playNextInQueue(onComplete);
      }
    };
    audio.onerror = () => {
      if (sessionId === currentPlaybackSession) {
        currentAudio = null;
        playNextInQueue(onComplete);
      }
    };
    const p = audio.play();
    if (p !== undefined) {
      p.catch(() => {
        if (sessionId === currentPlaybackSession) {
          playNextInQueue(onComplete);
        }
      });
    }
  } catch {
    if (sessionId === currentPlaybackSession) {
      playNextInQueue(onComplete);
    }
  }
}
