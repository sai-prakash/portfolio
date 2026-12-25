'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { makeFinder, STOP, words, type Passage } from '@/lib/ask/find';
import type { Arrange } from '@/lib/ask/field';

export const EXAMPLE = 'Why did large documents stall?';
type Line = { of: number; text: string; source: string; url: string };
type Props = { question: string; passages: Passage[]; lines: Line[]; picked: boolean; show: (s: { order: Arrange; heat: Map<number, number>; won: number[] }) => void; land: (block: number, to: string) => void; again: () => void };

/** How the answer is found, in five steps. The field beside it acts out each one. */
export default function Steps({ question, passages, lines, picked, show, land, again }: Props) {
  const [n, setN] = useState(0), box = useRef<HTMLDivElement>(null);
  const { found, top, wins } = useMemo(() => {
    const f = makeFinder(passages), found = f.find(question), top = found.order.slice(0, 5);
    const wins = top.slice(0, 3).map((r) => { const quote = f.best(r.i, found); return { block: lines.findIndex((l) => l.of === r.i && l.text === quote), quote }; }).filter((w) => w.block >= 0);
    return { found, top, wins };
  }, [question, passages, lines]);
  const heard = useRef({ show, land }); heard.current = { show, land };

  useEffect(() => {
    const score = new Map(found.order.map((r) => [r.i, r.score / found.max]));
    const heat = n < 2 ? new Map<number, number>() : new Map(lines.flatMap((l, i) => { const s = score.get(l.of) ?? 0; return s > 0.15 ? [[i, n === 2 ? s * s : 0.25 * s] as const] : []; }));
    heard.current.show({ order: n === 0 ? 'project' : 'page', heat, won: n > 2 ? wins.map((w) => w.block) : [] });
    if (n === 3) wins.forEach((w, i) => setTimeout(() => heard.current.land(w.block, `.step-wins li:nth-child(${i + 1}) p`), 120 + i * 160));
  }, [n, found, lines, wins]);

  const go = (to: number) => { flushSync(() => setN(to)); box.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true }); };
  const kept = new Set(found.words), used = found.words.map((_, j) => j).filter((j) => top.some((r) => r.parts[j].value)).slice(0, 4);
  const best = top[0], rare = best ? found.words[best.parts.reduce((b, p, j) => p.value > best.parts[b].value ? j : b, 0)] : '';
  const steps = [
    { title: 'My site is cut into pieces', call: 'chunking',
      body: <p>There are {passages.length} short passages with {lines.length} sentences. Each bar is one sentence. A search works better on small pieces than on whole pages.</p> },
    { title: 'Your question becomes search words', call: 'the query',
      body: <><p className="step-question">{question.split(/\s+/).map((w, i) => { const plain = words(w)[0]; return <span key={i} data-kept={plain && kept.has(plain) && !STOP.has(plain) ? '' : undefined}>{w}</span>; })}</p><p>Small words say little, so they’re dropped. The yellow ones do the searching, along with other endings and a few related words.</p></> },
    { title: 'Every passage gets a score', call: 'retrieval',
      body: <><ol className="step-bars">{top.map((r) => <li key={r.i}><div aria-hidden="true">{used.map((j, k) => r.parts[j].value > 0 && <i key={j} data-n={k} style={{ '--w': `${r.parts[j].value / found.max * 100}%`, '--d': `${k * 0.35}s` } as React.CSSProperties}>{found.words[j]}</i>)}</div><span>{lines.find((l) => l.of === r.i)?.source}</span></li>)}</ol>
        <p>A rarer word earns more points. In the top passage, “{rare}” counts the most.</p><p className="muted">Many systems compare meaning instead, with embeddings. I match words, so I can show you why each passage won.</p></> },
    { title: 'The best ones win', call: 'grounding',
      body: <><ol className="step-wins">{wins.map((w) => <li key={w.block}><p>{w.quote}</p><Link href={lines[w.block].url}>{lines[w.block].source}</Link></li>)}</ol><p>Each one keeps a link to its page, so you can check it.</p></> },
    { title: 'Then I stop, on purpose', call: 'generation',
      body: <><p>Most AI assistants take one more step. They give these passages to a language model, and it writes the reply. The whole recipe is called RAG, or retrieval-augmented generation.</p><p>I show my own sentences instead, unchanged. A match can still miss the point, and it can’t sum things up for you.</p>
        <div className="row"><button type="button" className="btn" onClick={again}>Ask your own question</button><button type="button" className="btn ghost" onClick={() => dispatchEvent(new CustomEvent('ask-sai:open', { detail: { question } }))}>Let a small model reply</button></div>
        <p className="small muted">The model downloads to your browser and runs there. It can be wrong. <Link href="/playground#lesson">See why</Link></p></> },
  ], s = steps[n];
  return (
    <div className="steps" ref={box}>
      <div className="steps-go">
        <p>Step {n + 1} of {steps.length}: {s.call}</p>
        <button type="button" className="btn ghost" disabled={!n} onClick={() => go(n - 1)}>Back</button>
        <button type="button" className="btn" disabled={n === steps.length - 1} onClick={() => go(n + 1)}>Next</button>
      </div>
      <h2 tabIndex={-1}>{s.title}</h2>
      {picked && <p className="steps-by">I chose the answer to your question by hand. These steps show what the search finds on its own.</p>}
      <div className="step" key={n}>{s.body}</div>
    </div>
  );
}
