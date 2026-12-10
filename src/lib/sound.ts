/**
 * 효과음 — 외부 파일 없이 Web Audio로 합성합니다.
 * 교실에서 동시에 소리가 나지 않도록 기본값은 꺼짐입니다.
 */
const KEY = 'reading_detectives_sound_on';
type Listener = (on: boolean) => void;
const listeners = new Set<Listener>();
let ctx: AudioContext | null = null;

export function isSoundOn(): boolean {
  try {
    return window.localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function setSoundOn(on: boolean) {
  try {
    window.localStorage.setItem(KEY, on ? '1' : '0');
  } catch {
    // ignore
  }
  listeners.forEach((l) => l(on));
  if (on) playTone([660], 0.08, 'sine', 0.05);
}

export function subscribeSound(l: Listener): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

function audio(): AudioContext | null {
  if (!isSoundOn()) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function playTone(freqs: number[], dur: number, type: OscillatorType, gain = 0.08, gap = 0) {
  const ac = audio();
  if (!ac) return;
  freqs.forEach((f, i) => {
    const start = ac.currentTime + i * (dur + gap);
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, start);
    g.gain.setValueAtTime(gain, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  });
}

function playNoise(dur: number, gain: number) {
  const ac = audio();
  if (!ac) return;
  const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
  const src = ac.createBufferSource();
  const g = ac.createGain();
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  g.gain.value = gain;
  src.buffer = buf;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start();
}

export const sfx = {
  type: () => playNoise(0.03, 0.12),
  collect: () => playTone([880, 1175], 0.06, 'triangle', 0.05),
  discover: () => playTone([523, 659, 784, 1047], 0.09, 'triangle', 0.07),
  unlock: () => playTone([392, 523, 784], 0.12, 'sine', 0.07, 0.02),
  stamp: () => {
    playNoise(0.25, 0.5);
    playTone([90], 0.25, 'sine', 0.25);
  },
  fail: () => playTone([330, 262], 0.18, 'sawtooth', 0.04, 0.03),
  badge: () => playTone([784, 988, 1319], 0.1, 'triangle', 0.06),
  alarm: () => playTone([880, 660, 880, 660], 0.15, 'square', 0.04, 0.05),
};
