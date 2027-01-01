import { breathe } from '@/lib/turns';
import { soften } from './soften';
import { from, isDark, laid, mix, onLay, type Material } from './materials';
import { flour } from './flour';
import { painter } from './painter';
export { warm } from './painter';

/* The floor of the site. By default it is stone: a hand leaves a trail of flour, and the lamp picks out its grain.
   Other materials answer in their own way. Paper has a nap, like suede, that leans the way you move.
   Pressing with a mouse leaves a turmeric fingerprint. A tap lets a pinch of flour fall. Words you select stay marked.
   Under text the fibres are short, so the words always read first. Nothing runs while nobody moves. */

/** A step of the path. q marks one made by reading, which is remembered but leaves nothing on the floor. */
export type Point = { x: number; y: number; s: number; t: number; q?: number };
/** A print. When p is below 0 it is a rest: the dot left in the margin where someone stopped to read, and rx is where they were. */
export type Print = { x: number; y: number; a: number; p: number; t: number; rx?: number };
export type Mark = { x: number; y: number; w: number; h: number; t: number };
export type Sheet = { pts: Point[]; prints: Print[]; marks: Mark[]; w: number; h: number };
export type Ground = { sheet: () => Sheet; smooth: () => void; read: (x: number, y: number) => void; rest: (x: number, y: number, rx: number) => void; lamp: (x: number, y: number) => void; onChange: (f: () => void) => () => void; end: () => void };

const PRINTS = 16, SHOWN = 5, MAX_POINTS = 2400, REACH = 27;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Lays the paper under the page. Returns null where WebGL 2 is missing: the plain page is the fallback. */
export async function layGround(canvas: HTMLCanvasElement, key: string): Promise<Ground | null> {
  const paint = painter(canvas); if (!paint) return null;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), night = matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement, store = `ground:${key}`, listeners = new Set<() => void>(), stop = new AbortController();
  const on = (t: EventTarget, type: string, f: (e: any) => void, passive = true) => t.addEventListener(type, f, { passive, signal: stop.signal });

  // The sheet covers the whole page at a coarse grain: lean x, lean y, pigment, words
  let W = 0, H = 0, cols = 1, rows = 1, cell = 5, nap = new Float32Array(4), fresh = new Float32Array(1), out = new Float32Array(4);
  const glow = { x: -9999, y: -9999 };
  // The surface now, the one before it, and how far the new one has spread
  let under: Material = mix(laid()), over = under; const wave = { x: 0, y: 0, r: 1e4, from: 0 };
  const unlay = onLay(() => { const next = mix(laid()); if (wave.r < 9000) { paint.settle(); under = over; } over = next; if (still.matches) { under = over; paint.move(top, over); everything(); return; } paint.spread(over); wave.x = from.x + scrollX; wave.y = from.y + scrollY; wave.r = 1; wave.from = performance.now(); wake(); });
  // The hand, and what it lets fall
  const wordy = (x: number, y: number) => { const i = Math.floor(x / cell), j = Math.floor(y / cell); return i < 0 || j < 0 || i >= cols || j >= rows ? 1 : nap[(j * cols + i) * 4 + 3]; };
  const powder = flour(wordy), t0 = performance.now(), clock = () => (performance.now() - t0) / 1000; let then = 0, down_ = false, loose = true, later: ReturnType<typeof setTimeout> | undefined;
  // Late frames, one after another, mean this device can't keep up. The floor then draws fewer pixels, and never asks for them back.
  let ahead: ReturnType<typeof setTimeout> | undefined;
  let budget = 1, drawn = 0, slow = 0, ready = false;
  // The first time, it is laid in strips: what is on screen, then the rest, one each frame
  let strips: [number, number][] = [], laying = true, clean = true, seen = false;
  let top = 0, tall = 0, dpr = 1, frame = 0, live = true, open = false;
  let pts: Point[] = [], prints: Print[] = [], marks: Mark[] = [];
  const none = () => ({ x0: 1e9, y0: 1e9, x1: -1, y1: -1 });
  let dirty = none(), hot = none(); // in cells
  const grow = (r: typeof dirty, x0: number, y0: number, x1: number, y1: number) => { r.x0 = Math.min(r.x0, x0); r.y0 = Math.min(r.y0, y0); r.x1 = Math.max(r.x1, x1); r.y1 = Math.max(r.y1, y1); };
  const everything = () => { dirty = { x0: 0, y0: 0, x1: cols - 1, y1: rows - 1 }; wake(); };
  const wake = () => { if (!frame && live && open) frame = requestAnimationFrame(draw); };

  function brush(x: number, y: number, dx: number, dy: number, force: number, warm: number) {
    const cx = x / cell - 0.5, cy = y / cell - 0.5, r = REACH / cell, x0 = Math.max(0, Math.ceil(cx - r)), x1 = Math.min(cols - 1, Math.floor(cx + r)), y0 = Math.max(0, Math.ceil(cy - r)), y1 = Math.min(rows - 1, Math.floor(cy + r));
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const u = (i - cx) / r, v = (j - cy) / r, d = u * u + v * v; if (d >= 1) continue;
      const k = (1 - d) * (1 - d) * force, n = j * cols + i, m = n * 4;
      // Fibres follow the hand, and part a little to each side of it
      nap[m] += (dx + u * 0.35 - nap[m]) * k; nap[m + 1] += (dy + v * 0.35 - nap[m + 1]) * k;
      fresh[n] = Math.max(fresh[n], k * warm);
    }
    if (x1 >= x0 && y1 >= y0) { grow(dirty, x0, y0, x1, y1); if (warm) grow(hot, x0, y0, x1, y1); }
  }
  function sweep(a: { x: number; y: number }, b: { x: number; y: number }, warm: number) {
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy); if (l < 0.5) return;
    const n = Math.max(1, Math.ceil(l / 7)); for (let i = 1; i <= n; i++) brush(a.x + dx * i / n, a.y + dy * i / n, dx / l, dy / l, 0.42, warm);
  }
  function stain(m: Mark) {
    const x0 = Math.max(0, Math.floor(m.x / cell)), x1 = Math.min(cols - 1, Math.ceil((m.x + m.w) / cell)), y0 = Math.max(0, Math.floor(m.y / cell)), y1 = Math.min(rows - 1, Math.ceil((m.y + m.h) / cell));
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const cx = clamp(Math.min((i + 1) * cell, m.x + m.w) - Math.max(i * cell, m.x), 0, cell) / cell, cy = clamp(Math.min((j + 1) * cell, m.y + m.h) - Math.max(j * cell, m.y), 0, cell) / cell, k = (j * cols + i) * 4 + 2;
      nap[k] = Math.max(nap[k], cx * cy);
    }
    grow(dirty, x0, y0, x1, y1);
  }
  /** Where the words and pictures are, softened at the edges. */
  function* readWords(): Generator<void, Float32Array> {
    let box = canvas.parentElement!.getBoundingClientRect(), a = new Float32Array(cols * rows), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), r = document.createRange();
    const cover = (b: DOMRect, pad: number) => {
      if (b.width < 4 || b.height < 4) return; const x = b.left - box.left, y = b.top - box.top;
      for (let j = Math.max(0, Math.floor((y - pad) / cell)); j <= Math.min(rows - 1, (y + b.height + pad) / cell); j++) for (let i = Math.max(0, Math.floor((x - pad) / cell)); i <= Math.min(cols - 1, (x + b.width + pad) / cell); i++) a[j * cols + i] = 1;
    };
    let until = performance.now() + 8;
    while (walk.nextNode()) { if (performance.now() > until) { yield; box = canvas.parentElement!.getBoundingClientRect(); until = performance.now() + 8; } const t = walk.currentNode as Text; if (!t.data.trim() || t.parentElement?.closest('script, style, noscript, dialog:not([open]), .visually-hidden')) continue; r.selectNodeContents(t); for (const b of r.getClientRects()) cover(b, 4); }
    for (const e of document.querySelectorAll('main canvas, main svg, main img')) cover(e.getBoundingClientRect(), 0);
    return a;
  }

  /** Cut the sheet to the page, then lay every saved mark back on it. It stops between steps, so the first time it can let the page answer. */
  function* cutting() {
    const box = document.body.getBoundingClientRect(), w = Math.round(root.clientWidth), h = Math.round(Math.max(box.height, innerHeight));
    if (W && (w !== W || h !== H)) {
      const fx = w / W, fy = w === W ? 1 : h / H; // text reflows when the width changes, so its highlights can't follow
      pts = pts.map((p) => ({ ...p, x: p.x * fx, y: p.y * fy })); prints = prints.map((p) => ({ ...p, x: p.x * fx, y: p.y * fy })); if (w !== W) marks = [];
    }
    W = w; H = h; cell = Math.max(5, H / 3900); cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
    nap = new Float32Array(cols * rows * 4); out = new Float32Array(nap.length); fresh = new Float32Array(cols * rows); hot = none();
    powder.clear(); for (let i = 1; i < pts.length; i++) if (pts[i].s === pts[i - 1].s) { sweep(pts[i - 1], pts[i], 0); if (!pts[i].q) powder.old(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y, over.dust); }
    marks.forEach(stain); yield; const words = yield* readWords(); yield; const soft = yield* soften(words, cols, rows); for (let n = 0; n < soft.length; n++) nap[n * 4 + 3] = soft[n]; yield;
    paint!.sheet(cols, rows); open = true; size();
  }
  const cut = () => { for (const _ of cutting()); };
  /** How many real pixels it is drawn with. The flour stays where it is. */
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 1.5) * budget; tall = Math.min(H, Math.ceil(innerHeight * 2));
    paint!.fit(Math.round(W * dpr), Math.round(tall * dpr), dpr); wave.r = 1e4; under = over; canvas.style.width = `${W}px`; canvas.style.height = `${tall}px`;
    top = -1; ready = false; loose = true; place(); everything();
  }
  /** The canvas scrolls with the page. It only moves when its edge comes near, so the grain never swims under the words. */
  function place() {
    if (!open) return;
    const y = scrollY, near = innerHeight * 0.15;
    if (top >= 0 && (y - near >= top || top <= 0) && (y + innerHeight + near <= top + tall || top + tall >= H)) return;
    top = Math.round(clamp(y - (tall - innerHeight) / 2, 0, Math.max(0, H - tall))); canvas.style.transform = `translateY(${top}px)`; if (wave.r < 9000) { wave.r = 1e4; under = over; paint!.settle(); } 
    if (!laying) { paint!.move(top, over); everything(); return; }
    const n = 12, h = Math.ceil(canvas.height / n), eye = (y + innerHeight * 0.4 - top) * dpr; strips = Array.from({ length: n }, (_, i): [number, number] => [i * h, Math.min(canvas.height, (i + 1) * h)]).filter(([a, b]) => b > a).sort((a, b) => Math.abs(a[0] + h / 2 - eye) - Math.abs(b[0] + h / 2 - eye)); clean = true; seen = false; dirty = none(); wake();
  }

  function draw() {
    frame = 0; if (!live) return; if (paint!.busy()) return wake();
    // The second strip shows how fast this device is, before most of the work is done
    if (laying && strips.length === 10 && budget === 1 && performance.now() - drawn > 45) { budget = 0.5; return size(); }
    const now = clock(), dt = Math.min(0.05, now - then), grip = over.grip; then = now; const gap = performance.now() - drawn; drawn = performance.now(); if (strips.length) { const quick = strips.length < 11, sure = (r: [number, number]) => top + r[1] / dpr > scrollY && top + r[0] / dpr < scrollY + innerHeight;
      // Two strips to learn how quick this device is, then all that can be seen, then the rest
      let [a, b] = strips.shift()!; if (quick) { const next = strips.filter(sure), take = next.length ? next : strips; for (const [x, y] of take) { a = Math.min(a, x); b = Math.max(b, y); } strips = strips.filter((r) => !take.includes(r)); }
      seen = !strips.some(sure); paint!.strip(top, over, a, b, clean); clean = false; dirty = none(); grow(dirty, 0, Math.max(0, Math.floor((top + a / dpr) / cell) - 1), cols - 1, Math.min(rows - 1, Math.ceil((top + b / dpr) / cell) + 1)); if (!strips.length) { laying = false; slow = 0; clearTimeout(ahead); ahead = setTimeout(() => { if (live) paint!.prepare(over, isDark()); }, 2500); } } else if (gap < 400) { slow = gap > 30 ? slow + 1 : Math.max(0, slow - 1); if (slow > 9 && budget > 0.5) { budget = Math.max(0.5, budget * 0.72); slow = 0; size(); } }
    if (wave.r < 9000) { const t = (performance.now() - wave.from) / 1300; wave.r = t >= 1 ? 1e4 : 60 + 2700 * t * t * (1.6 - .6 * t); if (t >= 1) { under = over; paint!.settle(); dirty = { x0: 0, y0: 0, x1: cols - 1, y1: rows - 1 }; } else grow(dirty, 0, Math.max(0, Math.floor(scrollY / cell)), cols - 1, Math.min(rows - 1, Math.ceil((scrollY + innerHeight) / cell))); }
    if (hot.x1 >= hot.x0) {
      const next = none(), r = hot; grow(dirty, r.x0, r.y0, r.x1, r.y1);
      for (let j = r.y0; j <= r.y1; j++) for (let i = r.x0; i <= r.x1; i++) { const n = j * cols + i; if (!fresh[n]) continue; fresh[n] = still.matches || fresh[n] < 0.012 ? 0 : fresh[n] * 0.965; if (fresh[n]) grow(next, i, j, i, j); } hot = next;
    }
    const moving = !still.matches && powder.step(dt, now, over.dust, grip, down_), turn = glide(), stirred = powder.stir(now, loose); loose = false; if (stirred) grow(dirty, Math.floor(stirred.x0 / cell), Math.floor(stirred.y0 / cell), Math.ceil(stirred.x1 / cell), Math.ceil(stirred.y1 / cell));
    if (dirty.x1 >= dirty.x0) {
      const x0 = Math.max(0, dirty.x0), x1 = Math.min(cols - 1, dirty.x1), y0 = Math.max(0, dirty.y0), y1 = Math.min(rows - 1, dirty.y1); dirty = none();
      if (over.nap > 0.01 || under.nap > 0.01 || !ready || laying || y1 - y0 > 300) { for (let j = y0; j <= y1; j++) for (let i = 0; i < cols; i++) { const n = j * cols + i, m = n * 4, k = 0.6 + Math.min(0.5, fresh[n] * 1.3); out[m] = nap[m] * k; out[m + 1] = nap[m + 1] * k; out[m + 2] = nap[m + 2]; out[m + 3] = nap[m + 3]; } if (y1 >= y0) paint!.patch(cols, y0, y1 - y0 + 1, out.subarray(y0 * cols * 4, (y1 + 1) * cols * 4)); }
      const px = (v: number) => Math.round(v * cell * dpr), sx = Math.max(0, px(x0 - 2)), ex = Math.min(canvas.width, px(x1 + 3)), sy = Math.max(0, Math.round(((y0 - 2) * cell - top) * dpr)), ey = Math.min(canvas.height, Math.round(((y1 + 3) * cell - top) * dpr));
      if (ex > sx && ey > sy) {
        const near = prints.filter((p) => p.p >= 0 && p.y > top - 40 && p.y < top + tall + 40).slice(-SHOWN), flat = new Float32Array(PRINTS * 4), box: [number, number, number, number] = [sx, canvas.height - ey, ex - sx, ey - sy]; near.forEach((p, i) => flat.set([p.x, p.y, p.a, p.p], i * 4));
        if (stirred || !ready || laying || y1 - y0 > 100) paint!.grains(powder.data, powder.count, now, grip, box);
        paint!.light({ cell, cols, rows, dark: isDark(), lamp: [glow.x, glow.y], power: 1 - 0.78 * clamp(wordy(glow.x, glow.y) * 1.8, 0, 1), wave: [wave.x, wave.y, wave.r], under, over, prints: flat, count: near.length }, box); paint!.mark(); ready = true;
      }
    }
    if (strips.length) wake(); if (seen) canvas.dataset.laid = '';
    if (moving || turn || powder.sliding(now) || hot.x1 >= hot.x0 || wave.r < 9000) wake(); else if (powder.fading(now) && !later) later = setTimeout(() => { later = undefined; loose = true; wake(); }, 150);
  }
  /* The lamp moves by itself only to arrive, or to follow a thumb. A hand on the page always wins. */
  const coarse = matchMedia('(pointer: coarse)'), trip = { x: 0, y: 0, tx: 0, ty: 0, from: 0, long: 0 };
  const shine = (x: number, y: number) => { const R = 445; for (const q of [{ ...glow }, { x, y }]) if (q.x > -R) grow(dirty, Math.max(0, Math.floor((q.x - R) / cell)), Math.max(0, Math.floor((q.y - R) / cell)), Math.min(cols - 1, Math.ceil((q.x + R) / cell)), Math.min(rows - 1, Math.ceil((q.y + R) / cell))); glow.x = x; glow.y = y; };
  const send = (x: number, y: number, long: number) => { if (still.matches) { shine(x, y); wake(); return; } Object.assign(trip, { x: glow.x < -900 ? x - 700 : glow.x, y: glow.x < -900 ? y - 60 : glow.y, tx: x, ty: y, from: performance.now(), long }); wake(); };
  const glide = () => { if (!trip.long) return false; const k = clamp((performance.now() - trip.from) / trip.long, 0, 1), e = 1 - (1 - k) ** 3; shine(trip.x + (trip.tx - trip.x) * e, trip.y + (trip.ty - trip.y) * e); if (k >= 1) trip.long = 0; return k < 1; };

  /* The hand */
  let last: Point | null = null, stroke = 0, saving: ReturnType<typeof setTimeout>, down = 0;
  const changed = () => { listeners.forEach((f) => f()); clearTimeout(saving); saving = setTimeout(save, 700); };
  const save = () => { try { if (pts.length + prints.length + marks.length) localStorage.setItem(store, JSON.stringify({ w: W, h: H, pts: pts.map((p) => [Math.round(p.x), Math.round(p.y), p.s, Math.round(p.t), p.q ?? 0]), prints, marks })); else localStorage.removeItem(store); } catch { /* private mode: the paper just forgets */ } };
  const touch = (x: number, y: number, rest = 320, quiet = false) => {
    const t = Date.now(); y = clamp(y, 0, H);
    if (!last || t - last.t > rest) { last = { x, y, s: ++stroke, t }; pts.push(last); return; }
    if (Math.hypot(x - last.x, y - last.y) < 9) return;
    const p: Point = { x, y, s: last.s, t, ...(quiet ? { q: 1 } : {}) }; if (!quiet || over.nap > 0.01) sweep(last, p, over.nap > 0.01 && !quiet ? 1 : 0); pts.push(p); last = p; if (pts.length > MAX_POINTS) pts.splice(0, 400); if (!quiet || over.nap > 0.01) wake(); changed();
  };
  let handAt = 0; const add = (p: Print) => { prints.push(p); if (prints.length > 60) prints.shift(); const c = p.x / cell, r = p.y / cell; grow(dirty, Math.max(0, Math.floor(c - 9)), Math.max(0, Math.floor(r - 9)), Math.min(cols - 1, Math.ceil(c + 9)), Math.min(rows - 1, Math.ceil(r + 9))); wake(); changed(); };
  on(window, 'pointermove', (e: PointerEvent) => {
    if (e.pointerType === 'touch') return; // a thumb that moves is scrolling, whichever way it curves
    handAt = performance.now(); trip.long = coarse.matches ? trip.long : 0; touch(e.pageX, e.pageY); if (!still.matches) { powder.to(e.pageX, e.pageY); wake(); }
  });
  on(window, 'pointerdown', (e: PointerEvent) => { down = performance.now(); if (e.pointerType === 'touch') powder.lift(); else down_ = e.button === 0; });
  for (const t of ['pointerup', 'pointercancel', 'blur']) on(window, t, () => { down_ = false; });
  on(document.documentElement, 'mouseleave', () => powder.lift());
  /** Bare paper takes a print. Links, controls and cards don't. */
  const bare = (e: Element | null) => { if (!e || e.closest('a, button, input, textarea, select, label, summary, dialog, [role=button], [tabindex]:not([tabindex="-1"])')) return false; for (let n: Element | null = e; n && n !== document.body; n = n.parentElement) if (!/^(rgba\(0, 0, 0, 0\)|transparent)$/.test(getComputedStyle(n).backgroundColor)) return false; return true; };
  on(document, 'click', (e: MouseEvent) => {
    if (e.button || e.defaultPrevented || !(getSelection()?.isCollapsed ?? true) || !bare(e.target as Element)) return;
    if ((e as PointerEvent).pointerType === 'touch') { if (!still.matches && wordy(e.pageX, e.pageY) < 0.3) { powder.pinch(e.pageX, e.pageY, clock(), over.dust, over.grip); send(e.pageX + 70, e.pageY - 90, 420); } return; }
    const p = { x: e.pageX, y: e.pageY, a: (Math.random() - 0.5) * 1.3, p: clamp((performance.now() - down) / 600, 0.15, 1), t: Date.now() };
    if (!still.matches) powder.press(p.x, p.y, clock(), over.grip); add(p);
    try { navigator.vibrate?.(8); } catch { /* not every phone */ }
  });
  /** Words someone selects stay marked, as a highlighter would leave them. */
  const keepSelection = () => {
    const s = getSelection(); if (!s || s.isCollapsed || !s.rangeCount || s.toString().trim().length < 2) return;
    const main = document.getElementById('main'), range = s.getRangeAt(0); if (!main?.contains(range.commonAncestorContainer) || !bare(range.startContainer.parentElement)) return;
    const seen = new Set<string>();
    for (const b of [...range.getClientRects()].slice(0, 40)) {
      if (b.width < 3 || b.width > W * 0.96 || b.height > 130) continue; const m = { x: Math.round(b.left + scrollX) - 2, y: Math.round(b.top + scrollY + b.height * 0.1), w: Math.round(b.width) + 4, h: Math.round(b.height * 0.82), t: Date.now() }, id = `${m.x},${m.y},${m.w}`;
      if (seen.has(id) || marks.some((k) => k.x === m.x && k.y === m.y && k.w === m.w)) continue; seen.add(id); marks.push(m); stain(m);
    }
    if (marks.length > 120) marks.splice(0, marks.length - 120); wake(); changed();
  };
  on(document, 'pointerup', () => setTimeout(keepSelection, 0)); on(document, 'keyup', (e: KeyboardEvent) => { if (e.shiftKey || e.key === 'Shift') keepSelection(); });
  let fit: ReturnType<typeof setTimeout>; const refit = () => { clearTimeout(fit); fit = setTimeout(() => { if (!live) return; if (open) cut(); else refit(); }, 180); };
  // Under a thumb nothing is drawn while the page moves. The still picture of the stone is there until it rests.
  let rest: ReturnType<typeof setTimeout>; const plain = () => { const l = laid(); return coarse.matches && l.a === 'stone' && !l.b; };
  on(window, 'scroll', () => { powder.lift(); if (!plain()) return place(); clearTimeout(rest); rest = setTimeout(() => { if (live) place(); }, 130); });
  // A phone's address bar comes and goes as people scroll. The floor is taller than the screen, so that changes nothing.
  on(window, 'resize', () => { if (open && root.clientWidth === W && tall >= Math.min(H, innerHeight * 1.5) && Math.abs(document.body.getBoundingClientRect().height - H) < 3) place(); else refit(); }); on(window, 'pagehide', save);
  on(canvas, 'webglcontextlost', () => { canvas.hidden = true; live = false; });
  on(night, 'change', everything); const theme = new MutationObserver(everything); theme.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  const length = new ResizeObserver(() => { if (Math.abs(document.body.getBoundingClientRect().height - H) > 2 && H) refit(); }); length.observe(document.body);

  try {
    const d = JSON.parse(localStorage.getItem(store) || 'null');
    if (d && Math.abs(d.w - root.clientWidth) < 3) { pts = d.pts.map(([x, y, s, t, q]: number[]) => ({ x, y, s, t, ...(q ? { q } : {}) })); prints = d.prints; marks = d.marks; stroke = pts.reduce((m, p) => Math.max(m, p.s), 0); }
  } catch { pts = []; prints = []; marks = []; }
  for (const _ of cutting()) await breathe();
  if (document.fonts?.status === 'loading') document.fonts.ready.then(refit);

  // It begins with the light coming in from the side
  send(W * 0.42, scrollY + innerHeight * 0.3, 1700);
  return {
    sheet: () => ({ pts, prints, marks, w: W, h: H }),
    smooth: () => { pts = []; prints = []; marks = []; last = null; cut(); save(); listeners.forEach((f) => f()); },
    // Reading leaves a trail too, so a thumb or a keyboard draws as well as a mouse. A hand on the page always wins.
    read: (x, y) => { if (performance.now() - handAt > 500) touch(x, y, 1400, true); },
    rest: (x, y, rx) => add({ x, y, rx, a: 0, p: -1, t: Date.now() }),
    lamp: (x, y) => { if (coarse.matches || !handAt || Math.hypot(x - glow.x, y - glow.y) < 1) return; trip.long = 0; shine(x, y); wake(); },
    onChange: (f) => { listeners.add(f); return () => { listeners.delete(f); }; },
    end: () => { save(); unlay(); live = false; stop.abort(); theme.disconnect(); length.disconnect(); clearTimeout(saving); clearTimeout(fit); clearTimeout(rest); cancelAnimationFrame(frame); clearTimeout(later); clearTimeout(ahead); paint.end(); },
  };
}
