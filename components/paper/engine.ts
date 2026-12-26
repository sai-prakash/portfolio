// Hundreds of paper scales. Flat, they are exactly the picture. Lifted, each one catches the light and drops a shadow.
export const ASPECT = 1066 / 940, COLS = 33, ROWS = 21;
const VERT = `#version 300 es
precision highp float; in vec2 p; in vec2 c; in vec4 s; in vec4 w; uniform vec2 e1, e2; uniform vec3 view; uniform float pass; out vec2 at; out vec2 even; out vec2 odd; out vec3 no; out float up; out float seen; flat out float turned;
void main() { float over = pass > 0.5 && pass < 1.5 ? 1.16 : 1.0; vec2 q = vec2(p.x * over, p.y); float solid = w.w, along = length(e1), lift = s.x * solid, turn = s.y; if (pass < 0.5) q = (q - 0.5) * 1.05 + 0.5; vec2 dir = e1 / along;
  vec2 flatAt = c + e1 * q.x + e2 * q.y; float spin = solid > 0.5 ? turn : (cos(turn) < 0.0 ? 3.14159265 : 0.0); float a = q.x - 0.5; float x = 0.5 + a * cos(spin), z = a * sin(spin); vec2 r = vec2(x * cos(lift) - z * sin(lift), x * sin(lift) + z * cos(lift)) * along;
  vec3 at3 = vec3(c + dir * r.x + e2 * q.y, r.y + w.x * 0.004); at3 += solid * vec3(s.z * vec2(1.5 + w.y * 1.1, 0.34 + w.x * 0.9), s.z * (0.5 + w.y));
  float phi = lift + spin; no = vec3(-dir * sin(phi), cos(phi)); if (no.z < 0.0) no = -no; up = max(at3.z - w.x * 0.004, 0.0) * solid;
  bool rests = lift < 0.0005 && s.z < 0.0005 && abs(sin(spin)) < 0.002; if (pass < 0.5) { at3 = vec3(flatAt, 0.0); } else if (rests || solid < 0.5) { at3 = vec3(9.0, 9.0, 0.0); } else if (pass > 1.5) { vec2 mid = at3.xy; float h = max(at3.z, 0.0); at3 = vec3(mid + vec2(0.55, -0.40) * h + (q - 0.5) * vec2(0.03, -0.03) * step(0.01, h), 0.0005); up = h; }
  at = q; even = flatAt; odd = pass < 0.5 ? flatAt : c + e1 * (1.0 - q.x) + e2 * q.y; seen = pass < 0.5 ? (solid > 0.5 ? clamp(1.0 - s.z * 9.0, 0.0, 1.0) : s.w) : s.w; turned = cos(turn) < 0.0 ? 1.0 : 0.0;
  vec3 v = at3; v.x += v.z * view.x; v.y += v.z * view.y; gl_Position = vec4(v.x / ${ASPECT.toFixed(5)} / 1.0, v.y, -v.z * 0.2, 1.0 - v.z * 0.16); gl_Position.xy *= view.z; }`;
const FRAG = `#version 300 es
precision highp float; in vec2 at; in vec2 even; in vec2 odd; in vec3 no; in float up; in float seen; flat in float turned; uniform sampler2D A, B; uniform vec3 paper, page; uniform float pass, lamp; out vec4 o;
vec3 pic(vec2 p, float k) { vec2 u = vec2(p.x / ${ASPECT.toFixed(5)} * 0.5 + 0.5, 0.5 - p.y * 0.5); if (u.x < 0.0 || u.x > 1.0 || u.y < 0.0 || u.y > 1.0) return vec3(1.0); return k < 0.5 ? texture(A, u).rgb : texture(B, u).rgb; }
void main() { vec2 where = turned < 0.5 ? even : odd; float glow = 1.0; if (lamp > 0.5) { vec2 d = (even - vec2(0.06, 0.02)) / vec2(1.02, 1.02); glow = exp(-pow(dot(d, d), 1.7)) * (1.0 - smoothstep(0.72, 0.99, abs(even.x) / ${ASPECT.toFixed(5)})) * (1.0 - smoothstep(0.76, 0.99, abs(even.y))); }
  if (pass > 1.5) { vec2 k = smoothstep(0.0, 0.35, at) * (1.0 - smoothstep(0.65, 1.0, at)); o = vec4(vec3(0.20, 0.12, 0.05) * 0.0, k.x * k.y * clamp(up * 5.0, 0.0, 1.0) * 0.42 * seen * glow); return; }
  vec3 c = pic(where, turned) * paper; if (pass < 0.5) { c = mix(c, c * 0.52 * vec3(1.0, 0.94, 0.86), clamp(up * 14.0, 0.0, 0.62)); }
  else { vec3 l = normalize(vec3(-0.55, 0.45, 0.80)); float d = dot(normalize(no), l) / l.z, bent = 1.0 - no.z; c *= mix(1.0, clamp(0.34 + 0.66 * d, 0.42, 1.03), smoothstep(0.0, 0.05, bent)); float rim = smoothstep(0.94, 0.985, at.x / 1.16) + smoothstep(0.955, 0.99, at.y); c = mix(c, vec3(0.98, 0.72, 0.10), clamp(rim, 0.0, 1.0) * smoothstep(0.02, 0.10, bent) * 0.8); }
  c = min(c, 1.0); if (lamp > 0.5) c = mix(page, c * mix(vec3(0.80, 0.62, 0.44), vec3(1.0), glow), glow); else c = mix(page, c, smoothstep(-0.995, -0.95, even.y)); o = vec4(c * seen, seen); }`;

export type Look = { paper: number[]; page: number[]; lamp: boolean; yaw: number; pitch: number };
/** Where every scale sits: rows that rise to the right like the ones in the picture, each row shifted by half. */
export const E1 = [0.0735, 0.0075], E2 = [-0.016, -0.0985];
export function layout() {
  const c: number[] = [], w: number[] = []; const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let r = -2; r < ROWS + 2; r++) for (let q = -3; q < COLS + 5; q++) { const x = -ASPECT + (q + (r % 2 ? 0.5 : 0)) * E1[0] - (r - ROWS / 2) * E2[0] * 0 + r * E2[0] + 0.16, y = 1.06 + (q + (r % 2 ? 0.5 : 0) - COLS / 2) * E1[1] + r * E2[1]; if (x < -ASPECT - 0.12 || x > ASPECT + 0.05 || y < -1.05 || y > 1.16) continue; const i = c.length / 2; c.push(x, y); w.push(rnd(i, 1), rnd(i, 2), rnd(i, 3), 0); }
  return { c: new Float32Array(c), w: new Float32Array(w), n: c.length / 2 };
}
export function scales(canvas: HTMLCanvasElement, map: ReturnType<typeof layout>) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) return null;
  const made = (t: number, src: string) => { const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s); return s; }; const pr = gl.createProgram()!, vs = made(gl.VERTEX_SHADER, VERT), fs = made(gl.FRAGMENT_SHADER, FRAG); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('paper', gl.getProgramInfoLog(pr), gl.getShaderInfoLog(vs), gl.getShaderInfoLog(fs)); return null; } gl.useProgram(pr);
  const buffer = (name: string, size: number, data: Float32Array, each: number, use: number) => { const b = gl.createBuffer(), at = gl.getAttribLocation(pr, name); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); if (at >= 0) { gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(at, each); } return b; };
  buffer('p', 2, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 0, gl.STATIC_DRAW); buffer('c', 2, map.c, 1, gl.STATIC_DRAW); const own = buffer('w', 4, map.w, 1, gl.DYNAMIC_DRAW); const live = buffer('s', 4, new Float32Array(map.n * 4), 1, gl.DYNAMIC_DRAW);
  const u = Object.fromEntries(['e1', 'e2', 'view', 'pass', 'A', 'B', 'paper', 'page', 'lamp'].map((k) => [k, gl.getUniformLocation(pr, k)])), art: WebGLTexture[] = []; gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1); gl.uniform2f(u.e1, E1[0], E1[1]); gl.uniform2f(u.e2, E2[0], E2[1]); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL);
  return {
    /** Which scales carry something. Bare paper stays still. */
    solid(w: Float32Array) { gl.bindBuffer(gl.ARRAY_BUFFER, own); gl.bufferSubData(gl.ARRAY_BUFFER, 0, w); },
    paint(n: number, source: TexImageSource) { art[n] ??= gl.createTexture()!; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, art[n]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); },
    draw(state: Float32Array, a: number, b: number, look: Look) {
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (!art[a]) return; gl.bindBuffer(gl.ARRAY_BUFFER, live); gl.bufferSubData(gl.ARRAY_BUFFER, 0, state);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, art[a]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, art[b] ?? art[a]); gl.uniform3fv(u.paper, look.paper); gl.uniform3fv(u.page, look.page); gl.uniform1f(u.lamp, look.lamp ? 1 : 0); gl.uniform3f(u.view, look.yaw, look.pitch, 1);
      const go = (p: number) => { gl.uniform1f(u.pass, p); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, map.n); };
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); go(0); go(2); gl.enable(gl.DEPTH_TEST); go(1);
    },
  };
}

/** Look at a small copy of a picture and find the scales that carry part of the figure. */
export function figure(m: HTMLImageElement, map: ReturnType<typeof layout>) {
  const W = 266, H = 235, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(m, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, out = new Uint8Array(map.n);
  for (let i = 0; i < map.n; i++) { let lo = 255, hi = 0, sum = 0, k = 0, yellow = 0; for (let a = 0; a < 6; a++) for (let b = 0; b < 7; b++) { const x = map.c[i * 2] + E1[0] * (a + 0.5) / 6 + E2[0] * (b + 0.5) / 7, y = map.c[i * 2 + 1] + E1[1] * (a + 0.5) / 6 + E2[1] * (b + 0.5) / 7, X = Math.floor((x / ASPECT * 0.5 + 0.5) * W), Y = Math.floor((0.5 - y * 0.5) * H); if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const o = (Y * W + X) * 4, v = (d[o] + d[o + 1] + d[o + 2]) / 3; lo = Math.min(lo, v); hi = Math.max(hi, v); sum += v; k++; if (d[o] - d[o + 2] > 70) yellow++; } out[i] = k && (hi - lo > 62 || yellow > 0 || sum / k < 150) ? 1 : 0; }
  return out;
}
