'use client';
import { useId, useState } from 'react';
import { track } from '@vercel/analytics';
import { box, words } from './Sketch';

/* The answer changes when the evidence does. The agreement says 15 days, a later amendment says 10,
   and the line moves to the clause that decides. The old clause stays legible. */

/** A dashed line that draws itself once: the dashes sit still behind a mask that follows the path. */
function Trace({ d, x, y }: { d: string; x: number; y: number }) {
  const id = useId();
  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="-20" width="900" height="460"><path className="sk-reveal" d={d} pathLength={1} stroke="#fff" /></mask>
      <path className="sk-trace" d={d} mask={`url(#${id})`} />
      <circle className="sk-dot land" cx={x} cy={y} r="5" />
    </>
  );
}

function Wide({ on }: { on: boolean }) {
  const text: [number, number][] = [[80, 150], [100, 128], [120, 158], [196, 146], [216, 158], [236, 120], [256, 96]];
  return (
    <svg className="sketch ev-wide" viewBox="8 -16 852 306" aria-hidden="true">
      <path className="sk-line" d={box(10, 58, 262, 150, 3) + box(370, 20, 210, 260, 3)} />
      <text className="sk-small" x="34" y="96">Notice period</text>
      <text className="sk-big" x="34" y="136">{on ? '10' : '15'} business days</text>
      {on && <text className="sk-old" x="34" y="176">15 business days</text>}
      <text className="sk-small" x="392" y="54">Agreement, 2019</text><path className="sk-text" d={words(394, text)} />
      {!on && <path className="sk-mark land" d="M386 140h178v34H386z" />}
      <text className={on ? 'sk-old' : 'sk-on'} x="394" y="163">15 business days</text>
      {on && <g className="ev-new">
        <path className="sk-line" d={box(626, 20, 210, 260, 3)} /><text className="sk-small" x="648" y="54">Amendment, 2021</text><path className="sk-text" d={words(650, text.map(([y, w], i) => [y, text[(i + 3) % 7][1] - (w % 7)]))} />
        <path className="sk-mark land" d="M642 140h178v34H642z" /><text className="sk-on" x="650" y="163">10 business days</text>
      </g>}
      {on ? <Trace key="b" d="M252 128C330 128 316 -4 440 -4S596 157 634 157" x={636} y={157} /> : <Trace key="a" d="M252 128C310 128 316 157 378 157" x={380} y={157} />}
    </svg>
  );
}

function Tall({ on }: { on: boolean }) {
  return (
    <svg className="sketch ev-tall" viewBox="4 0 340 372" aria-hidden="true">
      <path className="sk-line" d={box(5, 6, 336, 118, 2) + box(5, 186, 158, 180, 2)} />
      <text className="sk-small" x="22" y="40">Notice period</text>
      <text className="sk-big" x="22" y="74">{on ? '10' : '15'} business days</text>
      {on && <text className="sk-old" x="22" y="102">15 business days</text>}
      <text className="sk-small" x="17" y="212">Agreement, 2019</text><path className="sk-text" d={words(19, [[230, 112], [247, 92], [308, 110], [325, 122], [342, 74]])} />
      {!on && <path className="sk-mark land" d="M13 264h138v29H13z" />}
      <text className={on ? 'sk-old' : 'sk-on'} x="19" y="284">15 business days</text>
      {on && <g className="ev-new">
        <path className="sk-line" d={box(183, 186, 158, 180, 2)} /><text className="sk-small" x="195" y="212">Amendment, 2021</text><path className="sk-text" d={words(197, [[230, 108], [247, 114], [308, 96], [325, 116], [342, 84]])} />
        <path className="sk-mark land" d="M193 264h138v29H193z" /><text className="sk-on" x="199" y="284">10 business days</text>
      </g>}
      {on ? <Trace key="b" d="M172 66C330 66 324 130 324 258" x={324} y={261} /> : <Trace key="a" d="M172 66C232 66 142 150 142 258" x={142} y={261} />}
    </svg>
  );
}

export default function Evidence() {
  const [on, setOn] = useState(false);
  function toggle() {
    setOn(!on);
    if (!on) { try { track('evidence_changed'); } catch {} }
  }
  return (
    <figure className="evidence" aria-label="How an answer keeps its proof">
      <Wide on={on} /><Tall on={on} />
      <div className="ev-row">
        <button type="button" className="btn ghost" onClick={toggle}>{on ? 'Hide the amendment' : 'Show the amendment'}</button>
        <p role="status">{on ? 'The answer is now 10 business days, from the 2021 amendment. The old one stays, crossed out.' : 'The answer is 15 business days, from the 2019 agreement. A later amendment changes it.'}</p>
      </div>
    </figure>
  );
}
