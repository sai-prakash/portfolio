'use client';
import { useEffect, useRef, useState } from 'react';
import { PEOPLE, STAGES, play, type Event, type Move, type Person } from '@/lib/dispute';
import { useWork } from '../work/ShowWork';

const BUTTON: Record<Move, string> = { accept: 'Accept the delivery', dispute: 'Report a problem', answer: 'Send my answer', forward: 'Pass it to the terminal', release: 'Accept it as it is', test: 'Ask the lab to test it', pass: 'The fuel is fine', fail: 'The fuel is not fine' };
const DONE: Record<Move, string> = { accept: 'accepted the delivery', dispute: 'reported cloudy fuel', answer: 'saw no problem on the road', forward: 'passed it to the terminal', release: 'accepted it as it is', test: 'asked for a lab test', pass: 'found nothing wrong', fail: 'found water in the fuel' };
const ASK: Partial<Record<Person, string>> = { Customer: '200 litres of diesel have arrived. Something looks cloudy.', Driver: 'The customer has reported a problem. Did anything happen on the road?', Transporter: 'Read the driver’s answer, then pass it on.', Terminal: 'Decide with what you have, or ask the lab to test a sample.', Lab: 'You have tested the sample. What did you find?' };

export default function Delivery() {
  const [events, setEvents] = useState<Event[]>([]);
  const [me, setMe] = useState<Person>('Customer');
  const now = play(events);
  const mine = now.turn === me;
  const box = useRef<HTMLParagraphElement>(null);
  const moved = useRef(false);
  const go = (f: () => void) => { moved.current = true; f(); };
  useEffect(() => { if (moved.current) box.current?.focus({ preventScroll: true }); }, [events, me]);

  useWork([`  ${now.stage}: {`, ...(events.length ? [play(events.slice(0, -1)).ignored.length < now.ignored.length ? 'ignored.push(event)' : 'history.push(event)'] : [])], { stage: now.stage, turn: now.turn, truckWaits: now.held, events: now.history.map((e) => `${e.by}: ${e.move}`), copiesIgnored: now.ignored.length });

  const end = now.stage === 'delivered' ? 'Delivered. The truck can go.' : 'The fuel goes back. The truck can go.';
  return (
    <div className="ct dl">
      <div className="ct-docs">
        <fieldset className="dl-people">
          <legend>Whose phone are you holding?</legend>
          {PEOPLE.map((p) => <label key={p}><input type="radio" name="person" checked={me === p} onChange={() => setMe(p)} />{p}{now.turn === p && <span>Next</span>}</label>)}
        </fieldset>
        <div className="dl-phone">
          <p className="ct-label">{me}’s phone</p>
          <p className="sc-lead" role="status" tabIndex={-1} ref={box}>{!now.turn ? end : mine ? 'Your turn' : `Waiting for the ${now.turn.toLowerCase()}`}</p>
          {mine && <p>{ASK[me]}</p>}
          {!mine && now.turn && <p>You can follow along. Only one person can move this forward.</p>}
          <div className="br-row">
            {mine && Object.keys(STAGES[now.stage].moves).map((m, i) => <button key={m} type="button" className={i ? 'cbtn' : 'cbtn solid'} onClick={() => go(() => setEvents([...events, { by: me, move: m as Move }]))}>{BUTTON[m as Move]}</button>)}
            {!mine && now.turn && <button type="button" className="cbtn solid" onClick={() => go(() => setMe(now.turn!))}>Pick up the {now.turn.toLowerCase()}’s phone</button>}
            {now.turn && events.length > 0 && <button type="button" className="cbtn" onClick={() => setEvents([...events, now.history[now.history.length - 1]])}>Send that again</button>}
            {!now.turn && <button type="button" className="cbtn" onClick={() => go(() => { setEvents([]); setMe('Customer'); })}>Start again</button>}
          </div>
        </div>
      </div>
      <div className="ct-answer">
        <div>
          <p className="ct-label">The truck</p>
          <p className="ct-value">{now.held ? 'Has to wait' : 'Can leave'}</p>
        </div>
        <p className="ct-label">What all five phones show</p>
        <ol className="dl-log">
          <li>The truck arrived</li>
          {now.history.map((e, i) => <li key={i}><strong>{e.by}</strong> {DONE[e.move]}</li>)}
          {now.turn && <li data-next>Next: <strong>{now.turn}</strong></li>}
        </ol>
        {now.ignored.length > 0 && <p className="dl-copy" role="status">{now.ignored.length === 1 ? 'One copy' : `${now.ignored.length} copies`} arrived and changed nothing.</p>}
      </div>
    </div>
  );
}
