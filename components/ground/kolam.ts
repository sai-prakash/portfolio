import { FORMS, type Form } from './forms.ts';

/* How a kolam is made. A form is chosen for the project someone picked. Chance varies its edge and its weave.
   Then the loops are joined: where two different lines cross, turning them away from each other makes them one line.
   That always works, so any shape can end as a single unbroken line. */
export type Turn = { at: number; c: number; r: number };
export type Loop = { d: string; length: number; turns: Turn[] };
export type Kolam = { dots: Set<string>; loop: Loop; form: string; why: string; big: Set<string> };
export const SIZE = 11;
const MID = (SIZE - 1) / 2, key = (c: number, r: number) => `${c},${r}`, DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], AX = [1, -1, -1, 1], AY = [1, 1, -1, -1];
/** The gap between two neighbours, named once whichever side it is reached from. */
const gate = (c: number, r: number, j: number) => (j === 0 ? `${c},${r}h` : j === 1 ? `${c},${r}v` : j === 2 ? `${c - 1},${r}h` : `${c},${r - 1}v`);

export function trace(dots: Set<string>, shut: Set<string>, s = 40) {
  const q = s / 4, rad = q * Math.SQRT2, arc = Math.PI / 2 * rad, seen = new Set<string>(), loops: Loop[] = [], through = new Map<string, Set<number>>(), f = (n: number) => Math.round(n * 100) / 100;
  for (const id of dots) for (let k0 = 0; k0 < 4; k0++) {
    if (seen.has(`${id},${k0}`)) continue; const [c0, r0] = id.split(',').map(Number); let c = c0, r = r0, k = k0, cw = true, len = 0, guard = 0, d = `M${f(c * s + AX[k] * q)} ${f(r * s + AY[k] * q)}`; const turns: Turn[] = [], me = loops.length;
    do {
      seen.add(`${key(c, r)},${k}`); const j = cw ? (k + 1) % 4 : k, nc = c + DX[j], nr = r + DY[j], g = gate(c, r, j);
      if (dots.has(key(nc, nr))) (through.get(g) ?? through.set(g, new Set()).get(g)!).add(me);
      if (dots.has(key(nc, nr)) && !shut.has(g)) { const nk = cw ? (j + 1) % 4 : (j + 2) % 4; d += `L${f(nc * s + AX[nk] * q)} ${f(nr * s + AY[nk] * q)}`; len += 2 * rad; c = nc; r = nr; k = nk; cw = !cw; }
      else { const nk = cw ? (k + 1) % 4 : (k + 3) % 4; d += `A${f(rad)} ${f(rad)} 0 0 ${cw ? 1 : 0} ${f(c * s + AX[nk] * q)} ${f(r * s + AY[nk] * q)}`; turns.push({ at: len + arc / 2, c, r }); len += arc; k = nk; }
    } while (!(c === c0 && r === r0 && k === k0) && ++guard < 20000);
    loops.push({ d: `${d}Z`, length: len, turns });
  }
  return { loops, through };
}

export const chance = (seed: number) => () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const flip = (id: string) => { const [c, r] = id.split(',').map(Number); return key(SIZE - 1 - c, r); };
const over = (g: string) => { const [c, r] = g.slice(0, -1).split(',').map(Number); return g.endsWith('h') ? `${SIZE - 2 - c},${r}h` : `${SIZE - 1 - c},${r}v`; };
/** The biggest piece that hangs together. */
function whole(dots: Set<string>) {
  let best = new Set<string>(); const left = new Set(dots);
  while (left.size) { const start = left.values().next().value!, piece = new Set([start]), todo = [start]; left.delete(start); while (todo.length) { const [c, r] = todo.pop()!.split(',').map(Number); for (let j = 0; j < 4; j++) { const n = key(c + DX[j], r + DY[j]); if (left.delete(n)) { piece.add(n); todo.push(n); } } } if (piece.size > best.size) best = piece; } return best;
}
const shuffle = <T,>(a: T[], random: () => number) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function weave(rows: string[], random: () => number, change = 0.5, open = 0.5) {
  const wide = rows.slice(0, SIZE).map((row) => row.padEnd(SIZE, '.').slice(0, SIZE)), all = wide.join(''), odd = [...wide.map((w) => [...w].reverse().join('')).join('')].filter((v, i) => v !== all[i]).length, even = odd < all.split('#').length * 0.3;
  const mirror = (id: string) => (even ? flip(id) : id), across = (g: string) => (even ? over(g) : g);
  const pad = Math.floor((SIZE - rows.length) / 2); let dots = new Set<string>();
  rows.slice(0, SIZE).forEach((row, r) => [...row.padEnd(SIZE, '.').slice(0, SIZE)].forEach((v, c) => { if (v === '#') { dots.add(key(c, r + pad)); dots.add(mirror(key(c, r + pad))); } })); dots = whole(dots);
  // Chance works on the edge and the inside, the same on both sides
  const round = (id: string) => { const [c, r] = id.split(',').map(Number); return DX.filter((_, j) => dots.has(key(c + DX[j], r + DY[j]))).length; };
  const spots: string[] = []; for (let r = 0; r < SIZE; r++) for (let c = 0; c <= (even ? MID : SIZE - 1); c++) spots.push(key(c, r)); shuffle(spots, random); let turns = Math.round((1 + random() * 5) * change);
  for (const id of spots) { if (turns <= 0) break; const has = dots.has(id), n = round(id); if (has ? n < 2 || random() < 0.45 : n < 1 || n > 3) continue; const next = new Set(dots); for (const q of [id, mirror(id)]) has ? next.delete(q) : next.add(q); if (whole(next).size !== next.size || next.size < 13) continue; dots = next; turns--; }
  // Some gaps are closed on purpose, which turns straight crossings into curves
  const shut = new Set<string>(), gates = shuffle([...trace(dots, shut).through.keys()], random);
  let wish = Math.round(gates.length * 0.16 * open * random() * 2); for (const g of gates) { if (wish <= 0) break; const pair = [g, across(g)]; if (pair.some((q) => shut.has(q))) continue; pair.forEach((q) => shut.add(q)); wish -= 2; }
  // Join the loops, in matching pairs while that is possible
  for (let guard = 0; guard < 80; guard++) {
    const { loops, through } = trace(dots, shut); if (loops.length === 1) return { dots, shut, loop: loops[0] };
    const joins = shuffle([...through].filter(([, on]) => on.size > 1).map(([g]) => g), random); let done = false;
    for (const paired of [true, false]) { for (const g of joins) { const next = new Set(shut); for (const q of paired ? [g, across(g)] : [g]) next.has(q) ? next.delete(q) : next.add(q); if (trace(dots, next).loops.length < loops.length) { shut.clear(); next.forEach((q) => shut.add(q)); done = true; break; } } if (done) break; }
    if (!done) break;
  }
  return null;
}

/** Each press gives a different form from the last one. Nothing is remembered once the page closes. */
export function kolamOf(project: string, last = '', seed = (Math.random() * 2 ** 32) >>> 0): Kolam {
  const random = chance(seed), forms = FORMS.filter((f) => f.for === project && f.name !== last), form = forms[Math.floor(random() * forms.length)]; let made: ReturnType<typeof weave> = null;
  for (let i = 0; i < 12 && !(made && made.dots.size >= 13); i++) made = weave(form.rows, random, 0.3, 0.8);
  const { dots, loop } = made!, big = new Set<string>();
  for (const id of shuffle([...dots], random)) { if (big.size >= 6) break; big.add(id); if (dots.has(flip(id))) big.add(flip(id)); }
  return { dots, loop, form: form.name, why: form.why, big };
}
