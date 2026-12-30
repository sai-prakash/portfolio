/* A drawing that becomes software. It is made from the tool itself: every box, word and line is measured where the browser
   put it, cut into a slab of polished stone, and lies exactly over the real thing. Rubbing the stone settles the wavering lines,
   fills the hatching and then gives way to the tool. Nothing runs while nothing moves. */
import { isDark } from '@/components/ground/materials';
import { FULL, NOISE, picture, program, token } from './gl';

const PAD = 46, CELL = 5, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* Red is outline, green is tone to be hatched, blue is lettering. Alpha is not used, because a canvas would multiply it in. */
const FRAG = `#version 300 es
precision highp float; ${NOISE}
uniform sampler2D cut, gold, dev; uniform vec2 size, lamp; uniform float dpr, pad; uniform bool dark; uniform vec3 haldi, slab, line; out vec4 o;
vec3 seen(vec2 p) { return texture(cut, p / size).rgb; }
/* How deep the burin went at p. k is how far the drawing has come to life. */
float depth(vec2 p, float k) {
  vec3 c = seen(p); float swell = .72 + .5 * vn(p * .045), a = (p.x + p.y) * .7071 + (vn(p * .03) - .5) * 3. * (1. - k), b = (p.x - p.y) * .7071 + (vn(p * .03 + 9.) - .5) * 3. * (1. - k), gap = 4.6;
  float one = abs(fract(a / gap) - .5) * 2., two = abs(fract(b / gap) - .5) * 2., full = c.g * (.62 + .24 * vn(p * .02)) + k * .5 * step(.02, c.g);
  float h = smoothstep(1. - full * .9, 1.12 - full * .9, one) * step(.02, c.g); h = max(h, smoothstep(1.62 - full, 1.82 - full, two) * step(.46, c.g));
  return clamp(max(max(c.r * swell, c.b), h * .82), 0., 1.);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr; float d = texture(dev, p / size).r;
  /* It develops unevenly, like a print in a tray */
  float grit = (fbm(p * .055) - .5) * .30 + (hash(floor(p * 1.4)) - .5) * .10, live = clamp(d * 1.34 + grit * smoothstep(0., .2, d) * smoothstep(1., .8, d), 0., 1.), calm = smoothstep(.0, .5, live), gone = smoothstep(.55, .82, live);
  if (gone >= 1.) { o = vec4(0); return; }
  /* A hand wavers. The waver goes as it becomes real. */
  vec2 w = (vec2(vn(p * .021), vn(p * .021 + 50.)) - .5) * 4.6 + (vec2(vn(p * .11 + 7.), vn(p * .11 + 80.)) - .5) * 1.3, q = p + w * (1. - calm);
  vec2 inner = min(p, size - p) - pad * .52; float in2 = min(inner.x, inner.y) + (vn(p * .05) - .5) * 5. + (vn(p * .2) - .5) * 2.2, body = smoothstep(-.8, .8, in2);
  vec2 to = lamp - p; float far = length(to), near = exp(-far * far / 60000.); vec2 way = to / (far + 40.);
  float deep = depth(q, calm), slope = depth(q + way * 1.1, calm) - depth(q - way * 1.1, calm);
  /* The slab: polished, flecked, a chipped edge that takes the light */
  float cloud = fbm(p * .013 + 4.), fleck = hash(floor(p * 1.25)); vec3 col = slab * (dark ? .82 + .5 * cloud : .95 + .07 * cloud);
  col += dark ? (fleck > .992 ? .035 + .16 * near : 0.) + near * vec3(.050, .044, .032) : vec3(fleck > .990 ? -.05 : 0.) + near * vec3(.012, .008, -.004);
  float edge = smoothstep(9., 0., in2) * body; vec2 side = inner.x < inner.y ? vec2(p.x < size.x * .5 ? -1. : 1., 0) : vec2(0, p.y < size.y * .5 ? -1. : 1.);
  col += edge * (dark ? .05 + .16 * max(0., dot(side, way)) : -.05 + .09 * dot(side, way)) * (.6 + .6 * vn(p * .3));
  /* Cut stone is pale and rough. One wall of each cut is lit, the other is in shade. */
  vec3 chalk = line * (.80 + .3 * hash(floor(p * 1.9))) * (dark ? .92 + .30 * near : 1.); col = mix(col, chalk, deep * (dark ? .92 : .86)); col += clamp(-slope, -.6, .6) * (dark ? .20 + .5 * near : .10 + .14 * near);
  float gild = texture(gold, q / size).r; col = mix(col, haldi * (.74 + .26 * vn(p * .7) + .2 * near), gild * .95);
  /* The edge of what is changing glows a little, as if warmed by the hand */
  float rim = smoothstep(.30, .56, live) * (1. - smoothstep(.62, .82, live)); col = mix(col, mix(col, haldi, .82), rim * (.20 + .6 * deep + .25 * step(.6, hash(floor(p * 1.1) + 3.))));
  float a = body * (1. - gone);
  /* Its shadow on the floor */
  vec2 away = -way * 7. + vec2(0, 5), s = min(p - away, size - p + away) - pad * .52; float sh = smoothstep(-9., 12., min(s.x, s.y)) * (1. - body) * (dark ? .62 : .26);
  o = vec4(col * a, a + sh * (1. - gone));
}`;

export type Drawing = { rub: (x: number, y: number) => void; press: (x: number, y: number) => void; lift: () => void; all: () => void; again: () => void; redraw: () => void; lamp: (x: number, y: number) => void; end: () => void };

export function cutDrawing(canvas: HTMLCanvasElement, tool: HTMLElement, told: { whole: () => void; lost: () => void }): Drawing | null {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!gl) return null;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), stop = new AbortController(), stone = program(gl, FULL, FRAG), none = gl.createVertexArray();
  let W = 0, H = 0, dpr = 1, cols = 1, rows = 1, want = new Float32Array(1), have = new Float32Array(1), bytes = new Uint8Array(1), cut: WebGLTexture | null = null, gold: WebGLTexture | null = null, box = canvas.getBoundingClientRect();
  const dev = picture(gl, undefined, false); const lamp = { x: 0, y: 0 }; let frame = 0, last = 0, live = true, visible = true, finishing = 0, wave = { x: 0, y: 0 }, isWhole = false, hello = 0, at: { x: number; y: number } | null = null;
  const wake = () => { if (!frame && live && visible) { last = 0; frame = requestAnimationFrame(draw); } };

  /** Reads the tool as the browser laid it out, and draws it the way a draughtsman would. */
  function survey() {
    box = canvas.getBoundingClientRect(); const w = box.width, h = box.height; if (!w || !h) return; const next = Math.min(devicePixelRatio || 1, 2);
    if (w !== W || h !== H || next !== dpr) { W = w; H = h; dpr = next; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); cols = Math.ceil(W / CELL); rows = Math.ceil(H / CELL); want = new Float32Array(cols * rows).fill(isWhole ? 1 : 0); have = want.slice(); bytes = new Uint8Array(cols * rows); }
    const sheet = () => { const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; const g = c.getContext('2d')!; g.scale(dpr, dpr); g.fillStyle = 'black'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; return { c, g }; };
    const { c, g } = sheet(), lit = sheet(), place = (e: Element) => { const b = e.getBoundingClientRect(); return { x: b.left - box.left, y: b.top - box.top, w: b.width, h: b.height }; };
    const stroke = (x0: number, y0: number, x1: number, y1: number, wide = 1.3, ink = 'rgb(235 0 0)') => { g.strokeStyle = ink; g.lineWidth = wide; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    // Lines run on past their corners, as they do when someone draws with a ruler
    const frameOf = (b: { x: number; y: number; w: number; h: number }, over: number, wide = 1.4) => { stroke(b.x - over, b.y, b.x + b.w + over * 0.7, b.y, wide); stroke(b.x - over * 0.6, b.y + b.h, b.x + b.w + over, b.y + b.h, wide); stroke(b.x, b.y - over * 0.8, b.x, b.y + b.h + over, wide); stroke(b.x + b.w, b.y - over, b.x + b.w, b.y + b.h + over * 0.6, wide); };
    const tone = (x: number, y: number, w: number, h: number, v: number) => { g.fillStyle = `rgb(0 ${Math.round(v * 255)} 0)`; g.fillRect(x, y, w, h); };
    const all = place(tool); frameOf(all, 15, 1.7);
    for (const e of tool.querySelectorAll<HTMLElement>('[data-cut]')) {
      const b = place(e), kind = e.dataset.cut;
      if (kind === 'bar') { tone(b.x, b.y, b.w, b.h, 0.3); stroke(b.x - 9, b.y + b.h, b.x + b.w + 12, b.y + b.h, 1.4); }
      else if (kind === 'page') { frameOf(b, 9, 1.5); tone(b.x + b.w, b.y + 7, 6, b.h, 0.85); tone(b.x + 7, b.y + b.h, b.w - 1, 6, 0.85); }
      else if (kind === 'solid') { frameOf(b, 6, 1.7); tone(b.x + 5, b.y + b.h, b.w, 5, 0.9); tone(b.x + b.w, b.y + 5, 5, b.h - 5, 0.9); tone(b.x, b.y, b.w, b.h, 0.24); }
      else if (kind === 'pick') { stroke(b.x + 2, b.y + b.h - 2, b.x + b.w - 2, b.y + b.h - 2, 1.3); if (e.getAttribute('aria-pressed') === 'true') { const l = lit.g; l.strokeStyle = 'rgb(255 0 0)'; l.lineWidth = 2; l.beginPath(); l.ellipse(b.x + b.w / 2, b.y + b.h / 2, b.w / 2 + 6, b.h / 2 + 3, -0.05, 0.3, 6.75); l.stroke(); } }
      else if (kind === 'thread') { const l = lit.g, d = e.querySelector('path')?.getAttribute('d'); if (d) { l.save(); l.translate(b.x, b.y); l.strokeStyle = 'rgb(255 0 0)'; l.lineWidth = 2; l.stroke(new Path2D(d)); l.restore(); } }
    }
    // Words, one at a time, exactly where they are
    const walk = document.createTreeWalker(tool, NodeFilter.SHOW_TEXT), r = document.createRange();
    while (walk.nextNode()) {
      const t = walk.currentNode as Text, s = getComputedStyle(t.parentElement!); g.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; g.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing; const big = parseFloat(s.fontSize) > 30, m = g.measureText('x');
      for (const word of t.data.matchAll(/\S+/g)) {
        r.setStart(t, word.index); r.setEnd(t, word.index + word[0].length); const b = r.getClientRects()[0]; if (!b) continue; const x = b.left - box.left, y = b.top - box.top + (b.height + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
        if (big) { g.fillStyle = 'rgb(0 150 0)'; g.fillText(word[0], x, y); g.strokeStyle = 'rgb(0 0 255)'; g.lineWidth = 1.7; g.lineJoin = 'round'; g.strokeText(word[0], x, y); } else { /* Hatching stops short of the lettering */ g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'black'; g.lineWidth = 7; g.lineJoin = 'round'; if (t.parentElement!.closest('[data-cut=bar], [data-cut=solid]')) g.strokeText(word[0], x, y); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgb(0 0 255)'; g.fillText(word[0], x, y); }
      }
    }
    // The draughtsman's own marks: guide lines for the lettering, and a dimension down the side
    const v = place(tool.querySelector('[data-answer]')!); stroke(v.x - 12, v.y + v.h * 0.79, v.x + v.w + 26, v.y + v.h * 0.79, 0.8, 'rgb(105 0 0)'); stroke(v.x - 12, v.y + v.h * 0.25, v.x + v.w + 26, v.y + v.h * 0.25, 0.8, 'rgb(105 0 0)');
    if (cut) gl!.deleteTexture(cut); if (gold) gl!.deleteTexture(gold); cut = picture(gl!, c, false); gold = picture(gl!, lit.c, false); wake();
  }

  /** A hand brings out what is under it, most in the middle. */
  function warm(x: number, y: number, r: number, much: number) {
    for (let j = Math.max(0, Math.floor((y - r) / CELL)); j <= Math.min(rows - 1, (y + r) / CELL); j++) for (let i = Math.max(0, Math.floor((x - r) / CELL)); i <= Math.min(cols - 1, (x + r) / CELL); i++) { const d = Math.hypot((i + 0.5) * CELL - x, (j + 0.5) * CELL - y) / r; if (d < 1) { const n = j * cols + i, k = 1 - d * d; want[n] = Math.min(1, Math.max(want[n], Math.min(1, want[n] + k * much))); } }
    wake();
  }
  const covered = () => { const m = PAD / CELL; let n = 0, on = 0; for (let j = Math.ceil(m); j < rows - m; j += 2) for (let i = Math.ceil(m); i < cols - m; i += 2) { n++; if (want[j * cols + i] > 0.6) on++; } return on / n; };
  const finish = (x: number, y: number) => { if (finishing || isWhole) return; finishing = 1; wave = { x, y }; at = null; if (still.matches) { want.fill(1); have.fill(1); } wake(); };
  function draw(now: number) {
    frame = 0; if (!live || !cut) return; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016, g = gl!; last = now; let busy = false;
    // Seen before anyone has touched it: one number comes to life and stays that way
    if (hello > 0) { hello = Math.max(0, hello - dt); const b = tool.querySelector('[data-answer]')!.getBoundingClientRect(), k = 1 - hello / 1.5; warm(b.left - box.left + b.width * (0.1 + 0.32 * k), b.top - box.top + b.height * 0.5, 50, 0.07); busy = true; }
    if (finishing) { finishing += dt * 760; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (Math.hypot(i * CELL - wave.x, j * CELL - wave.y) < finishing) want[j * cols + i] = 1; busy = true; }
    const k = 1 - Math.pow(0.012, dt); let least = 1;
    for (let n = 0; n < have.length; n++) { const d = want[n] - have[n]; if (d > 0.004) { have[n] += d * k; busy = true; } else have[n] = want[n]; bytes[n] = have[n] * 255; if (have[n] < least) least = have[n]; }
    g.bindTexture(g.TEXTURE_2D, dev); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, g.R8, cols, rows, 0, g.RED, g.UNSIGNED_BYTE, bytes); g.pixelStorei(g.UNPACK_ALIGNMENT, 4);
    g.viewport(0, 0, canvas.width, canvas.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); stone.use(); g.bindVertexArray(none);
    [cut, gold, dev].forEach((t, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); }); g.activeTexture(g.TEXTURE0); g.uniform1i(stone.at('cut'), 0); g.uniform1i(stone.at('gold'), 1); g.uniform1i(stone.at('dev'), 2);
    const dark = isDark(); g.uniform2f(stone.at('size'), W, H); g.uniform2f(stone.at('lamp'), lamp.x, lamp.y); g.uniform1f(stone.at('dpr'), dpr); g.uniform1f(stone.at('pad'), PAD); g.uniform1i(stone.at('dark'), dark ? 1 : 0); g.uniform3fv(stone.at('haldi'), token('haldi')); g.uniform3fv(stone.at('slab'), token('paper-2')); g.uniform3fv(stone.at('line'), token(dark ? 'm-paper' : 'm-stone')); g.drawArrays(g.TRIANGLES, 0, 3);
    canvas.dataset.laid = ''; if (finishing && least > 0.985) { finishing = 0; isWhole = true; busy = false; told.whole(); }
    if (busy && visible) { if (!frame) frame = requestAnimationFrame(draw); last = now; } else if (!frame) last = 0;
  }

  const spot = (x: number, y: number) => { box = canvas.getBoundingClientRect(); return { x: x - box.left, y: y - box.top }; };
  const enough = (p: { x: number; y: number }) => { if (!finishing && !isWhole && covered() > 0.46) finish(p.x, p.y); };
  lamp.x = -80; lamp.y = -60; survey(); hello = still.matches ? 0 : 1.5; wake();
  let fit: ReturnType<typeof setTimeout>; const refit = () => { clearTimeout(fit); fit = setTimeout(() => { if (live) survey(); }, 60); };
  const sized = new ResizeObserver(refit); sized.observe(tool); const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }); seen.observe(canvas);
  const tone = new MutationObserver(wake); tone.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); canvas.addEventListener('webglcontextlost', () => { live = false; canvas.hidden = true; told.lost(); }, { signal: stop.signal });
  return {
    rub: (x, y) => { if (isWhole || finishing) return; const p = spot(x, y); if (still.matches) return; const from = at ?? p, far = Math.hypot(p.x - from.x, p.y - from.y), n = Math.max(1, Math.ceil(far / 16)); if (at && far < 1) return; for (let i = 1; i <= n; i++) warm(from.x + ((p.x - from.x) * i) / n, from.y + ((p.y - from.y) * i) / n, 74, 0.26); at = p; enough(p); },
    press: (x, y) => { if (isWhole || finishing) return; const p = spot(x, y); if (still.matches) { finish(p.x, p.y); return; } warm(p.x, p.y, 132, 1.5); at = p; enough(p); },
    lift: () => { at = null; }, all: () => finish(W / 2, H * 0.3),
    again: () => { isWhole = false; finishing = 0; want.fill(0); survey(); for (let n = 0; n < have.length; n++) have[n] = 0; hello = still.matches ? 0 : 1.5; wake(); },
    redraw: refit, lamp: (x, y) => { if (isWhole) return; const p = spot(x, y); lamp.x = clamp(p.x, -200, W + 200); lamp.y = clamp(p.y, -200, H + 200); wake(); },
    end: () => { live = false; cancelAnimationFrame(frame); clearTimeout(fit); stop.abort(); sized.disconnect(); seen.disconnect(); tone.disconnect(); for (const t of [cut, gold, dev]) gl.deleteTexture(t); gl.deleteVertexArray(none); },
  };
}
