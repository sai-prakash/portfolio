import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slots } from '../lib/times.ts';

const hour = d => d.getUTCHours() + d.getUTCMinutes() / 60;
for (const zone of ['Europe/London', 'Europe/Berlin', 'Asia/Dubai', 'Asia/Kolkata', 'Asia/Kathmandu', 'America/Los_Angeles']) {
  test('Every suggested call fits both working days in ' + zone, () => {
    const format = new Intl.DateTimeFormat('en-GB', { timeZone: zone, timeZoneName: 'longOffset' });
    function offset(at) {
      const raw = format.formatToParts(at).find(p => p.type === 'timeZoneName').value;
      if (raw === 'GMT') return 0;
      return (raw[3] === '-' ? -1 : 1) * (Number(raw.slice(4, 6)) * 60 + Number(raw.slice(7)));
    }
    for (const now of [Date.UTC(2026, 2, 27), Date.UTC(2026, 9, 23), Date.UTC(2026, 11, 31)]) {
      const days = slots(now, offset);
      if (zone.startsWith('Europe/')) assert.deepEqual(days.map(d => d.length), [3, 3, 3]);
      if (zone === 'America/Los_Angeles') assert.deepEqual(days, []);
      const times = days.flat().map(s => s.at);
      assert.equal(new Set(times).size, times.length);
      for (const t of times) for (const minutes of [330, offset(t)]) {
        const local = new Date(t + minutes * 60000);
        assert.ok(t > now && local.getUTCDay() >= 1 && local.getUTCDay() <= 5);
        assert.ok(hour(local) >= 9 && hour(local) + 0.5 <= 18);
      }
    }
  });
}
