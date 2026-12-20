// Sound effects made on the spot with the Web Audio API: no files, nothing to download.
let ctx: AudioContext | null = null;
let enabled = true;
export const setSoundEnabled = (on: boolean) => { enabled = on; };

function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", gain = 0.12) {
  if (!ctx) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export type Sfx = "correct" | "wrong" | "done" | "streak" | "levelup" | "tick";

export function play(name: Sfx) {
  if (!enabled || typeof window === "undefined") return;
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === "suspended") void ctx.resume();
    switch (name) {
      case "correct": tone(660, 0, 0.12, "triangle"); tone(990, 0.09, 0.2, "triangle"); break;
      case "wrong": tone(200, 0, 0.18, "sawtooth", 0.08); tone(150, 0.12, 0.25, "sawtooth", 0.08); break;
      case "tick": tone(880, 0, 0.05, "square", 0.04); break;
      case "done": [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.28, "triangle")); break;
      case "streak": [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.3, "square", 0.07)); break;
      case "levelup": [659, 784, 988, 1319].forEach((f, i) => tone(f, i * 0.1, 0.35, "triangle")); break;
    }
  } catch {
    /* no audio in this browser: stay quiet */
  }
}
