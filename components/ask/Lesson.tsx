'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import type { Passage } from '@/lib/ask/find';
import type { Next } from '@/lib/ask/tiny-model';
import { tellDot } from '@/components/dot/bus';
import './ask.css';

type Tiny = { next: (s: string, top?: number) => Next[]; words: number };
const STARTS = ['The model', 'A person', 'I built a', 'People'];
const LOOKUP = { q: 'How long does a document take now?', guess: '45 minutes', page: 'PromptForge', url: '/work/promptforge#what-changed-for-the-teams' };
const LOOP = [
  { do: 'Read the question', say: '“Do people use what Sai builds?” I need a number and where it came from.' },
  { do: 'Choose a tool', say: 'I’ll search this site for “used” and “projects”.' },
  { do: 'Look at the result', say: 'The PromptForge page says 15+ projects use it. That is a number with a source.' },
  { do: 'Check if it’s enough', say: 'One project isn’t the whole answer. I’ll search again.' },
  { do: 'Look at the result', say: 'The linter page says over 1,000 designers have used it since launch.' },
  { do: 'Stop and answer', say: 'Two numbers, two pages. I can answer, and show both.' },
];

/** How an AI answers, in three things to try. */
export default function Lesson() {
  const [tiny, setTiny] = useState<Tiny | null>(null);
  const [text, setText] = useState('');
  const [failed, setFailed] = useState(false);
  const [looked, setLooked] = useState(false);
  const [step, setStep] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const options = tiny && text ? tiny.next(text) : [];
  const ended = /[.?!]$/.test(text) || (text !== '' && !!tiny && !options.length);

  async function begin(first: string) {
    clearTimeout(timer.current); tellDot({ note: 'tried' });
    try {
      if (!tiny) {
        const [pages, m] = await Promise.all([fetch('/search-index.json').then((r) => r.json() as Promise<Passage[]>), import('@/lib/ask/tiny-model')]);
        setTiny(m.train(pages.map((p) => p.text)));
      }
      setText(first);
    } catch { setFailed(true); }
  }
  const add = (t: string, w: string) => /^[.,?!]$/.test(w) ? t + w : `${t} ${w}`;
  function letItRun(from = text) {
    clearTimeout(timer.current); if (!tiny) return;
    const list = tiny.next(from, 5); if (!list.length || from.split(' ').length > 26) { setText(/[.?!]$/.test(from) ? from : `${from}.`); return; }
    const words = from.split(' ').length, open = list.filter((o) => words > 9 || !/[.?!]/.test(o.word)), use = open.length ? open : list;
    let x = Math.random() * use.reduce((n, o) => n + o.share, 0); const pick = use.find((o) => (x -= o.share) <= 0) ?? use[0];
    const t = add(from, pick.word); setText(t);
    if (!/[.?!]$/.test(t)) timer.current = setTimeout(() => letItRun(t), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 170);
  }
  return (
    <section className="lesson" id="lesson" aria-labelledby="lesson-title">
      <h2 id="lesson-title">Why AI can sound sure and be wrong</h2>
      <p>Three things to try. They explain why I build tools that show their source.</p>
      <ol>
        <li>
          <h3>It guesses the next word</h3>
          <p>This tiny model runs in your browser. It has only read this site.</p>
          <div className="lesson-box">
            {!text ? <><p className="lesson-line muted">Start a sentence:</p><div className="lesson-words">{STARTS.map((s) => <button key={s} type="button" onClick={() => begin(s)}>{s}…</button>)}</div></> : <>
              <p className="lesson-line" aria-live="polite">{text}</p>
              {ended ? <><p>It sounds like me. Nobody checked if it’s true.</p><div className="lesson-words"><button type="button" onClick={() => { clearTimeout(timer.current); setText(''); }}>Try another</button></div></> : <>
                <div className="lesson-words">{options.map((o) => <button key={o.word} type="button" style={{ '--share': o.share } as React.CSSProperties} onClick={() => { clearTimeout(timer.current); setText(add(text, o.word)); }}><b>{o.word}</b><span>{Math.round(o.share * 100)}%</span></button>)}</div>
                <button type="button" className="lesson-run" onClick={() => letItRun()}>Let it finish</button></>}
            </>}
            {failed && <p role="alert">The model didn’t load. Reload the page to try again.</p>}
          </div>
          <p className="small muted">{tiny ? `It learned from ${tiny.words.toLocaleString('en-GB')} words and looks back at two of them.` : 'It looks back at two words.'} A large model learns from far more and looks back much further, but it makes the same kind of guess.</p>
        </li>
        <li>
          <h3>So make it look things up</h3>
          <p>Ask something it can’t know, then give it the page.</p>
          <div className="lesson-box">
            <p className="lesson-line">{LOOKUP.q}</p>
            {!looked ? <p>“About {LOOKUP.guess}.” <span className="muted">A guess, written for this example.</span></p>
              : <p><del>{LOOKUP.guess}</del> <mark>From 90 minutes to 20 per document.</mark> <Link href={LOOKUP.url}>See the page</Link></p>}
            <div className="lesson-words"><button type="button" onClick={() => { setLooked(!looked); tellDot({ note: 'tried' }); }}>{looked ? 'Hide the page again' : 'Let it read my site'}</button></div>
          </div>
          <p className="small muted">This is called retrieval. The model still writes the answer, so a person still needs to see the source.</p>
        </li>
        <li>
          <h3>An agent does that in a loop</h3>
          <p>It picks a tool, reads what comes back and decides whether to go again.</p>
          <div className="lesson-box">
            <ol className="lesson-loop" aria-label="Steps so far">{LOOP.slice(0, step + 1).map((s, i) => <li key={i} aria-current={i === step ? 'step' : undefined}><b>{s.do}</b><span>{s.say}</span></li>)}</ol>
            <div className="lesson-words"><button type="button" onClick={() => { setStep(step < LOOP.length - 1 ? step + 1 : 0); tellDot({ note: 'tried' }); }}>{step < LOOP.length - 1 ? 'Next step' : 'Start again'}</button></div>
          </div>
          <p className="small muted">The steps are written for this example. The risky part is step four: a poor agent stops too early.</p>
        </li>
      </ol>
    </section>
  );
}
