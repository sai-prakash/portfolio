/* The few lines of WebGL both openings share */
export const FULL = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1, 0, 1); }`;
export const NOISE = `
float hash(vec2 p) { p = mod(p, 1024.); p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
float fbm(vec2 p) { return vn(p) * .5 + vn(p * 2.03 + 7.) * .28 + vn(p * 4.1 + 19.) * .15 + vn(p * 8.3 + 31.) * .07; }`;

export type Program = { use: () => void; at: (name: string) => WebGLUniformLocation | null };
export function program(gl: WebGL2RenderingContext, vert: string, frag: string): Program {
  const p = gl.createProgram()!, known = new Map<string, WebGLUniformLocation | null>();
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? 'shader'); gl.attachShader(p, s); gl.deleteShader(s); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'program');
  return { use: () => gl.useProgram(p), at: (n) => { if (!known.has(n)) known.set(n, gl.getUniformLocation(p, n)); return known.get(n)!; } };
}
/** A drawing, kept sharp when it is seen small or at an angle. */
export function picture(gl: WebGL2RenderingContext, from?: TexImageSource, sharp = true) {
  const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); const wrap = gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, sharp ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  if (from) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, from); if (sharp) { gl.generateMipmap(gl.TEXTURE_2D); const more = gl.getExtension('EXT_texture_filter_anisotropic'); if (more) gl.texParameterf(gl.TEXTURE_2D, more.TEXTURE_MAX_ANISOTROPY_EXT, 8); } }
  return t;
}
/** The site's own colour, so a canvas never holds a second copy of a token. */
export function token(name: string): [number, number, number] {
  const v = getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim(), hex = v.match(/^#(..)(..)(..)$/);
  if (hex) return hex.slice(1).map((h) => parseInt(h, 16) / 255) as [number, number, number];
  const n = v.match(/[\d.]+/g)?.slice(0, 3).map((x) => +x / 255); return n?.length === 3 ? (n as [number, number, number]) : [0, 0, 0];
}
