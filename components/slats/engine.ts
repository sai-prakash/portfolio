// A blind made of thick paper slats. The light is worked out for every point, so the gaps, edges and shadows are real even when nothing moves.
export const RATIO = 1.25; // height of the picture for a width of 1
const HEAD = `precision highp float; uniform vec4 near[5]; uniform vec2 size; `;
const VERT = `attribute vec3 p; attribute vec3 n; attribute float f; uniform vec2 size; uniform vec4 pose; uniform vec3 view; uniform float wall; uniform vec2 v; uniform vec2 fit;
varying vec3 at; varying vec3 no; varying vec2 uv; varying float side; varying vec2 on;
void main() { vec3 r, k = n; on = p.xy;
  if (wall > 0.5) { r = vec3(p.x * 1.5, pose.y + p.y * pose.w, -0.14); }
  else { float c = cos(pose.x), s = sin(pose.x); vec3 q = vec3(p.x, p.y * size.x, p.z * size.y); r = vec3(q.x, q.y * c - q.z * s + pose.y, q.y * s + q.z * c + pose.z); k = vec3(n.x, n.y * c - n.z * s, n.y * s + n.z * c); }
  at = r; no = k; side = f; uv = vec2(p.x * 0.5 + 0.5, mix(v.x, v.y, 0.5 - p.y * (f > 1.5 ? -0.5 : 0.5)));
  float a = cos(view.x), b = sin(view.x), d = cos(view.y), e = sin(view.y); r = vec3(r.x * a + r.z * b, r.y, r.z * a - r.x * b); r = vec3(r.x, r.y * d - r.z * e, r.y * e + r.z * d);
  gl_Position = vec4(r.xy / fit, -r.z * 0.25, 1.0 - r.z / view.z); }`;
const FRAG = `${HEAD} uniform sampler2D front, back; uniform vec3 edge, stock; uniform float wall, dark; varying vec3 at; varying vec3 no; varying vec2 uv; varying float side; varying vec2 on;
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.7, 289.3))) * 43758.5); }
float grain(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float slat(vec2 p) { float d = 9.0; for (int j = 0; j < 5; j++) { if (near[j].w < 0.5) continue; vec2 q = p - near[j].yz; float c = cos(near[j].x), s = sin(near[j].x); q = abs(vec2(q.x * c + q.y * s, q.y * c - q.x * s)) - size; d = min(d, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0)); } return d; }
void main() { vec3 l = normalize(vec3(-0.42, 0.78, 0.86)); vec2 ray = l.yz, p = at.yz; vec3 n = normalize(no); float lit = 1.0, t = 0.012, x = at.x;
  float soft = wall > 0.5 ? 3.2 : 10.0; for (int i = 0; i < 9; i++) { float d = slat(p + n.yz * 0.004 + ray * t); lit = min(lit, soft * d / t + (wall > 0.5 ? 0.16 : 0.0)); t += clamp(d * 0.9, 0.016, 0.12); } lit = clamp(lit, 0.0, 1.0); lit *= lit * (3.0 - 2.0 * lit);
  if (wall > 0.5) { float s = x + l.x / l.z * 0.14; float inside = smoothstep(-1.10, -0.90, s) * (1.0 - smoothstep(0.90, 1.12, s)); gl_FragColor = vec4(0.0, 0.0, 0.0, (1.0 - lit) * inside * mix(0.24, 0.75, dark)); return; }
  float ao = 0.0, w = 1.0; for (int i = 1; i < 4; i++) { float h = 0.022 * float(i); ao += (h - slat(p + n.yz * h)) * w; w *= 0.6; } ao = clamp(1.0 - ao * 11.0, 0.25, 1.0);
  /* A soft bevel, and the tooth of the paper. */
  float rim = side > 0.5 ? smoothstep(0.90, 1.0, abs(on.y)) * sign(on.y) * (side > 1.5 ? -1.0 : 1.0) : 0.0; n = normalize(n + vec3(0.0, rim * 0.55, 0.0));
  float g = grain(at.xy * vec2(260.0, 90.0)) * 0.6 + grain(at.xy * 420.0) * 0.4; float d = max(dot(n, l), 0.0);
  vec3 ink = side < 0.5 ? edge : side > 2.5 ? stock * 0.9 : side < 1.5 ? texture2D(front, uv).rgb : texture2D(back, uv).rgb;
  vec3 c = side < 0.5 ? edge * (0.94 + 0.06 * g) : ink * stock * (0.955 + 0.06 * g); if (side > 0.5 && side < 2.5) c = max(c, vec3(0.085, 0.08, 0.078));
  float fall = 1.0 - 0.10 * smoothstep(-1.4, 1.6, at.x * 0.7 - at.y); vec3 light = vec3(1.0, 0.985, 0.955) * d * mix(0.20, 1.0, lit) * 1.03 + vec3(0.37, 0.375, 0.39) * ao; c *= light * fall; c *= mix(1.0, 0.93, dark); gl_FragColor = vec4(min(c, 1.0), 1.0); }`;

/** Front, back, two long edges and two ends: place, direction and which side it is. */
const SOLID = (() => { const o: number[] = [], quad = (c: number[][], n: number[], f: number) => { for (const i of [0, 1, 2, 0, 2, 3]) o.push(...c[i], ...n, f); };
  quad([[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [0, 0, 1], 1); quad([[-1, 1, -1], [1, 1, -1], [1, -1, -1], [-1, -1, -1]], [0, 0, -1], 2); quad([[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], [0, 1, 0], 0); quad([[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], [0, -1, 0], 0); quad([[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], [1, 0, 0], 3); quad([[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], [-1, 0, 0], 3);
  return new Float32Array(o); })();

export type Slat = { angle: number; lift: number; front: number; back: number };
export type View = { yaw: number; pitch: number; fit: [number, number]; edge: number[]; stock: number[]; dark: boolean };
export function blind(canvas: HTMLCanvasElement) {
  const two = canvas.getContext('webgl2', { antialias: true, alpha: true }) as WebGL2RenderingContext | null, gl = (two ?? canvas.getContext('webgl', { antialias: true, alpha: true })) as WebGLRenderingContext | null; if (!gl) return null;
  const made = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram()!; gl.attachShader(pr, made(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, made(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('slats', gl.getProgramInfoLog(pr), gl.getShaderInfoLog(gl.getAttachedShaders(pr)![1])); return null; } gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, SOLID, gl.STATIC_DRAW); ([['p', 3, 0], ['n', 3, 12], ['f', 1, 24]] as const).forEach(([name, size, off]) => { const at = gl.getAttribLocation(pr, name); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, 28, off); });
  const u = Object.fromEntries(['near', 'size', 'pose', 'view', 'wall', 'v', 'fit', 'front', 'back', 'edge', 'stock', 'dark'].map((k) => [k, gl.getUniformLocation(pr, k)])), art: WebGLTexture[] = [], sharp = gl.getExtension('EXT_texture_filter_anisotropic');
  const bind = (n: number) => { if (!art[n]) { art[n] = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, art[n]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255])); } gl.bindTexture(gl.TEXTURE_2D, art[n]); };
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1i(u.front, 0); gl.uniform1i(u.back, 1);
  return {
    paint(n: number, source: TexImageSource) { gl.activeTexture(gl.TEXTURE0); bind(n); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (two) gl.generateMipmap(gl.TEXTURE_2D); if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8); },
    draw(slats: Slat[], view: View) {
      const N = slats.length, cell = 2 * RATIO / N, half = cell / 2 * 0.965, thick = cell * 0.055, y = (i: number) => RATIO - (i + 0.5) * cell, around = new Float32Array(20);
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform3f(u.view, view.yaw, view.pitch, 5.2); gl.uniform2f(u.fit, view.fit[0], view.fit[1]); gl.uniform2f(u.size, half, thick); gl.uniform3fv(u.edge, view.edge); gl.uniform3fv(u.stock, view.stock); gl.uniform1f(u.dark, view.dark ? 1 : 0);
      const set = (from: number) => { for (let j = 0; j < 5; j++) { const k = from + j, s = slats[k]; around.set(s ? [s.angle, y(k), s.lift, 1] : [0, 0, 0, 0], j * 4); } gl.uniform4fv(u.near, around); };
      gl.uniform1f(u.wall, 0); gl.disable(gl.BLEND);
      slats.forEach((s, i) => { set(i - 3); gl.uniform4f(u.pose, s.angle, y(i), s.lift, 0); gl.uniform2f(u.v, (i + 0.0175) / N, (i + 0.9825) / N); gl.activeTexture(gl.TEXTURE0); bind(s.front); gl.activeTexture(gl.TEXTURE1); bind(s.back); gl.drawArrays(gl.TRIANGLES, 0, SOLID.length / 7); });
      /* The shadow on the wall comes last, so nothing is worked out twice behind a slat. */
      gl.uniform1f(u.wall, 1); gl.enable(gl.BLEND); for (let i = -2; i < N + 4; i++) { set(i - 4); gl.uniform4f(u.pose, 0, y(i), 0, cell / 2); gl.drawArrays(gl.TRIANGLES, 0, 6); }
    },
  };
}
