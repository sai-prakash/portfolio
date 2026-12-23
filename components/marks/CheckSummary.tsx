'use client';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { track } from '@vercel/analytics';
import { CLAIMS, END } from '@/lib/summary';

/** The site's idea in ten seconds: press a number, see the line it came from, find the one that doesn't match. */
export default function CheckSummary() {
  const [open, setOpen] = useState<string | null>(null);
  const [seen, setSeen] = useState<string[]>([]);
  const [x, setX] = useState(48);
  const sheet = useRef<HTMLDivElement>(null);
  const source = useRef<HTMLDivElement>(null);
  const claim = CLAIMS.find((c) => c.id === open);
  const found = seen.includes('liquidity');

  // The trace leaves the sheet directly below the number you pressed.
  useLayoutEffect(() => {
    const place = () => {
      const mark = sheet.current?.querySelector<HTMLElement>('[aria-expanded="true"]');
      if (!mark || !sheet.current) return;
      const box = sheet.current.getBoundingClientRect();
      const m = mark.getClientRects()[0];
      setX(Math.round(Math.min(box.width - 28, Math.max(28, m.left - box.left + Math.min(m.width / 2, 60)))));
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [open, seen]);

  // On a phone the source sits below the fold, so bring it into view once it has something to say.
  useEffect(() => {
    if (!open) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    source.current?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  }, [open]);

  function press(id: string) {
    setOpen(id);
    if (!seen.includes(id)) setSeen([...seen, id]);
    if (id === 'liquidity' && !found) { try { track('summary_error_found', { presses: seen.length + 1 }); } catch {} }
  }

  return (
    <section className="check" aria-labelledby="check-title">
      <div className="check-sheet" ref={sheet}>
        <h2 id="check-title">Can you catch the AI’s mistake?</h2>
        <p className="check-status" data-found={found}>{found ? 'Checked. The mistake is corrected.' : 'Sample under review. One number below is wrong. Press each one to check it.'}</p>
        <p className="check-text" data-nosnippet>
          {CLAIMS.map((c) => {
            const state = !seen.includes(c.id) ? 'open' : c.right ? 'wrong' : 'right';
            return (
              <span key={c.id}>{c.before}
                <button type="button" data-state={state} aria-expanded={open === c.id} aria-controls="check-source" onClick={() => press(c.id)}>
                  {/* The struck number is drawn by CSS, so copied text and screen readers get the correct figure once. */}
                  {state === 'wrong' ? <ins data-was={c.right!.struck}>{c.right!.now}</ins> : c.says}
                </button>
              </span>
            );
          })}{END}
        </p>
      </div>
      <div className="check-source" id="check-source" ref={source} aria-live="polite" aria-atomic="true" data-open={!!claim} style={{ ['--x' as string]: `${x}px` }}>
        {claim ? <>
          <p className="check-quote"><span>From the CV</span>“{claim.quote[0]}<mark>{claim.quote[1]}</mark>{claim.quote[2]}”</p>
          <p className="check-verdict">{claim.right
            ? <><b className="bad">That’s the wrong one.</b> 90 is a real number, but it belongs to PromptForge. Without the source, you’d have believed it.</>
            : <><b className="good">This one matches.</b> {found ? 'You’ve already found the wrong one.' : 'Try another number.'}</>}</p>
          {found && <p><Link href="/work/promptforge">Now try it on a contract</Link></p>}
        </> : <p className="check-hint">Not in the mood? <a href="#results">Go straight to the real results</a>.</p>}
      </div>
    </section>
  );
}
