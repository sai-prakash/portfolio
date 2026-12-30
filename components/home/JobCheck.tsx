'use client';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import type { Checked } from '@/lib/ask/evidence';
import type { Passage } from '@/lib/ask/find';
import { jobBrief, jobEmail } from '@/lib/ask/email';
import { site } from '@/lib/site';
import { track } from '@/lib/visits';
import './break.css';

type Line = Checked & { need: string; from?: string; url?: string };
const MOST = 40;
const load = () => Promise.all([fetch('/search-index.json').then((r) => { if (!r.ok) throw new Error('search'); return r.json() as Promise<Passage[]>; }), import('@/lib/ask/evidence')]);
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** After the page has checked itself, it checks me against the visitor's job, one line at a time. */
export default function JobCheck() {
  const [lines, setLines] = useState<Line[] | null>(null), [left, setLeft] = useState(0), [error, setError] = useState(''), [busy, setBusy] = useState(false), [copied, setCopied] = useState('');
  const head = useRef<HTMLParagraphElement>(null), box = useRef<HTMLTextAreaElement>(null);
  async function check(text: string) {
    setError(''); setBusy(true); track('home_job_checked', {});
    try {
      const [passages, m] = await load(), test = m.makeChecker(m.makeAnswerer(passages)), used = new Map<string, number>(), all = m.jobLines(text || m.SAMPLE_JOB);
      if (!all.length) { setError('I couldn’t find any requirements in that. Put one on each line.'); return; }
      const next = all.slice(0, MOST).map((need) => { const r = test(need, used), p = r.evidence && passages[r.evidence.i]; return { ...r, need, from: p ? (p.kind === 'cv' ? `CV, ${p.title}` : p.kind === 'about' ? 'About me' : p.title) : undefined, url: p?.url }; });
      flushSync(() => { setLines(next); setLeft(all.length - next.length); }); head.current?.focus({ preventScroll: true }); head.current?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    } catch { setError('The check didn’t load. Try again, or email me the ad.'); } finally { setBusy(false); }
  }
  async function copy() {
    track('job_brief_copied');
    try { await navigator.clipboard.writeText(jobBrief(location.origin, lines!.map((l) => ({ ...l, quote: l.evidence?.quote })))); setCopied('Copied. Paste it into an email or a message.'); } catch { setCopied('Your browser blocked the copy. Use the email button instead.'); }
  }
  const has = lines?.filter((l) => l.how === 'found' || l.how === 'near').length ?? 0, open = lines?.filter((l) => l.how === 'ask').length ?? 0, none = lines?.filter((l) => l.how === 'none').length ?? 0;
  return (
    <section className="jobcheck" id="job" aria-labelledby="job-title">
      <h2 id="job-title">Now check me against your job</h2>
      <p className="jc-lead">Paste the ad. I’ll answer each line with something I’ve done, or tell you I have nothing.</p>
      {!lines ? (
        <form className="jc-form ph-no-capture" onSubmit={(e) => { e.preventDefault(); const t = box.current!.value.trim(); if (t) void check(t); else box.current!.focus(); }}>
          <label className="visually-hidden" htmlFor="job-ad">Your job ad</label>
          <textarea id="job-ad" ref={box} rows={5} placeholder="Paste your job ad here" onPaste={(e) => { const t = e.clipboardData.getData('text'); if (t.length > 160) { e.preventDefault(); box.current!.value = t; void check(t); } }} />
          <div className="row"><button className="btn" type="submit" disabled={busy}>Check me</button><button className="btn ghost" type="button" disabled={busy} onClick={() => void check('')}>Try a made-up job</button></div>
          <p className="small muted">The ad stays in your browser.</p>
          {error && <p role="alert">{error}</p>}
        </form>
      ) : (
        <div className="jc-sheet ph-no-capture">
          <p ref={head} tabIndex={-1}>{count(lines.length, 'line', 'lines')}. {[has && `${has} with related work`, open && `${open} to ask me about`, none && `${none} I can’t show here`].filter(Boolean).join(', ')}.</p>
          <ol>{lines.map((l, n) => (
            <li key={n} data-how={l.how} style={{ '--n': n } as React.CSSProperties}><b>{l.need}</b><div>
              {(l.how === 'found' || l.how === 'near') && l.evidence ? <><p className="jc-proof"><mark>{l.evidence.quote}</mark></p><p>{l.note && <>{l.note} </>}<Link href={l.url!}>{l.from}</Link></p></>
                : l.how === 'none' ? <p>{l.evidence ? `Not yet. ${l.evidence.quote}` : l.note}</p>
                : <p>{l.note} {l.evidence?.quote}</p>}
            </div></li>))}</ol>
          <div className="jc-end">
            <p className="small">This isn’t a score. Read my sentences and judge for yourself.{left > 0 && ` I read the first ${MOST} lines and left out ${left}.`}</p>
            <div className="row"><a className="btn" href={jobEmail(site.email, lines)} onClick={() => track('cta_email', { where: 'job-check' })}>Email me these lines</a><button type="button" className="btn ghost" onClick={() => void copy()}>Copy a brief to forward</button><Link href="/hire#time">Suggest a call</Link><button type="button" className="btn ghost" onClick={() => { setCopied(''); flushSync(() => setLines(null)); box.current?.focus(); }}>Check another ad</button></div>
            <p className="small" role="status">{copied}</p>
          </div>
        </div>
      )}
    </section>
  );
}
