// The road is one line and the pen never lifts. Each helper starts where the last one stopped.
export const GROUND = 200;
export type Point = [number, number];
export type Road = { line: Point[]; stops: number[]; signs: { x: number; name: string; at: number }[] };

export function drawRoad(): Road {
  const line: Point[] = [[0, GROUND]], stops: number[] = [], signs: Road['signs'] = [];
  let x = 0, y = GROUND; const PI = Math.PI;
  const to = (a: number, b: number) => { const n = Math.max(1, Math.ceil(Math.hypot(a - x, b - y) / 4)); for (let i = 1; i <= n; i++) line.push([x + (a - x) * i / n, y + (b - y) * i / n]); x = a; y = b; };
  const by = (a: number, b: number) => to(x + a, y + b);
  const arc = (cx: number, cy: number, r: number, a: number, b: number) => { const n = Math.ceil(Math.abs(b - a) * r / 4); for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; to(cx + Math.cos(t) * r, cy + Math.sin(t) * r); } };
  const wave = (w: number, n: number, h: number) => { const a = x, b = y; for (let i = 1; i <= w / 3; i++) to(a + i * 3, b + Math.sin(i * 3 / w * n * 2 * PI) * h); };
  const house = (w: number, h: number, r = 26) => { const a = x; by(0, -h); by(-8, 4); to(a + w / 2, GROUND - h - r); to(a + w + 8, GROUND - h + 4); by(-8, -4); to(a + w, GROUND); to(a + w * 0.62, GROUND); by(0, -h * 0.55); by(-w * 0.24, 0); to(a + w * 0.38, GROUND); to(a + w, GROUND); };
  const tree = (h: number, r: number) => { by(4, 0); by(0, -h); const a = x, b = y; arc(a, b - r, r, PI / 2, PI / 2 + 2 * PI); to(a, b); by(5, 0); to(a + 5, GROUND); by(14, 0); };
  const palm = (h: number) => { const a = x; by(6, -h); const tx = x, ty = y; for (const k of [-2.9, -2.3, -1.57, -0.85, -0.25]) { to(tx + Math.cos(k) * 26, ty + Math.sin(k) * 18 + 6); to(tx, ty); } by(5, 2); to(a + 9, GROUND); by(16, 0); };
  const temple = (w: number, h: number) => { const a = x, m = a + w / 2; by(0, -h * 0.34); by(w * 0.12, 0); for (let i = 1; i <= 8; i++) { const k = i / 8; to(a + w * (0.12 + 0.34 * Math.pow(k, 1.7)), GROUND - h * (0.34 + 0.52 * k)); } to(m - 5, GROUND - h * 0.9); to(m, GROUND - h); to(m, GROUND - h - 26); to(m + 22, GROUND - h - 19); to(m, GROUND - h - 12); to(m, GROUND - h); to(m + 5, GROUND - h * 0.9); for (let i = 8; i >= 1; i--) { const k = i / 8; to(a + w * (0.88 - 0.34 * Math.pow(k, 1.7)), GROUND - h * (0.34 + 0.52 * k)); } to(a + w * 0.88, GROUND - h * 0.34); by(w * 0.12, 0); to(a + w, GROUND); to(a + w * 0.62, GROUND); by(0, -h * 0.16); arc(m, GROUND - h * 0.16, w * 0.12, 0, -PI); to(a + w * 0.38, GROUND); to(a + w, GROUND); };
  const hospital = (w: number, h: number) => { const a = x, m = a + w / 2, c = GROUND - h * 0.72; by(0, -h); by(w, 0); to(a + w, c); to(m + 16, c); to(m + 16, c - 5); to(m + 5, c - 5); to(m + 5, c - 16); to(m - 5, c - 16); to(m - 5, c - 5); to(m - 16, c - 5); to(m - 16, c + 5); to(m - 5, c + 5); to(m - 5, c + 16); to(m + 5, c + 16); to(m + 5, c + 5); to(m + 16, c + 5); to(m + 16, c); to(a + w, c); to(a + w, GROUND); to(m + 12, GROUND); by(0, -h * 0.34); by(-24, 0); to(m - 12, GROUND); to(a + w, GROUND); };
  const school = () => { const a = x; by(0, -78); by(120, 0); by(0, -24); by(20, -16); by(20, 16); by(0, 24); by(120, 0); by(0, 78); for (let i = 0; i < 4; i++) { to(a + 262 - i * 66, GROUND); by(0, -42); by(-34, 0); to(a + 228 - i * 66, GROUND); } to(a + 280, GROUND); };
  const computer = () => { const a = x, g = GROUND; by(0, -14); by(150, 0); by(0, 14); by(-150, 0); to(a + 55, g); to(a + 55, g - 14); to(a + 62, g - 30); to(a + 18, g - 30); to(a + 18, g - 126); to(a + 132, g - 126); to(a + 132, g - 30); to(a + 62, g - 30); to(a + 28, g - 40); to(a + 28, g - 116); to(a + 122, g - 116); to(a + 122, g - 40); to(a + 75, g - 40); };
  const offComputer = (a: number) => { const g = GROUND; to(a + 122, g - 40); to(a + 132, g - 30); to(a + 88, g - 30); to(a + 95, g - 14); to(a + 150, g - 14); to(a + 150, g); };
  const tower = (w: number, h: number, r: number) => { const a = x; by(0, -h); by(w, 0); for (let i = 1; i < r; i++) { const k = GROUND - h + h * i / r; to(a + w, k); to(i % 2 ? a : a + w, k); to(a + w, k); } to(a + w, GROUND); };
  const train = (n: number) => { for (let k = 0; k < n; k++) { const a = x; to(a, GROUND - 12); to(a, GROUND - 62); to(a + 118, GROUND - 62); for (let i = 3; i >= 0; i--) { const w = a + 27 + i * 27, t = GROUND - 52; to(w, GROUND - 62); to(w, t); to(w, t + 17); to(w - 17, t + 17); to(w - 17, t); to(w, t); to(w, GROUND - 62); } to(a + 118, GROUND - 62); to(a + 118, GROUND - 12); arc(a + 94, GROUND - 9, 9, -PI / 2, 1.5 * PI); to(a + 94, GROUND - 12); to(a + 24, GROUND - 12); arc(a + 24, GROUND - 9, 9, -PI / 2, 1.5 * PI); to(a + 24, GROUND - 12); to(a + 118, GROUND - 12); by(8, 0); } to(x + 6, GROUND); };
  const stop = () => stops.push(line.length - 1), sign = (name: string) => signs.push({ x, name, at: line.length });

  by(30, 0); sign('Chapra'); house(70, 46); by(18, 0); temple(92, 138); by(16, 0); tree(40, 22); temple(66, 96); by(16, 0); hospital(120, 88); by(14, 0); stop(); by(26, 0);
  house(84, 54); by(12, 0); tree(46, 24); stop(); by(36, 0);                                        // the art teacher
  { const a = x; computer(); stop(); offComputer(a); } by(34, 0); tree(34, 18);                      // Logo
  { const a = x; school(); to(a + 30, GROUND); stop(); to(a + 280, GROUND); } by(24, 0); palm(76); palm(58); // the lab
  { const a = x; by(10, 0); by(0, -58); by(-14, 0); arc(x + 20, GROUND - 58, 20, PI, 2 * PI); to(a + 36, GROUND - 34); to(a - 4, GROUND - 34); to(a - 4, GROUND - 58); to(a + 36, GROUND - 58); stop(); to(a + 36, GROUND - 34); to(a + 24, GROUND - 34); to(a + 24, GROUND); by(20, 0); }
  for (let k = 0; k < 3; k++) { const a = x; by(0, -120); by(-16, 0); by(32, 0); by(-14, 0); to(a + 3, GROUND); if (k < 2) { to(a + 3, GROUND - 118); const b = y; for (let i = 1; i <= 24; i++) to(a + 3 + i * 4.4, b + Math.sin(i / 24 * PI) * 18); to(a + 110, GROUND); } }
  by(30, 0); house(92, 64, 30); by(18, 0); stop(); by(30, 0);                                        // Orkut
  train(2); sign('Patna'); by(20, 0); wave(150, 3, 7); by(10, 0); tower(74, 84, 4); by(12, 0); { const a = x; computer(); stop(); offComputer(a); } by(26, 0); // the river city
  tree(44, 24); sign('Mesra'); { const a = x; by(0, -60); by(60, 0); by(0, -34); by(70, 0); by(0, 34); by(60, 0); by(0, 60); for (let i = 0; i < 3; i++) { to(a + 172 - i * 62, GROUND); by(0, -30); by(-24, 0); to(a + 148 - i * 62, GROUND); } to(a + 190, GROUND); } by(16, 0); wave(180, 1, 26); to(x, GROUND); tree(50, 26); tree(36, 18);
  train(3); by(20, 0); wave(220, 2, 12); to(x, GROUND); palm(84); by(8, 0); sign('Bengaluru'); tower(66, 150, 8); by(10, 0); tower(50, 112, 6); tree(40, 22); tower(84, 176, 9); by(10, 0); tower(56, 96, 5); palm(60); by(30, 0); stop(); by(700, 0);
  return { line, stops, signs };
}
