'use client';
import { useState } from 'react';
import { useWork } from '../work/ShowWork';
import { START, VISITS, finish, setSignal, visitState, waiting, type Day } from '@/lib/day';

const LABEL = { sent: 'Sent to the office', waiting: 'Saved on this phone', next: 'Next visit', later: '' };

export default function RepDay() {
  const [day, setDay] = useState<Day>(START);
  const [said, setSaid] = useState('');
  const [ran, setRan] = useState<string[]>([]);
  const left = waiting(day);
  useWork(ran, { ...day, waiting: left });

  function done() {
    const next = finish(day);
    setDay(next);
    setRan(['const done = day.done + 1', 'sent: day.signal ? done']);
    setSaid(`${VISITS[day.done].shop} finished. ${next.signal ? 'The report has been sent.' : 'The report is saved on the phone.'}`);
  }
  function signal(on: boolean) {
    setDay(setSignal(day, on));
    setRan(['sent: signal ? day.done']);
    setSaid(on ? (left ? `Signal is back. ${left} ${left === 1 ? 'report' : 'reports'} sent.` : 'Signal is back. Nothing was waiting.') : 'No signal. You can keep working.');
  }

  return (
    <div className="ct rd">
      <div className="rd-day">
        <label className="rd-signal"><input type="checkbox" checked={day.signal} onChange={(e) => signal(e.target.checked)} /> The phone has a signal</label>
        <ol>
          {VISITS.map((v, i) => {
            const s = visitState(day, i);
            return (
              <li key={v.shop} data-state={s}>
                <span className="rd-time">{v.time}</span>
                <div>
                  <strong>{v.shop}</strong>
                  <span>{v.task}</span>
                  {LABEL[s] && <span className="rd-state">{LABEL[s]}</span>}
                </div>
              </li>
            );
          })}
        </ol>
        <div className="rd-row">
          {day.done < VISITS.length
            ? <button type="button" className="cbtn solid" onClick={done}>Finish this visit</button>
            : <button type="button" className="cbtn" onClick={() => { setDay({ ...START, signal: day.signal }); setRan([]); setSaid('A new day. Nothing is finished yet.'); }}>Start the day again</button>}
        </div>
      </div>
      <div className="ct-answer">
        <div>
          <p className="ct-label">What the office can see</p>
          <p className="ct-value">{day.sent} of {VISITS.length} visits</p>
          <p className="ct-source">{left ? `${left} more ${left === 1 ? 'is' : 'are'} waiting on the phone.` : 'Nothing is waiting on the phone.'}</p>
        </div>
        <p role="status" className="ct-end">{said || 'Finish a visit while there is no signal.'}</p>
        <p className="rd-stock">Stock levels are from last night, and the screen says so.</p>
      </div>
    </div>
  );
}
