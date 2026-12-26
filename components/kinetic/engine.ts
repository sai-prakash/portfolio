// A wall of blank paper pieces. Each one is a solid card that can tilt any way. The only things that make a picture are the light, the angle and the shadow.
export const ASPECT = 1.134, LAMP = [-1.15, 1.9, 3.1];
const HEAD = `#version 300 es
precision highp float; precision highp sampler2DShadow;`;
const POSE = `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 at; layout(location=3) in vec4 pose; uniform vec3 size;
mat3 lean(vec2 a) { float t = length(a); if (t < 1e-4) return mat3(1.0); vec2 u = a / t; float s = sin(t), c = cos(t), k = 1.0 - c; return mat3(1.0 - u.x * u.x * k, -u.x * u.y * k, -s * u.x, -u.x * u.y * k, 1.0 - u.y * u.y * k, -s * u.y, s * u.x, s * u.y, c); }
vec3 place(mat3 m) { return m * (p * size * vec3(at.w, at.w, 1.0)) + vec3(at.xy, at.z + pose.z); }`;
const DEPTH = `${HEAD}
${POSE} uniform mat4 lamp; void main() { gl_Position = lamp * vec4(place(lean(pose.xy)), 1.0); }`;
const VERT = `${HEAD}
${POSE} uniform mat4 lamp; uniform vec3 view; uniform float wall; out vec3 world; out vec3 way; out vec4 inLamp; out vec2 on; flat out float mine; flat out float top;
void main() { vec3 r; if (wall > 0.5) { r = vec3(p.xy * vec2(${ASPECT.toFixed(3)}, 1.0) * 1.1, -0.30); way = vec3(0, 0, 1); mine = 0.5; top = 0.0; } else { mat3 m = lean(pose.xy); r = place(m); way = m * n; mine = fract(sin(dot(at.xy, vec2(127.1, 311.7))) * 43758.5); top = n.z; }
  world = r; on = p.xy; inLamp = lamp * vec4(r + way * 0.004, 1.0); float a = cos(view.x), b = sin(view.x), c = cos(view.y), d = sin(view.y); r = vec3(r.x * a + r.z * b, r.y, r.z * a - r.x * b); r = vec3(r.x, r.y * c - r.z * d, r.y * d + r.z * c); gl_Position = vec4(r.x / ${ASPECT.toFixed(3)}, r.y, -r.z * 0.2, 1.0 - r.z / 5.5); }`;
const FRAG = `${HEAD} in vec3 world; in vec3 way; in vec4 inLamp; in vec2 on; flat in float mine; flat in float top; uniform sampler2DShadow shade; uniform vec3 bulb, sheet, size; uniform float wall, night, rest; out vec4 o;
float grain(vec2 q) { return fract(sin(dot(floor(q), vec2(12.9898, 78.233))) * 43758.5453); }
void main() { vec3 l = normalize(bulb - world), n = normalize(gl_FrontFacing ? way : way); vec3 s = inLamp.xyz / inLamp.w * 0.5 + 0.5; float lit = 0.0; vec2 e = vec2(1.1 / 1536.0, 0.0);
  lit = (texture(shade, vec3(s.xy + e.xy, s.z)) + texture(shade, vec3(s.xy - e.xy, s.z)) + texture(shade, vec3(s.xy + e.yx, s.z)) + texture(shade, vec3(s.xy - e.yx, s.z))) * 0.25;
  float d = max(dot(n, l), 0.0) / rest, low = smoothstep(-size.y * 1.3, size.y * 0.2, world.z);
  float away = smoothstep(0.62, 1.0, length((world.xy + vec2(0.08, 0.0)) * vec2(0.86, 0.92))), open = mix(0.55, 1.0, low); float v = 0.18 * open + 0.82 * d * mix(0.36, 1.0, lit);
  if (wall > 0.5) v = 0.16 + 0.10 * lit; if (top < 0.5) v = mix(v, night > 0.5 ? 0.5 : 0.97, away);
  v *= 1.0 + (mine - 0.5) * 0.035 + (grain(world.xy * 420.0) - 0.5) * 0.03; if (top > 0.5) v *= 1.0 + 0.05 * smoothstep(0.7, 1.0, max(abs(on.x), abs(on.y))) * sign(dot(on, l.xy));
  vec2 q = abs(world.xy) / vec2(${ASPECT.toFixed(3)}, 1.0); float edge = (1.0 - smoothstep(0.62, 0.99, q.x)) * (1.0 - smoothstep(0.80, 0.995, q.y));
  vec3 c = sheet * mix(vec3(0.90, 0.80, 0.72), vec3(1.0), smoothstep(0.1, 0.9, v)) * v; if (night > 0.5) { vec2 g = world.xy - vec2(-0.12, 0.05) - bulb.xy * 0.05; float pool = exp(-dot(g, g) * 1.45); c *= mix(vec3(0.86, 0.68, 0.52), vec3(1.10, 1.05, 0.98), pool) * pool; } else c = min(c, sheet * 1.025);
  o = vec4(min(c, 1.0) * edge, edge); }`;
/** One card: top, bottom and four edges. */
const CARD = (() => { const o: number[] = [], face = (q: number[][], n: number[]) => { for (const i of [0, 1, 2, 0, 2, 3]) o.push(...q[i], ...n); };
  face([[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]], [0, 0, 1]); face([[-1, -1, -1], [1, -1, -1], [1, -1, 0], [-1, -1, 0]], [0, -1, 0]); face([[-1, 1, 0], [1, 1, 0], [1, 1, -1], [-1, 1, -1]], [0, 1, 0]); face([[1, -1, 0], [1, -1, -1], [1, 1, -1], [1, 1, 0]], [1, 0, 0]); face([[-1, -1, -1], [-1, -1, 0], [-1, 1, 0], [-1, 1, -1]], [-1, 0, 0]);
  return new Float32Array(o); })();
type V = number[]; const sub = (a: V, b: V) => a.map((v, i) => v - b[i]), unit = (a: V) => { const d = Math.hypot(...a); return a.map((v) => v / d); }, cross = (a: V, b: V) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** What the lamp sees, so the shadows fall where they should. */
function seen(from: V) { const z = unit(sub(from, [0, 0, 0])), x = unit(cross([0, 1, 0.001], z)), y = cross(z, x), far = Math.hypot(...from), a = far - 1.9, b = far + 1.9, f = far / 1.62, V4 = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, from), -dot(y, from), -dot(z, from), 1], P = [f, 0, 0, 0, 0, f, 0, 0, 0, 0, (a + b) / (a - b), -1, 0, 0, 2 * a * b / (a - b), 0], o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += P[k * 4 + r] * V4[c * 4 + k]; return o; }

export type Scene = { bulb: V; sheet: V; night: boolean; yaw: number; pitch: number };
export function wall(canvas: HTMLCanvasElement, at: Float32Array, size: [number, number, number]) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true }); if (!gl) return null; const n = at.length / 4, S = 1536;
  const make = (v: string, f: string) => { const p = gl.createProgram()!; for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const h = gl.createShader(t)!; gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.warn('kinetic', gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null; };
  const cast = make(DEPTH, `${HEAD}\nvoid main() {}`), show = make(VERT, FRAG); if (!cast || !show) return null; const u = (p: WebGLProgram, k: string) => gl.getUniformLocation(p, k);
  const put = (data: Float32Array, use: number) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); return b; }, link = (i: number, k: number, stride: number, off: number, each: number) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, stride, off); gl.vertexAttribDivisor(i, each); };
  put(CARD, gl.STATIC_DRAW); link(0, 3, 24, 0, 0); link(1, 3, 24, 12, 0); put(at, gl.STATIC_DRAW); link(2, 4, 16, 0, 1); const live = put(new Float32Array(n * 4), gl.DYNAMIC_DRAW); link(3, 4, 16, 0, 1);
  const map = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, map); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, S, S); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const room = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, room); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0); gl.drawBuffers([gl.NONE]); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); const flat = LAMP[2] / Math.hypot(...LAMP);
  return (pose: Float32Array, s: Scene) => {
    const lamp = seen(s.bulb); gl.bindBuffer(gl.ARRAY_BUFFER, live); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pose);
    gl.bindFramebuffer(gl.FRAMEBUFFER, room); gl.viewport(0, 0, S, S); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(cast); gl.uniform3f(u(cast, 'size'), ...size); gl.uniformMatrix4fv(u(cast, 'lamp'), false, lamp); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); gl.drawArraysInstanced(gl.TRIANGLES, 0, CARD.length / 6, n); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(show); gl.uniform3f(u(show, 'size'), ...size); gl.uniformMatrix4fv(u(show, 'lamp'), false, lamp); gl.uniform3f(u(show, 'view'), s.yaw, s.pitch, 0); gl.uniform3fv(u(show, 'bulb'), s.bulb); gl.uniform3fv(u(show, 'sheet'), s.sheet); gl.uniform1f(u(show, 'night'), s.night ? 1 : 0); gl.uniform1f(u(show, 'rest'), flat);
    gl.uniform1f(u(show, 'wall'), 0); gl.drawArraysInstanced(gl.TRIANGLES, 0, CARD.length / 6, n); gl.uniform1f(u(show, 'wall'), 1); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, 1);
  };
}
