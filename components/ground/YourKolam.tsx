'use client';
import { useEffect, useRef, useState } from 'react';
import { site } from '@/lib/site';
import { onPaper } from './Ground';
import type { Place } from './reading';
import './yours.css';

const PLACES: [string, string, string, string][] = [
  ['.hero', 'me', 'the introduction', 'Hello'], ['.eng-feature', 'datasets', 'the golden datasets story', 'Datasets'], ['.home-quote', 'quote', 'the quote', 'Quote'],
  ['.more-builds li:nth-child(1)', 'checks', 'the design system checks', 'Checks'], ['.more-builds li:nth-child(2)', 'tyres', 'the tyre dealers’ page', 'Tyres'], ['.more-builds li:nth-child(3)', 'loans', 'the loan amendments', 'Loans'],
  ['section.ask', 'ask', 'the questions', 'Ask'], ['.home-end', 'talk', 'the invitation to talk', 'Talk'],
];

/** The end of a visit to the home page: the visitor's own path, as a kolam to look at and to keep. The words are changed by startVisit, so this never renders twice. */
export default function YourKolam() {
  const box = useRef<HTMLElement>(null), gift = useRef<HTMLDialogElement>(null), [none, setNone] = useState(false);
  useEffect(() => {
    let end: (() => void) | null = null, gone = false;
    const off = onPaper((paper) => {
      end?.(); end = null; if (!paper) return;
      import('./visit').then(({ startVisit }) => {
        if (gone) return; const places = PLACES.flatMap(([at, id, name, short]): Place[] => { const el = document.querySelector(at); return el ? [{ el, id, name, short }] : []; });
        end = startVisit(paper, box.current!, gift.current!, places); if (!end) setNone(true);
      }).catch(() => setNone(true));
    });
    return () => { gone = true; off(); end?.(); };
  }, []);
  if (none) return null;
  return (
    <>
      <section className="yours" ref={box} aria-labelledby="yours-name" data-state="trail">
        <div>
          <h2 id="yours-name">Your path becomes a kolam</h2>
          <p id="yours-text" aria-live="polite">This is your path down the page. What held you chooses the form, and your trail becomes the line that goes round its dots.</p>
          <div className="row"><button type="button" className="btn" id="go">Turn it into a kolam</button><button type="button" className="btn ghost" id="wrap">Take it with you</button><button type="button" className="marks-smooth" id="smooth">Smooth the paper</button></div>
          <p className="small">With sound. Only this browser remembers your marks.</p>
        </div>
        <button type="button" className="yours-board"><canvas aria-hidden="true" /></button>
      </section>
      <dialog id="gift" ref={gift} aria-labelledby="gift-name">
        <div className="gift-in">
          <div className="slab"><div><canvas role="img" aria-label="Your kolam in rice flour on a stone floor, with your path through the page drawn under it" /></div></div>
          <div>
            <p className="kicker">Before you go, this is yours</p>
            <h2 id="gift-name" tabIndex={-1}>You left a mark</h2>
            <p id="gift-form" />
            <p id="gift-text" />
            <div className="row"><button type="button" className="btn" id="gift-film" hidden>Make it a film</button><button type="button" className="btn ghost" id="gift-save">Save the picture</button><button type="button" className="btn ghost" id="gift-share">Share it</button></div>
            <p className="small">It’s made in your browser. I never see it unless you send it.</p>
            <p id="gift-note" role="status" />
            <div className="gift-end"><a className="marks-smooth" id="gift-send" href={`mailto:${site.email}`}>Send it to me</a><button type="button" className="marks-smooth" id="gift-close">Keep reading</button></div>
          </div>
        </div>
      </dialog>
    </>
  );
}
