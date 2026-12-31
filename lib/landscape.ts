/* The same 100,000 prices, looked at from closer and closer. The back row averages thousands of prices for every column,
   the front row averages a hundred. Nothing is drawn that isn't in the prices. */
import { CRASH_LENGTH, CRASH_PRICE, everyNth, lowAndHigh, makeSeries, POINTS } from './series.ts';

export const COLUMNS = 1000, ROWS = 58, CRASH_AT = 63_217;
export function landscape() {
  const { prices } = makeSeries(CRASH_AT), sums = new Float64Array(POINTS + 1); for (let i = 0; i < POINTS; i++) sums[i + 1] = sums[i] + prices[i];
  const rows = Array.from({ length: ROWS }, (_, r) => {
    const wide = Math.round(100 * 90 ** (1 - r / (ROWS - 1)));
    return Float32Array.from({ length: COLUMNS }, (_, c) => { const mid = (c + 0.5) * (POINTS / COLUMNS), a = Math.max(0, Math.round(mid - wide / 2)), b = Math.min(POINTS, Math.round(mid + wide / 2)); return (sums[b] - sums[a]) / (b - a); });
  });
  return { rows, thin: everyNth(prices, COLUMNS), whole: lowAndHigh(prices, COLUMNS), close: Array.from(prices.subarray(CRASH_AT - 50, CRASH_AT + 51)), crash: { at: CRASH_AT, long: CRASH_LENGTH, price: CRASH_PRICE } };
}
