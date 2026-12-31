import { from, isDark, laid, mix, onLay, type Material } from './materials';

/* The floor of the site. By default it is stone: a hand leaves a trail of flour, and the lamp picks out its grain.
   Other materials answer in their own way. Paper has a nap, like suede, that leans the way you move.
   Pressing leaves a turmeric fingerprint, and words you select stay marked.
   Under text the fibres are short, so the words always read first. Nothing runs while nobody moves. */

export type Point = { x: number; y: number; s: number; t: number };
/** A print. When p is below 0 it is a rest: the dot left in the margin where someone stopped to read, and rx is where they were. */
export type Print = { x: number; y: number; a: number; p: number; t: number; rx?: number };
export type Mark = { x: number; y: number; w: number; h: number; t: number };
export type Sheet = { pts: Point[]; prints: Print[]; marks: Mark[]; w: number; h: number };
export type Ground = { sheet: () => Sheet; smooth: () => void; read: (x: number, y: number) => void; rest: (x: number, y: number, rx: number) => void; lamp: (x: number, y: number) => void; onChange: (f: () => void) => () => void; end: () => void };

const PRINTS = 16, MAX_POINTS = 2400, REACH = 27;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D T; uniform vec2 size; uniform float cell, dpr, top, height; uniform bool dark; uniform vec2 lamp; uniform vec3 wave;
uniform vec3 baseA, baseB; uniform vec4 wovenA, wovenB; uniform vec3 madeA, madeB;
uniform vec4 prints[${PRINTS}]; uniform int count; out vec4 o;
float hash(vec2 p) { p = mod(p, 512.); p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
// The height of the surface: stone is uneven, cloth goes over and under, brass is scratched one way
float high(vec2 p, vec4 w) {
  float h = 0.;
  if (w.z > .01) h += w.z * (vn(p * .16) * 1.5 + vn(p * .55) * .7);
  if (w.y > .01) { vec2 t = p * .7854, c = floor(p / 4.); float over = mod(c.x + c.y, 2.); h += w.y * (over < .5 ? abs(sin(t.x)) * (.75 + .5 * hash(vec2(c.x, 3.))) : abs(sin(t.y)) * (.75 + .5 * hash(vec2(7., c.y)))) * .8; }
  if (w.w > .01) h += w.w * vn(vec2(p.x * .012, p.y * 1.15)) * .75;
  return h;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, height - gl_FragCoord.y) / dpr + vec2(0, top);
  vec4 c = texture(T, p / cell / size);
  // A new surface spreads from the finger, with a line of flour at its edge
  float gone = length(p - wave.xy) + (vn(p * .03) - .5) * 60., k = 1. - smoothstep(wave.z - 26., wave.z, gone), rim = wave.z > 0. && wave.z < 9000. ? smoothstep(34., 0., abs(gone - wave.z + 12.)) : 0.;
  vec3 base = mix(baseA, baseB, k), made = mix(madeA, madeB, k); vec4 woven = mix(wovenA, wovenB, k);
  float words = c.w, open = 1. - .76 * words, nap = woven.x;
  // One lamp in the hand, and the room further away
  vec2 to = lamp - p; float close = exp(-dot(to, to) / 90000.); vec2 way = normalize(mix(vec2(-.62, -.78), to / (length(to) + 30.), close * .92));
  float day = dark ? 0. : 1.; vec3 col = base;
  if (nap > .01) {
    // At rest the nap falls slightly unevenly, as paper does. Fibres are noise stretched along the way they lean.
    vec2 lean = c.xy + (vec2(vn(p / 210.), vn(p / 190. + 40.)) - .5) * .3, dir = normalize(lean + vec2(.05, .16)); float l = min(1., length(lean)), fibre = 0.;
    for (int i = -2; i < 3; i++) fibre += vn((p + dir * float(i) * 1.9) * .95) - .5; fibre /= 5.; float shade = dot(lean, way) * (1. + close * .85);
    col += nap * open * (dark ? (shade * .05 + abs(shade) * .018 + fibre * (.035 + .05 * l)) * vec3(1., 1.02, 1.08) : ((shade > 0. ? shade * .028 : shade * .105) + fibre * (.05 + .075 * l)) * vec3(1., 1., .97));
  }
  // Relief: the slope of the surface, lit from the side
  float h0 = high(p, woven); vec2 slope = vec2(high(p + vec2(1, 0), woven) - h0, high(p + vec2(0, 1), woven) - h0); float side = -dot(slope, way) * (.25 + .75 * smoothstep(20., 230., length(to)));
  col += side * open * (dark ? base * (.2 + close * 1.25) + close * .03 : vec3(.026 + close * .05));
  float fleck = hash(floor(p * 1.5)); col += made.x * open * (dark ? (fleck > .996 ? .03 + close * .17 : fleck < .02 ? -.012 : 0.) : (fleck > .994 ? -.06 : 0.));
  col += made.x * (vn(p / 160.) - .5) * open * (dark ? .016 : -.016);
  // Polish: a streak where the lamp meets it
  float streak = woven.w > .1 ? exp(-pow(to.y / 260., 2.)) * (.55 + .45 * vn(vec2(p.x * .004, p.y * .5))) * exp(-abs(to.x) / 620.) : 0.;
  col += made.y * open * (close * close + streak * .8) * (.6 + side) * (dark ? vec3(.085, .078, .062) : vec3(.022, .014, -.012));
  col += dark ? close * vec3(.036, .031, .021) : close * vec3(.016, .008, -.012);
  // Where the hand has been, it leaves flour: more where it is fresh
  float been = min(1., length(c.xy)); if (made.z > .01) { float much = smoothstep(.04, .95, been) * made.z, drift = vn(p * .09) * .55 + vn(p * .31) * .45, body = much * smoothstep(.22, .85, drift + much * .25), g = hash(floor(p * 1.7) + 9.), on = body * step(1. - body * .62, g); vec3 flour = dark ? vec3(.86, .84, .79) : vec3(.63, .58, .49); col = mix(col, flour * (.8 + .3 * hash(floor(p * 1.7) + 2.)), (on * .5 + body * .13) * open * open); }
  col = mix(col, dark ? vec3(.93, .91, .86) : vec3(.62, .57, .47), rim * step(.45, hash(floor(p) + 5.)) * open);
  vec3 haldi = dark ? vec3(.29, .23, .045) : vec3(1., .847, .30), thumb = dark ? vec3(.86, .68, .18) : vec3(.95, .73, .12);
  // Selected words: dry pigment, thin at the edges
  float grain = vn(p * .8) * .6 + vn(p * vec2(.09, .5)) * .4;
  float st = smoothstep(.18, .62, c.z * (.72 + .5 * grain)) * (dark ? .8 : .82);
  float pr = 0.;
  // Fingerprints: ridges around a slightly off-centre core
  for (int i = 0; i < count; i++) {
    vec2 d = p - prints[i].xy; if (abs(d.x) > 40. || abs(d.y) > 40.) continue;
    if (prints[i].w < 0.) { pr = max(pr, (1. - smoothstep(3.6, 5.4, length(d) + (vn(p * .9) - .5) * 2.6)) * (.8 + .2 * vn(p * 1.7))); continue; }
    float a = prints[i].z, q = prints[i].w; vec2 r = mat2(cos(a), -sin(a), sin(a), cos(a)) * d;
    float edge = length(r / vec2(14.5, 20.) / (.72 + .34 * q)) + (vn(d * .16 + a * 9.) - .5) * .28;
    vec2 m = r - vec2(1.5, 4.); float rad = length(m * vec2(1., m.y > 0. ? .62 : .86)) + (vn(r * .09 + a * 5.) - .5) * 5.;
    float ridge = smoothstep(-.35, .5, sin(rad * 1.62 + atan(m.y, m.x)));
    pr = max(pr, (1. - smoothstep(.8, 1.02, edge)) * (.2 + .8 * ridge * (.55 + .6 * vn(d * .7 + 3.))) * (.55 + .45 * q) * (1. - .6 * words));
  }
  o = vec4(clamp(mix(mix(col, haldi * (.96 + .06 * grain), st), thumb, pr) + (hash(gl_FragCoord.xy) - .5) / 255., 0., 1.), 1);
}`;

const VERT = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1, 0, 1); }`;

/** Lays the paper under the page. Returns null where WebGL 2 is missing: the plain page is the fallback. */
export function layGround(canvas: HTMLCanvasElement, key: string): Ground | null {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), night = matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement, store = `ground:${key}`, listeners = new Set<() => void>(), stop = new AbortController();
  const on = (t: EventTarget, type: string, f: (e: any) => void, passive = true) => t.addEventListener(type, f, { passive, signal: stop.signal });

  const program = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(program, s); }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.warn('ground', gl.getProgramInfoLog(program)); return null; }
  gl.useProgram(program);
  const at = Object.fromEntries(['size', 'cell', 'dpr', 'top', 'height', 'dark', 'lamp', 'wave', 'baseA', 'baseB', 'wovenA', 'wovenB', 'madeA', 'madeB', 'prints', 'count'].map((n) => [n, gl.getUniformLocation(program, n)]));
  const texture = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, texture);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

  // The sheet covers the whole page at a coarse grain: lean x, lean y, pigment, words
  let W = 0, H = 0, cols = 1, rows = 1, cell = 5, nap = new Float32Array(4), fresh = new Float32Array(1), out = new Float32Array(4);
  const glow = { x: -9999, y: -9999 };
  // The surface now, the one before it, and how far the new one has spread
  let under: Material = mix(laid()), over = under; const wave = { x: 0, y: 0, r: 1e4, from: 0 };
  const unlay = onLay(() => { under = over; over = mix(laid()); wave.x = from.x + scrollX; wave.y = from.y + scrollY; wave.r = still.matches ? 1e4 : 1; wave.from = performance.now(); if (still.matches) everything(); else wake(); });
  const skin = (m: Material, at1: WebGLUniformLocation | null, at2: WebGLUniformLocation | null, at3: WebGLUniformLocation | null, dark: boolean) => { gl.uniform3fv(at1, dark ? m.night : m.day); gl.uniform4f(at2, m.nap, m.weave, m.rough, m.grain); gl.uniform3f(at3, m.fleck, m.shine, m.dust); };
  let top = 0, tall = 0, dpr = 1, frame = 0, live = true;
  let pts: Point[] = [], prints: Print[] = [], marks: Mark[] = [];
  const none = () => ({ x0: 1e9, y0: 1e9, x1: -1, y1: -1 });
  let dirty = none(), hot = none(); // in cells
  const grow = (r: typeof dirty, x0: number, y0: number, x1: number, y1: number) => { r.x0 = Math.min(r.x0, x0); r.y0 = Math.min(r.y0, y0); r.x1 = Math.max(r.x1, x1); r.y1 = Math.max(r.y1, y1); };
  const everything = () => { dirty = { x0: 0, y0: 0, x1: cols - 1, y1: rows - 1 }; wake(); };
  const wake = () => { if (!frame && live) frame = requestAnimationFrame(draw); };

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
  function readWords() {
    const box = canvas.parentElement!.getBoundingClientRect(), a = new Float32Array(cols * rows), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), r = document.createRange();
    const cover = (b: DOMRect, pad: number) => {
      if (b.width < 4 || b.height < 4) return; const x = b.left - box.left, y = b.top - box.top;
      for (let j = Math.max(0, Math.floor((y - pad) / cell)); j <= Math.min(rows - 1, (y + b.height + pad) / cell); j++) for (let i = Math.max(0, Math.floor((x - pad) / cell)); i <= Math.min(cols - 1, (x + b.width + pad) / cell); i++) a[j * cols + i] = 1;
    };
    while (walk.nextNode()) { const t = walk.currentNode as Text; if (!t.data.trim() || t.parentElement?.closest('script, style, noscript, dialog:not([open]), .visually-hidden')) continue; r.selectNodeContents(t); for (const b of r.getClientRects()) cover(b, 4); }
    for (const e of document.querySelectorAll('main canvas, main svg, main img')) cover(e.getBoundingClientRect(), 0);
    const b = new Float32Array(a.length); // two soft passes
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const n = j * cols + i; b[n] = (a[n] * 2 + a[j * cols + Math.max(0, i - 1)] + a[j * cols + Math.min(cols - 1, i + 1)]) / 4; }
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const n = j * cols + i; a[n] = (b[n] * 2 + b[Math.max(0, j - 1) * cols + i] + b[Math.min(rows - 1, j + 1) * cols + i]) / 4; }
    }
    for (let n = 0; n < a.length; n++) nap[n * 4 + 3] = a[n];
  }

  /** Cut the sheet to the page, then lay every saved mark back on it. */
  function cut() {
    const box = document.body.getBoundingClientRect(), w = Math.round(root.clientWidth), h = Math.round(Math.max(box.height, innerHeight));
    if (W && (w !== W || h !== H)) {
      const fx = w / W, fy = w === W ? 1 : h / H; // text reflows when the width changes, so its highlights can't follow
      pts = pts.map((p) => ({ ...p, x: p.x * fx, y: p.y * fy })); prints = prints.map((p) => ({ ...p, x: p.x * fx, y: p.y * fy })); if (w !== W) marks = [];
    }
    W = w; H = h; cell = Math.max(5, H / 3900); cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
    nap = new Float32Array(cols * rows * 4); out = new Float32Array(nap.length); fresh = new Float32Array(cols * rows); hot = none();
    for (let i = 1; i < pts.length; i++) if (pts[i].s === pts[i - 1].s) sweep(pts[i - 1], pts[i], 0);
    marks.forEach(stain); readWords();
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA16F, cols, rows, 0, gl!.RGBA, gl!.FLOAT, null);
    dpr = Math.min(devicePixelRatio || 1, 1.5); tall = Math.min(H, Math.ceil(innerHeight * 2));
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(tall * dpr); canvas.style.width = `${W}px`; canvas.style.height = `${tall}px`;
    top = -1; place(); everything();
  }
  /** The canvas scrolls with the page. It only moves when its edge comes near, so the grain never swims under the words. */
  function place() {
    const y = scrollY, near = innerHeight * 0.15;
    if (top >= 0 && (y - near >= top || top <= 0) && (y + innerHeight + near <= top + tall || top + tall >= H)) return;
    top = Math.round(clamp(y - (tall - innerHeight) / 2, 0, Math.max(0, H - tall))); canvas.style.transform = `translateY(${top}px)`; everything();
  }

  function draw() {
    frame = 0; if (!live) return; const g = gl!;
    const spreading = wave.r < 9000; if (spreading) { const t = (performance.now() - wave.from) / 1100; wave.r = t >= 1 ? 1e4 : 30 + 2600 * t * t * (1.6 - .6 * t); if (t >= 1) { under = over; dirty = { x0: 0, y0: 0, x1: cols - 1, y1: rows - 1 }; } else grow(dirty, 0, Math.max(0, Math.floor(scrollY / cell)), cols - 1, Math.min(rows - 1, Math.ceil((scrollY + innerHeight) / cell))); }
    // A fresh stroke stands out, then settles to a quieter one
    if (hot.x1 >= hot.x0) {
      const next = none(), r = hot; grow(dirty, r.x0, r.y0, r.x1, r.y1);
      for (let j = r.y0; j <= r.y1; j++) for (let i = r.x0; i <= r.x1; i++) { const n = j * cols + i; if (!fresh[n]) continue; fresh[n] = still.matches || fresh[n] < 0.012 ? 0 : fresh[n] * 0.965; if (fresh[n]) grow(next, i, j, i, j); }
      hot = next;
    }
    if (dirty.x1 >= dirty.x0) {
      const { x0, x1 } = dirty, y0 = dirty.y0, y1 = Math.min(rows - 1, dirty.y1);
      for (let j = y0; j <= y1; j++) for (let i = 0; i < cols; i++) { const n = j * cols + i, m = n * 4, k = 0.6 + Math.min(0.5, fresh[n] * 1.3); out[m] = nap[m] * k; out[m + 1] = nap[m + 1] * k; out[m + 2] = nap[m + 2]; out[m + 3] = nap[m + 3]; }
      g.texSubImage2D(g.TEXTURE_2D, 0, 0, y0, cols, y1 - y0 + 1, g.RGBA, g.FLOAT, out.subarray(y0 * cols * 4, (y1 + 1) * cols * 4));
      const px = (v: number) => Math.round(v * cell * dpr), sx = Math.max(0, px(x0 - 2)), ex = Math.min(canvas.width, px(x1 + 3)), sy = Math.max(0, Math.round(((y0 - 2) * cell - top) * dpr)), ey = Math.min(canvas.height, Math.round(((y1 + 3) * cell - top) * dpr));
      dirty = none();
      if (ex > sx && ey > sy) {
        const near = prints.filter((p) => p.y > top - 40 && p.y < top + tall + 40).slice(-PRINTS), flat = new Float32Array(PRINTS * 4); near.forEach((p, i) => flat.set([p.x, p.y, p.a, p.p], i * 4));
        g.viewport(0, 0, canvas.width, canvas.height); g.enable(g.SCISSOR_TEST); g.scissor(sx, canvas.height - ey, ex - sx, ey - sy);
        g.uniform2f(at.size, cols, rows); g.uniform1f(at.cell, cell); g.uniform1f(at.dpr, dpr); g.uniform1f(at.top, top); g.uniform1f(at.height, canvas.height);
        const dark = isDark(); g.uniform1i(at.dark, dark ? 1 : 0); g.uniform3f(at.wave, wave.x, wave.y, wave.r); skin(under, at.baseA, at.wovenA, at.madeA, dark); skin(over, at.baseB, at.wovenB, at.madeB, dark); g.uniform2f(at.lamp, glow.x, glow.y); g.uniform4fv(at.prints, flat); g.uniform1i(at.count, near.length);
        g.drawArrays(g.TRIANGLES, 0, 3);
      }
    }
    if (hot.x1 >= hot.x0 || wave.r < 9000) wake(); canvas.dataset.laid = '';
  }

  /* The hand */
  let last: Point | null = null, stroke = 0, saving: ReturnType<typeof setTimeout>, down = 0;
  const changed = () => { listeners.forEach((f) => f()); clearTimeout(saving); saving = setTimeout(save, 700); };
  const save = () => { try { if (pts.length + prints.length + marks.length) localStorage.setItem(store, JSON.stringify({ w: W, h: H, pts: pts.map((p) => [Math.round(p.x), Math.round(p.y), p.s, Math.round(p.t)]), prints, marks })); else localStorage.removeItem(store); } catch { /* private mode: the paper just forgets */ } };
  const touch = (x: number, y: number, rest = 320) => {
    const t = Date.now(); y = clamp(y, 0, H);
    if (!last || t - last.t > rest) { last = { x, y, s: ++stroke, t }; pts.push(last); return; }
    if (Math.hypot(x - last.x, y - last.y) < 9) return;
    const p = { x, y, s: last.s, t }; sweep(last, p, 1); pts.push(p); last = p; if (pts.length > MAX_POINTS) pts.splice(0, 400); wake(); changed();
  };
  let handAt = 0; const add = (p: Print) => { prints.push(p); if (prints.length > 60) prints.shift(); const c = p.x / cell, r = p.y / cell; grow(dirty, Math.max(0, Math.floor(c - 9)), Math.max(0, Math.floor(r - 9)), Math.min(cols - 1, Math.ceil(c + 9)), Math.min(rows - 1, Math.ceil(r + 9))); wake(); changed(); };
  on(window, 'pointermove', (e: PointerEvent) => { if (e.pointerType !== 'touch') { handAt = performance.now(); touch(e.pageX, e.pageY); } });
  on(window, 'pointerdown', () => { down = performance.now(); });
  /** Bare paper takes a print. Links, controls and cards don't. */
  const bare = (e: Element | null) => { if (!e || e.closest('a, button, input, textarea, select, label, summary, dialog, [role=button], [tabindex]:not([tabindex="-1"])')) return false; for (let n: Element | null = e; n && n !== document.body; n = n.parentElement) if (!/^(rgba\(0, 0, 0, 0\)|transparent)$/.test(getComputedStyle(n).backgroundColor)) return false; return true; };
  on(document, 'click', (e: MouseEvent) => {
    if (e.button || e.defaultPrevented || !(getSelection()?.isCollapsed ?? true) || !bare(e.target as Element)) return;
    const p = { x: e.pageX, y: e.pageY, a: (Math.random() - 0.5) * 1.3, p: clamp((performance.now() - down) / 600, 0.15, 1), t: Date.now() };
    add(p);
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
  let fit: ReturnType<typeof setTimeout>; const refit = () => { clearTimeout(fit); fit = setTimeout(() => { if (live) cut(); }, 180); };
  on(window, 'scroll', place); on(window, 'resize', refit); on(window, 'pagehide', save);
  on(canvas, 'webglcontextlost', () => { canvas.hidden = true; live = false; });
  on(night, 'change', everything); const theme = new MutationObserver(everything); theme.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  const length = new ResizeObserver(() => { if (Math.abs(document.body.getBoundingClientRect().height - H) > 2 && H) refit(); }); length.observe(document.body);

  try {
    const d = JSON.parse(localStorage.getItem(store) || 'null');
    if (d && Math.abs(d.w - root.clientWidth) < 3) { pts = d.pts.map(([x, y, s, t]: number[]) => ({ x, y, s, t })); prints = d.prints; marks = d.marks; stroke = pts.reduce((m, p) => Math.max(m, p.s), 0); }
  } catch { pts = []; prints = []; marks = []; }
  cut(); document.fonts?.ready.then(refit);

  // On a clean sheet, one passing stroke shows what the paper does. It isn't counted as yours.
  let hello = 0;
  if (!pts.length && !still.matches && !document.querySelector('[data-quiet]')) {
    const from = performance.now() + 700, y = innerHeight * 0.86; let prev: { x: number; y: number } | null = null;
    const pass = (now: number) => { if (!live || pts.length > 3) return; const k = clamp((now - from) / 1300, 0, 1), e = k * k * (3 - 2 * k), p = { x: -40 + (W + 80) * e, y: y + Math.sin(e * 5.4) * 42 }; if (k > 0) { if (prev) sweep(prev, p, 1); prev = p; wake(); } if (k < 1) hello = requestAnimationFrame(pass); };
    hello = requestAnimationFrame(pass);
  }
  return {
    sheet: () => ({ pts, prints, marks, w: W, h: H }),
    smooth: () => { pts = []; prints = []; marks = []; last = null; cut(); save(); listeners.forEach((f) => f()); },
    // Reading leaves a trail too, so a thumb or a keyboard draws as well as a mouse. A hand on the page always wins.
    read: (x, y) => { if (performance.now() - handAt > 500) touch(x, y, 1400); },
    rest: (x, y, rx) => add({ x, y, rx, a: 0, p: -1, t: Date.now() }),
    lamp: (x, y) => { if (Math.hypot(x - glow.x, y - glow.y) < 4) return; const R = 560; for (const q of [{ ...glow }, { x, y }]) if (q.x > -R) grow(dirty, Math.max(0, Math.floor((q.x - R) / cell)), Math.max(0, Math.floor((q.y - R) / cell)), Math.min(cols - 1, Math.ceil((q.x + R) / cell)), Math.min(rows - 1, Math.ceil((q.y + R) / cell))); glow.x = x; glow.y = y; wake(); },
    onChange: (f) => { listeners.add(f); return () => { listeners.delete(f); }; },
    end: () => { save(); unlay(); live = false; stop.abort(); theme.disconnect(); length.disconnect(); clearTimeout(saving); clearTimeout(fit); cancelAnimationFrame(frame); cancelAnimationFrame(hello); gl.deleteTexture(texture); gl.deleteProgram(program); },
  };
}
