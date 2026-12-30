/* A document you can pull apart. The agreement lies at the bottom. Over it is a sheet of vellum with the AI's answer,
   and a turmeric thread is sewn from that answer to the clause it came from. Lift the vellum and you can see it is the wrong clause.
   Everything is lit by the lamp in the visitor's hand, like the rest of the site, and nothing runs while nothing moves. */
import { CORNER, curlTo, LENGTH, onCurl, pose, TALL, type Say, type V2 } from '@/lib/agreement';
import { isDark } from '@/components/ground/materials';
import { FULL, NOISE, picture, program, token } from './gl';
import { agreement, answer, correction, SLIP, type Box } from './sheets';

const FAR = 3.4, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k;

/* Every sheet goes through the same camera: turned with the group, then seen from straight above. */
const CAMERA = `
uniform mat3 turn; uniform vec3 move; uniform vec2 scale, mid;
vec3 world(vec3 p) { return turn * p + move; }
vec4 seen(vec3 w) { float d = 1. - w.z / ${FAR.toFixed(1)}; return vec4(w.xy * scale + mid * d, -w.z * .12 * d, d); }`;
const SHEET = `#version 300 es
precision highp float; ${CAMERA}
layout(location = 0) in vec2 grid; uniform vec4 place; uniform float gap, wave, tilt; uniform vec4 curl;
out vec2 at; out vec3 on, normal; out float high;
vec3 lay(vec2 p) {
  float t = dot(p, curl.xy) - curl.z, r = curl.w, z = 0.; vec2 q = p;
  if (t > 0.) { bool round = t < 3.14159 * r; q -= curl.xy * (round ? t - r * sin(t / r) : 2. * t - 3.14159 * r); z = round ? r * (1. - cos(t / r)) : 2. * r; }
  z += wave * (sin(p.x * 5.1 + p.y * 2.3 + 1.) * .5 + sin(p.y * 6.7 - p.x * 3.1) * .5);
  float c = cos(tilt), s = sin(tilt); return vec3(mat2(c, s, -s, c) * q + place.xy, z + gap);
}
void main() {
  vec2 p = (grid - .5) * place.zw; vec3 a = lay(p), b = lay(p + vec2(.004, 0)), c = lay(p + vec2(0, .004));
  at = p; high = a.z; on = world(a); normal = turn * normalize(cross(b - a, c - a)); gl_Position = seen(on);
}`;
const LIGHT = `
uniform vec3 light; uniform float day;
/* The lamp, and a little light from the room */
float lit(vec3 p, vec3 n) { vec3 l = light - p; float far = length(l); return min(1.0, mix(.60, .84, day) + mix(.60, .30, day) * max(0., dot(n, l / far)) * (.62 + .38 * exp(-far * far * .22))); }`;
const PAPER = `#version 300 es
precision highp float; ${LIGHT} ${NOISE}
in vec2 at; in vec3 on, normal; in float high; out vec4 o;
uniform sampler2D ink; uniform vec4 place, good, bad, cover; uniform vec3 haldi, shade; uniform vec2 mark, away; uniform float printed, thumb, solid, seed, age;
float rub(vec4 b, float k) { vec2 p = at + vec2(0, (vn(at * 38.) - .5) * .008); float w = mix(b.x, b.z, k); return smoothstep(b.x - .004, b.x, p.x) * smoothstep(w + .004, w, p.x) * smoothstep(b.y - .002, b.y + .002, p.y) * smoothstep(b.w + .002, b.w - .002, p.y) * step(.001, k) * (.86 + .14 * vn(vec2(at.x * 30., at.y * 900.))); }
void main() {
  vec2 uv = at / place.zw + .5; uv.y = 1. - uv.y; vec2 d = vec2(1.4) / vec2(textureSize(ink, 0));
  float t = (1. - texture(ink, uv).r) * printed;
  /* Type is pressed into the sheet, so its edges catch the lamp */
  vec2 press = vec2(texture(ink, uv + vec2(d.x, 0)).r - texture(ink, uv - vec2(d.x, 0)).r, texture(ink, uv - vec2(0, d.y)).r - texture(ink, uv + vec2(0, d.y)).r) * printed;
  vec2 f = at * 420. + seed; float fibre = fbm(f * vec2(.32, 1.)) * .5 + fbm(f.yx * vec2(.27, .9) + 40.) * .5, e = .7;
  vec2 tooth = vec2(fbm((f + vec2(e, 0)) * vec2(.32, 1.)) - fbm(f * vec2(.32, 1.)), fbm((f + vec2(0, e)) * vec2(.32, 1.)) - fbm(f * vec2(.32, 1.)));
  vec3 n = normalize(normalize(normal) + vec3(-press * .42 - tooth * .34, 0.));
  vec3 col = vec3(.968, .95, .912) * (.955 + .07 * fibre); col = mix(col, vec3(.93, .885, .80), age * (.35 + .4 * fbm(at * 4. + seed)));
  float fleck = hash(floor(at * 640.) + seed); col *= fleck > .9985 ? .8 : 1.;
  /* Marks a person makes: a highlighter, then a thumb */
  vec3 g = mix(vec3(1), haldi, .92); col *= mix(vec3(1), g, rub(good, away.x)); col *= mix(vec3(1), g, rub(bad, away.y));
  if (thumb > .01) {
    vec2 q = (at - mark) * 330.; float a = -.32; q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q;
    float edge = length(q / vec2(17.5, 24.) / (.8 + .2 * thumb)) + (vn(q * .16 + 3.) - .5) * .26; vec2 m = q - vec2(1.5, -4.); float rad = length(m * vec2(1., m.y < 0. ? .62 : .86)) + (vn(q * .09 + 5.) - .5) * 5.;
    float ridge = smoothstep(-.35, .5, sin(rad * 1.5 + atan(m.y, m.x))), pr = (1. - smoothstep(.8, 1.02, edge)) * (.16 + .84 * ridge * (.6 + .5 * vn(q * .7 + 3.))) * thumb; col = mix(col, haldi * vec3(.93, .82, .5), pr);
  }
  col = mix(col, vec3(.085, .09, .11), t * (.86 + .14 * vn(at * 900.)));
  float s = lit(on, n);
  /* What lies above keeps the light off, more softly the higher it is */
  if (cover.w > 0.) { float soft = .012 + cover.z * .42; vec2 p = at - cover.xy - shade.xy * cover.z, h = vec2(.5, ${(TALL / 2).toFixed(2)}); vec2 in2 = smoothstep(-h - soft, -h + soft, p) * smoothstep(h + soft, h - soft, p); s *= 1. - cover.w * in2.x * in2.y; }
  vec2 rim = place.zw * .5 - abs(at); float cut = min(rim.x, rim.y); s *= 1. - .16 * smoothstep(.006, 0., cut); s += .1 * smoothstep(.0022, 0., cut);
  /* Turmeric is bright even in shade */
  s = mix(s, max(s, .92), max(rub(good, away.x), rub(bad, away.y)) * .75);
  o = vec4(col * s, 1.) * solid;
}`;
const VELLUM = `#version 300 es
precision highp float; ${LIGHT} ${NOISE}
in vec2 at; in vec3 on, normal; in float high; out vec4 o;
uniform sampler2D ink, under; uniform vec4 place, number, curl; uniform vec3 haldi; uniform vec2 screen; uniform float strike, clear;
void main() {
  vec2 uv = at / place.zw + .5; uv.y = 1. - uv.y; bool front = gl_FrontFacing; vec3 n = normalize(front ? normal : -normal);
  /* Tracing paper: clear where it touches the page, cloudy as soon as it lifts */
  float lift = max(0., high - .012), soft = clamp(log2(1. + lift * 260.), 0., 5.2), cloud = fbm(at * 7. + 3.); vec2 here = gl_FragCoord.xy / screen; vec4 below = vec4(0); float r = lift * .055 + .0004;
  for (int i = 0; i < 8; i++) { float a = float(i) * 2.4 + hash(gl_FragCoord.xy) * .6, q = sqrt((float(i) + .5) / 8.) * r; below += textureLod(under, here + vec2(cos(a), sin(a)) * q, soft * .72); } below /= 8.;
  float through = mix(mix(.56, .64, clear), .10, smoothstep(0., .16, lift)) * (.9 + .16 * cloud); if (!front) through *= .5;
  float s = lit(on, n); vec3 l = normalize(light - on), v = normalize(vec3(0, 0, ${FAR.toFixed(1)}) - on); float shine = pow(max(0., dot(n, normalize(l + v))), 46.);
  vec3 col = vec3(.985, .97, .935) * (.94 + .1 * cloud) * s * (front ? 1. : 1.04); col = mix(col, below.rgb, through * below.a); col += shine * .07 * (1. - .4 * day);
  float t = 1. - texture(ink, uv).r; vec2 p = at; float mid = number.y + (number.w - number.y) * .40 + (vn(vec2(p.x * 9., 2.)) - .5) * .012, end = mix(number.x - .03, number.z + .03, strike);
  col = mix(col, vec3(.07, .075, .095) * (.8 + .4 * s), t * (front ? mix(.95, .95 - .50 * step(number.y - .02, p.y) * step(p.y, number.w + .02), strike) : .16));
  float line = smoothstep(.0135, .0105, abs(p.y - mid)) * step(number.x - .03, p.x) * step(p.x, end) * step(.001, strike); if (front) col = mix(col, haldi * vec3(.96, .80, .42) * (.55 + .5 * s) * (.92 + .12 * vn(vec2(p.x * 18., p.y * 800.))), line);
  vec2 rim = place.zw * .5 - abs(at); float cut = min(rim.x, rim.y); col += .20 * s * smoothstep(.0035, 0., cut);
  float a = mix(.90, 1., below.a); o = vec4(col * a, a);
}`;
const SHADE = `#version 300 es
precision highp float; ${CAMERA}
layout(location = 0) in vec2 grid; uniform vec4 place; uniform vec2 slant; uniform float gap, spread, floorz, tilt; out vec2 at; out float up;
void main() { vec2 p = (grid - .5) * (place.zw + spread * 2.); at = p; float c = cos(tilt), s = sin(tilt); vec3 w = world(vec3(mat2(c, s, -s, c) * p + place.xy, gap)); up = max(0., w.z - floorz); gl_Position = seen(vec3(w.xy + slant * up, floorz)); }`;
const SHADED = `#version 300 es
precision highp float; in vec2 at; in float up; uniform vec4 place; uniform float dark; out vec4 o;
void main() { float soft = .010 + up * .36; vec2 h = place.zw * .5, a = smoothstep(-h - soft, -h + soft, at) * smoothstep(h + soft, h - soft, at); o = vec4(0, 0, 0, a.x * a.y * dark / (1. + up * 1.5)); }`;
const THREAD = `#version 300 es
precision highp float; layout(location = 0) in vec4 pos; layout(location = 1) in vec2 uv; out vec2 q; void main() { q = uv; gl_Position = pos; }`;
const SPUN = `#version 300 es
precision highp float; in vec2 q; uniform vec3 haldi; uniform float shadow, bright, there; out vec4 o;
void main() {
  float u = q.x; if (shadow > 0.) { o = vec4(0, 0, 0, shadow * (1. - smoothstep(.1, 1., abs(u)))); return; }
  float ply = sin(q.y * 1.05 + u * 1.5), n = sqrt(max(0., 1. - u * u)), s = (.42 + .62 * n) * (.84 + .16 * smoothstep(-.9, .6, ply)) + .28 * pow(max(0., n - abs(u + .35) * .8), 5.), a = 1. - smoothstep(.72, 1., abs(u) + .05 * sin(q.y * 2.1));
  o = vec4(haldi * vec3(1., .90, .62) * s * bright, 1) * a * there;
}`;
const COPY = `#version 300 es
precision highp float; uniform sampler2D under; uniform vec2 screen; out vec4 o; void main() { o = textureLod(under, gl_FragCoord.xy / screen, 0.); }`;

type Knot = { x: number; y: number; z: number; px: number; py: number; pz: number };
export type Tags = { x: number; y: number; show: number }[];
export type Doc = { hand: (x: number, y: number) => void; leave: () => void; pull: (dx: number, dy: number) => number; drop: () => void; play: () => void; reset: () => void; lamp: (x: number, y: number) => void; /** For checking one moment at a time while developing. */ seek: (to: number) => void; end: () => void };
type Told = { say: (s: Say) => void; tags: (t: Tags) => void; press: () => void; lost: () => void };

export function layDocument(canvas: HTMLCanvasElement, stage: HTMLElement, told: Told): Doc | null {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), stop = new AbortController();
  const paper = program(gl, SHEET, PAPER), vellum = program(gl, SHEET, VELLUM), shade = program(gl, SHADE, SHADED), thread = program(gl, THREAD, SPUN), copy = program(gl, FULL, COPY);
  const page = agreement(), ai = answer(), inks = { page: picture(gl, page.image), ai: picture(gl, ai.image), slip: picture(gl, correction()) };

  // One grid, bent into every sheet
  const NX = 56, NY = 74, verts = new Float32Array((NX + 1) * (NY + 1) * 2), tris = new Uint16Array(NX * NY * 6);
  for (let j = 0, n = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { verts[n++] = i / NX; verts[n++] = j / NY; }
  for (let j = 0, n = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; tris.set([a, a + 1, b + 1, a, b + 1, b], n); n += 6; }
  const grid = gl.createVertexArray(); gl.bindVertexArray(grid); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, tris, gl.STATIC_DRAW);
  const KNOTS = 44, FINE = (KNOTS - 1) * 4 + 1, ribbon = gl.createVertexArray(), rope = gl.createBuffer(), strip = new Float32Array(FINE * 12); gl.bindVertexArray(ribbon); gl.bindBuffer(gl.ARRAY_BUFFER, rope); gl.bufferData(gl.ARRAY_BUFFER, strip.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16);

  // What lies under the vellum is drawn first, so the vellum can blur it
  let many: WebGLRenderbuffer | null = null, under: WebGLTexture | null = null; const drawn = gl.createFramebuffer(), flat = gl.createFramebuffer();
  let sharp = 2, late = 0, W = 1, H = 1, dpr = 1, U = 1, cx = 0, cy = 0, box = canvas.getBoundingClientRect();
  function fit() {
    box = canvas.getBoundingClientRect(); const s = stage.getBoundingClientRect(); if (!box.width || !s.width) return; dpr = Math.min(devicePixelRatio || 1, sharp); W = Math.round(box.width * dpr); H = Math.round(box.height * dpr); canvas.width = W; canvas.height = H;
    U = Math.min(s.width / 1.14, s.height / 1.42); cx = s.left - box.left + s.width / 2; cy = s.top - box.top + s.height / 2;
    if (many) gl!.deleteRenderbuffer(many); if (under) gl!.deleteTexture(under);
    many = gl!.createRenderbuffer(); gl!.bindRenderbuffer(gl!.RENDERBUFFER, many); gl!.renderbufferStorageMultisample(gl!.RENDERBUFFER, Math.min(4, gl!.getParameter(gl!.MAX_SAMPLES)), gl!.RGBA8, W, H); gl!.bindFramebuffer(gl!.FRAMEBUFFER, drawn); gl!.framebufferRenderbuffer(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.RENDERBUFFER, many);
    under = picture(gl!, undefined); gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA8, W, H, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, null); gl!.bindFramebuffer(gl!.FRAMEBUFFER, flat); gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, under, 0); gl!.bindFramebuffer(gl!.FRAMEBUFFER, null); wake();
  }

  /* The state: where the hand is, how far the corner has been taken, and how far the check has got */
  const lean = { x: 0, y: 0, gx: 0, gy: 0 }, corner = { x: 0, y: 0, vx: 0, vy: 0, gx: 0, gy: 0 }, lamp = { x: -0.9, y: 0.9 };
  let t = 0, playing = false, held = false, said: Say = 'rest', from = { x: 0, y: 0 }, pressed = false, hint = 0, frame = 0, last = 0, live = true, calm = 0, visible = true;
  const wake = () => { calm = 0; if (!frame && live && visible) { last = 0; frame = requestAnimationFrame(draw); } };

  /* The thread is a real one: knots that keep their distance, fall, and drag on the paper */
  const middle = (b: Box): V2 => ({ x: (b[0] + b[2]) / 2, y: b[1] + 0.006 }), wrong = middle(page.wrong), right = middle(page.right), hole = { x: ai.number[2] - 0.12, y: ai.number[1] - 0.012 }, after = { x: SLIP.x + 0.30, y: SLIP.y - SLIP.h / 2 - 0.008 };
  const knots: Knot[] = []; let loose = 0.6;
  const sew = () => { knots.length = 0; for (let i = 0; i < KNOTS; i++) { const k = i / (KNOTS - 1), x = mix(hole.x, wrong.x, k) + Math.sin(k * Math.PI) * 0.07, y = mix(hole.y, wrong.y, k), z = 0.006; knots.push({ x, y, z, px: x, py: y, pz: z }); } }; sew();
  function hang(a: [number, number, number], b: [number, number, number] | null, dt: number, quick = 1) {
    const far = b ? Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) : 0; if (b) loose += (far * 1.022 - loose) * 0.12; const each = loose / (KNOTS - 1), g = -2.6 * dt * dt * quick;
    for (const k of knots) { const drag = k.z < 0.008 ? 0.6 : 0.965, vx = (k.x - k.px) * drag, vy = (k.y - k.py) * drag, vz = (k.z - k.pz) * 0.965; k.px = k.x; k.py = k.y; k.pz = k.z; k.x += vx; k.y += vy; k.z += vz + g; }
    for (let n = 0; n < 22; n++) {
      const top = knots[0], tail = knots[KNOTS - 1]; [top.x, top.y, top.z] = a; if (b) [tail.x, tail.y, tail.z] = b;
      for (let i = 1; i < KNOTS; i++) { const p = knots[i - 1], q = knots[i], dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, l = Math.hypot(dx, dy, dz) || 1e-6, f = (0.5 * (l - each)) / l; p.x += dx * f; p.y += dy * f; p.z += dz * f; q.x -= dx * f; q.y -= dy * f; q.z -= dz * f; }
      for (const k of knots) if (k.z < 0.005) k.z = 0.005;
    }
    knots[0].x = a[0]; knots[0].y = a[1]; knots[0].z = a[2];
  }

  const turn = new Float32Array(9), move = [0, 0, 0]; let size = 1;
  const world = (x: number, y: number, z: number) => [turn[0] * x + turn[3] * y + turn[6] * z + move[0], turn[1] * x + turn[4] * y + turn[7] * z + move[1], turn[2] * x + turn[5] * y + turn[8] * z + move[2]];
  const css = (w: number[]) => { const d = 1 - w[2] / FAR; return { x: cx + (w[0] * U) / d, y: cy - (w[1] * U) / d }; };
  /** Turned, leaned and brought closer or further, in one matrix. Its columns are the sheet's own directions. */
  function stand(rx: number, ry: number, rz: number, s: number) {
    const [a, b, c, d, e, f] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)]; size = s;
    // First in the plane, then back from the viewer, then sideways
    const rows = [[c * e + d * b * f, -c * f + d * b * e, d * a], [a * f, a * e, -b], [-d * e + c * b * f, d * f + c * b * e, c * a]]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) turn[j * 3 + i] = rows[i][j] * s;
  }

  function draw(now: number) {
    frame = 0; if (!live || !under) return; const g = gl!, gone = last ? (now - last) / 1000 : 0.016, dt = Math.min(0.034, gone); last = now; let busy = false;
    // Late frames, one after another, mean this device can't keep up, so it draws fewer pixels
    late = gone > 0.045 && gone < 1 ? late + 1 : 0; if (late > 6 && sharp > 1) { sharp = sharp > 1.5 ? 1.5 : 1; late = 0; fit(); }
    if (playing) { t = still.matches ? LENGTH : t + Math.min(0.2, gone); // the check takes the same time on a slow device
      if (t >= LENGTH) { t = LENGTH; playing = false; } busy = true; }
    const p = pose(t), dark = isDark(); if (p.say !== said) { said = p.say; told.say(said); } if (p.print > 0.4 && !pressed) { pressed = true; told.press(); }
    // Sheets have weight: they follow the hand a little late, and settle
    const k = 1 - Math.pow(0.0008, dt); lean.x += (lean.gx - lean.x) * k; lean.y += (lean.gy - lean.y) * k; if (Math.abs(lean.gx - lean.x) + Math.abs(lean.gy - lean.y) > 0.002) busy = true;
    // Left alone, the corner lifts by itself once, as if there were a draught
    let wantX = corner.gx, wantY = corner.gy; if (hint > 0 && !held && !playing) { hint = Math.max(0, hint - dt); const h = Math.sin((1 - hint / 2.4) * Math.PI) ** 2; wantX -= 0.17 * h; wantY += 0.2 * h; busy = true; }
    if (playing) { wantX = mix(wantX, -0.66, p.peel); wantY = mix(wantY, 0.7, p.peel); if (t > 0.6) { wantX *= p.peel; wantY *= p.peel; } }
    const stiff = held ? 420 : 95, damp = held ? 38 : 12.5; corner.vx += ((wantX - corner.x) * stiff - corner.vx * damp) * dt; corner.vy += ((wantY - corner.y) * stiff - corner.vy * damp) * dt; corner.x += corner.vx * dt; corner.y += corner.vy * dt; if (Math.abs(corner.vx) + Math.abs(corner.vy) + Math.abs(wantX - corner.x) + Math.abs(wantY - corner.y) > 0.004) busy = true;
    if (still.matches && !held) { corner.x = corner.gx; corner.y = corner.gy; corner.vx = corner.vy = 0; }
    const curl = curlTo({ x: CORNER.x + Math.min(0, corner.x), y: CORNER.y + Math.max(0, corner.y) }), o = p.open, dip = Math.sin(p.print * Math.PI) * 0.03, gapV = 0.012 + o * 0.34, up = o * 0.4, aside = o * 0.05, gapS = gapV + 0.012 + (1 - p.slip) * 0.5 + o * 0.12;
    stand(-mix(0.16, 0.66, o) + lean.y * 0.13 * (1 - o * 0.6), lean.x * 0.15 * (1 - o * 0.4), mix(-0.075, 0.13, o), mix(1, 0.75, o)); move[0] = mix(0, -0.02, o); move[1] = mix(0, -0.13, o); move[2] = mix(0.06 - dip, 0.36, o);

    // The thread
    const top = onCurl(p.move > 0 ? { x: mix(hole.x, after.x, p.strike), y: mix(hole.y, after.y, p.strike) } : hole, curl), arc = Math.sin(p.move * Math.PI), foot: [number, number, number] | null = p.free ? null : p.move > 0 ? [mix(wrong.x, right.x, p.move) + arc * 0.10, mix(wrong.y, right.y, p.move), 0.005 + arc * 0.2] : [wrong.x, wrong.y, 0.005];
    if (p.move > 0 && p.move < 0.15) { const tail = knots[KNOTS - 1], q = p.move / 0.15; foot![0] = mix(tail.x, foot![0], q); foot![1] = mix(tail.y, foot![1], q); foot![2] = mix(tail.z, foot![2], q); }
    if (p.free) loose += (0.5 - loose) * 0.12;
    const steps = still.matches && t >= LENGTH ? 90 : 2; for (let i = 0; i < steps; i++) hang([top.x + aside, top.y + up - 0.12 * o * p.strike, top.z + mix(gapV, gapS, p.strike * p.slip) - 0.005], foot, dt / 2 || 0.008, still.matches ? 4 : 1);
    for (const q of knots) if (Math.abs(q.x - q.px) + Math.abs(q.y - q.py) + Math.abs(q.z - q.pz) > 0.0006) busy = true;

    // The lamp rises with the sheets, so the page is never lit from behind
    const lx = mix(lamp.x, -0.35 + lamp.x * 0.2, o), ly = mix(lamp.y, 1.05, o), tall = 1.15 + o * 0.5, slant = [-lx / tall * 0.55, -ly / tall * 0.55], haldi = token('haldi');
    const common = (q: { use: () => void; at: (n: string) => WebGLUniformLocation | null }) => { q.use(); g.uniformMatrix3fv(q.at('turn'), false, turn); g.uniform3fv(q.at('move'), move); g.uniform2f(q.at('scale'), (2 * U * dpr) / W, (2 * U * dpr) / H); g.uniform2f(q.at('mid'), ((2 * cx * dpr) / W) - 1, 1 - (2 * cy * dpr) / H); g.uniform3f(q.at('light'), lx, ly, tall); g.uniform1f(q.at('day'), dark ? 0 : 1); g.uniform3fv(q.at('haldi'), haldi); g.uniform2f(q.at('screen'), W, H); };
    const mesh = () => { g.bindVertexArray(grid); g.drawElements(g.TRIANGLES, tris.length, g.UNSIGNED_SHORT, 0); }, bind = (tex: WebGLTexture | null, unit: number) => { g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, tex); };
    const shadow = (place: number[], gap: number, floorz: number, strength: number, tilt = 0, spread = 0.5) => { common(shade); g.uniform4fv(shade.at('place'), place); g.uniform1f(shade.at('gap'), gap); g.uniform1f(shade.at('spread'), spread); g.uniform1f(shade.at('floorz'), floorz); g.uniform2fv(shade.at('slant'), slant); g.uniform1f(shade.at('dark'), strength); g.uniform1f(shade.at('tilt'), tilt); mesh(); };
    const FLAT = [1, 0, 9, 0.1], one = [0, 0, 1, TALL];
    const lay = (tex: WebGLTexture, place: number[], gap: number, u: { tilt?: number; printed?: number; thumb?: number; solid?: number; seed?: number; age?: number; marks?: [number, number]; cover?: number[]; wave?: number }) => {
      common(paper); bind(tex, 0); g.uniform1i(paper.at('ink'), 0); g.uniform4fv(paper.at('place'), place); g.uniform1f(paper.at('gap'), gap); g.uniform1f(paper.at('tilt'), u.tilt ?? 0); g.uniform4fv(paper.at('curl'), FLAT); g.uniform1f(paper.at('wave'), u.wave ?? 0.002); g.uniform1f(paper.at('printed'), u.printed ?? 1); g.uniform1f(paper.at('thumb'), u.thumb ?? 0); g.uniform1f(paper.at('solid'), u.solid ?? 1); g.uniform1f(paper.at('seed'), u.seed ?? 0); g.uniform1f(paper.at('age'), u.age ?? 0);
      g.uniform4fv(paper.at('good'), page.right); g.uniform4fv(paper.at('bad'), page.wrong); g.uniform2fv(paper.at('away'), u.marks ?? [0, 0]); g.uniform4fv(paper.at('cover'), u.cover ?? [0, 0, 0, 0]); g.uniform3f(paper.at('shade'), slant[0], slant[1], 0); g.uniform2f(paper.at('mark'), 0.315, -0.012); mesh();
    };
    const tie = (shadowed: boolean, there = 1) => {
      const wide = (shadowed ? 6.5 : 2.3) * clamp(U / 420, 0.75, 1.3) * mix(1, 0.92, o); let n = 0, run = 0, was: { x: number; y: number } | null = null;
      const point = (i: number) => { const a = Math.floor(i / 4), f = (i % 4) / 4, q = [a - 1, a, a + 1, a + 2].map((j) => knots[clamp(j, 0, KNOTS - 1)]), s = (n: 'x' | 'y' | 'z') => 0.5 * (2 * q[1][n] + (q[2][n] - q[0][n]) * f + (2 * q[0][n] - 5 * q[1][n] + 4 * q[2][n] - q[3][n]) * f * f + (3 * q[1][n] - q[0][n] - 3 * q[2][n] + q[3][n]) * f ** 3); const x = s('x'), y = s('y'), z = s('z'); return css(shadowed ? world(x + slant[0] * z * 0.8, y + slant[1] * z * 0.8 - 0.004, 0.003) : world(x, y, z)); };
      for (let i = 0; i < FINE; i++) { const a = point(Math.max(0, i - 1)), b = point(Math.min(FINE - 1, i + 1)), c = point(i), l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l * wide, ny = (b.x - a.x) / l * wide; if (was) run += Math.hypot(c.x - was.x, c.y - was.y); was = c; for (const e of [-1, 1]) { strip.set([((c.x + nx * e) * dpr * 2) / W - 1, 1 - ((c.y + ny * e) * dpr * 2) / H, 0, 1, e, run], n); n += 6; } }
      thread.use(); g.uniform3fv(thread.at('haldi'), haldi); g.uniform1f(thread.at('shadow'), shadowed ? 0.34 : 0); g.uniform1f(thread.at('there'), there); g.uniform1f(thread.at('bright'), dark ? 1 : 1.04); g.bindVertexArray(ribbon); g.bindBuffer(g.ARRAY_BUFFER, rope); g.bufferSubData(g.ARRAY_BUFFER, 0, strip); g.drawArrays(g.TRIANGLE_STRIP, 0, FINE * 2);
    };

    g.viewport(0, 0, W, H); g.bindFramebuffer(g.FRAMEBUFFER, drawn); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.disable(g.DEPTH_TEST); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    shadow([0.004, -0.004, 1.01, TALL + 0.01], -0.02, 0, dark ? 0.78 : 0.42); if (o > 0.02) shadow([aside, up, 1, TALL], gapV, 0, (dark ? 0.4 : 0.2) * o, 0, 0.7);
    // The rest of the agreement, under the page in question
    lay(inks.page, [0.013, -0.012, 1, TALL], -0.018, { tilt: -0.02, printed: 0, seed: 31, age: 1 }); lay(inks.page, [-0.010, -0.009, 1, TALL], -0.012, { tilt: 0.013, printed: 0, seed: 17, age: 0.8, cover: [-0.02, 0.004, 0.004, 0.3] }); lay(inks.page, [0.006, -0.004, 1, TALL], -0.006, { tilt: -0.007, printed: 0, seed: 5, age: 0.5, cover: [-0.008, 0.004, 0.004, 0.3] });
    const rolling = clamp(Math.hypot(corner.x, corner.y) * 1.6); lay(inks.page, one, 0, { marks: [p.right, Math.max(p.wrong, 0)], cover: [aside, up, gapV - 0.012 + 0.004 + rolling * 0.02, (dark ? 0.14 : 0.03) + 0.1 * Math.min(1, o + rolling)], wave: 0.0035 });
    tie(true); tie(false);
    g.bindFramebuffer(g.READ_FRAMEBUFFER, drawn); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, flat); g.blitFramebuffer(0, 0, W, H, 0, 0, W, H, g.COLOR_BUFFER_BIT, g.NEAREST); g.bindFramebuffer(g.FRAMEBUFFER, null); bind(under, 1); g.generateMipmap(g.TEXTURE_2D);

    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); copy.use(); g.uniform1i(copy.at('under'), 1); g.uniform2f(copy.at('screen'), W, H); g.drawArrays(g.TRIANGLES, 0, 3);
    // Vellum. Its own roll can cover it, so it needs depth.
    g.enable(g.DEPTH_TEST); common(vellum); bind(inks.ai, 0); g.uniform1i(vellum.at('ink'), 0); g.uniform1i(vellum.at('under'), 1); g.uniform4f(vellum.at('place'), aside, up, 1, TALL); g.uniform1f(vellum.at('gap'), gapV); g.uniform1f(vellum.at('tilt'), 0.012); g.uniform4f(vellum.at('curl'), curl.nx, curl.ny, curl.d, curl.r); g.uniform1f(vellum.at('wave'), 0.0015 + 0.010 * o); g.uniform4fv(vellum.at('number'), ai.number); g.uniform1f(vellum.at('strike'), p.strike); g.uniform1f(vellum.at('clear'), p.clear); mesh(); g.disable(g.DEPTH_TEST);
    // Once the sheets are apart, the thread hangs in front of them
    const front = Math.max(clamp(o * 1.6 - 0.3), p.clear); if (front > 0) tie(false, front);
    if (p.slip > 0.002) { const at = [SLIP.x + aside, SLIP.y + up - 0.12 * o, SLIP.w, SLIP.h], tilt = mix(0.16, -0.022, p.slip), drop = gapS - gapV; 
      // Its shadow falls on the vellum, further away the higher it is
      const w = world(at[0], at[1], gapV)[2]; shadow([at[0] + slant[0] * drop * 0.6, at[1] + slant[1] * drop * 0.6, at[2], at[3]], gapV + 0.002, w - 0.008 - drop * 0.25, 0.42 * p.slip, tilt, 0.3); lay(inks.slip, at, gapS, { tilt, solid: clamp(p.slip * 2.4), thumb: p.print, seed: 71, wave: 0.003 }); }
    // Names for the three layers, while they are apart
    const show = clamp((o - 0.7) / 0.3); told.tags([[0, 1], [gapV, 1], [gapS, clamp((p.slip - 0.7) / 0.3)]].map(([z, s], i) => ({ ...css(world([-0.5, aside - 0.5, aside + SLIP.x + SLIP.w / 2][i], [-0.12, up + TALL / 2 - 0.12, up + SLIP.y - 0.12][i], z)), show: show * s })));
    canvas.dataset.laid = ''; calm = busy || held ? 0 : calm + 1; if (calm < 8 && visible) { if (!frame) frame = requestAnimationFrame(draw); } else last = 0;
  }

  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }); seen.observe(canvas);
  const sized = new ResizeObserver(fit); sized.observe(stage); const tone = new MutationObserver(wake); tone.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  canvas.addEventListener('webglcontextlost', () => { live = false; told.lost(); }, { signal: stop.signal }); fit();
  const nudge = setTimeout(() => { if (!still.matches && !held && t === 0) { hint = 2.4; wake(); } }, 1500);
  const flatPoint = (x: number, y: number) => ({ x: (x - box.left - cx) / U, y: -(y - box.top - cy) / U });
  return {
    /** The page leans towards the hand, and the corner rises as it comes near. */
    hand: (x, y) => { if (still.matches) return; box = canvas.getBoundingClientRect(); const q = flatPoint(x, y); lean.gx = clamp(q.x / 0.8, -1, 1); lean.gy = clamp(-q.y / 0.9, -1, 1); if (!held && !playing) { const near = clamp(1.15 - Math.hypot(q.x - 0.42, q.y + 0.56) / 0.8); corner.gx = -0.27 * near; corner.gy = 0.30 * near; if (near > 0.1) hint = 0; } wake(); },
    leave: () => { lean.gx = lean.gy = 0; if (!held) corner.gx = corner.gy = 0; wake(); },
    pull: (dx, dy) => { if (!held) { held = true; hint = 0; from = { x: corner.x, y: corner.y }; } corner.gx = clamp(from.x + (dx / U) * 1.25, -1.05, 0); corner.gy = clamp(from.y - (dy / U) * 1.25, 0, 1.15); wake(); return Math.hypot(corner.gx, corner.gy); },
    drop: () => { held = false; corner.gx = corner.gy = 0; wake(); },
    play: () => { held = false; hint = 0; if (playing) { t = t < 3.2 ? 3.2 : Math.max(t, 6.6); } else { if (t >= LENGTH) { sew(); pressed = false; } t = 0.001; playing = true; } corner.gx = corner.gy = 0; wake(); },
    reset: () => { playing = false; t = 0; pressed = false; sew(); wake(); },
    lamp: (x, y) => { box = canvas.getBoundingClientRect(); const q = flatPoint(x, y); lamp.x = clamp(q.x, -1.5, 1.2); lamp.y = clamp(q.y, -1, 1.5); wake(); },
    seek: (to) => { playing = false; t = to; pressed = to > 8; for (let i = 0; i < 14; i++) { calm = 0; cancelAnimationFrame(frame); last = 0; draw(performance.now()); } },
    end: () => { live = false; cancelAnimationFrame(frame); clearTimeout(nudge); stop.abort(); seen.disconnect(); sized.disconnect(); tone.disconnect(); for (const x of [...Object.values(inks), under]) gl.deleteTexture(x); for (const f of [drawn, flat]) gl.deleteFramebuffer(f); gl.deleteRenderbuffer(many); },
  };
}
