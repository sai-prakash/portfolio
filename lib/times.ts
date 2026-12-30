// Times for a call that suit both people. Sai works 9:00 to 18:00 in Bengaluru (UTC+5:30, no summer time).
export type Slot = { at: number };
const IST = 330 * 60000, HOUR = 3600000, DAY = 24 * HOUR;

// Friday and Saturday are the weekend here. The Emirates moved to Saturday and Sunday in 2022.
const FRIDAY_OFF = /^(Asia\/(Riyadh|Aden|Kuwait|Qatar|Bahrain|Muscat|Baghdad|Amman|Damascus|Gaza|Hebron)|Africa\/(Cairo|Khartoum|Tripoli|Algiers))$/;
// Month and day of the public holidays that most of Europe shares.
const HOLIDAYS = ['1-1', '12-25', '12-26'];

/** Up to `perDay` starts on each of the next `days` weekdays that fall in both working days. */
export function slots(now: number, offsetAt: (t: number) => number, zone = '', days = 3, perDay = 3): Slot[][] {
  const out: Slot[][] = [];
  const first = Math.floor((now + IST) / DAY) * DAY - IST + DAY;
  for (let d = 0; out.length < days && d < 14; d++) {
    const day = first + d * DAY, date = new Date(day + IST), weekday = date.getUTCDay();
    if (weekday === 0 || weekday === 6 || HOLIDAYS.includes(`${date.getUTCMonth() + 1}-${date.getUTCDate()}`)) continue;
    const both: Slot[] = [];
    for (let h = 9; h <= 17.5; h += 0.5) {
      const at = day + h * HOUR, local = new Date(at + offsetAt(at) * 60000), hour = local.getUTCHours() + local.getUTCMinutes() / 60, there = local.getUTCDay();
      if (hour >= 9 && hour <= 17.5 && there !== 0 && there !== 6 && !(there === 5 && FRIDAY_OFF.test(zone))) both.push({ at });
    }
    // Spread suggestions across the overlap, including its last half hour.
    const count = Math.min(both.length, perDay);
    const picked = Array.from({ length: count }, (_, i) =>
      both[Math.round(i * (both.length - 1) / Math.max(1, count - 1))]);
    if (picked.length) out.push(picked);
  }
  return out;
}
export const inBengaluru = (at: number) => new Date(at + IST).toISOString().slice(11, 16);
