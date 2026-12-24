'use client';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { track } from '@vercel/analytics';
import type { Passage } from '@/lib/ask/find';
import type { Answer } from '@/lib/ask/evidence';
import { open as openSurface, parts, update, type Message, type Part } from '@/lib/ask/a2ui';
import { tellDot, WHO_EVENT } from '@/components/dot/bus';
import type { Who } from '@/lib/notice';
import { site } from '@/lib/site';
import PickTime from './PickTime';
import './ask.css';

type Folder = { name: string; note: string; sheets: number[]; files: { name: string; url: string }[] };
type Kit = { passages: Passage[]; answer: (q: string) => Answer; jobLines: (t: string) => string[]; sample: string };
type View = 'rest' | 'answer' | 'job' | 'who' | 'folder';

let kit: Promise<Kit> | null = null;
/** The search and its pages load when someone shows interest, not before. */
const loadKit = () => kit ??= Promise.all([fetch('/search-index.json').then((r) => { if (!r.ok) throw new Error('search'); return r.json() as Promise<Passage[]>; }), import('@/lib/ask/evidence')])
  .then(([passages, m]) => ({ passages, answer: m.makeAnswerer(passages).answer, jobLines: m.jobLines, sample: m.SAMPLE_JOB })).catch((e) => { kit = null; throw e; });

const QUESTIONS: Record<Who | '', string[]> = {
  '': ['Can you really code?', 'What went wrong?', 'Do people use what you build?'],
  manager: ['What went wrong?', 'Do people use what you build?', 'How do you work with stakeholders?'],
  recruiter: ['Would you move to Germany?', 'When can you start?', 'How much time did it save?'],
  maker: ['Can you really code?', 'How do you evaluate AI?', 'What did you do with MCP?'],
  curious: ['How did you start as a kid?', 'What went wrong?', 'Have you built anything in 3D?'],
};
const WHO: { key: Who; label: string }[] = [{ key: 'manager', label: 'Hiring manager' }, { key: 'recruiter', label: 'Recruiter' }, { key: 'maker', label: 'Designer or engineer' }, { key: 'curious', label: 'Just curious' }];

const wait = (ms: number) => new Promise((r) => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms));
const sourceOf = (p: Passage) => p.kind === 'journey' ? `My story, ${p.title}` : p.kind === 'cv' ? `CV, ${p.title}` : p.kind === 'about' ? 'About me' : p.heading === p.title ? p.title : `${p.title}, “${p.heading}”`;

export default function AskHome({ folders, count, intro }: { folders: Folder[]; count: number; intro: ReactNode }) {
  const [view, setView] = useState<View>('rest');
  const [question, setQuestion] = useState('');
  const [asked, setAsked] = useState('');
  const [who, setWho] = useState<Who | ''>('');
  const [from, setFrom] = useState('');
  const [guessed, setGuessed] = useState<Who | ''>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [heat, setHeat] = useState<Record<number, number>>({});
  const [found, setFound] = useState<Answer | null>(null);
  const [folder, setFolder] = useState(-1);
  const [detail, setDetail] = useState<'' | 'how' | 'xray'>('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [job, setJob] = useState('');
  const [tools, setTools] = useState<Kit | null>(null);
  const run = useRef(0), root = useRef<HTMLElement>(null), field = useRef<HTMLInputElement>(null), out = useRef<HTMLDivElement>(null);
  const shown = useMemo(() => parts(messages), [messages]);

  useEffect(() => {
    try { const n = JSON.parse(sessionStorage.getItem('yellow-dot') ?? '{}'); if (n.who) setWho(n.who); } catch { /* first visit */ }
    const hear = (e: Event) => { const d = (e as CustomEvent).detail; if (d.who) setWho(d.who); setGuessed(d.guess); setFrom(d.from); };
    addEventListener(WHO_EVENT, hear);
    return () => { removeEventListener(WHO_EVENT, hear); tellDot({ visit: null }); };
  }, []);

  const start = (next: View) => { setView(next); setMessages([]); setHeat({}); setFound(null); setDetail(''); setError(''); setFolder(-1); tellDot({ visit: null }); return ++run.current; };
  const reset = () => { start('rest'); setQuestion(''); setAsked(''); field.current?.focus(); };
  const sheet = (i: number) => root.current?.querySelector(`[data-sheet="${i}"]`) ?? null;
  const load = useCallback(async () => { const k = await loadKit(); setTools(k); return k; }, []);

  async function ask(q: string) {
    q = q.trim(); if (!q) return field.current?.focus();
    const id = start('answer'); setQuestion(q); setAsked(q); setBusy(true); tellDot({ note: 'asked' });
    try { track('home_question'); } catch { /* analytics is optional */ }
    let k: Kit;
    try { k = await load(); } catch { if (id === run.current) { setBusy(false); setError('The search didn’t load. Try again, or email me.'); } return; }
    if (id !== run.current) return;
    const a = k.answer(q); setFound(a);
    if (a.how !== 'none') setHeat(Object.fromEntries(a.found.order.slice(0, 40).map((r) => [r.i, 0.45 * r.score / a.found.max])));
    const list: Part[] = a.evidence.map((e, n) => ({ id: `e${n}`, component: 'Passage', before: e.before, quote: e.quote, source: sourceOf(k.passages[e.i]), url: k.passages[e.i].url, sheet: e.i }));
    if (a.bars) list.splice(a.key === 'saved' ? 0 : 1, 0, { id: 'bars', component: 'Bars', ...a.bars });
    list.push({ id: 'note', component: 'Text', variant: 'note', text: a.how === 'picked' ? 'These are my own sentences from this site.' : a.how === 'words' ? 'I found these by matching your words, so check that they answer you.' : 'Nothing on this site answers that, and I won’t make something up.' });
    if (a.how === 'none') list.push({ id: 'mail', component: 'Link', text: 'Ask me directly', url: `mailto:${site.email}?subject=${encodeURIComponent(q)}` });
    const sent: Message[] = [openSurface('answer'), update('answer', { id: 'root', component: 'Column', children: list.map((p) => p.id) })];
    setMessages([...sent]);
    for (const p of list) {
      if (p.component === 'Passage') { setHeat((h) => ({ ...h, [p.sheet]: 1 })); await wait(60); tellDot({ visit: sheet(p.sheet) }); await wait(420); } else await wait(140);
      if (id !== run.current) return;
      sent.push(update('answer', p)); setMessages([...sent]);
    }
    setBusy(false);
  }

  async function check(text: string) {
    const id = start('job'); setBusy(true); tellDot({ note: 'asked' }); setJob(text);
    try { track('home_job_checked'); } catch { /* analytics is optional */ }
    let k: Kit;
    try { k = await load(); } catch { if (id === run.current) { setBusy(false); setError('The check didn’t load. Try again, or email me the job.'); } return; }
    if (id !== run.current) return;
    const lines = k.jobLines(text || k.sample);
    if (!lines.length) { setBusy(false); setJob(''); setError('I couldn’t find any requirements in that. Put one on each line.'); return; }
    const sent: Message[] = [openSurface('job'), update('job', { id: 'root', component: 'Column', children: ['sum', ...lines.map((_, n) => `n${n}`)] })];
    let ok = 0;
    for (const [n, need] of lines.entries()) {
      const a = k.answer(need), e = a.evidence[0];
      if (e) { setHeat((h) => ({ ...h, [e.i]: 1 })); await wait(40); tellDot({ visit: sheet(e.i) }); }
      await wait(330); if (id !== run.current) return;
      if (a.how === 'picked') ok++;
      sent.push(update('job', { id: 'sum', component: 'Text', variant: 'title', text: `${ok} of ${n + 1} with evidence` }, { id: `n${n}`, component: 'Need', need, how: a.how, ...(e && { quote: e.quote, url: k.passages[e.i].url, sheet: e.i }) }));
      setMessages([...sent]);
    }
    setBusy(false);
  }

  const choose = (w: Who) => { flushSync(() => { start('who'); setWho(w); }); tellDot({ who: w }); out.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true }); };
  const openFolder = (i: number) => { if (view === 'folder' && folder === i) return reset(); start('folder'); setFolder(i); tellDot({ note: 'opened' }); };
  const gaps = shown.filter((p) => p.component === 'Need' && p.how === 'none') as Extract<Part, { component: 'Need' }>[];
  const active = view !== 'rest';

  return (
    <section className="ask" data-view={view} ref={root} aria-label="Ask about my work">
      <div className="ask-top">
        {intro}
        <form className="ask-field" onSubmit={(e) => { e.preventDefault(); if (question.length > 160) check(question); else ask(question); }}>
          <label className="visually-hidden" htmlFor="ask-home">Ask about my work</label>
          <input id="ask-home" ref={field} value={question} placeholder="Ask about my work" autoComplete="off" enterKeyHint="search" onFocus={() => { load().catch(() => {}); }} onChange={(e) => setQuestion(e.target.value)}
            onPaste={(e) => { const t = e.clipboardData.getData('text'); if (t.length > 160 || /\n.+\n/.test(t)) { e.preventDefault(); check(t); } }} />
          <button type="submit">Ask</button>
        </form>
        <ul className="ask-links" aria-label="Questions to start with">
          {QUESTIONS[who].filter((q) => q !== asked || !active).map((q) => <li key={q}><button type="button" onPointerEnter={() => { load().catch(() => {}); }} onClick={() => ask(q)}>{q}</button></li>)}
          <li><button type="button" onClick={() => { start('job'); setJob(''); load().catch(() => {}); }}>Paste a job description</button></li>
        </ul>
        <div className="ask-who" role="group" aria-labelledby="who"><span id="who">{guessed && !who ? `You came from ${from}. Are you a…` : 'I’m a…'}</span>
          {WHO.map((w) => <button key={w.key} type="button" aria-pressed={who === w.key} data-guess={guessed === w.key && !who ? '' : undefined} onClick={() => choose(w.key)}>{w.label}</button>)}
        </div>
      </div>

      <div className="ask-folders">
        <p id="folders">My whole journey, in folders. {count} pages and passages.</p>
        <ul aria-labelledby="folders">
          {folders.map((f, i) => (
            <li key={f.name}>
              <button type="button" className="folder" aria-expanded={folder === i} data-hot={f.sheets.some((s) => heat[s] === 1) ? '' : undefined} onClick={() => openFolder(i)}>
                <span className="folder-sheets" aria-hidden="true">{f.sheets.map((s) => <i key={s} data-sheet={s} data-on={heat[s] === 1 ? '' : undefined} style={{ '--heat': Math.min(1, heat[s] ?? 0) } as React.CSSProperties} />)}</span>
                <span className="folder-front"><b>{f.name}</b><small>{f.note}</small></span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {active && <div className="ask-out" ref={out}>
        <div className="ask-back"><button type="button" onClick={reset}>Back to the start</button></div>
        {error && <p role="alert">{error}</p>}
        {view === 'folder' && folder >= 0 && <div className="ask-files"><h2>{folders[folder].name}</h2><p>{folders[folder].note}</p><ul>{folders[folder].files.map((f) => <li key={f.name}><Link href={f.url}>{f.name}</Link></li>)}</ul></div>}
        {view === 'who' && who && <ForWho who={who} ask={ask} paste={() => { start('job'); setJob(''); }} />}
        {view === 'job' && !job && !busy && <form className="ask-job" onSubmit={(e) => { e.preventDefault(); const t = String(new FormData(e.currentTarget).get('job') ?? '').trim(); if (t) check(t); }}>
          <h2><label htmlFor="job">Paste your job description</label></h2>
          <p>I’ll check it line by line against my work.</p>
          <textarea id="job" name="job" rows={7} placeholder="One requirement on each line" autoFocus />
          <div className="row"><button className="btn" type="submit">Check it</button><button className="btn ghost" type="button" onClick={() => load().then((k) => check(k.sample)).catch(() => setError('The check didn’t load. Try again.'))}>Try a made-up job</button></div>
          <p className="small muted">The text stays in your browser. I only count that someone used this.</p>
        </form>}
        <div className="ask-surface" aria-live="polite" aria-busy={busy}>
          {busy && !shown.length && <p className="muted">Looking through the folders…</p>}
          {shown.map((p) => <PartView key={p.id} part={p} />)}
        </div>
        {!busy && view === 'job' && shown.length > 0 && <div className="ask-after">
          <p className="muted">A full dot means evidence. {shown.some((p) => p.component === 'Need' && p.how === 'words') ? 'Half a dot is only a word match. ' : ''}{gaps.length ? `An empty one means this site has nothing, and I’d rather say so.` : ''}</p>
          <div className="row">
            <a className="btn" href={`mailto:${site.email}?subject=${encodeURIComponent('Your work and our role')}&body=${encodeURIComponent(gaps.length ? `Hi Sai,\n\nYour site had no evidence for:\n${gaps.map((g) => `- ${g.need}`).join('\n')}\n\nCan you tell me more?` : 'Hi Sai,\n\nYour work fits a role we have. Can we talk?')}`}>{gaps.length ? `Ask me about the ${gaps.length === 1 ? 'gap' : `${gaps.length} gaps`}` : 'Email me about this job'}</a>
            <button className="btn ghost" type="button" onClick={() => { start('job'); setJob(''); }}>Check another job</button>
          </div>
        </div>}
        {!busy && view === 'answer' && found && <div className="ask-after">
          <div className="ask-more">
            {found.found.max > 0 && <button type="button" aria-expanded={detail === 'how'} onClick={() => { setDetail(detail === 'how' ? '' : 'how'); tellDot({ note: 'opened' }); }}>How did it find this?</button>}
            <button type="button" aria-expanded={detail === 'xray'} onClick={() => { setDetail(detail === 'xray' ? '' : 'xray'); tellDot({ note: 'opened' }); }}>Show the data</button>
            <Link href="/hire#time">Talk to me about it</Link>
          </div>
          {detail === 'how' && tools && <How answer={found} passages={tools.passages} />}
          {detail === 'xray' && <div className="ask-xray"><p>The answer arrives as this list of parts, in the shape of A2UI 0.9.1. The page decides how to draw each one, so an answer can’t run code.</p><pre tabIndex={0} aria-label="The messages behind this answer">{messages.map((m) => JSON.stringify(m)).join('\n')}</pre></div>}
        </div>}
      </div>}
      <Threads root={root} on={!busy && view === 'answer'} dep={shown.length} />
    </section>
  );
}

function PartView({ part: p }: { part: Part }) {
  if (p.component === 'Text') return p.variant === 'title' ? <h2>{p.text}</h2> : <p className="muted">{p.text}</p>;
  if (p.component === 'Link') return <p><a className="btn" href={p.url}>{p.text}</a></p>;
  if (p.component === 'Bars') return <figure className="ask-bars" style={{ '--to': p.to / p.from } as React.CSSProperties}><div>{p.from}</div><div>{p.label ?? p.to}</div><figcaption>{p.unit}</figcaption></figure>;
  if (p.component === 'Passage') return <blockquote className="ask-passage" data-to={p.sheet}><p>{p.before && `${p.before} `}<mark>{p.quote}</mark></p><cite><Link href={p.url} onClick={() => tellDot({ note: 'opened' })}>{p.source}</Link></cite></blockquote>;
  if (p.component === 'Need') return <div className="ask-need" data-how={p.how}><i role="img" aria-label={{ picked: 'Evidence', words: 'Word match only', none: 'Nothing on this site' }[p.how]} /><div><b>{p.need}</b><p>{p.how === 'none' ? 'Nothing on this site. Ask me.' : p.url ? <Link href={p.url}>{p.quote}</Link> : p.quote}</p></div></div>;
  return null;
}

/** The search, drawn. Each word in the question adds its own piece to a passage's bar. */
function How({ answer, passages }: { answer: Answer; passages: Passage[] }) {
  const { found } = answer, top = found.order.slice(0, 5);
  const [n, setN] = useState(0);
  const used = found.words.map((_, j) => j).filter((j) => top.some((r) => r.parts[j].value)).slice(0, 4);
  useEffect(() => { if (n >= used.length) return; const t = setTimeout(() => setN(n + 1), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650); return () => clearTimeout(t); }, [n, used.length]);
  return (
    <div className="ask-how">
      <p>Your words are compared with every passage. A rare word makes a longer piece, and the longest bar wins.</p>
      <ol>{top.map((r) => <li key={r.i}><div aria-hidden="true">{used.map((j, k) => r.parts[j].value > 0 && <i key={j} data-n={k} style={{ width: k < n ? `${r.parts[j].value / found.max * 100}%` : 0 }}>{found.words[j]}</i>)}</div><span>{sourceOf(passages[r.i])}</span></li>)}</ol>
      <p>{answer.how === 'picked' ? 'Matching words can miss the point. So for common questions like yours I picked the evidence by hand, and those pairs test the search every time the site is built.' : answer.how === 'none' ? 'No bar was long enough to count as an answer.' : 'The longest bars became your answer.'}</p>
    </div>
  );
}

function ForWho({ who, ask, paste }: { who: Who; ask: (q: string) => void; paste: () => void }) {
  if (who === 'recruiter') return (
    <div className="ask-for"><h2 tabIndex={-1}>The facts you need</h2>
      <dl><div><dt>Looking for</dt><dd>Staff Design Engineer, in AI products or design systems</dd></div><div><dt>Experience</dt><dd>14 years at SAP and JPMorgan Chase, in design and engineering</dd></div><div><dt>Where</dt><dd>Bengaluru, open to moving to the UK or Germany</dd></div><div><dt>Start</dt><dd>About three months after an offer</dd></div><div><dt>Languages</dt><dd>English. German at beginner level, and learning</dd></div></dl>
      <div className="row"><a className="btn" href="/Sai-Prakash-CV.pdf" download>Download my CV</a><button type="button" className="btn ghost" onClick={paste}>Check your job description</button><a className="btn ghost" href={`mailto:${site.email}`}>Email me</a></div></div>
  );
  if (who === 'manager') return (
    <div className="ask-for"><h2 tabIndex={-1}>Two minutes, then decide</h2>
      <ol><li><Link href="/work/promptforge">What I built</Link><p>PromptForge, in a 30-second film. A 90-minute job now takes 20.</p></li><li><button type="button" onClick={() => ask('What went wrong?')}>What went wrong</button><p>Stalled documents, two failed versions, and one thing I still don’t know.</p></li><li><Link href="/work/design-system-checks">How I think</Link><p>A form that passes every check, and nobody can use it.</p></li></ol>
      <h3>If that sounds useful, pick a time</h3><PickTime /></div>
  );
  if (who === 'maker') return (
    <div className="ask-for"><h2 tabIndex={-1}>Take something apart</h2>
      <ol><li><Link href="/work/design-system-checks">Break a screen</Link><p>Delete the Send button and see if the linter notices.</p></li><li><a href="#lesson">Train a tiny language model</a><p>It learned only from this site, and it runs in your browser.</p></li><li><a href={`${site.github}/portfolio`}>Read the code</a><p>Every example on this site has its source and tests.</p></li></ol></div>
  );
  return (
    <div className="ask-for"><h2 tabIndex={-1}>Then start anywhere</h2>
      <ol><li><Link href="/about">Walk from Chapra to Bengaluru</Link><p>One line, a turtle and a lab teacher who wasn’t impressed.</p></li><li><Link href="/playground">Open the playground</Link><p>Things I made because I was curious.</p></li><li><a href="#lesson">See why AI makes things up</a><p>Play with it for a minute.</p></li></ol></div>
  );
}

/** Dotted lines from each quote to its sheet in the folders, on wide screens. */
function Threads({ root, on, dep }: { root: React.RefObject<HTMLElement | null>; on: boolean; dep: number }) {
  const [lines, setLines] = useState<string[]>([]);
  useEffect(() => {
    if (!on) { setLines([]); return; }
    const draw = () => {
      const r = root.current; if (!r || innerWidth < 900) return setLines([]);
      const o = r.getBoundingClientRect();
      setLines([...r.querySelectorAll<HTMLElement>('.ask-passage')].flatMap((q) => {
        const s = r.querySelector(`[data-sheet="${q.dataset.to}"]`); if (!s) return [];
        const a = q.getBoundingClientRect(), b = s.getBoundingClientRect(), x = a.right - o.left, y = a.top - o.top + 26, tx = b.left - o.left + b.width / 2, ty = b.top - o.top, m = x + (tx - x) * 0.5;
        return [`M${x} ${y}C${m} ${y} ${tx} ${Math.min(y, ty) - 30} ${tx} ${ty}`];
      }));
    };
    const t = setTimeout(draw, 380); addEventListener('resize', draw);
    return () => { clearTimeout(t); removeEventListener('resize', draw); };
  }, [on, dep, root]);
  return lines.length ? <svg className="ask-threads" aria-hidden="true">{lines.map((d) => <path key={d} d={d} pathLength={1} />)}</svg> : null;
}
