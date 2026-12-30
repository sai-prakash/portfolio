'use client';
import { useEffect, useState } from 'react';
import { track } from '@/lib/visits';
import { inBengaluru, slots, type Slot } from '@/lib/times';
import { site } from '@/lib/site';
import './ask.css';

/** Three days of times that suit both people. Choosing one writes the email. */
export default function PickTime() {
  const [days, setDays] = useState<Slot[][] | null>(null);
  const [zone, setZone] = useState('');
  useEffect(() => { const here = Intl.DateTimeFormat().resolvedOptions().timeZone; setZone(here); setDays(slots(Date.now(), (t) => -new Date(t).getTimezoneOffset(), here)); }, []);
  const time = (at: number) => new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const day = (at: number, long = false) => new Date(at).toLocaleDateString('en-GB', long ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } : { weekday: 'short', day: 'numeric', month: 'short' });
  const mail = (at: number) => `mailto:${site.email}?subject=${encodeURIComponent('A call with Sai')}&body=${encodeURIComponent(`Hi Sai,\n\nWould a 30-minute call work on ${day(at, true)} at ${time(at)} (${zone})? That is ${inBengaluru(at)} for you in Bengaluru.\n\nThe role or project:\n`)}`;
  if (!days) return <p className="muted">You can also email me a time and your time zone.</p>;
  if (!days.length) return <p>I couldn’t find a shared time in our working days. <a href={`mailto:${site.email}?subject=${encodeURIComponent('A call with Sai')}`}>Email me a time</a>.</p>;
  return (
    <div className="pick-time">
      <p className="small muted">30 minutes · Your time zone ({zone.replace(/_/g, ' ')})</p>
      <p>Choose a time to draft an email. I’ll confirm by reply.</p>
      <ul style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 11rem), 1fr))' }}>
        {days.map((d, index) => {
          const { at } = d[index % d.length];
          return (
            <li key={at} style={{ display: 'block' }}>
              <a href={mail(at)} onClick={() => { try { track('cta_time'); } catch { /* optional */ } }}>
                {day(at)} · {time(at)}<span className="visually-hidden">. Opens an email</span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
