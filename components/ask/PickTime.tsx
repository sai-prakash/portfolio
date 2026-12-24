'use client';
import { useEffect, useState } from 'react';
import { track } from '@vercel/analytics';
import { inBengaluru, slots, type Slot } from '@/lib/times';
import { site } from '@/lib/site';
import './ask.css';

/** Three days of times that suit both people. Choosing one writes the email. */
export default function PickTime() {
  const [days, setDays] = useState<Slot[][] | null>(null);
  const [zone, setZone] = useState('');
  useEffect(() => { setDays(slots(Date.now(), (t) => -new Date(t).getTimezoneOffset())); setZone(Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, ' ')); }, []);
  const time = (at: number) => new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const day = (at: number, long = false) => new Date(at).toLocaleDateString('en-GB', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' });
  const mail = (at: number) => `mailto:${site.email}?subject=${encodeURIComponent('A call with Sai')}&body=${encodeURIComponent(`Hi Sai,\n\nCan we talk on ${day(at, true)} at ${time(at)} (${zone})? That is ${inBengaluru(at)} for you in Bengaluru.\n\nThe role or project:\n`)}`;
  if (!days) return <p className="muted">Finding times that suit us both…</p>;
  if (!days.length) return <p>Our working days don’t overlap, but I can do an early or late call. <a href={`mailto:${site.email}?subject=${encodeURIComponent('A call with Sai')}`}>Email me a time</a>.</p>;
  return (
    <div className="pick-time">
      <ul>{days.map((d) => <li key={d[0].at}><b>{day(d[0].at)}</b>{d.map((s) => <a key={s.at} href={mail(s.at)} onClick={() => { try { track('cta_time'); } catch { /* analytics is optional */ } }}>{time(s.at)}<span className="visually-hidden"> on {day(s.at, true)}. Opens an email</span></a>)}</li>)}</ul>
      <p className="small muted">Times are in {zone}. Choosing one opens an email with the time filled in. I’ll confirm it.</p>
    </div>
  );
}
