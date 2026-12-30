/** Two soft passes over the words, then a wide, soft edge around them. The upper half of each value is the words, the lower half is the edge.
    It stops between passes, so a slow phone can answer a tap. */
export function* soften(a: Float32Array, cols: number, rows: number): Generator<void, Float32Array> {
  const n = a.length, b = new Float32Array(n);
  for (let pass = 0; pass < 2; pass++) {
    for (let j = 0, i0 = 0; j < rows; j++, i0 += cols) for (let i = 0; i < cols; i++) { const k = i0 + i; b[k] = (a[k] * 2 + a[i ? k - 1 : k] + a[i < cols - 1 ? k + 1 : k]) / 4; }
    yield;
    for (let j = 0, i0 = 0; j < rows; j++, i0 += cols) { const up = j ? -cols : 0, down = j < rows - 1 ? cols : 0; for (let k = i0; k < i0 + cols; k++) a[k] = (b[k] * 2 + b[k + up] + b[k + down]) / 4; }
    yield;
  }
  let far = Float32Array.from(a), to = new Float32Array(n); const R = 9, wide = R * 2 + 1;
  for (let pass = 0; pass < 2; pass++) for (const across of [true, false]) {
    const lines = across ? rows : cols, long = across ? cols : rows, step = across ? 1 : cols, skip = across ? cols : 1, end = (long - 1) * step;
    for (let q = 0; q < lines; q++) {
      const s = q * skip; let sum = 0; for (let i = -R; i <= R; i++) sum += far[s + Math.min(end, Math.max(0, i * step))];
      for (let i = 0, k = 0; i < long; i++, k += step) { to[s + k] = sum / wide; const on = k + (R + 1) * step, off = k - R * step; sum += far[s + (on < end ? on : end)] - far[s + (off > 0 ? off : 0)]; }
    }
    [far, to] = [to, far]; yield;
  }
  for (let k = 0; k < n; k++) to[k] = a[k] * 0.5 + Math.min(1, Math.max(a[k], far[k] * 1.5)) * 0.5;
  return to;
}
