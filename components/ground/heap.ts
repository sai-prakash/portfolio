import type { threading } from './threading';

/* Rice flour with real height. Every grain is dropped into a height map, and the floor is then lit and seen in 3D:
   ridges shade themselves, throw shadows on the stone, and part as you lean over them. */
type Plan = ReturnType<typeof threading>;
export type Cam = { eye: number[]; x: number[]; y: number[]; z: number[] };
export type Pile = { grains: Float32Array; count: number; laid: number; tex: WebGLTexture; frame: WebGLFramebuffer; buffer: WebGLBuffer; vao: WebGLVertexArrayObject; stale: boolean };
const MAP = 1024, F = 6, TOP = 0.05;
const HEAD = '#version 300 es\nprecision highp float; precision highp int;\n';
const SPLAT = `${HEAD}layout(location=0) in vec4 a; layout(location=1) in vec2 b; out float z, r, k; void main() { z = a.z; r = a.w; k = b.x; gl_Position = vec4(a.xy * 2. - 1., 0, 1); gl_PointSize = max(2., a.w * 2. * ${MAP}.); }`;
const SPLATF = `${HEAD}in float z, r, k; out vec4 o; void main() { vec2 p = gl_PointCoord * 2. - 1.; float d = dot(p, p); if (d > 1.) discard; float h = z + r * .8 * sqrt(1. - d); o = k > .5 ? vec4(0, h, 0, 1) : vec4(h, 0, 0, 1); }`;
const FALL = `${HEAD}layout(location=0) in vec4 a; layout(location=1) in vec2 b; uniform vec3 eye; uniform mat3 inv; uniform float front, band, tall; out float k; void main() { float air = clamp((b.y - front) / band, 0., 1.); vec3 q = inv * (vec3(a.xy, a.z + air * air * .3) - eye); k = b.x; gl_Position = vec4(q.xy, 0, q.z); gl_PointSize = max(1.2, a.w * tall * 1.5 / q.z); }`;
const FALLF = `${HEAD}in float k; out vec4 o; void main() { vec2 p = gl_PointCoord * 2. - 1.; if (dot(p, p) > 1.) discard; o = vec4((k > .5 ? vec3(1., .78, .2) : vec3(.95, .93, .88)) * (.75 - .3 * p.y), 1); }`;
const QUAD = `${HEAD}out vec2 n; void main() { n = vec2(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1); gl_Position = vec4(n, 0, 1); }`;
const LIGHT = `${HEAD}in vec2 n; out vec4 o; uniform sampler2D T; uniform vec3 eye, lamp; uniform mat3 cam;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
vec2 two(vec2 p) { return any(lessThan(p, vec2(0))) || any(greaterThan(p, vec2(1))) ? vec2(0) : textureLod(T, p, 0.).xy; }
float ht(vec2 p) { vec2 h = two(p); return max(h.x, h.y); }
void main() {
  vec3 d = normalize(cam * vec3(n, 1)); d.z = min(d.z, -.02); float ta = max(0., (${TOP} - eye.z) / d.z), tb = -eye.z / d.z, t = tb; vec3 q = eye + d * tb;
  // Walk down the ray until it meets the flour or the floor
  float last = ta; bool hit = false; for (int i = 1; i <= 44; i++) { float s = mix(ta, tb, float(i) / 44.); vec3 w = eye + d * s; if (ht(w.xy) > w.z && w.z > .0004) { float a = last, b = s; for (int j = 0; j < 5; j++) { float m = (a + b) * .5; vec3 e = eye + d * m; if (ht(e.xy) > e.z) b = m; else a = m; } t = b; q = eye + d * t; hit = true; break; } last = s; }
  vec2 h = two(q.xy); float e = 1.4 / ${MAP}., heap = max(h.x, h.y); bool flour = heap > .0012;
  vec3 nrm; vec3 base; float gloss;
  if (flour) { nrm = normalize(vec3(ht(q.xy - vec2(e, 0)) - ht(q.xy + vec2(e, 0)), ht(q.xy - vec2(0, e)) - ht(q.xy + vec2(0, e)), 2. * e * 1.25)); base = h.y > h.x ? vec3(1., .66, .06) : vec3(.97, .95, .90); base *= .88 + .18 * hash(floor(q.xy * 900.)); gloss = 0.; }
  else { vec2 s = q.xy * vec2(1., 1.); float a = vn(s * 46.), b = vn(s * 46. + vec2(.35, 0)), c = vn(s * 46. + vec2(0, .35)); nrm = normalize(vec3((a - b) * .05, (a - c) * .05, 1)); float fleck = hash(floor(s * 520.)); base = mix(vec3(.086, .085, .078), vec3(.128, .126, .116), vn(s * 5.) * .6 + vn(s * 23.) * .4); base += (fleck > .985 ? .07 : 0.) - (fleck < .03 ? .025 : 0.); float dust = textureLod(T, clamp(q.xy, 0., 1.), 4.).x * (any(lessThan(q.xy, vec2(0))) || any(greaterThan(q.xy, vec2(1))) ? 0. : 1.); base += dust * 5. * vec3(.9, .88, .84) * step(.62, hash(floor(s * 700.))); gloss = .5; }
  vec3 to = lamp - q; float far = length(to); vec3 l = to / far;
  // Flour throws a shadow away from the lamp
  float lit = 1., reach = min(far * .9, (${TOP} - q.z) / max(l.z, .08)), jog = hash(gl_FragCoord.xy) ; for (int i = 0; i < 18; i++) { float s = reach * (float(i) + .4 + jog * .6) / 18.; vec3 w = q + l * s; float over = ht(w.xy) - w.z - .0007; lit = min(lit, 1. - clamp(over * 340., 0., 1.)); }
  float near = 2.0 / (1. + far * far * 2.1), soft = textureLod(T, clamp(q.xy, 0., 1.), 3.).x, hollow = flour ? clamp(.45 + (heap - soft) * 60., .35, 1.) : 1. - clamp(soft * 26., 0., .55);
  vec3 half_ = normalize(l - d); float shine = gloss * pow(max(dot(nrm, half_), 0.), 14.) * .17;
  vec3 col = base * (vec3(1., .91, .76) * max(dot(nrm, l), 0.) * lit * near + (flour ? vec3(.40, .42, .46) : vec3(.31, .31, .30)) * hollow * (.7 + .3 * nrm.z)) + vec3(1., .86, .66) * shine * lit * near;
  if (flour) col += base * .20 * near;
  col = col / (1. + max(col - .72, 0.) * .55); col = pow(clamp(col, 0., 1.), vec3(.82)); o = vec4(col + (hash(gl_FragCoord.xy + 3.) - .5) / 160., 1);
}`;
const normal = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

/** Straight above, with the floor filling the frame. lean moves the eye, so the heaps part as you look round them. */
export const above = (x0: number, y0: number, w: number, h: number, lean: { x: number; y: number }): Cam => { const e = [x0 + w / 2 + lean.x, y0 + h / 2 + lean.y, 1.35]; return { eye: e, x: [w / 2, 0, 0], y: [0, h / 2, 0], z: [x0 + w / 2 - e[0], y0 + h / 2 - e[1], -e[2]] }; };
/** A camera in the room. wide is the half-width seen at a distance of 1. */
export function stand(eye: number[], at: number[], wide: number, ratio: number): Cam {
  const unit = (v: number[]) => { const l = Math.hypot(...v); return v.map((n) => n / l); }, cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], z = unit(at.map((v, i) => v - eye[i])), x = unit(cross(z, [0, 0.02, 1])), y = cross(x, z); return { eye, x: x.map((v) => v * wide), y: y.map((v) => v * wide * ratio), z };
}
const inverse = (c: Cam) => { const [a, b, d] = [c.x, c.y, c.z], cr = (p: number[], q: number[]) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], r0 = cr(b, d), r1 = cr(d, a), r2 = cr(a, b), det = a[0] * r0[0] + a[1] * r0[1] + a[2] * r0[2]; return [r0[0], r1[0], r2[0], r0[1], r1[1], r2[1], r0[2], r1[2], r2[2]].map((v) => v / det); };

export function floor() {
  const canvas = document.createElement('canvas'), g = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true }); if (!g || !(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'))) return null;
  const build = (v: string, f: string) => { const p = g.createProgram()!; for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]] as const) { const x = g.createShader(t)!; g.shaderSource(x, s); g.compileShader(x); g.attachShader(p, x); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.warn('floor', g.getProgramInfoLog(p), ...(g.getAttachedShaders(p) ?? []).map((x) => g.getShaderInfoLog(x))); return null; } return p; };
  const splat = build(SPLAT, SPLATF), fall = build(FALL, FALLF), light = build(QUAD, LIGHT), empty = g.createVertexArray(); if (!splat || !fall || !light) return null;
  let lost = false, none: WebGLTexture | null = null; canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
  const u = (p: WebGLProgram, n: string) => g.getUniformLocation(p, n), U = { eye: u(light, 'eye'), lamp: u(light, 'lamp'), cam: u(light, 'cam'), fe: u(fall, 'eye'), fi: u(fall, 'inv'), ff: u(fall, 'front'), fb: u(fall, 'band'), ft: u(fall, 'tall') };

  return {
    canvas, lost: () => lost,
    pour({ line, pace, dots, gap }: Plan): Pile {
      const each = 14, thick = gap * 0.105, L = (line.length - 1) * each, per = 260, count = L + dots.length * per, a = new Float32Array(count * F), rows: number[][] = [];
      for (let j = 0; j < line.length - 1; j++) { const p = line[j], q = line[j + 1], l = Math.hypot(q.x - p.x, q.y - p.y) || 1, nx = -(q.y - p.y) / l, ny = (q.x - p.x) / l, slow = 1 - pace[j], w = thick * (0.72 + slow * 0.5), high = gap * (0.1 + slow * 0.07);
        for (let e = 0; e < each; e++) { const f = Math.random(), stray = Math.random() < 0.07, o = normal() * w * (stray ? 2.3 : 0.92), r = 0.0013 + Math.random() * 0.0012; rows.push([p.x + (q.x - p.x) * f + nx * o, 1 - (p.y + (q.y - p.y) * f + ny * o), stray ? 0.0008 : high * Math.exp(-1.7 * (o / w) ** 2) * (0.82 + Math.random() * 0.18), r, 0, (j + f) / (line.length - 1)]); } }
      for (const d of dots) for (let e = 0; e < per; e++) { const t = Math.random() * 6.283, R = gap * (d.kept ? 0.29 : d.big ? 0.2 : 0.135), f = Math.sqrt(Math.random()) * (Math.random() < 0.05 ? 1.35 : 1), r = 0.0013 + Math.random() * 0.0013; rows.push([d.x + Math.cos(t) * R * f, 1 - (d.y + Math.sin(t) * R * f), R * 1.15 * Math.max(0.02, 1 - f) * (0.85 + Math.random() * 0.15), r, 1, d.when + 0.012 + Math.random() * 0.012]); }
      rows.sort((p, q) => p[5] - q[5]).forEach((r, i) => a.set(r, i * F));
      const tex = g.createTexture()!, frame = g.createFramebuffer()!, buffer = g.createBuffer()!, vao = g.createVertexArray()!;
      g.bindTexture(g.TEXTURE_2D, tex); g.texStorage2D(g.TEXTURE_2D, 6, g.RGBA16F, MAP, MAP); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
      g.bindFramebuffer(g.FRAMEBUFFER, frame); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tex, 0); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, buffer); g.bufferData(g.ARRAY_BUFFER, a, g.DYNAMIC_DRAW);
      g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, F * 4, 0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 2, g.FLOAT, false, F * 4, 16); g.bindVertexArray(null);
      return { grains: a, count, laid: -1, tex, frame, buffer, vao, stale: false };
    },
    /** Draws the floor at w by h pixels. front runs from 0 to 1 along the line; past 1 everything has landed. */
    draw(p: Pile | null, front: number, w: number, h: number, cam: Cam, lamp: number[]) {
      w = Math.round(w); h = Math.round(h); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      let to = 0; if (p) {
        let lo = 0, hi = p.count; while (lo < hi) { const m = (lo + hi) >> 1; if (p.grains[m * F + 5] <= front) lo = m + 1; else hi = m; } to = lo;
        if (p.stale || to < p.laid || p.laid < 0) { g.bindFramebuffer(g.FRAMEBUFFER, p.frame); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); if (p.stale) { g.bindBuffer(g.ARRAY_BUFFER, p.buffer); g.bufferSubData(g.ARRAY_BUFFER, 0, p.grains); } p.stale = false; p.laid = 0; }
        if (to > p.laid) { g.useProgram(splat); g.bindFramebuffer(g.FRAMEBUFFER, p.frame); g.viewport(0, 0, MAP, MAP); g.bindVertexArray(p.vao); g.enable(g.BLEND); g.blendEquation(g.MAX); g.blendFunc(g.ONE, g.ONE); g.drawArrays(g.POINTS, p.laid, to - p.laid); g.disable(g.BLEND); p.laid = to; }
        g.bindTexture(g.TEXTURE_2D, p.tex); g.generateMipmap(g.TEXTURE_2D);
      } else g.bindTexture(g.TEXTURE_2D, blank());
      g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, w, h); g.useProgram(light); g.bindVertexArray(empty); g.uniform3fv(U.eye, cam.eye); g.uniform3fv(U.lamp, lamp); g.uniformMatrix3fv(U.cam, false, [...cam.x, ...cam.y, ...cam.z]); g.drawArrays(g.TRIANGLES, 0, 3);
      if (p && front > 0 && to < p.count) { const band = 0.012; let n = to; while (n < p.count && p.grains[n * F + 5] < front + band) n++; if (n > to) { g.useProgram(fall); g.bindVertexArray(p.vao); g.uniform3fv(U.fe, cam.eye); g.uniformMatrix3fv(U.fi, false, inverse(cam)); g.uniform1f(U.ff, front); g.uniform1f(U.fb, band); g.uniform1f(U.ft, h); g.drawArrays(g.POINTS, to, n - to); } }
      return canvas;
    },
    /** A finger through the flour, in floor units with y upwards. */
    smudge(p: Pile, x: number, y: number, dx: number, dy: number, R = 0.042) {
      const a = p.grains; let hit = false; for (let i = 0; i < a.length; i += F) { const u = a[i] - x, v = a[i + 1] - y; if (u > R || u < -R || v > R || v < -R) continue; const d = (u * u + v * v) / (R * R); if (d > 1) continue; const k = (1 - d) * (0.3 + Math.random() * 0.7); a[i] += dx * k + u * k * 0.06; a[i + 1] += dy * k + v * k * 0.06; a[i + 2] *= 1 - k * 0.12; hit = true; }
      if (hit) p.stale = true; return hit;
    },
    end() { g.getExtension('WEBGL_lose_context')?.loseContext(); },
    sweep(p: Pile | null) { if (!p) return; g.deleteTexture(p.tex); g.deleteFramebuffer(p.frame); g.deleteBuffer(p.buffer); g.deleteVertexArray(p.vao); },
  };
  function blank() { if (!none) { none = g!.createTexture()!; g!.bindTexture(g!.TEXTURE_2D, none); g!.texStorage2D(g!.TEXTURE_2D, 6, g!.RGBA16F, 32, 32); g!.texParameteri(g!.TEXTURE_2D, g!.TEXTURE_MIN_FILTER, g!.LINEAR_MIPMAP_LINEAR); g!.generateMipmap(g!.TEXTURE_2D); } return none; }
}
export type Floor = NonNullable<ReturnType<typeof floor>>;
