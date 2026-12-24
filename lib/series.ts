/* Drawing far more points than the screen has pixels. The prices are made up, the same every time,
   and carry one very short crash. A chart has to thin the points out, and how it does that decides
   whether anyone sees the crash. */
export type Series = { prices: Float64Array; crash: number };
export const POINTS = 100_000;
export const CRASH_LENGTH = 3;
export const CRASH_PRICE = 61;

/** A random walk with a fixed seed, pulled gently back to 100 so it stays on the chart. */
export function makeSeries(crash = 63_217, seed = 7): Series {
  const prices = new Float64Array(POINTS);
  let state = seed;
  let price = 100;
  for (let i = 0; i < POINTS; i++) {
    state = (state * 1_664_525 + 1_013_904_223) >>> 0;
    price += (state / 2 ** 32 - 0.5) * 0.6 + (100 - price) * 0.0004;
    prices[i] = i >= crash && i < crash + CRASH_LENGTH ? CRASH_PRICE : price;
  }
  return { prices, crash };
}

export type Dot = { at: number; price: number };

/** Keeps one point in every so many. Quick to write, and anything between two kept points is gone. */
export function everyNth(prices: Float64Array, columns: number): Dot[] {
  const step = Math.ceil(prices.length / columns);
  const dots: Dot[] = [];
  for (let i = 0; i < prices.length; i += step) dots.push({ at: i, price: prices[i] });
  return dots;
}

/** Keeps the lowest and highest point in each column of pixels, in the order they happened. */
export function lowAndHigh(prices: Float64Array, columns: number): Dot[] {
  const dots: Dot[] = [];
  for (let c = 0; c < columns; c++) {
    const start = Math.floor((c * prices.length) / columns);
    const end = Math.floor(((c + 1) * prices.length) / columns);
    let low = start;
    let high = start;
    for (let i = start + 1; i < end; i++) {
      if (prices[i] < prices[low]) low = i;
      if (prices[i] > prices[high]) high = i;
    }
    for (const i of low < high ? [low, high] : [high, low]) dots.push({ at: i, price: prices[i] });
  }
  return dots;
}

export const lowest = (dots: Dot[]) => dots.reduce((low, d) => Math.min(low, d.price), Infinity);
