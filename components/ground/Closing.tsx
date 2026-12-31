'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { site } from '@/lib/site';
import { track } from '@/lib/visits';
import { onPaper } from './Ground';
import type { Place } from './reading';
import './yours.css';

const HOME: [string, string, string, string][] = [
  ['.opening', 'me', 'the introduction', 'Hello'], ['.covers li:nth-child(1)', 'datasets', 'the golden datasets story', 'Datasets'], ['.covers li:nth-child(2)', 'checks', 'the design system checks', 'Checks'], ['.covers li:nth-child(3)', 'fuel', 'the fuel delivery story', 'Fuel'],
  ['.jobcheck', 'ask', 'the job check', 'Ask'], ['.home-quote', 'quote', 'the quote', 'Quote'],
];
const KIN: [RegExp, string][] = [[/golden|sap-field/, 'datasets'], [/design-system|ds-bench|this-site|story-library/, 'checks'], [/fuel/, 'fuel'], [/tyre|theme/, 'tyres'], [/liquidity|price/, 'loans'], [/about/, 'me quote'], [/./, 'checks tyres loans datasets']];
/** Home names its parts by hand. Any other page is divided at its headings, and belongs to the forms of its subject. */
function places(path: string): Place[] {
  if (path === '/') return HOME.flatMap(([at, id, name, short]): Place[] => { const el = document.querySelector(at); return el ? [{ el, id, name, short }] : []; });
  const heads = [...document.querySelectorAll('#main :is(h1, h2)')].filter((h) => !h.closest('dialog, .visually-hidden') && h.getClientRects().length), kin = KIN.find(([r]) => r.test(path))![1].split(' ');
  return heads.flatMap((el, i): Place[] => { if (el.closest('.yours')) return []; const words = el.textContent!.trim(); return [{ el, to: heads[i + 1], id: `part-${i}`, kin: kin[i % kin.length], name: i ? `“${words}”` : 'the opening', short: i ? words.split(/\s+/).slice(0, 2).join(' ').replace(/[,:.]$/, '') : 'Opening' }]; });
}

const Play = ({ id }: { id: string }) => <button type="button" className="kolam-play" id={id} aria-label="Play your kolam with its sound" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path className="k-go" d="M8 5.5v13l11-6.5z" /><path className="k-stop" d="M7 7h10v10H7z" /></svg><span className="k-go">Play with sound</span><span className="k-stop">Stop</span></button>;

/** How a page ends: one invitation. The path someone took becomes a kolam, and the kolam is a reason to write. The words are changed by startVisit, so this never renders twice. */
export default function Closing() {
  const box = useRef<HTMLElement>(null), gift = useRef<HTMLDialogElement>(null), path = usePathname();
  useEffect(() => {
    let end: (() => void) | null = null, gone = false; const none = () => { if (box.current) box.current.dataset.none = ''; };
    const off = onPaper((paper) => {
      end?.(); end = null; if (!paper) return;
      import('./visit').then(({ startVisit }) => { if (!gone) end = startVisit(paper, box.current!, gift.current!, places(path), none); }).catch(none);
    });
    return () => { gone = true; off(); end?.(); };
  }, [path]);
  const tell = (name: string) => () => { try { track(name, { where: 'closing' }); } catch { /* optional */ } };
  return (
    <>
      <section className="yours" data-flour="" ref={box} aria-labelledby="yours-name" data-state="trail">
        <h2 id="yours-name">Shall we talk?</h2>
        <div className="yours-say">
          <p id="yours-text" aria-live="polite">The way you moved through this page can become a kolam. Draw it, then send it to me. It’s a good way to say hello.</p>
          <div className="row"><button type="button" className="btn" id="go">Draw my kolam</button><button type="button" className="btn" id="wrap">Send it to me</button><button type="button" className="marks-smooth" id="again">Draw another</button></div>
          <p className="yours-plain" id="talk">Or just <a href={`mailto:${site.email}`} onClick={tell('cta_email')}>email me</a>, <a href="/hire#time">suggest a call</a> or <a href="/Sai-Prakash-CV.pdf" download onClick={tell('cta_cv')}>download my CV</a>.</p>
        </div>
        <div className="yours-stage">
          <div className="yours-art"><button type="button" className="yours-board" aria-label="Your path through this page. Press to turn it into a kolam."><canvas aria-hidden="true" /></button><Play id="replay" /></div>
          <button type="button" className="marks-smooth" id="smooth">Sweep it clean</button>
        </div>
      </section>
      <dialog id="gift" ref={gift} aria-labelledby="gift-name">
        <button type="button" className="gift-x" id="gift-close" aria-label="Close and keep reading"><i /><i /></button>
        <div className="gift-in">
          <div className="slab"><div><canvas role="img" aria-label="Your kolam in rice flour on a stone floor" /></div><Play id="gift-play" /></div>
          <div>
            <h2 id="gift-name" tabIndex={-1}>A kolam, for you</h2>
            <p id="gift-form" />
            <p id="gift-text" />
            <div className="row"><a className="btn" id="gift-send" href={`mailto:${site.email}`}>Say hello</a><button type="button" className="btn ghost" id="gift-call" aria-expanded="false" aria-controls="gift-times">Suggest a call</button></div>
            <ul id="gift-times" hidden />
            <p className="gift-keep"><span>Save your kolam:</span> <button type="button" className="marks-smooth" id="gift-save">Picture</button> <button type="button" className="marks-smooth" id="gift-film" hidden>Film</button> <button type="button" className="marks-smooth" id="gift-share">Share</button></p>
            <p id="gift-note" role="status" />
            <p className="small">It’s made in your browser. I only see it if you send it.</p>
          </div>
        </div>
      </dialog>
    </>
  );
}
