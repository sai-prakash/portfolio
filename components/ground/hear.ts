import type { Point, Sheet } from './paper';
import { laid, mix } from './materials';

/* A visit, played back. The bends in each stroke become its sound wave, so no two visits sound alike. */
export type Beat = { at: number; x: number; y: number; stroke?: number; kind: 'move' | 'print' | 'mark' };
const LENGTH = 14, NOTES = [0, 2, 4, 7, 9], clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Order everything by time, close the long pauses, and fit it into a few seconds. */
export function score({ pts, prints, marks, w, h }: Sheet): { beats: Beat[]; length: number } {
  const all = [...pts.map((p) => ({ t: p.t, x: p.x / w, y: p.y / h, stroke: p.s, kind: 'move' as const })), ...prints.map((p) => ({ t: p.t, x: p.x / w, y: p.y / h, kind: 'print' as const })), ...marks.map((m) => ({ t: m.t, x: (m.x + m.w / 2) / w, y: m.y / h, kind: 'mark' as const }))].sort((a, b) => a.t - b.t);
  let at = 0; const beats: Beat[] = all.map((b, i) => { if (i) at += Math.min(240, b.t - all[i - 1].t); return { ...b, at }; });
  const length = Math.min(LENGTH, Math.max(8, at / 1000)), k = at ? length / at : 0; for (const b of beats) b.at *= k;
  return { beats, length };
}
const pitch = (x: number) => { const i = Math.round(clamp(x, 0, 1) * 12); return 130.8 * 2 ** (Math.floor(i / 5) + NOTES[i % 5] / 12); };

/** How far a stroke strays from a straight line, split into harmonics. */
function wave(ac: BaseAudioContext, pts: Point[]) {
  const N = 48, K = 14, re = new Float32Array(K + 1), im = new Float32Array(K + 1), a = pts[0], b = pts[pts.length - 1]; im[1] = 1;
  if (pts.length > 3) {
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1, dx = (b.x - a.x) / l, dy = (b.y - a.y) / l, v = Array.from({ length: N }, (_, i) => { const p = pts[Math.floor(i * (pts.length - 1) / (N - 1))]; return ((p.y - a.y) * dx - (p.x - a.x) * dy) / 260; }), mean = v.reduce((s, n) => s + n, 0) / N;
    for (let k = 1; k <= K; k++) { let r = 0, s = 0; v.forEach((n, i) => { r += (n - mean) * Math.cos(2 * Math.PI * k * i / N); s += (n - mean) * Math.sin(2 * Math.PI * k * i / N); }); re[k] = r / N; im[k] = s / N + (k === 1 ? 0.6 : 0); }
  }
  return ac.createPeriodicWave(re, im);
}

/** Schedules the whole visit at once, in the voice of whatever the page is laid on. */
function compose(ac: BaseAudioContext, sheet: Sheet, beats: Beat[], length: number, t0: number) {
  const voice = mix(laid()).voice, loud = 1 / Math.sqrt(voice.ring.reduce((s, [, v]) => s + v * v, 0));
  const out = ac.createGain(), press = ac.createDynamicsCompressor(), room = ac.createConvolver(), wet = ac.createGain(), air = ac.createBuffer(2, ac.sampleRate * 2, ac.sampleRate), hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = air.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.4; } { const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  out.gain.value = 0.7; wet.gain.value = voice.air; room.buffer = air; out.connect(press); out.connect(room).connect(wet).connect(press); press.connect(ac.destination);

  const bell = (t: number, f: number, v: number, tail: number, fall = 1) => { if (fall === 1) for (const [r, l] of voice.ring) one(t, f * r, v * l * loud, tail * (0.5 + voice.tail * 0.5) / Math.sqrt(r), 1); else one(t, f, v, tail, fall); };
  const one = (t: number, f: number, v: number, tail: number, fall: number) => { if (v < 0.001) return; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f * fall, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0004, t + tail); o.connect(g).connect(out); o.start(t); o.stop(t + tail); };
  const strokes = new Map<number, Beat[]>(); for (const b of beats) if (b.stroke) strokes.set(b.stroke, [...(strokes.get(b.stroke) ?? []), b]);
  const paper = ac.createBufferSource(), soft = ac.createBiquadFilter(), brush = ac.createGain(); paper.buffer = hiss; paper.loop = true; soft.type = 'bandpass'; soft.frequency.value = voice.rub; soft.Q.value = 0.5; brush.gain.value = 0; paper.connect(soft).connect(brush).connect(out); paper.start(t0); paper.stop(t0 + length + 0.5);
  for (const [id, s] of strokes) {
    if (s.length < 3) continue; const a = t0 + s[0].at, z = t0 + s[s.length - 1].at, o = ac.createOscillator(), g = ac.createGain(), p = ac.createStereoPanner();
    o.setPeriodicWave(wave(ac, sheet.pts.filter((q) => q.s === id))); o.connect(g).connect(p).connect(out); g.gain.setValueAtTime(0, a); let note = 0, held = a;
    for (const b of s) { const t = t0 + b.at, f = pitch(b.x); p.pan.setTargetAtTime(clamp(b.x * 1.6 - 0.8, -0.8, 0.8), t, 0.05); if (f === note || t - held < 0.09 && note) continue; note = f; held = t; if (voice.tail > 0.7) bell(t, f * voice.low, 0.05, 0.7); o.frequency.setTargetAtTime(f, t, 0.012); g.gain.setTargetAtTime(0.16, t, 0.015); g.gain.setTargetAtTime(0.05, t + 0.07, 0.14); }
    g.gain.setTargetAtTime(0, z, 0.22); o.start(a); o.stop(z + 1.4); brush.gain.setTargetAtTime(0.05, a, 0.04); brush.gain.setTargetAtTime(0, z, 0.06);
  }
  let lately = -1; for (const b of beats) { const t = t0 + b.at; if (b.kind === 'print') bell(t, 72, 0.6, 0.4, 2.2); if (b.kind === 'mark' && b.at - lately > 0.05) { lately = b.at; [1, 1.5, 2.01].forEach((m, i) => bell(t + i * 0.05, pitch(b.x) * 2 * m, 0.13, 1.6)); } }

  // The line comes back to where it began
  [130.8, 196, 261.6, 329.6, 523.3].forEach((f, i) => bell(t0 + length + i * 0.07, f, 0.15, 2.6));
  return out;
}
/** The same music as a recording, for the film. The line closes at the given second. */
export function render(sheet: Sheet, seconds: number, close: number) {
  const ac = new OfflineAudioContext(2, 48000 * seconds, 48000), { beats, length } = score(sheet); for (const b of beats) b.at *= close / length; compose(ac, sheet, beats, close, 0.05); return ac.startRendering();
}
/** Plays it. Call it from a click. */
export function hear(sheet: Sheet, done: () => void) {
  const { beats, length } = score(sheet), Audio = window.AudioContext ?? (window as any).webkitAudioContext, ac: AudioContext = new Audio(), t0 = ac.currentTime + 0.12; void ac.resume(); const out = compose(ac, sheet, beats, length, t0);
  let over = false; const end = () => { if (over) return; over = true; clearTimeout(timer); out.gain.setTargetAtTime(0, ac.currentTime, 0.06); setTimeout(() => void ac.close(), 400); done(); };
  const timer = setTimeout(end, (length + 3) * 1000);
  return { stop: end, beats, length, now: () => ac.currentTime - t0 };
}

/* Sounds under the hand. Silent until someone turns them on, and never while the page is only being read. */
let live: AudioContext | null = null;
export const sounding = () => { try { return localStorage.getItem('surface:sound') === 'on'; } catch { return false; } };
export const setSounding = (on: boolean) => { try { on ? localStorage.setItem('surface:sound', 'on') : localStorage.removeItem('surface:sound'); } catch { /* it lasts for this page */ } };
/** One touch: a knock, then whatever the material does with it. high runs from 0 to 1. */
export function knock(high = 0.4, loud = 1) {
  const Audio = window.AudioContext ?? (window as any).webkitAudioContext; if (!Audio) return; live ??= new Audio() as AudioContext; const ac = live; void ac.resume(); const t = ac.currentTime + 0.01, { ring, tail, rub, low } = mix(laid()).voice, out = ac.createGain(); out.gain.value = 0.16 * loud; out.connect(ac.destination);
  const f = pitch(high) * low; for (const [r, v] of ring) { const o = ac.createOscillator(), g = ac.createGain(), long = tail / Math.sqrt(r); o.frequency.value = f * r; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0004, t + long); o.connect(g).connect(out); o.start(t); o.stop(t + long); }
  const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * 0.05, ac.sampleRate), d = b.getChannelData(0), q = ac.createBiquadFilter(), g = ac.createGain(); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; n.buffer = b; q.type = 'bandpass'; q.frequency.value = rub; g.gain.value = 1.4; n.connect(q).connect(g).connect(out); n.start(t); setTimeout(() => out.disconnect(), (tail + 0.3) * 1000);
}
