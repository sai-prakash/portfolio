import type { Material } from './materials';

/* How the floor is drawn. The material is worked out once, as slopes and colour, and kept. Flour is loose grains, each with its own
   weight, laid into a height map. Then one light passes over both, so grain, scratch, thread and heap all answer the same lamp.
   By night, flour lies on the floor. By day the powder is turmeric, on white. */
export const F = 8; // x, y, vx, vy, moved, size, seed, born
/* Every surface has only the parts it needs. SIMPLE leaves out fibres, threads, scratches and the change from one to another. */
const HEAD = `#version 300 es
precision highp float;
#ifdef SIMPLE
#define HAS(v) false
#else
#define HAS(v) ((v) > .01)
#endif
float hash(vec2 p) { p = mod(p, 512.); p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 way2(vec2 p) { float a = hash(p) * 6.2832; return vec2(cos(a), sin(a)); }
float gn(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(dot(way2(i), f), dot(way2(i + vec2(1, 0)), f - vec2(1, 0)), u.x), mix(dot(way2(i + vec2(0, 1)), f - vec2(0, 1)), dot(way2(i + 1.), f - 1.), u.x), u.y); }
const mat2 TURN = mat2(.8, .6, -.6, .8);
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
`;
const QUAD = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1, 0, 1); }`;
const BAKE = `${HEAD}uniform float dpr, top, height; uniform vec4 w; uniform float fleck; out vec4 o;
float high(vec2 p) {
  float h = 0.;
  // Honed stone: wide swells, a finer unevenness, and small pits where a crystal came away
  if (w.z > .01) h += w.z * (gn(p / 88.) * 7. + gn(TURN * p / 31.) * .8 + gn(TURN * TURN * p / 2.1) * .085 - smoothstep(.36, .56, gn(TURN * p / 6. + 30.)) * 1.1);
  // Cloth: round threads, over and under
  if (HAS(w.y)) { vec2 q = p / 4., c = floor(q), f = fract(q) - .5; bool over = mod(c.x + c.y, 2.) < 1.; float side = over ? f.x : f.y, along = over ? f.y : f.x; h += w.y * (sqrt(max(0., 1. - 3.6 * side * side)) * (.6 + .5 * cos(along * 3.1416)) * 1.5 + vn(over ? vec2(c.x, 3.) : vec2(9., c.y)) * .7); }
  // Brass: long scratches, all one way
  if (HAS(w.w)) h += w.w * (vn(vec2(p.x / 240., p.y * .9)) * .55 + vn(vec2(p.x / 90. + 40., p.y * .37)) * .5);
  if (HAS(w.x)) h += w.x * (gn(p / 2.6) * .13 + gn(TURN * p / 64.) * 2.);
  return h;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, height - gl_FragCoord.y) / dpr + vec2(0, top); float e = .75;
  vec2 slope = vec2(high(p + vec2(e, 0)) - high(p - vec2(e, 0)), high(p + vec2(0, e)) - high(p - vec2(0, e))) / (2. * e);
  float tone = (vn(p / 120.) - .5) * .34 * max(w.z, .4) + fleck * (smoothstep(.62, .86, vn(p / 2.9)) * .55 - smoothstep(.66, .88, vn(p / 2.4 + 50.)) * .4) + (hash(floor(p * 1.3)) - .5) * .07;
  o = vec4(clamp(slope * .7 + .5, 0., 1.), clamp(tone * .5 + .5, 0., 1.), 1);
}`;
const GRAIN = `#version 300 es
precision highp float;
layout(location=0) in vec4 a; layout(location=1) in vec4 b; uniform vec2 size; uniform float dpr, top, now, grip; out float seed;
void main() {
  // It slides until friction stops it, then stays. Later most of it is carried off, and a faint line is left.
  float t = max(0., now - b.x), life = now - b.w; vec2 p = a.xy + a.zw * (1. - exp(-grip * t)) / grip; float left = mix(1., .08, smoothstep(3.5, 9., life)), k = smoothstep(0., .1, left - b.z * .9) * min(1., .35 + life * 9.); seed = b.z;
  gl_Position = k <= 0. ? vec4(3, 3, 0, 1) : vec4(p.x / size.x * 2. - 1., 1. - (p.y - top) / size.y * 2., 0, 1); gl_PointSize = b.y * k * 6.8 * dpr;
}`;
const GRAINF = `#version 300 es
precision highp float;
in float seed; out vec4 o; void main() { float d = length(gl_PointCoord * 2. - 1.) * 3.4; if (d > 3.4) discard; o = vec4(d < 1. ? sqrt(1. - d * d) * (.55 + .45 * seed) : 0., 0, 0, max(0., exp(-d * d * .38) - .012) * .12); }`;
const LIGHT = `${HEAD}uniform sampler2D T, A, B, P; uniform vec2 size, res; uniform float cell, dpr, top, power; uniform vec2 lamp; uniform vec3 wave;
uniform vec3 baseA, baseB, madeA, madeB; uniform vec4 wovenA, wovenB; uniform vec4 prints[16]; uniform int count; out vec4 o;
vec4 pw(vec2 u) { return textureLod(P, u, 0.); }
float heap(vec4 v) { return min(v.a, 1.5) * 2.3 + v.r * 1.25; }
void main() {
  vec2 uv = gl_FragCoord.xy / res, p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) / dpr + vec2(0, top); vec4 c = texture(T, p / cell / size);
  bool turning = HAS(9000. - wave.z); float gone = turning ? length(p - wave.xy) + (vn(p * .03) - .5) * 60. : 0., k = turning ? 1. - smoothstep(wave.z - 90., wave.z, gone) : 1.;
  vec3 base = mix(baseA, baseB, k), made = mix(madeA, madeB, k); vec4 woven = mix(wovenA, wovenB, k), g = turning ? mix(texture(A, uv), texture(B, uv), k) : texture(B, uv);
  float words = smoothstep(.5, .9, c.w), calm = 1. - .92 * smoothstep(0., .62, c.w); vec2 slope = (g.xy - .5) / .7 * calm;
  vec2 to = lamp - p; float d = length(to), near = smoothstep(440., 250., d) * power, fall = pow(1. + d * d / 44000., -1.35) * near; vec2 roomy = vec2(-.53, -.848), dir = normalize(mix(roomy, to / (d + 1.), near));
  vec2 ex = vec2(dpr / res.x, 0), ey = vec2(0, dpr / res.y); vec4 v = pw(uv), vl = pw(uv - ex), vr = pw(uv + ex), vu = pw(uv + ey), vd = pw(uv - ey);
  float open = 1. - words; vec3 col;
  if (dark) {
    vec3 L = normalize(vec3(to, 135)), room = normalize(vec3(roomy, .9)), N = normalize(vec3(-slope, 1)), H = normalize(L + vec3(0, 0, 1)), warm = vec3(1., .9, .74);
    float amb = 1. + (dot(N, room) - room.z) * .95, dif = max(dot(N, L), 0.) * fall; vec3 skin = base * (1. + (g.z - .5) * 1.5 * calm);
    col = skin * amb + (skin * 1.15 + .009) * warm * dif;
    if (HAS(woven.x)) { // Fibres catch the light on the side they lean away from
      vec2 lean = c.xy + (vec2(vn(p / 210.), vn(p / 190. + 40.)) - .5) * .3, way = normalize(lean + vec2(.05, .16)); float l = min(1., length(lean)), fibre = 0.; for (int i = -2; i < 3; i++) fibre += vn((p + way * float(i) * 1.9) * .95) - .5; float s = dot(lean, dir);
      col += woven.x * calm * (s * .035 * (1. + fall) + fibre / 5. * (.03 + .05 * l)) * vec3(1., 1.02, 1.08);
    }
    col += made.y * (pow(max(dot(N, H), 0.), 34.) * fall * .05) * warm;
    // Crystals: each has a face of its own, and flashes only when the lamp finds it
    if (made.x > .01 && fall > .015 && calm > .1) { vec2 at = p / 2.4, id = floor(at), f = fract(at) - .5; float r = hash(id + 11.); if (r > .9) { vec3 n = normalize(vec3((vec2(hash(id + 3.), hash(id + 5.)) - .5) * 1.5, 1)); col += made.x * calm * pow(max(dot(n, H), 0.), 70.) * (fall * .75 + .02) * smoothstep(.5, .1, length(f)) * vec3(1., .95, .86); } }
    // Brushed metal stretches a highlight across its scratches
    if (HAS(woven.w)) { float t = dot(H, vec3(1, 0, 0)); col += woven.w * calm * pow(max(0., 1. - t * t), 90.) * near * (.55 + g.y) * exp(-abs(to.y) / 330.) * vec3(.115, .092, .05); }
    // A heap throws a shadow away from the lamp
    if (open > .01) { float h0 = heap(v), rise = max(.42, L.z / max(length(L.xy), .01)), shade = 0.; for (int i = 1; i <= 5; i++) { float s = float(i) * 1.6; shade = max(shade, smoothstep(.1, 1.3, heap(pw(uv + vec2(dir.x, -dir.y) * s * dpr / res)) - h0 - s * mix(.6, rise, near))); } col *= 1. - .62 * shade * open; }
    float cover = smoothstep(.14, .5, v.a * .75 + v.r * .85) * open; if (cover > 0.) { vec3 n = normalize(vec3(heap(vl) - heap(vr), heap(vu) - heap(vd), 1.7)); float lit = .47 + (dot(n, room) - room.z) * .42 + max(dot(n, L), 0.) * fall * .85; col = mix(col, vec3(.96, .94, .895) * min(lit, .98) * (.93 + .12 * hash(floor(p * 1.6))), cover * .94); }
  } else {
    // Clean and white: one soft light from above, and nothing darker than a fold
    vec2 way = normalize(mix(roomy, dir, .35)); float s = -dot(slope, way) * -1.; col = base * (1. + (g.z - .5) * .05 * calm) + s * vec3(.020, .021, .024);
    if (HAS(woven.x)) { vec2 lean = c.xy; float turn = dot(lean, way); col += woven.x * calm * (turn > 0. ? turn * .010 : turn * .032) * vec3(1., 1.02, 1.08); }
    // By day the powder is turmeric. White on white can't be seen, and any grey shadow looks like dirt, so its shade is a deeper gold.
    if (open > .01) {
      float h0 = heap(v), shade = 0.; for (int i = 1; i <= 4; i++) { float s = float(i) * 1.3; shade = max(shade, smoothstep(.1, 1.4, heap(pw(uv + vec2(way.x, -way.y) * s * dpr / res)) - h0 - s * .42)); } col = mix(col, col * vec3(.93, .80, .50), shade * .62 * open);
      float cover = smoothstep(.12, .46, v.a * .8 + v.r * .85) * open; if (cover > 0.) { vec3 n = normalize(vec3(heap(vl) - heap(vr), heap(vu) - heap(vd), 1.7)); float lit = clamp(.62 + dot(n.xy, way) * .62 + (hash(floor(p * 1.6)) - .5) * .22, 0., 1.); col = mix(col, mix(vec3(.80, .47, .02), vec3(1., .80, .20), lit), cover * .96); }
    }
    if (HAS(woven.w)) col += woven.w * calm * near * exp(-to.x * to.x / 9000.) * (g.y - .3) * .05; col += fall * .012;
  }
  float rim = turning && wave.z > 0. ? smoothstep(60., 0., abs(gone - wave.z + 45.)) : 0.; col += (dark ? .10 : -.035) * rim * open;
  vec3 haldi = dark ? vec3(.29, .23, .045) : vec3(1., .847, .30), thumb = dark ? vec3(.86, .68, .18) : vec3(.97, .77, .16); float grain = c.z < .02 && count == 0 ? .5 : vn(p * .8) * .6 + vn(p * vec2(.09, .5)) * .4, st = smoothstep(.18, .62, c.z * (.72 + .5 * grain)) * .82, pr = 0.;
  for (int i = 0; i < count; i++) {
    vec2 q = p - prints[i].xy; if (abs(q.x) > 40. || abs(q.y) > 40.) continue; float a = prints[i].z, z = prints[i].w; vec2 r = mat2(cos(a), -sin(a), sin(a), cos(a)) * q; float edge = length(r / vec2(14.5, 20.) / (.72 + .34 * z)) + (vn(q * .16 + a * 9.) - .5) * .28; vec2 m = r - vec2(1.5, 4.); float rad = length(m * vec2(1., m.y > 0. ? .62 : .86)) + (vn(r * .09 + a * 5.) - .5) * 5., ridge = smoothstep(-.35, .5, sin(rad * 1.62 + atan(m.y, m.x)));
    float body = 1. - smoothstep(.72, 1.04, edge); col *= 1. - body * (dark ? .22 : .035) * z; pr = max(pr, body * (.12 + .88 * ridge * (.55 + .6 * vn(q * .7 + 3.))) * (.55 + .45 * z) * (1. - .6 * words));
  }
  o = vec4(clamp(mix(mix(col, haldi * (.96 + .06 * grain), st), thumb, pr) + (hash(gl_FragCoord.xy) - .5) / 255., 0., 1.), 1);
}`;

const given = (f: string, ...names: string[]) => f.replace('#version 300 es\n', `#version 300 es\n${names.map((n) => `#define ${n}\n`).join('')}`);
const lit = (dark: boolean, simple: boolean) => given(LIGHT, `dark ${dark}`, ...(simple ? ['SIMPLE'] : [])), baked = (simple: boolean) => (simple ? given(BAKE, 'SIMPLE') : BAKE);
/** Made of nothing but grain: stone, and clay. */
export const simple = (m: Material) => m.nap < 0.01 && m.weave < 0.01 && m.grain < 0.01;
const context = (c: HTMLCanvasElement) => c.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true }) as WebGL2RenderingContext | null, ready = new WeakMap<HTMLCanvasElement, Map<string, WebGLProgram>>();
const start = (g: WebGL2RenderingContext, v: string, f: string) => { const p = g.createProgram()!; for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]] as const) { const x = g.createShader(t)!; g.shaderSource(x, s); g.compileShader(x); g.attachShader(p, x); } g.linkProgram(p); return p; };
type Rect = [number, number, number, number];
export type Scene = { cell: number; cols: number; rows: number; dark: boolean; lamp: [number, number]; /** Dimmer while the lamp is over words. */ power: number; wave: [number, number, number]; under: Material; over: Material; prints: Float32Array; count: number };
/** Compiles off the main thread where the browser can, so nobody waits for it. */
export async function warm(canvas: HTMLCanvasElement, m: Material, dark: boolean) {
  const g = context(canvas), ext = g?.getExtension('KHR_parallel_shader_compile'); if (!g || !ext) return; const early = new Map([[GRAIN, GRAINF], [QUAD, baked(simple(m))], [QUAD, lit(dark, simple(m))]].map(([v, f]) => [f, start(g, v, f)])), list = [...early.values()]; ready.set(canvas, early);
  const tick = () => new Promise((r) => setTimeout(r, 8)); for (let i = 0; i < 400 && !list.every((p) => g.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)); i++) await tick();
  // One unseen point through each, because drivers do the last of the work at the first drawing
  g.viewport(0, 0, 1, 1); for (const p of list) if (g.getProgramParameter(p, g.LINK_STATUS)) { g.useProgram(p); g.drawArrays(g.TRIANGLES, 0, 3); }
  const done = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush(); for (let i = 0; done && i < 400 && g.getSyncParameter(done, g.SYNC_STATUS) !== g.SIGNALED; i++) await tick(); g.deleteSync(done);
}
export function painter(canvas: HTMLCanvasElement) {
  const g = context(canvas); if (!g) return null; const fine = !!g.getExtension('EXT_color_buffer_float') || !!g.getExtension('EXT_color_buffer_half_float');
  let late: Map<string, WebGLProgram> | null = null; const early = ready.get(canvas); ready.delete(canvas); const build = (v: string, f: string) => { const p = late?.get(f) ?? early?.get(f) ?? start(g, v, f); if (g.getProgramParameter(p, g.LINK_STATUS)) return p; console.warn('ground', g.getProgramInfoLog(p), ...(g.getAttachedShaders(p) ?? []).map((x) => g.getShaderInfoLog(x))); return null; };
  const kept = new Map<string, WebGLProgram | null>(), use = (v: string, f: string) => { let p = kept.get(f); if (p === undefined) kept.set(f, p = build(v, f)); return p; }, drop = use(GRAIN, GRAINF); if (!drop) return null;
  type Spots = Record<string, WebGLUniformLocation | null>; const at = (p: WebGLProgram, names: string): Spots => Object.fromEntries(names.split(' ').map((n) => [n, g.getUniformLocation(p, n)])), ud = at(drop, 'size dpr top now grip'), spots = new Map<string, Spots>();
  const pick = (f: string, names: string) => { const p = use(QUAD, f); if (!p) return null; if (!spots.has(f)) spots.set(f, at(p, names)); g.useProgram(p); return spots.get(f)!; }, forBake = (m: Material) => pick(baked(simple(m)), 'dpr top height w fleck'), forLight = (s: Scene) => pick(lit(s.dark, simple(s.under) && simple(s.over) && s.wave[2] > 9000), 'T A B P size res cell dpr top power lamp wave baseA baseB madeA madeB wovenA wovenB prints count');
  const tex = (filter: number) => { const t = g.createTexture()!; g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, filter], [g.TEXTURE_MAG_FILTER, filter], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; };
  const nap = tex(g.LINEAR), powder = tex(g.LINEAR); let skins = [tex(g.NEAREST), tex(g.NEAREST)]; const frame = g.createFramebuffer()!, empty = g.createVertexArray()!, vao = g.createVertexArray()!, buffer = g.createBuffer()!; let W = 1, H = 1, dpr = 1, top = 0, room = 0, spare = false, fence: WebGLSync | null = null;
  g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, buffer); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, F * 4, 0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 4, g.FLOAT, false, F * 4, 16); g.bindVertexArray(null);
  const onto = (t: WebGLTexture) => { g.bindFramebuffer(g.FRAMEBUFFER, frame); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.viewport(0, 0, W, H); };
  const blank = (t: WebGLTexture, w: number, h: number) => { g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); };
  const skin = (m: Material, i: number, from = 0, to = H, clean = true) => { if (clean) blank(skins[i], W, H); g.enable(g.SCISSOR_TEST); const ub = forBake(m); if (!ub) return; onto(skins[i]); g.scissor(0, H - to, W, to - from); g.bindVertexArray(empty); g.uniform1f(ub.dpr, dpr); g.uniform1f(ub.top, top); g.uniform1f(ub.height, H); g.uniform4f(ub.w, m.nap, m.weave, m.rough, m.grain); g.uniform1f(ub.fleck, m.fleck); g.drawArrays(g.TRIANGLES, 0, 3); };
  return {
    /** The size in real pixels, and where on the page it starts. */
    fit(w: number, h: number, d: number) { W = canvas.width = w; H = canvas.height = h; dpr = d; g.bindTexture(g.TEXTURE_2D, powder); g.texImage2D(g.TEXTURE_2D, 0, fine ? g.RGBA16F : g.RGBA8, W, H, 0, g.RGBA, fine ? g.HALF_FLOAT : g.UNSIGNED_BYTE, null); blank(skins[1], 1, 1); spare = false; },
    move(y: number, m: Material) { top = y; skin(m, 0); },
    /** The same, a strip at a time, counted in real pixels from the top. */
    strip(y: number, m: Material, from: number, to: number, clean: boolean) { top = y; skin(m, 0, from, to, clean); },
    /** Still working on the last frame? Then the page goes on without waiting, and asks again. */
    busy() { if (!fence) return false; if (g.getSyncParameter(fence, g.SYNC_STATUS) !== g.SIGNALED) return true; g.deleteSync(fence); fence = null; return false; },
    mark() { fence = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush(); },
    /** A second material, for as long as it takes to spread. */
    spread(m: Material) { skin(m, 1); spare = true; }, settle() { if (!spare) return; skins = [skins[1], skins[0]]; blank(skins[1], 1, 1); spare = false; },
    sheet(cols: number, rows: number) { g.bindTexture(g.TEXTURE_2D, nap); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, cols, rows, 0, g.RGBA, g.FLOAT, null); },
    patch(cols: number, y: number, rows: number, data: Float32Array) { g.bindTexture(g.TEXTURE_2D, nap); g.texSubImage2D(g.TEXTURE_2D, 0, 0, y, cols, rows, g.RGBA, g.FLOAT, data); },
    grains(data: Float32Array, count: number, now: number, grip: number, [x, y, w, h]: Rect) {
      g.bindBuffer(g.ARRAY_BUFFER, buffer); if (room < data.length) { room = data.length; g.bufferData(g.ARRAY_BUFFER, room * 4, g.DYNAMIC_DRAW); } if (count) g.bufferSubData(g.ARRAY_BUFFER, 0, data, 0, count * F);
      onto(powder); g.enable(g.SCISSOR_TEST); g.scissor(x, y, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); if (!count) return;
      g.useProgram(drop); g.bindVertexArray(vao); g.uniform2f(ud.size, W / dpr, H / dpr); g.uniform1f(ud.dpr, dpr); g.uniform1f(ud.top, top); g.uniform1f(ud.now, now); g.uniform1f(ud.grip, grip); g.enable(g.BLEND); g.blendEquationSeparate(g.MAX, g.FUNC_ADD); g.blendFunc(g.ONE, g.ONE); g.drawArrays(g.POINTS, 0, count); g.disable(g.BLEND);
    },
    light(s: Scene, [x, y, w, h]: Rect) {
      g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, W, H); g.enable(g.SCISSOR_TEST); g.scissor(x, y, w, h); const ul = forLight(s); if (!ul) return; g.bindVertexArray(empty); [nap, skins[0], skins[spare ? 1 : 0], powder].forEach((t, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i([ul.T, ul.A, ul.B, ul.P][i], i); }); g.activeTexture(g.TEXTURE0);
      g.uniform2f(ul.size, s.cols, s.rows); g.uniform2f(ul.res, W, H); g.uniform1f(ul.cell, s.cell); g.uniform1f(ul.dpr, dpr); g.uniform1f(ul.top, top); g.uniform1f(ul.power, s.power); g.uniform2f(ul.lamp, ...s.lamp); g.uniform3f(ul.wave, ...s.wave);
      for (const [m, b, q, n] of [[s.under, ul.baseA, ul.madeA, ul.wovenA], [s.over, ul.baseB, ul.madeB, ul.wovenB]] as const) { g.uniform3fv(b, s.dark ? m.night : m.day); g.uniform3f(q, m.fleck, m.shine, m.dust); g.uniform4f(n, m.nap, m.weave, m.rough, m.grain); }
      g.uniform4fv(ul.prints, s.prints); g.uniform1i(ul.count, s.count); g.drawArrays(g.TRIANGLES, 0, 3);
    },
    /** Gets the other theme and the change of surface ready, for later. Nobody waits for this. */
    prepare(m: Material, dark: boolean) { const early = new Map([lit(!dark, simple(m)), lit(dark, false)].filter((f) => !kept.has(f)).map((f) => [f, start(g, QUAD, f)])); late = early; },
    end() { g.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}

/** Small pieces of each material, lit from the left with a pinch of flour on them, for the tray. */
export function specimens(list: { to: HTMLCanvasElement; m: Material }[], dark: boolean) {
  const c = document.createElement('canvas'), S = 56, d = 2, p = painter(c); if (!p) return; p.fit(S * d, S * d, d); p.sheet(2, 2); p.patch(2, 0, 2, new Float32Array(16));
  list.forEach(({ to, m }, n) => {
    p.move(n * 700, m); const count = Math.round(150 * m.dust), a = new Float32Array(Math.max(1, count) * F); for (let i = 0; i < count; i++) { const k = Math.random(); a.set([12 + k * 32 + (Math.random() - 0.5) * 3, n * 700 + 37 - Math.sin(k * 3.1) * 9 + (Math.random() - 0.5) * 3, 0, 0, 0, 0.8 + Math.random() * 0.5, Math.random(), 0], i * F); }
    const all: Rect = [0, 0, S * d, S * d]; p.grains(a, count, 2, 9, all); p.light({ cell: 28, cols: 2, rows: 2, dark, lamp: [6, n * 700 - 20], power: 1, wave: [0, 0, 1e4], under: m, over: m, prints: new Float32Array(64), count: 0 }, all); to.width = to.height = S * d; to.getContext('2d')!.drawImage(c, 0, 0);
  }); p.end();
}
