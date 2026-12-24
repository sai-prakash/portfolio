// Three small programmes for Passion TV. Each one draws a frame and listens to the remote.
export type Key = 'u' | 'd' | 'l' | 'r' | 'o';
export type Show = { key: (k: Key) => void; frame: (now: number, ms: number) => [number, number] | null };
type Kit = { x: CanvasRenderingContext2D; say: (t: string) => void; still: boolean };
export const SIZE = [960, 600] as const;
const [W, H] = SIZE, clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a: number, b: number, t: number) => a + (b - a) * t;
type V3 = [number, number, number]; type V2 = [number, number];
const INK = '#17191E';

/** Where the sun is over Bengaluru, as a direction: east, north, up. */
export function sunAt(hour: number, month: number): V3 {
  const lat = 12.97 * Math.PI / 180, day = month * 30.4 + 15, dec = -23.44 * Math.PI / 180 * Math.cos(2 * Math.PI * (day + 10) / 365), h = (hour - 12) * Math.PI / 12;
  return [-Math.cos(dec) * Math.sin(h), Math.cos(lat) * Math.sin(dec) - Math.sin(lat) * Math.cos(dec) * Math.cos(h), Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(h)];
}
export type Block = { x: number; y: number; w: number; d: number; h: number; c: V3 };
export const BLOCKS: Block[] = [{ x: -9, y: -6, w: 12, d: 12, h: 26, c: [222, 226, 234] }, { x: 14, y: -9, w: 11, d: 13, h: 34, c: [176, 188, 206] }, { x: -6, y: -32, w: 17, d: 9, h: 9, c: [205, 190, 170] }];
/** Does a ray from `o` towards the sun hit this building? */
export function blocked(o: V3, s: V3, b: Block) {
  let a = 1e-6, z = 1e9;
  for (const [p, v, lo, hi] of [[o[0], s[0], b.x, b.x + b.w], [o[1], s[1], b.y, b.y + b.d], [o[2], s[2], 0, b.h]]) {
    if (Math.abs(v) < 1e-9) { if (p < lo || p > hi) return false; continue; }
    let q = (lo - p) / v, r = (hi - p) / v; if (q > r) [q, r] = [r, q]; a = Math.max(a, q); z = Math.min(z, r);
  }
  return a < z;
}
const BALCONY: V3 = [-3, -6.3, 13];
export const balconyInSun = (hour: number, month: number) => { const s = sunAt(hour, month); return s[2] > 0.03 && s[1] < 0.02 && !BLOCKS.some((b) => blocked(BALCONY, s, b)); };

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function sun({ x, say, still }: Kit): Show {
  let hour = 9, month = 11, auto = false, told = '';
  const P = (a: number, b: number, c: number): V2 => [430 + (a + b) * 8.6, 360 + (a - b) * 4.6 - c * 8.2];
  const poly = (p: V2[], fill: string, line = '') => { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.closePath(); x.fillStyle = fill; x.fill(); if (line) { x.strokeStyle = line; x.lineWidth = 2; x.stroke(); } };
  const hull = (all: V2[]) => { const p = [...all].sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o: V2, a: V2, b: V2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (q: V2[]) => { const r: V2[] = []; for (const v of q) { while (r.length > 1 && turn(r[r.length - 2], r[r.length - 1], v) <= 0) r.pop(); r.push(v); } r.pop(); return r; }; return [...half(p), ...half([...p].reverse())]; };
  return {
    key(k) { if (k === 'l' || k === 'r') { hour = clamp(hour + (k === 'r' ? 0.5 : -0.5), 6.5, 17.5); auto = false; } else if (k === 'u' || k === 'd') month = (month + (k === 'u' ? 1 : 11)) % 12; else auto = !auto; },
    frame(_, ms) {
      if (auto) { hour += (still ? 0.5 : ms / 900); if (hour > 17.5) hour = 6.5; if (still) auto = false; }
      const s = sunAt(hour, month), up = clamp(s[2] * 1.6), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgb(${mix(50, 120, up)},${mix(60, 170, up)},${mix(98, 215, up)})`); g.addColorStop(1, `rgb(${mix(240, 214, up)},${mix(170, 226, up)},${mix(120, 232, up)})`); x.fillStyle = g; x.fillRect(0, 0, W, H);
      const land = ([[-34, -46], [42, -46], [42, 34], [-34, 34]] as V2[]).map((p) => P(p[0], p[1], 0)); poly(land, `rgb(${mix(120, 178, up)},${mix(128, 190, up)},${mix(104, 150, up)})`); x.save(); x.beginPath(); land.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.clip();
      if (s[2] > 0.03) for (const b of BLOCKS) { const c: V2[] = [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.d], [b.x, b.y + b.d]], k = b.h / s[2]; poly(hull([...c, ...c.map((p): V2 => [p[0] - s[0] * k, p[1] - s[1] * k])]).map((p) => P(p[0], p[1], 0)), 'rgba(20,26,40,.42)'); } x.restore();
      const lit = balconyInSun(hour, month), shade = (c: V3, k: number) => `rgb(${c.map((v) => Math.round(v * mix(0.42, 1.08, clamp(k)))).join(',')})`;
      for (const b of [...BLOCKS].sort((a, c) => a.x - a.y - (c.x - c.y))) { const x1 = b.x + b.w, y1 = b.y + b.d; poly([P(b.x, b.y, b.h), P(x1, b.y, b.h), P(x1, y1, b.h), P(b.x, y1, b.h)], shade(b.c, s[2] + 0.25)); poly([P(b.x, b.y, 0), P(x1, b.y, 0), P(x1, b.y, b.h), P(b.x, b.y, b.h)], shade(b.c, -s[1])); poly([P(x1, b.y, 0), P(x1, y1, 0), P(x1, y1, b.h), P(x1, b.y, b.h)], shade(b.c, s[0])); if (b === BLOCKS[0]) for (let z = 5; z < 24; z += 6) poly([P(-6.5, -6, z), P(0.5, -6, z), P(0.5, -6, z + 3.6), P(-6.5, -6, z + 3.6)], z === 11 ? (lit ? '#FFD84D' : '#46536B') : 'rgba(40,52,74,.55)', z === 11 ? INK : ''); }
      const far = 37, at = (v: V3) => P(v[0] * far, v[1] * far, v[2] * far), dot = at(s), home = P(-3, -6, 13); x.strokeStyle = 'rgba(23,25,30,.6)'; x.lineWidth = 2.5; x.beginPath(); for (let h = 6; h <= 18; h += 0.25) { const v = sunAt(h, month); if (v[2] >= 0) x.lineTo(...at(v)); } x.stroke(); x.fillStyle = INK; for (let h = 7; h <= 17; h++) { x.beginPath(); x.arc(...at(sunAt(h, month)), 3.5, 0, 7); x.fill(); }
      if (lit) { x.strokeStyle = 'rgba(255,216,77,.9)'; x.lineWidth = 3; x.setLineDash([4, 9]); x.beginPath(); x.moveTo(...dot); x.lineTo(...home); x.stroke(); x.setLineDash([]); }
      x.beginPath(); x.arc(dot[0], dot[1], 17, 0, 7); x.fillStyle = '#FFD84D'; x.fill(); x.strokeStyle = INK; x.lineWidth = 4; x.stroke();
      x.fillStyle = INK; x.font = "600 40px 'Hanken Grotesk Variable', sans-serif"; x.textAlign = 'left'; x.fillText(`${Math.floor(hour)}:${hour % 1 >= 0.5 ? '30' : '00'}, ${MONTHS[month]}`, 30, 58);
      const line = lit ? 'The balcony is in the sun. ◀ ▶ time, ▲ ▼ month, OK plays the day' : 'The balcony is in the shade. ◀ ▶ time, ▲ ▼ month, OK plays the day'; if (line !== told) { told = line; say(line); }
      return dot;
    },
  };
}

/** A small version of the game Sai made for his child: eat, then put the wrapper in the bin. */
export function monster({ x, say, still }: Kit): Show {
  let at = 480, to = 480, eaten = 0, bite = -9e9, wrapper = false, clock = 1200, score = 0; const got: string[] = []; let falling: { x: number; y: number; c: string }[] = []; const colours = ['#FF9AB5', '#FFF1C9', '#8B5A3C', '#A8E6B0', '#FFB347'], bin = 862;
  say('◀ ▶ to catch a scoop, OK to eat');
  return {
    key(k) {
      if (k === 'l') to = clamp(to - 110, 100, 770); if (k === 'r') to = clamp(to + 110, 100, 770);
      if (k === 'o') { if (wrapper) { if (to > 640) { wrapper = false; score++; say(score > 1 ? `The wrapper is in the bin. That’s ${score}. Well done!` : 'The wrapper is in the bin. Well done!'); } else say('Walk to the bin first ▶'); } else if (got.length) { eaten = got.length; got.length = 0; bite = performance.now(); wrapper = true; say(eaten > 4 ? `${eaten} scoops in one bite! Now, where does the wrapper go?` : 'Yum! Now, where does the wrapper go?'); } }
    },
    frame(now, ms) {
      clock += ms; if (clock > (still ? 2600 : 1300) && !wrapper) { clock = 0; falling.push({ x: 120 + (Math.sin(now) * 0.5 + 0.5) * 600, y: -40, c: colours[Math.floor(now / 7) % 5] }); } at += (to - at) * (still ? 1 : 0.18);
      x.fillStyle = '#5A3D8A'; x.fillRect(0, 0, W, H); x.fillStyle = '#6D4EA3'; for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(i * 170 + 20, H - 40, 130, 0, 7); x.fill(); } x.fillStyle = '#4A3074'; x.fillRect(0, H - 58, W, 58);
      x.fillStyle = '#2E9E6B'; x.beginPath(); x.moveTo(bin - 44, H - 160); x.lineTo(bin + 44, H - 160); x.lineTo(bin + 34, H - 56); x.lineTo(bin - 34, H - 56); x.fill(); x.fillRect(bin - 52, H - 176, 104, 14); x.fillStyle = '#fff'; x.font = "600 22px 'Hanken Grotesk Variable', sans-serif"; x.textAlign = 'center'; x.fillText('Bin', bin, H - 98);
      const y = H - 56, chew = now - bite < 500, sq = still ? 0 : Math.sin(now / 260) * 5, hand: V2 = [at + 96, y - 120], top = hand[1] - 56 - got.length * 34;
      falling = falling.filter((f) => { f.y += ms * 0.19; x.fillStyle = f.c; x.beginPath(); x.arc(f.x, f.y, 30, 0, 7); x.fill(); if (!wrapper && Math.abs(f.x - hand[0]) < 62 && Math.abs(f.y - top) < 26) { if (got.length < 7) got.push(f.c); return false; } return f.y < H - 60; });
      x.fillStyle = '#7FDCB5'; x.beginPath(); x.moveTo(at - 80, y); x.lineTo(at - 80, y - 110 + sq); x.arc(at, y - 110 + sq, 80, Math.PI, 0); x.lineTo(at + 80, y); x.fill(); x.strokeStyle = '#7FDCB5'; x.lineWidth = 22; x.lineCap = 'round'; x.beginPath(); x.moveTo(at + 70, y - 70); x.lineTo(...hand); x.stroke();
      x.fillStyle = wrapper ? '#F6E7C8' : '#E0A45C'; x.beginPath(); x.moveTo(hand[0] - 28, hand[1] - 34); if (wrapper) { x.lineTo(hand[0] - 8, hand[1] - 24); x.lineTo(hand[0] + 6, hand[1] - 38); } x.lineTo(hand[0] + 28, hand[1] - 34); x.lineTo(hand[0], hand[1] + 34); x.fill(); got.forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(hand[0] + (still ? 0 : Math.sin(now / 300 + i) * i * 1.4), hand[1] - 52 - i * 34, 29, 0, 7); x.fill(); });
      for (const e of [-28, 28]) { x.fillStyle = '#fff'; x.beginPath(); x.arc(at + e, y - 124 + sq, 21, 0, 7); x.fill(); x.fillStyle = '#24123F'; x.beginPath(); x.arc(at + e + clamp((to - at) / 12, -7, 7), y - 124 + sq, 10, 0, 7); x.fill(); } x.fillStyle = '#3A2060'; x.beginPath(); x.ellipse(at, y - 78 + sq, chew ? 34 : 26, chew ? 28 : 11, 0, 0, chew ? 7 : Math.PI); x.fill();
      return wrapper ? [bin, H - 196] : [hand[0], top];
    },
  };
}

/** Red, yellow and blue that mix like paint, not like light. */
const CORNERS: V3[] = [[255, 255, 255], [229, 56, 59], [255, 210, 63], [240, 138, 36], [38, 103, 201], [118, 60, 150], [62, 156, 90], [78, 52, 46]];
export function mixPaint(red: number, yellow: number, blue: number, white: number): V3 {
  const most = Math.max(red, yellow, blue); if (!most) return [255, 255, 255]; const a = [red / most, yellow / most, blue / most], out: V3 = [0, 0, 0];
  for (let k = 0; k < 8; k++) { const u = (k & 1 ? a[0] : 1 - a[0]) * (k & 2 ? a[1] : 1 - a[1]) * (k & 4 ? a[2] : 1 - a[2]); for (let c = 0; c < 3; c++) out[c] += u * CORNERS[k][c]; }
  const w = white / (red + yellow + blue + white); return out.map((v) => mix(v, 255, w * 0.85)) as V3;
}
export function nameOf(red: number, yellow: number, blue: number, white: number) {
  const most = Math.max(red, yellow, blue); if (!most) return 'white'; const has = [red, yellow, blue].map((v) => v > most * 0.34 ? 1 : 0).join(''), name = ({ 100: 'red', '010': 'yellow', '001': 'blue', 110: 'orange', '011': 'green', 101: 'purple', 111: 'brown' } as Record<string, string>)[has];
  return !white ? name : name === 'red' ? 'pink' : `light ${name}`;
}
export function paint({ x, say, still }: Kit): Show {
  const pots = ['#E5383B', '#FFD23F', '#2667C9', '#FFFFFF']; let pick = 1, n = [0, 0, 0, 0], shown: V3 = [250, 247, 240], drops: { i: number; x: number; y: number }[] = [];
  const tell = () => say(n.some(Boolean) ? `You made ${nameOf(n[0], n[1], n[2], n[3])}. ▼ to empty the plate` : '◀ ▶ choose a colour, OK to pour'); tell();
  return {
    key(k) { if (k === 'l') pick = (pick + 3) % 4; if (k === 'r') pick = (pick + 1) % 4; if (k === 'd' || k === 'u') { n = [0, 0, 0, 0]; tell(); } if (k === 'o') drops.push({ i: pick, x: 210 + pick * 180, y: 210 }); },
    frame(now, ms) {
      x.fillStyle = '#F1EDE4'; x.fillRect(0, 0, W, H); const c: V3 = n.some(Boolean) ? mixPaint(n[0], n[1], n[2], n[3]) : [250, 247, 240]; shown = shown.map((v, i) => v + (c[i] - v) * (still ? 1 : 0.08)) as V3; x.fillStyle = '#D9D2C3'; x.beginPath(); x.ellipse(480, 410, 286, 122, 0, 0, 7); x.fill();
      x.fillStyle = `rgb(${shown.map(Math.round)})`; x.beginPath(); for (let a = 0; a <= 6.3; a += 0.1) { const r = 1 + (still ? 0 : Math.sin(a * 3 + now / 500) * 0.025); x.lineTo(480 + Math.cos(a) * 250 * r, 405 + Math.sin(a) * 98 * r); } x.fill();
      drops = drops.filter((d) => { d.y += ms * 0.55; d.x += (480 - d.x) * 0.06; x.fillStyle = pots[d.i]; x.beginPath(); x.arc(d.x, d.y, 24, 0, 7); x.fill(); if (d.y > 395) { n[d.i]++; tell(); return false; } return true; });
      pots.forEach((p, k) => { x.fillStyle = p; x.beginPath(); x.arc(210 + k * 180, 120, k === pick ? 62 : 48, 0, 7); x.fill(); x.strokeStyle = INK; x.lineWidth = k === pick ? 6 : 2; x.stroke(); }); return [210 + pick * 180, 56];
    },
  };
}
