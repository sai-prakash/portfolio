import { test } from 'node:test';
import assert from 'node:assert/strict';
import { moveNote, regionOf } from '../lib/region.ts';

test('the contact message names the visitor’s region', () => {
  for (const [zone, region, place] of [['Europe/Berlin', 'eu', 'the EU'], ['Europe/Dublin', 'eu', 'the EU'], ['Europe/London', 'uk', 'the UK'], ['Asia/Dubai', 'gulf', 'the Gulf'], ['Asia/Riyadh', 'gulf', 'the Gulf'], ['Europe/Zurich', null, 'the EU, UK or MENA'], ['Africa/Cairo', null, 'the EU, UK or MENA'], ['America/New_York', null, 'the EU, UK or MENA']]) {
    assert.equal(regionOf('', zone), region, zone);
    assert.ok(moveNote(region).startsWith(`I’m open to moving to ${place}.`));
  }
  assert.equal(regionOf('?to=UK', 'Asia/Dubai'), 'uk'); assert.equal(regionOf('?to=mars', 'Asia/Dubai'), 'gulf');
});
test('every version keeps sponsorship and notice, and says nothing about visa rules', () => {
  for (const r of ['eu', 'uk', 'gulf', null]) {
    assert.match(moveNote(r), /need visa sponsorship and have a 60-day notice period/);
    assert.doesNotMatch(moveNote(r), /blue card|skilled worker|eligible|permit|iqama/i);
  }
});
