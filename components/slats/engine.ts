// A blind made of 3D slats. Each slat has a picture on both sides and a yellow edge you only see while it turns.
const VERT = `attribute vec3 p; attribute vec3 n; attribute float f; uniform float a, y, h, t, m; uniform vec2 tilt; uniform vec2 v; varying vec2 uv; varying vec3 no; varying float side; varying float deep;
void main() { float c = cos(a), s = sin(a); vec3 q = vec3(p.x, p.y * h, p.z * t), r = vec3(q.x, q.y * c - q.z * s + y, q.y * s + q.z * c), k = vec3(n.x, n.y * c - n.z * s, n.y * s + n.z * c);
  float cy = cos(tilt.x), sy = sin(tilt.x), cx = cos(tilt.y), sx = sin(tilt.y); r = vec3(r.x * cy + r.z * sy, r.y, -r.x * sy + r.z * cy); r = vec3(r.x, r.y * cx - r.z * sx, r.y * sx + r.z * cx); k = vec3(k.x * cy + k.z * sy, k.y, -k.x * sy + k.z * cy); k = vec3(k.x, k.y * cx - k.z * sx, k.y * sx + k.z * cx);
  uv = vec2(p.x * 0.5 + 0.5, mix(v.x, v.y, 0.5 - p.y * (f > 1.5 ? -0.5 : 0.5))); no = k; side = f; deep = r.z; gl_Position = vec4(r.xy / m, -r.z * 0.4, 1.0 - r.z / 3.4); }`;
const FRAG = `precision mediump float; uniform sampler2D front, back; uniform vec3 edge; uniform float night; varying vec2 uv; varying vec3 no; varying float side; varying float deep;
void main() { vec3 n = normalize(no), l = normalize(vec3(-0.25, 0.8, 1.0)); float d = max(dot(n, l), 0.0) / l.z, g = pow(max(dot(n, normalize(l + vec3(0.0, 0.0, 1.0))), 0.0), 26.0), flat_ = smoothstep(0.985, 1.0, n.z);
  vec3 c = side < 0.5 ? edge : side < 1.5 ? texture2D(front, uv).rgb : texture2D(back, uv).rgb;
  float light = side < 0.5 ? 0.86 + 0.14 * d : mix(0.34 + 0.66 * min(d, 1.12), 1.0, flat_); c *= light; c += g * (1.0 - flat_) * (night > 0.5 ? 0.09 : 0.05); gl_FragColor = vec4(c, 1.0); }`;

/** Two big sides and two long edges, as triangles: place, direction and which side it is. */
const SOLID = (() => { const o: number[] = [], quad = (c: number[][], n: number[], f: number) => { for (const i of [0, 1, 2, 0, 2, 3]) o.push(...c[i], ...n, f); };
  quad([[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [0, 0, 1], 1); quad([[-1, 1, -1], [1, 1, -1], [1, -1, -1], [-1, -1, -1]], [0, 0, -1], 2); quad([[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], [0, 1, 0], 0); quad([[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], [0, -1, 0], 0);
  return new Float32Array(o); })();

export type Slat = { angle: number; front: number; back: number };
export function blind(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) return null;
  const made = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram()!; gl.attachShader(pr, made(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, made(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, SOLID, gl.STATIC_DRAW); ([['p', 3, 0], ['n', 3, 12], ['f', 1, 24]] as const).forEach(([name, size, off]) => { const at = gl.getAttribLocation(pr, name); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, 28, off); });
  const at = Object.fromEntries(['a', 'y', 'h', 't', 'm', 'tilt', 'v', 'front', 'back', 'edge', 'night'].map((k) => [k, gl.getUniformLocation(pr, k)])), art: WebGLTexture[] = [];
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.uniform1i(at.front, 0); gl.uniform1i(at.back, 1);
  return {
    paint(n: number, source: HTMLCanvasElement) { art[n] ??= gl.createTexture()!; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, art[n]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); },
    /** `step` is the height of one slat as a share of the picture, and `margin` is how much larger the canvas is. */
    draw(slats: Slat[], step: number, margin: number, tilt: [number, number], edge: number[], night: boolean) {
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1f(at.m, margin); gl.uniform2f(at.tilt, tilt[0], tilt[1]); gl.uniform3f(at.edge, edge[0], edge[1], edge[2]); gl.uniform1f(at.night, night ? 1 : 0);
      slats.forEach((s, i) => { const top = i * step, end = Math.min(1, top + step), h = end - top; if (h < 0.002) return; gl.uniform1f(at.a, s.angle); gl.uniform1f(at.y, 1 - top - end); gl.uniform1f(at.h, h); gl.uniform1f(at.t, step * 0.11); gl.uniform2f(at.v, top, end); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, art[s.front]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, art[s.back]); gl.drawArrays(gl.TRIANGLES, 0, SOLID.length / 7); });
    },
  };
}
