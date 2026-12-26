'use client';
import { useEffect, useState } from 'react';
import { choice, choose, leaveMeOut, leftOut, onChoice, type Choice } from '@/lib/visits';

/** The visitor's own switch, on the privacy page. */
export default function YourChoice() {
  const [now, setNow] = useState<Choice | null>(null), [out, setOut] = useState(false);
  useEffect(() => { const look = () => { setNow(choice()); setOut(leftOut()); }; look(); return onChoice(look); }, []);
  if (now === null) return null;
  return (
    <div className="visit-choice" role="group" aria-label="Your choice">
      <p role="status">{out ? 'This browser isn’t counted or recorded.' : now === 'granted' ? 'You said yes. Your visits can be recorded.' : 'Your visit is counted, and it isn’t recorded.'}</p>
      <div className="row">
        {!out && now !== 'off' && <button type="button" className="btn ghost" onClick={() => choose(now !== 'granted')}>{now === 'granted' ? 'Stop recording' : 'Allow recording'}</button>}
        <button type="button" className="btn ghost" onClick={() => leaveMeOut(!out)}>{out ? 'Count me again' : 'Don’t count me at all'}</button>
      </div>
    </div>
  );
}
