'use client';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { track } from '@/lib/visits';
import { makeLive, sentences, type Passage } from '@/lib/ask/find';
import type { Line } from '@/lib/ask/field';
import type { Answer, Checked } from '@/lib/ask/evidence';
import { open as openSurface, parts, update, type Message, type Part } from '@/lib/ask/a2ui';
import { tellDot, WHO_EVENT } from '@/components/dot/bus';
import type { Who } from '@/lib/notice';
import { site } from '@/lib/site';
import Field, { type FieldApi, type Sentence } from './Field';
import PickTime from './PickTime';
import Steps, { EXAMPLE } from './Steps';
import './ask.css';

type Kit = { passages: Passage[]; lines: (Sentence & { of: number })[]; live: ReturnType<typeof makeLive>; answer: (q: string) => Answer; check: (line: string) => Checked; jobLines: (t: string) => string[]; sample: string };
type View = 'rest' | 'answer' | 'job' | 'who' | 'steps';

let kit: Promise<Kit> | null = null;
/** The search and its pages load when someone shows interest, not before. */
const loadKit = () => kit ??= Promise.all([fetch('/search-index.json').then((r) => { if (!r.ok) throw new Error('search'); return r.json() as Promise<Passage[]>; }), import('@/lib/ask/evidence')])
  .then(([passages, m]) => {
    const lines = passages.flatMap((p, of) => sentences(p.text).map((text, n, all) => ({ text, before: text.length < 48 && n ? all[n - 1] : '', of, source: sourceOf(p), url: p.url })));
    const a = m.makeAnswerer(passages);
    return { passages, lines, live: makeLive(lines.map((l) => l.text)), answer: a.answer, check: m.makeChecker(a), jobLines: m.jobLines, sample: m.SAMPLE_JOB };
  }).catch((e) => { kit = null; throw e; });

const WHO: { key: Who; label: string }[] = [{ key: 'manager', label: 'hiring manager' }, { key: 'recruiter', label: 'recruiter' }, { key: 'maker', label: 'fellow maker' }, { key: 'curious', label: 'curious visitor' }];

/** The bar that holds a quote. */
const blockOf = (k: Kit, i: number, quote: string) => { const mine = k.lines.flatMap((l, n) => l.of === i ? [n] : []); return mine.find((n) => k.lines[n].text.includes(quote) || quote.includes(k.lines[n].text)) ?? mine[0] ?? 0; };
const wait = (ms: number) => new Promise((r) => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms));
const sourceOf = (p: Passage) => p.kind === 'journey' ? `My story, ${p.title}` : p.kind === 'cv' ? `CV, ${p.title}` : p.kind === 'about' ? 'About me' : p.heading === p.title ? p.title : `${p.title}, “${p.heading}”`;

/** How many lines of a job are read. If there are more, the page says so. */
const MOST = 30;
const NO_HEAT = new Map<number, number>();

export default function AskHome({ blocks, starts, groups, intro }: { blocks: [number, number][]; starts: number[]; groups: { place: number; page: string }[]; intro: ReactNode }) {
  const [view, setView] = useState<View>('rest');
  const [question, setQuestion] = useState('');
  const [asked, setAsked] = useState('');
  const [who, setWho] = useState<Who | ''>('');
  const [from, setFrom] = useState('');
  const [guessed, setGuessed] = useState<Who | ''>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [heat, setHeat] = useState<Map<number, number>>(NO_HEAT);
  const [won, setWon] = useState<number[]>([]);
  const [say, setSay] = useState('');
  const [more, setMore] = useState(0);
  const [picked, setPicked] = useState(false), [guided, setGuided] = useState(false);
  const [found, setFound] = useState<Answer | null>(null);
  const [detail, setDetail] = useState<'' | 'xray'>('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [job, setJob] = useState('');
  const [tools, setTools] = useState<Kit | null>(null);
  const run = useRef(0), root = useRef<HTMLElement>(null), field = useRef<HTMLInputElement>(null), out = useRef<HTMLDivElement>(null), blocksApi = useRef<FieldApi>(null);
  const lines = useMemo<Line[]>(() => blocks.map(([len, of]) => ({ len, ...groups[of] })), [blocks, groups]);
  const shown = useMemo(() => parts(messages), [messages]);

  useEffect(() => {
    try { const n = JSON.parse(sessionStorage.getItem('yellow-dot') ?? '{}'); if (n.who) setWho(n.who); } catch { /* first visit */ }
    const hear = (e: Event) => { const d = (e as CustomEvent).detail; if (d.who) setWho(d.who); setGuessed(d.guess); setFrom(d.from); };
    addEventListener(WHO_EVENT, hear);
    return () => { removeEventListener(WHO_EVENT, hear); tellDot({ visit: null }); };
  }, []);

  const start = (next: View) => { setView(next); setBusy(false); setGuided(false); setMessages([]); setHeat(NO_HEAT); setWon([]); setSay(''); setFound(null); setDetail(''); setError(''); tellDot({ visit: null }); return ++run.current; };
  const reset = () => { start('rest'); setQuestion(''); setAsked(''); field.current?.focus(); };
  const load = useCallback(async () => { const k = await loadKit(); setTools(k); return k; }, []);
  const loadLines = useCallback(async () => (await load()).lines, [load]);

  /** Light up the sentences that contain the words as someone types them. */
  const typing = useRef(0);
  async function type(q: string) {
    setQuestion(q); const id = ++typing.current; if (view !== 'rest') return;
    let k: Kit; try { k = await load(); } catch { return; } if (id !== typing.current) return;
    const m = k.live(q); setHeat(m.heat);
    setSay(q.trim().length < 2 ? '' : m.full ? `${m.full} ${m.full === 1 ? 'sentence matches' : 'sentences match'}. Press Enter for an answer.` : m.any ? `${m.any} ${m.any === 1 ? 'sentence comes' : 'sentences come'} close. Press Enter for an answer.` : '');
  }

  /** A bar leaves the field and becomes the highlight in the answer. */
  function fly(block: number, to: string) {
    const a = blocksApi.current?.rect(block), r = root.current, el = r?.querySelector(to); if (!a || !r || !el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const o = r.getBoundingClientRect(), b = el.getClientRects()[0], i = document.createElement('i'); i.className = 'ask-fly'; r.append(i);
    Object.assign(i.style, { left: `${b.left - o.left}px`, top: `${b.top - o.top}px`, width: `${b.width}px`, height: `${b.height}px` });
    const back = `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / Math.max(1, b.width)}, ${a.height / Math.max(1, b.height)})`;
    i.animate([{ transform: back, opacity: 1 }, { transform: 'none', opacity: 1, offset: 0.8 }, { transform: 'none', opacity: 0 }], { duration: 760, easing: 'cubic-bezier(0.5, 0, 0.15, 1)' }).finished.finally(() => i.remove());
  }

  async function ask(q: string) {
    q = q.trim(); if (!q) return field.current?.focus();
    typing.current++; const id = start('answer'); setQuestion(q); setAsked(q); setBusy(true); tellDot({ note: 'asked' });
    try { track('home_question'); } catch { /* analytics is optional */ }
    let k: Kit;
    try { k = await load(); } catch { if (id === run.current) { setBusy(false); setError('The search didn’t load. Try again, or email me.'); } return; }
    if (id !== run.current) return;
    const a = k.answer(q); setFound(a);
    const near = new Map(a.found.order.slice(0, 24).map((x) => [x.i, x.score / a.found.max]));
    if (a.how !== 'none') setHeat(new Map(k.lines.flatMap((l, n) => near.has(l.of) ? [[n, 0.4 * near.get(l.of)!] as const] : [])));
    const list: Part[] = a.evidence.map((e, n) => ({ id: `e${n}`, component: 'Passage', before: e.before, quote: e.quote, source: sourceOf(k.passages[e.i]), url: k.passages[e.i].url, block: blockOf(k, e.i, e.quote) }));
    if (a.bars) list.splice(a.key === 'saved' ? 0 : 1, 0, { id: 'bars', component: 'Bars', ...a.bars });
    list.push({ id: 'note', component: 'Text', variant: 'note', text: a.how === 'picked' ? 'I chose these sentences by hand for this question.' : a.how === 'words' ? 'I found these by matching your words, so check that they answer you.' : 'Nothing on this site answers that, and I won’t make something up.' });
    if (a.how === 'none') list.push({ id: 'mail', component: 'Link', text: 'Ask me directly', url: `mailto:${site.email}?subject=${encodeURIComponent(q)}` });
    const sent: Message[] = [openSurface('answer'), update('answer', { id: 'root', component: 'Column', children: list.map((p) => p.id) })];
    setMessages([...sent]);
    for (const p of list) {
      if (p.component === 'Passage') { setWon((w) => [...w, p.block]); blocksApi.current?.visit(p.block); await wait(380); } else await wait(140);
      if (id !== run.current) return;
      sent.push(update('answer', p)); flushSync(() => setMessages([...sent])); if (p.component === 'Passage') fly(p.block, `.ask-passage[data-to="${p.block}"] mark`);
    }
    setBusy(false);
  }

  async function check(text: string) {
    const id = start('job'); setBusy(true); tellDot({ note: 'asked' }); setJob(text);
    try { track('home_job_checked'); } catch { /* analytics is optional */ }
    let k: Kit;
    try { k = await load(); } catch { if (id === run.current) { setBusy(false); setError('The check didn’t load. Try again, or email me the job.'); } return; }
    if (id !== run.current) return;
    const all = k.jobLines(text || k.sample), lines = all.slice(0, MOST);
    if (!lines.length) { setBusy(false); setJob(''); setError('I couldn’t find any requirements in that. Put one on each line.'); return; }
    setMore(all.length - lines.length);
    const sent: Message[] = [openSurface('job'), update('job', { id: 'root', component: 'Column', children: ['sum', ...lines.map((_, n) => `n${n}`)] }, { id: 'sum', component: 'Text', variant: 'title', text: 'What my site says about each line' })];
    for (const [n, need] of lines.entries()) {
      const { how, note, evidence: e } = k.check(need), block = e ? blockOf(k, e.i, e.quote) : -1;
      if (e && how !== 'none') { setWon((w) => [...w, block]); blocksApi.current?.visit(block); }
      await wait(Math.min(330, 3000 / lines.length)); if (id !== run.current) return;
      sent.push(update('job', { id: `n${n}`, component: 'Need', need, how, note, ...(e && { quote: e.quote, url: k.passages[e.i].url, block }) }));
      flushSync(() => setMessages([...sent])); if (e && how !== 'none') fly(block, `.ask-need[data-n="n${n}"] i`);
    }
    setBusy(false);
  }

  const choose = (w: Who) => { if (view === 'who' && who === w) return void start('rest'); start('who'); setWho(w); track('visitor_chose', { who: w }); tellDot({ who: w }); };
  /** The walkthrough, with their own question if they asked one that matched something. */
  async function explain(q: string) {
    const by = found?.how === 'picked', id = start('steps'); setQuestion(q); setAsked(q); tellDot({ note: 'opened' });
    try { await load(); } catch { if (id === run.current) setError('This didn’t load. Try again, or email me.'); return; }
    if (id !== run.current) return; setPicked(by); flushSync(() => setGuided(true)); out.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  }
  const gaps = shown.filter((p) => p.component === 'Need' && (p.how === 'none' || p.how === 'ask')) as Extract<Part, { component: 'Need' }>[];
  const active = view !== 'rest' && view !== 'who';

  return (
    <section className="ask" data-view={view} data-open={active || undefined} ref={root} aria-label="Ask about my work">
      <div className="ask-top">
        {intro}
        <form className="ask-field" onSubmit={(e) => { e.preventDefault(); if (question.length > 160) check(question); else ask(question); }}>
          <label className="visually-hidden" htmlFor="ask-home">Ask about my work</label>
          <input id="ask-home" ref={field} value={question} placeholder="Ask, or paste a job ad" autoComplete="off" enterKeyHint="search" onFocus={() => { load().catch(() => {}); }} onChange={(e) => type(e.target.value)}
            onPaste={(e) => { const t = e.clipboardData.getData('text'); if (t.length > 160 || /\n.+\n/.test(t)) { e.preventDefault(); check(t); } }} />
          <button type="submit">Ask</button>
        </form>
        <p className="ask-who" role="group" aria-label="Choose what fits you">{guessed && !who ? `You came from ${from}. Are you a ` : 'Short on time? I’m a '}
          {WHO.map((w, i) => { const last = i === WHO.length - 1, end = guessed && !who ? '?' : '.'; return <span key={w.key} data-more={i > 1 || undefined}>{last && 'or '}<span><button type="button" data-as={w.key} aria-pressed={view === 'who' && who === w.key} onClick={() => choose(w.key)}>{w.label}</button>{last ? end : i === 1 ? <><i>, </i><b>{end}</b></> : i === 0 ? <><i>, </i><b> or </b></> : ' '}</span></span>; })}</p>
      </div>

      {/* What fits you appears in the same place as the bars, so nothing else on the page moves. */}
      <div className="ask-stage" data-who={view === 'who' || undefined}>
        <Field lines={lines} starts={starts} small={active} heat={heat} won={won} say={say} api={blocksApi} load={loadLines} how={() => explain(EXAMPLE)} />
        <div className="ask-person" aria-live="polite">{view === 'who' && who && <ForWho who={who} ask={ask} paste={() => { start('job'); setJob(''); }} close={() => { start('rest'); root.current?.querySelector<HTMLElement>(`[data-as="${who}"]`)?.focus(); }} />}</div>
      </div>

      {active && <div className={view === 'answer' ? 'ask-out' : 'ask-out ph-no-capture'} ref={out}>
        <div className="ask-back"><button type="button" onClick={reset}>Back to the start</button></div>
        {error && <p role="alert">{error}</p>}
        {view === 'steps' && guided && tools && <Steps question={asked} passages={tools.passages} lines={tools.lines} picked={picked} land={fly} show={(x) => { blocksApi.current?.order(x.order); setHeat(x.heat); setWon(x.won); }} again={reset} />}
        {view === 'job' && !job && !busy && <form className="ask-job" onSubmit={(e) => { e.preventDefault(); const t = String(new FormData(e.currentTarget).get('job') ?? '').trim(); if (t) check(t); }}>
          <h2><label htmlFor="job">Paste your job description</label></h2>
          <p>I’ll check it line by line against my work.</p>
          <textarea id="job" name="job" rows={7} placeholder="One requirement on each line" autoFocus />
          <div className="row"><button className="btn" type="submit">Check it</button><button className="btn ghost" type="button" onClick={() => load().then((k) => check(k.sample)).catch(() => setError('The check didn’t load. Try again.'))}>Try a made-up job</button></div>
          <p className="small muted">The text stays in your browser. I only count that someone used this.</p>
        </form>}
        <div className="ask-surface" aria-live="polite" aria-busy={busy}>
          {busy && !shown.length && <p className="muted">Reading my sentences…</p>}
          {shown.map((p) => <PartView key={p.id} part={p} />)}
        </div>
        {!busy && view === 'job' && shown.length > 0 && <div className="ask-after">
          <p className="muted">This isn’t a score. The sentences are related to each line, so read them and judge for yourself.{more > 0 ? ` I read the first ${MOST} lines and left out ${more}.` : ''}</p>
          <div className="row">
            <a className="btn" href={`mailto:${site.email}?subject=${encodeURIComponent('Your work and our role')}&body=${encodeURIComponent(gaps.length ? `Hi Sai,\n\nI have a question about:\n${gaps.map((g) => `- ${g.need}`).join('\n')}\n\nCan you tell me more?` : 'Hi Sai,\n\nYour work fits a role we have. Can we talk?')}`}>{gaps.length ? `Ask me about ${gaps.length === 1 ? 'the open line' : `the ${gaps.length} open lines`}` : 'Email me about this job'}</a>
            <button className="btn ghost" type="button" onClick={() => { start('job'); setJob(''); }}>Check another job</button>
          </div>
        </div>}
        {!busy && view === 'answer' && found && <div className="ask-after">
          <div className="ask-more">
            {found.found.max > 0 && <button type="button" onClick={() => explain(asked)}>See how it works</button>}
            <button type="button" aria-expanded={detail === 'xray'} onClick={() => { setDetail(detail === 'xray' ? '' : 'xray'); tellDot({ note: 'opened' }); }}>Show the data</button>
            <Link href="/hire#time">Talk to me about it</Link>
          </div>
          {detail === 'xray' && <div className="ask-xray"><p>The answer arrives as this list of parts, in the shape of A2UI 0.9.1. The page decides how to draw each one, so an answer can’t run code.</p><pre tabIndex={0} aria-label="The messages behind this answer">{messages.map((m) => JSON.stringify(m)).join('\n')}</pre></div>}
        </div>}
      </div>}
      <Threads root={root} api={blocksApi} on={!busy && view === 'answer'} dep={shown.length} />
    </section>
  );
}

function PartView({ part: p }: { part: Part }) {
  if (p.component === 'Text') return p.variant === 'title' ? <h2>{p.text}</h2> : <p className="muted">{p.text}</p>;
  if (p.component === 'Link') return <p><a className="btn" href={p.url}>{p.text}</a></p>;
  if (p.component === 'Bars') return <figure className="ask-bars" style={{ '--to': p.to / p.from } as React.CSSProperties}><div>{p.from}</div><div>{p.label ?? p.to}</div><figcaption>{p.unit}</figcaption></figure>;
  if (p.component === 'Passage') return <blockquote className="ask-passage" data-to={p.block}><p>{p.before && `${p.before} `}<mark>{p.quote}</mark></p><cite><Link href={p.url} onClick={() => tellDot({ note: 'opened' })}>{p.source}</Link></cite></blockquote>;
  if (p.component === 'Need') return <div className="ask-need" data-n={p.id} data-how={p.how}><i aria-hidden="true" /><div><b>{p.need}</b><p><span>{{ found: 'Related work.', near: 'Maybe related.', none: p.quote ? 'Not yet.' : 'Not on my site.', ask: 'Ask me.' }[p.how]}</span>{p.note && ` ${p.note}`}</p>{p.quote && p.url && <p><Link href={p.url}>{p.quote}</Link></p>}</div></div>;
  return null;
}

function ForWho({ who, ask, paste, close }: { who: Who; ask: (q: string) => void; paste: () => void; close: () => void }) {
  const back = <p><button type="button" className="ask-close" onClick={close}>Show the bars again</button></p>;
  if (who === 'recruiter') return (
    <div className="ask-for"><h2>The facts you need</h2>
      <dl><div><dt>Looking for</dt><dd>Staff Design Engineer, in AI products or design systems</dd></div><div><dt>Experience</dt><dd>14 years at SAP and JPMorgan Chase, in design and engineering</dd></div><div><dt>Where</dt><dd>Bengaluru, open to moving to the EU, UK or MENA</dd></div><div><dt>Notice</dt><dd>60 days</dd></div><div><dt>Visa</dt><dd>Needs sponsorship</dd></div><div><dt>Languages</dt><dd>English. German at beginner level, and learning</dd></div></dl>
      <div className="row"><a className="btn" href="/Sai-Prakash-CV.pdf" download>Download my CV</a><button type="button" className="btn ghost" onClick={paste}>Check your job description</button><a className="btn ghost" href={`mailto:${site.email}`}>Email me</a></div>{back}</div>
  );
  if (who === 'manager') return (
    <div className="ask-for"><h2>Two minutes, then decide</h2>
      <ol><li><Link href="/work/golden-datasets">What I built</Link><p>A tool for making golden datasets, in a 30-second film. A 90-minute job now takes 20.</p></li><li><button type="button" onClick={() => ask('What went wrong?')}>What went wrong</button><p>Stalled documents, two failed versions, and one thing I still don’t know.</p></li><li><Link href="/work/design-system-checks">How I think</Link><p>A form that passes every check, and nobody can use it.</p></li></ol>
      <h3>If that sounds useful, pick a time</h3><PickTime />{back}</div>
  );
  if (who === 'maker') return (
    <div className="ask-for"><h2>Take something apart</h2>
      <ol><li><button type="button" onClick={() => ask('Can you really code?')}>Can you really code?</button><p>See what I wrote, with the source.</p></li><li><Link href="/work/design-system-checks">Break a screen</Link><p>Delete the Send button and see if the check notices.</p></li><li><a href="/playground#lesson">Train a tiny language model</a><p>It learned only from this site, and it runs in your browser.</p></li><li><a href={`${site.github}/portfolio`}>Read the code</a><p>Every example on this site has its source and tests.</p></li></ol>{back}</div>
  );
  return (
    <div className="ask-for"><h2>Then start anywhere</h2>
      <ol><li><Link href="/about">Watch my story</Link><p>About a minute, with a capybara and a lab teacher who wasn’t impressed.</p></li><li><Link href="/playground">Open the playground</Link><p>Things I made because I was curious.</p></li><li><a href="/playground#lesson">See why AI makes things up</a><p>Play with it for a minute.</p></li></ol>{back}</div>
  );
}

/** Dotted lines from each quote to its bar in the field, on wide screens. */
function Threads({ root, api, on, dep }: { root: React.RefObject<HTMLElement | null>; api: React.RefObject<FieldApi | null>; on: boolean; dep: number }) {
  const [lines, setLines] = useState<string[]>([]);
  useEffect(() => {
    if (!on) { setLines([]); return; }
    const draw = () => {
      const r = root.current; if (!r || innerWidth < 900) return setLines([]);
      const o = r.getBoundingClientRect();
      setLines([...r.querySelectorAll<HTMLElement>('.ask-passage')].flatMap((q) => {
        const b = api.current?.rect(Number(q.dataset.to)); if (!b) return [];
        const a = q.getBoundingClientRect(), x = a.right - o.left, y = a.top - o.top + 26, tx = b.left - o.left - 3, ty = b.top - o.top + b.height / 2, inView = (v: number) => v + o.top > 0 && v + o.top < innerHeight, m = x + (tx - x) * 0.5;
        // A line needs both of its ends on the screen. With one end gone it looks loose.
        if (!inView(y) || !inView(ty)) return [];
        return [`M${x} ${y}C${m} ${y} ${m} ${ty} ${tx} ${ty}`];
      }));
    };
    // Opening the data panel changes the height, which moves the bars without any scrolling.
    const size = new ResizeObserver(draw); if (root.current) size.observe(root.current);
    const t = setTimeout(draw, 380); addEventListener('resize', draw); addEventListener('scroll', draw, { passive: true });
    return () => { clearTimeout(t); size.disconnect(); removeEventListener('resize', draw); removeEventListener('scroll', draw); };
  }, [on, dep, root, api]);
  return lines.length ? <svg className="ask-threads" aria-hidden="true">{lines.map((d, i) => <path key={i} d={d} />)}</svg> : null;
}
