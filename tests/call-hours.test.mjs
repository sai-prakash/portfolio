import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slots } from '../lib/times.ts';

const hour = d => d.getUTCHours() + d.getUTCMinutes() / 60;
for (const zone of ['Europe/London', 'Europe/Berlin', 'Asia/Dubai', 'Asia/Riyadh', 'Africa/Cairo', 'Asia/Kolkata', 'Asia/Kathmandu', 'America/Los_Angeles']) {
  test('Every suggested call fits both working days in ' + zone, () => {
    const format = new Intl.DateTimeFormat('en-GB', { timeZone: zone, timeZoneName: 'longOffset' });
    function offset(at) {
      const raw = format.formatToParts(at).find(p => p.type === 'timeZoneName').value;
      if (raw === 'GMT') return 0;
      return (raw[3] === '-' ? -1 : 1) * (Number(raw.slice(4, 6)) * 60 + Number(raw.slice(7)));
    }
    for (const now of [Date.UTC(2026, 2, 27), Date.UTC(2026, 9, 23), Date.UTC(2026, 11, 31)]) {
      const days = slots(now, offset, zone);
      if (zone.startsWith('Europe/')) assert.deepEqual(days.map(d => d.length), [3, 3, 3]);
      if (zone === 'America/Los_Angeles') assert.deepEqual(days, []);
      const times = days.flat().map(s => s.at);
      if (['Asia/Riyadh', 'Africa/Cairo'].includes(zone)) assert.ok(days.length === 3 && times.every(t => new Date(t + offset(t) * 60000).getUTCDay() !== 5));
      assert.equal(new Set(times).size, times.length);
      for (const t of times) for (const minutes of [330, offset(t)]) {
        const local = new Date(t + minutes * 60000);
        assert.ok(t > now && local.getUTCDay() >= 1 && local.getUTCDay() <= 5);
        assert.ok(!['1-1', '12-25', '12-26'].includes(`${local.getUTCMonth() + 1}-${local.getUTCDate()}`), 'a public holiday');
        assert.ok(hour(local) >= 9 && hour(local) + 0.5 <= 18);
      }
    }
  });
}
