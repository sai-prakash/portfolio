// Something to do at each stop. Each toy draws into its own box and tells the yellow dot where to be.
export type Colours = { card: string; ink: string; soft: string; line: string; mark: string };
export type Toy = { frame?: (now: number, ms: number) => void; dot?: () => [number, number] | null; end?: () => void };
type Kit = { box: HTMLElement; still: boolean; colours: () => Colours };
export type MakeToy = (kit: Kit) => Toy;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<Record<string, unknown>> = {}, ...kids: (Node | string)[]) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (k.startsWith('on')) e.addEventListener(k.slice(2), v as EventListener); else e.setAttribute(k === 'cls' ? 'class' : k, String(v)); e.append(...kids); return e; };
const button = (label: string, fn: () => void, cls = 'btn ghost small') => el('button', { type: 'button', cls, onclick: fn }, label);
const row = (...kids: Node[]) => el('div', { cls: 'row' }, ...kids);
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
function sheet(box: HTMLElement, label: string) {
  const c = el('canvas', { role: 'img', 'aria-label': label }), x = c.getContext('2d')!; box.append(c);
  const fit = (): [number, number] => { const r = devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h); return [w, h]; };
  const at = (px: number, py: number): [number, number] => { const r = c.getBoundingClientRect(); return [r.left + px, r.top + py]; };
  return { c, x, fit, at };
}

/** The street to school, in perspective. Walk with the slider, the arrow keys or by holding the button. */
export const street: MakeToy = ({ box, still, colours }) => {
  const { x, fit, at } = sheet(box, 'A street with temples, a hospital and a school at the end');
  const slide = el('input', { type: 'range', min: 0, max: 100, value: 0, 'aria-label': 'Walk along the street', cls: 'road-range' }); let z = 0, want = 0;
  slide.addEventListener('input', () => { want = +slide.value; });
  const say = el('p', { 'aria-live': 'polite' }, 'Drag to walk to school.'); box.append(slide, say);
  type Shape = 'house' | 'temple' | 'hospital' | 'tree' | 'shop';
  const things: { s: -1 | 1; z: number; w: number; h: number; k: Shape }[] = [{ s: -1, z: 9, w: 5, h: 4, k: 'house' }, { s: 1, z: 13, w: 5, h: 9, k: 'temple' }, { s: -1, z: 18, w: 2, h: 5, k: 'tree' }, { s: 1, z: 25, w: 4, h: 3.4, k: 'shop' }, { s: -1, z: 29, w: 5, h: 8, k: 'temple' }, { s: 1, z: 36, w: 2, h: 5.4, k: 'tree' }, { s: -1, z: 42, w: 8, h: 6, k: 'hospital' }, { s: 1, z: 47, w: 5, h: 4, k: 'house' }, { s: -1, z: 57, w: 2, h: 5, k: 'tree' }, { s: 1, z: 60, w: 5, h: 4.4, k: 'house' }];
  let spot: [number, number] = [0, 0], told = '';
  return {
    frame(now) {
      const [W, H] = fit(), C = colours(); z += (want - z) * (still ? 1 : 0.12); const cam = z * 0.6, hz = H * 0.46, f = H * 1.02, bob = still ? 0 : Math.sin(z * 2.2) * Math.min(3, Math.abs(want - z)) * 0.6;
      const P = (a: number, b: number, d: number): [number, number] => { const k = f / Math.max(0.4, d - cam); return [W / 2 + a * k, hz + bob + (1.7 - b) * k]; };
      x.lineJoin = x.lineCap = 'round'; x.strokeStyle = C.ink; x.fillStyle = C.card;
      const poly = (pts: [number, number, number][], fill = true, close = true) => { x.beginPath(); pts.forEach(([a, b, d], i) => { const q = P(a, b, d); if (i) x.lineTo(...q); else x.moveTo(...q); }); if (close) x.closePath(); if (fill) x.fill(); x.stroke(); };
      x.lineWidth = 1.5; x.beginPath(); x.moveTo(0, hz + bob); x.lineTo(W, hz + bob); x.stroke();
      const end = 76; for (const s of [-1, 1]) poly([[s * 3, 0, cam + 1], [s * 3, 0, end]], false, false);
      x.setLineDash([10, 14]); poly([[0, 0, cam + 1], [0, 0, end]], false, false); x.setLineDash([]);
      poly([[-9, 0, end], [-9, 5, end], [-2, 5, end], [-2, 7, end], [0, 8.4, end], [2, 7, end], [2, 5, end], [9, 5, end], [9, 0, end]]); poly([[-1, 0, end], [-1, 3, end], [1, 3, end], [1, 0, end]]);
      x.fillStyle = C.ink; x.font = `600 ${clamp(f / (end - cam) * 1.1, 11, 30)}px 'Hanken Grotesk Variable', sans-serif`; x.textAlign = 'center'; if (cam > 6) { const t = P(0, 5.5, end); x.fillText('School', t[0], t[1]); } x.fillStyle = C.card;
      for (const t of [...things].sort((a, b) => b.z - a.z)) {
        if (t.z - cam < 1.6) continue; const e = t.s * 4.2, o = t.s * (4.2 + (t.k === 'tree' ? 2 : 6)), d = t.z, d2 = t.z + t.w; x.lineWidth = clamp(26 / (d - cam), 1.1, 3);
        if (t.k === 'tree') { poly([[e, 0, d], [e, 2.4, d]], false, false); const q = P(e, 3.6, d), r = 1.5 * f / (d - cam); x.beginPath(); x.arc(q[0], q[1], r, 0, 7); x.fill(); x.stroke(); continue; }
        poly([[e, 0, d], [e, t.k === 'temple' ? 3 : t.h, d], [e, t.k === 'temple' ? 3 : t.h, d2], [e, 0, d2]]);
        const h = t.k === 'temple' ? 3 : t.h; poly([[e, 0, d], [e, h, d], [o, h, d], [o, 0, d]]);
        const m = (e + o) / 2, w = Math.abs(o - e) / 2;
        if (t.k === 'house') poly([[e - t.s * 0.4, h, d], [m, h + 1.6, d], [o + t.s * 0.4, h, d]]);
        if (t.k === 'temple') { const pts: [number, number, number][] = []; for (let i = 0; i <= 8; i++) { const k = i / 8; pts.push([m - w * 0.8 * (1 - Math.pow(k, 1.7)), 3 + (t.h - 3) * k, d]); } for (let i = 8; i >= 0; i--) { const k = i / 8; pts.push([m + w * 0.8 * (1 - Math.pow(k, 1.7)), 3 + (t.h - 3) * k, d]); } poly(pts); const flap = still ? 0 : Math.sin(now / 300 + d) * 0.15; x.fillStyle = C.mark; poly([[m, t.h, d], [m, t.h + 1.5, d], [m + 1.3, t.h + 1.1 + flap, d], [m, t.h + 0.7, d]]); x.fillStyle = C.card; }
        if (t.k === 'hospital') { const c = 4.2, a = 0.35, b = 1.05; poly([[m - a, c - b, d], [m + a, c - b, d], [m + a, c - a, d], [m + b, c - a, d], [m + b, c + a, d], [m + a, c + a, d], [m + a, c + b, d], [m - a, c + b, d], [m - a, c + a, d], [m - b, c + a, d], [m - b, c - a, d], [m - a, c - a, d]]); }
        if (t.k === 'shop') poly([[e - t.s * 0.6, 2.6, d - 0.8], [e, 3.4, d], [e, 3.4, d2], [e - t.s * 0.6, 2.6, d2 + 0.4]]);
        poly([[m - 0.7, 0, d], [m - 0.7, 2, d], [m + 0.7, 2, d], [m + 0.7, 0, d]]);
      }
      const g = P(0, 0, cam + 3.1); spot = [g[0], Math.min(H - 14, g[1] - 4)];
      const line = z > 92 ? 'You’re at school. The lab is inside.' : cam > 36 && cam < 48 ? 'The hospital.' : (cam > 6 && cam < 18) || (cam > 22 && cam < 34) ? 'A temple.' : 'Drag to walk to school.'; if (line !== told) { told = line; say.textContent = line; }
    }, dot: () => at(...spot),
  };
};

/** A card for a friend. Draw on it. */
export const card: MakeToy = ({ box, colours }) => {
  const { c, x, fit } = sheet(box, 'A folded card you can draw on'); c.classList.add('road-pad'); const lines: [number, number][][] = []; let on = false, yellow = false; const inks: boolean[] = [];
  const at = (e: PointerEvent): [number, number] => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  c.addEventListener('pointerdown', (e) => { on = true; c.setPointerCapture(e.pointerId); lines.push([at(e)]); inks.push(yellow); }); c.addEventListener('pointermove', (e) => { if (on) lines.at(-1)!.push(at(e)); }); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { on = false; });
  const pen = button('Use yellow', () => { yellow = !yellow; pen.textContent = yellow ? 'Use black' : 'Use yellow'; });
  const flower = () => { for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, p: [number, number][] = []; for (let i = 0; i <= 20; i++) { const t = i / 20 * 2 * Math.PI, r = 0.055; p.push([0.72 + (Math.cos(a) * 0.075 + Math.cos(t) * r * 0.8) * 0.62, 0.42 + Math.sin(a) * 0.12 + Math.sin(t) * r * 1.5]); } lines.push(p); inks.push(k % 2 === 0); } lines.push([[0.72, 0.55], [0.715, 0.7], [0.72, 0.86]]); inks.push(false); };
  box.append(row(pen, button('Draw a flower for me', flower), button('Start again', () => { lines.length = 0; inks.length = 0; })));
  return { frame() { const [W, H] = fit(), C = colours(), m = W * 0.46; x.fillStyle = C.card; x.strokeStyle = C.ink; x.lineWidth = 2; x.beginPath(); x.moveTo(m, 14); x.lineTo(W - 16, 14); x.lineTo(W - 16, H - 14); x.lineTo(m, H - 14); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(m, 14); x.lineTo(m - W * 0.3, 32); x.lineTo(m - W * 0.3, H + 2); x.lineTo(m, H - 14); x.fill(); x.stroke();
    x.save(); x.translate(m - W * 0.15, H * 0.5); x.rotate(-0.07); x.fillStyle = C.ink; x.font = `500 ${Math.min(20, W * 0.05)}px 'Hanken Grotesk Variable', sans-serif`; x.textAlign = 'center'; x.fillText('For my', 0, -6); x.fillText('friend', 0, 18); x.restore();
    if (!lines.length) { x.fillStyle = C.soft; x.font = "400 16px 'Hanken Grotesk Variable', sans-serif"; x.textAlign = 'center'; x.fillText('Draw here', (m + W - 16) / 2, H / 2); }
    x.lineCap = x.lineJoin = 'round'; lines.forEach((l, i) => { x.strokeStyle = inks[i] ? C.mark : C.ink; x.lineWidth = inks[i] ? 7 : 3; x.beginPath(); l.forEach(([a, b], k) => k ? x.lineTo(a * W, b * H) : x.moveTo(a * W, b * H)); if (l.length === 1) x.lineTo(l[0][0] * W + 0.1, l[0][1] * H); x.stroke(); }); } };
};

/** Logo. The dot is the turtle. */
export const logo: MakeToy = ({ box, still, colours }) => {
  const { x, fit, at } = sheet(box, 'What the turtle draws'); let n = 3, a = 120, k = 0, spot: [number, number] = [0, 0];
  const code = el('code'), say = el('p', { 'aria-live': 'polite' }), outs: Record<string, HTMLOutputElement> = {};
  const start = () => { k = 0; outs.Repeat.textContent = String(n); outs.Turn.textContent = String(a); code.textContent = `REPEAT ${n} [ FD 100 RT ${a} ]`; const t = n * a; say.textContent = t === 360 ? (n === 3 ? 'A triangle. Three turns of 120 make a full 360.' : n > 11 ? `Almost a circle. ${n} small turns make 360.` : `Closed. ${n} turns of ${a} make 360.`) : t % 360 === 0 ? 'It went all the way round more than once.' : t < 360 ? `Not closed yet. It has turned ${t} of 360.` : `It went past 360, to ${t}.`; };
  const stepper = (name: 'Repeat' | 'Turn', by: number) => { outs[name] = el('output'); const move = (d: number) => () => { if (name === 'Turn') a = clamp(a + d, 5, 175); else n = clamp(n + d, 1, 36); start(); }; return el('span', { cls: 'road-step' }, name, button('−', move(-by), ''), outs[name], button('+', move(by), '')); };
  const set = (label: string, r: number, t: number) => button(label, () => { n = r; a = t; start(); });
  const s1 = stepper('Repeat', 1), s2 = stepper('Turn', 5); s1.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-label', i ? 'Repeat more' : 'Repeat less')); s2.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-label', i ? 'Turn more' : 'Turn less'));
  box.append(code, row(s1, s2), row(set('Triangle', 3, 120), set('Circle', 18, 20), set('Star', 5, 144)), say); start();
  return {
    frame(_, ms) { k = still ? n : Math.min(n, k + ms / Math.max(70, 1500 / n)); const pts: [number, number][] = [[0, 0]]; let h = -Math.PI / 2 + (n === 3 && a === 120 ? Math.PI / 6 : 0), px = 0, py = 0; for (let i = 0; i < n; i++) { px += Math.cos(h); py += Math.sin(h); pts.push([px, py]); h += a * Math.PI / 180; }
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), [W, H] = fit(), z = Math.min((W - 56) / (x1 - x0 || 1), (H - 56) / (y1 - y0 || 1)), C = colours();
      const P = (p: [number, number]): [number, number] => [W / 2 + (p[0] - (x0 + x1) / 2) * z, H / 2 + (p[1] - (y0 + y1) / 2) * z]; x.strokeStyle = C.ink; x.lineWidth = 2.5; x.lineJoin = x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(pts[0])); const f = Math.floor(k); for (let i = 1; i <= f; i++) x.lineTo(...P(pts[i])); spot = P(pts[f]); if (f < n) { spot = P([mix(pts[f][0], pts[f + 1][0], k - f), mix(pts[f][1], pts[f + 1][1], k - f)]); x.lineTo(...spot); } x.stroke(); },
    dot: () => at(...spot),
  };
};

/** Marquee, across a row of lab computers. */
export const marquee: MakeToy = ({ box, still }) => {
  const lab = el('div', { cls: 'road-lab', 'aria-hidden': 'true' }), runs = [0, 1, 2, 3].map(() => { const s = el('span'); lab.append(el('div', {}, s)); return s; });
  const field = el('input', { type: 'text', maxlength: 40, value: 'HELLO, I AM SAI', 'aria-label': 'Your text', cls: 'road-field' }), code = el('code'); let dir = -1, x = 16;
  const set = () => { runs.forEach((s) => { s.textContent = field.value || ' '; }); code.textContent = `<marquee direction="${dir < 0 ? 'left' : 'right'}">${field.value}</marquee>`; }; field.addEventListener('input', set);
  box.append(lab, field, code, row(button('Turn it round', () => { dir *= -1; set(); }))); set();
  return { frame(_, ms) { const w = runs[0].offsetWidth, all = lab.clientWidth; if (!still) x += dir * ms * 0.13; if (x < -w - 20) x = all + 20; if (x > all + 20) x = -w - 20; runs.forEach((s) => { s.style.transform = `translateX(${x - (s.parentElement as HTMLElement).offsetLeft + lab.offsetLeft}px)`; }); } };
};

/** An invite arrives, and then it's your turn. */
export const invite: MakeToy = ({ box, still, colours }) => {
  const { x, fit, at } = sheet(box, 'People joined by invitations'), say = el('p', { 'aria-live': 'polite' }, 'You’re outside. Everyone inside was invited by someone.'); let open = 0, sent = 0, spot: [number, number] = [0, 0]; const times: number[] = [];
  const b = button('Open the invite', () => { if (!open) { open = performance.now(); b.textContent = 'Invite a friend'; say.textContent = 'You’re in. Now you can invite people too.'; } else { sent = (sent + 1) % 7; times[sent - 1] = performance.now(); say.textContent = sent ? `${sent} ${sent === 1 ? 'friend is' : 'friends are'} in because of you.` : 'Everyone is out again.'; } }, 'btn small'); box.append(say, row(b));
  return { frame(now) { const [W, H] = fit(), C = colours(), me: [number, number] = [W * 0.62, H * 0.55], ring = [...Array(9)].map((_, i): [number, number] => { const a = i / 9 * 6.283; return [W * 0.2 + Math.cos(a) * W * 0.12, H * 0.5 + Math.sin(a) * H * 0.32]; });
    const node = (p: [number, number], on: boolean, r = 9) => { x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.lineWidth = 2; x.strokeStyle = C.ink; x.setLineDash(on ? [] : [3, 4]); x.fillStyle = on ? C.ink : C.card; x.fill(); x.stroke(); x.setLineDash([]); }, link = (p: [number, number], q: [number, number], f: number) => { if (f <= 0) return; x.beginPath(); x.moveTo(...p); x.lineTo(mix(p[0], q[0], f), mix(p[1], q[1], f)); x.strokeStyle = C.ink; x.lineWidth = 1.5; x.stroke(); };
    ring.forEach((p, i) => ring.forEach((q, j) => { if (j > i && (i * 3 + j) % 4 === 0) link(p, q, 1); })); const f = open ? (still ? 1 : ease((now - open) / 900)) : 0; link(ring[0], me, f);
    [...Array(6)].forEach((_, i) => { const a = -1.25 + i * 0.5, q: [number, number] = [me[0] + Math.cos(a) * W * 0.27, me[1] + Math.sin(a) * H * 0.42], g = i < sent ? (still ? 1 : ease((now - (times[i] ?? 0)) / 600)) : 0; link(me, q, g); if (open) node(q, g >= 1, 7); }); ring.forEach((p) => node(p, true)); node(me, false, 13);
    if (f < 1) { const ex = mix(ring[0][0], me[0], f), ey = mix(ring[0][1], me[1], f); x.fillStyle = C.card; x.strokeStyle = C.ink; x.lineWidth = 2; x.fillRect(ex + 14, ey - 26, 34, 23); x.strokeRect(ex + 14, ey - 26, 34, 23); x.beginPath(); x.moveTo(ex + 14, ey - 26); x.lineTo(ex + 31, ey - 13); x.lineTo(ex + 48, ey - 26); x.stroke(); }
    x.fillStyle = C.ink; x.font = "600 15px 'Hanken Grotesk Variable', sans-serif"; x.textAlign = 'center'; x.fillText('You', me[0], me[1] + 33); spot = me; }, dot: () => at(...spot) };
};

/** A page you can change. */
export const themes: MakeToy = ({ box }) => {
  let hue = 205, pattern = 0; const names = ['Dots', 'Stripes', 'Checks'], page = el('div', { cls: 'road-page' }, el('i', { 'aria-hidden': 'true' }), el('div', {}, el('b', {}, 'My page'), el('p', {}, 'Welcome! I changed the theme again.'))), code = el('code'), slide = el('input', { type: 'range', min: 0, max: 359, value: hue, 'aria-label': 'Colour', cls: 'road-range' });
  const set = () => { page.style.setProperty('--hue', String(hue)); page.dataset.pattern = names[pattern]; code.textContent = `--colour: hsl(${hue} 70% 34%)`; }; slide.addEventListener('input', () => { hue = +slide.value; set(); });
  box.append(page, slide, code, row(...names.map((n, i) => button(n, () => { pattern = i; set(); })))); set(); return {};
};

/** Visual Basic: move the button, and the code follows. */
export const form: MakeToy = ({ box }) => {
  const b = el('button', { type: 'button', cls: 'road-vb-button' }, 'Hello'), pad = el('div', { cls: 'road-vb' }, el('span', {}, 'Form1'), b), code = el('code', { 'aria-live': 'polite' }), say = el('p', {}, 'Drag the button, or use the arrow keys. What you see is what you get.'); let x = 30, y = 40;
  const set = () => { const w = pad.clientWidth - b.offsetWidth - 6, h = pad.clientHeight - b.offsetHeight - 6; x = clamp(x, 6, Math.max(6, w)); y = clamp(y, 34, Math.max(34, h)); b.style.transform = `translate(${x}px, ${y}px)`; code.textContent = `Command1.Left = ${Math.round(x)}   Command1.Top = ${Math.round(y - 28)}`; }; let from: null | [number, number] = null;
  b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); from = [e.clientX - x, e.clientY - y]; }); b.addEventListener('pointermove', (e) => { if (from) { x = e.clientX - from[0]; y = e.clientY - from[1]; set(); } }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { from = null; });
  b.addEventListener('keydown', (e) => { const d = ({ ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] } as Record<string, number[]>)[e.key]; if (d) { e.preventDefault(); x += d[0]; y += d[1]; set(); } });
  box.append(pad, code, say); requestAnimationFrame(set); return {};
};

/** A group moving together, and one that goes its own way. */
export const flock: MakeToy = ({ box, still, colours }) => {
  const { x, fit, at } = sheet(box, 'A group moving together, and one yellow dot going its own way'), all = [...Array(90)].map(() => ({ x: Math.random(), y: Math.random() })), me = { x: 0.5, y: 0.5 }; let hold = false, m = 0, spot: [number, number] = [0, 0];
  const b = el('button', { type: 'button', cls: 'btn small', 'aria-pressed': 'false' }, 'Hold to blend in'), set = (v: boolean) => { hold = v; b.setAttribute('aria-pressed', String(v)); b.textContent = v ? 'Let go to be me' : 'Hold to blend in'; }; b.style.touchAction = 'none'; b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); set(true); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => set(false)); b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); set(!hold); } }); box.append(row(b));
  return { frame(now, ms) { const [W, H] = fit(), C = colours(), T = now / 1000, dir = Math.sin(T * 0.35) * 0.7; m += ((hold ? 1 : 0) - m) * (still ? 1 : 0.06); const go = (o: { x: number; y: number }, a: number, v: number) => { if (!still) { o.x += Math.cos(a) * v * ms; o.y += Math.sin(a) * v * ms * W / H; } o.x = (o.x + 1.04) % 1.04; o.y = (o.y + 1.08) % 1.08; }, bird = (a: number, b2: number, t: number) => { x.save(); x.translate(a, b2); x.rotate(t); x.beginPath(); x.moveTo(8, 0); x.lineTo(-5, -4.5); x.lineTo(-5, 4.5); x.fill(); x.restore(); };
    x.fillStyle = C.soft; all.forEach((o, i) => { const a = dir + Math.sin(o.x * 5 + T * 0.6 + i) * 0.16; go(o, a, 0.00011); bird(o.x * W, o.y * H, a); }); const own = T * 1.1 + Math.sin(T * 1.7) * 1.6; go(me, Math.atan2(mix(Math.sin(own), Math.sin(dir), m), mix(Math.cos(own), Math.cos(dir), m)), mix(0.00022, 0.00011, m)); me.x = clamp(me.x, 0.05, 0.95); me.y = clamp(me.y, 0.09, 0.91); if (m > 0.4) { x.globalAlpha = m; bird(me.x * W, me.y * H, dir); x.globalAlpha = 1; } spot = [me.x * W, me.y * H]; }, dot: () => m > 0.6 ? null : at(...spot) };
};
