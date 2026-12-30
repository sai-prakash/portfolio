'use client';
import { useEffect, useRef, useState } from 'react';
import type { Kolam } from '@/components/ground/kolam';
import type { Floor, Pile } from '@/components/ground/heap';
import { site } from '@/lib/site';
import { track } from '@/lib/visits';
import './farewell.css';

const PICKS = [['golden-datasets', 'Golden datasets'], ['design-system-checks', 'Design system compliance'], ['fuel-delivery', 'Fuel delivery']] as const;
type Pick = (typeof PICKS)[number];
const SECONDS = 5.5, EDGE = 0.06, LAMP = [0.38, 0.68, 0.4];
const a = (t: string) => (t === 'scales' ? 'a pair of scales' : `${/^[aeiou]/.test(t) ? 'an' : 'a'} ${t}`);
const mail = (name: string) => `mailto:${site.email}?subject=${encodeURIComponent(`${name}, and a hello`)}&body=${encodeURIComponent(`Hi Sai,\n\nThe project that stayed with me was ${name}, because `)}`;

/** An optional goodbye. Someone names the project that stayed with them, and it is drawn as a kolam. Nothing loads or moves until they ask, and nothing is kept. */
export default function Farewell() {
  const [pick, setPick] = useState<Pick | null>(null), [made, setMade] = useState<Kolam | null>(null), [flat, setFlat] = useState(false), [busy, setBusy] = useState(false), [note, setNote] = useState('');
  const board = useRef<HTMLCanvasElement>(null), art = useRef<HTMLDivElement>(null), floor = useRef<Floor | null>(null), pile = useRef<Pile | null>(null), frame = useRef(0), above = useRef<typeof import('@/components/ground/heap').above | null>(null);
  useEffect(() => () => { cancelAnimationFrame(frame.current); floor.current?.end(); floor.current = null; }, []);

  // The drawing may be below the screen, so it is brought into view as it begins
  useEffect(() => { if (made) art.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, [made]);

  /** Draws the stone and the flour as they are now. The floor is drawn smaller on a slow device while the line is running. */
  function paint(front: number, fine = 1) {
    const c = board.current, f = floor.current; if (!c || !f || f.lost()) return;
    const P = Math.round(c.clientWidth * Math.min(2, devicePixelRatio || 1)); if (c.width !== P) c.width = c.height = P;
    c.getContext('2d')!.drawImage(f.draw(pile.current, front, P * fine, P * fine, above.current!(-EDGE, -EDGE, 1 + EDGE * 2, 1 + EDGE * 2, { x: 0, y: 0 }), LAMP), 0, 0, P, P);
  }
  async function draw(p: Pick) {
    if (busy) return; setBusy(true); setNote(''); setPick(p); track('kolam_drawn', { project: p[0] });
    try {
      const [{ kolamOf }, { threading }, heap] = await Promise.all([import('@/components/ground/kolam'), import('@/components/ground/threading'), import('@/components/ground/heap')]);
      const next = kolamOf(p[0], made?.form), plan = threading(next); cancelAnimationFrame(frame.current); above.current = heap.above;
      floor.current ??= heap.floor(); setMade(next);
      if (!floor.current || floor.current.lost()) { setFlat(true); return; }
      floor.current.sweep(pile.current); pile.current = floor.current.pour(plan);
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (still) { requestAnimationFrame(() => paint(plan.laid(1))); return; }
      let begun = 0, before = 0, fine = 1;
      const run = (now: number) => {
        begun ||= now; if (before && now - before > 42) fine = Math.max(0.45, fine * 0.85); before = now;
        const at = Math.min(1, (now - begun) / 1000 / SECONDS); paint(plan.laid(at), at < 1 ? fine : 1); if (at < 1) frame.current = requestAnimationFrame(run);
      };
      frame.current = requestAnimationFrame(run);
    } catch { setNote('The drawing didn’t load. Try again.'); } finally { setBusy(false); }
  }
  function save() {
    const f = floor.current; if (!f || !pile.current || !made || !above.current) return;
    cancelAnimationFrame(frame.current); const c = document.createElement('canvas'), W = 1080, H = 1350, K = 900; c.width = W; c.height = H; const g = c.getContext('2d')!, css = getComputedStyle(document.documentElement), font = css.getPropertyValue('--f-text') || 'sans-serif';
    g.drawImage(f.draw(pile.current, 2, W, H, above.current(-90 / K, 1 - (H - 60) / K, W / K, H / K, { x: 0, y: 0 }), LAMP), 0, 0);
    g.fillStyle = css.getPropertyValue('--on-night'); g.font = `600 56px ${font}`; g.fillText(`${a(made.form)[0].toUpperCase()}${a(made.form).slice(1)}`, 80, 1140);
    g.fillStyle = css.getPropertyValue('--on-night-2'); g.font = `500 30px ${font}`; g.fillText(made.why[0].toUpperCase() + made.why.slice(1), 80, 1192); g.fillText(new URL(site.url).host, 80, 1280);
    paint(2); c.toBlob((b) => { if (!b) { setNote('The picture didn’t save.'); return; } const url = URL.createObjectURL(b), link = document.createElement('a'); link.href = url; link.download = `kolam-${made.form}.png`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 4000); setNote('Saved.'); }, 'image/png');
  }

  return (
    <section className="farewell" aria-labelledby="stayed" data-made={made ? '' : undefined}>
      <div className="farewell-say">
        <h2 id="stayed">Which one stayed with you?</h2>
        <p>Pick a project and I’ll leave you a kolam for it. In South India, people draw one at the door in rice flour to welcome whoever comes.</p>
        <div className="farewell-picks">{PICKS.map((p) => <button key={p[0]} type="button" className="btn ghost" aria-pressed={pick?.[0] === p[0]} onClick={() => void draw(p)}>{p[1]}</button>)}</div>
        <div role="status">{made && pick && <p className="farewell-made"><b>{pick[1]}: {a(made.form)}</b>, {made.why}. It has {made.dots.size} dots and one line that never breaks.</p>}{note && <p>{note}</p>}</div>
        {made && pick && <div className="row"><a className="btn" href={mail(pick[1])} onClick={() => track('cta_email', { where: 'farewell' })}>Tell me why</a><button type="button" className="farewell-link" onClick={() => void draw(pick)}>Draw another</button>{!flat && <button type="button" className="farewell-link" onClick={save}>Save the picture</button>}</div>}
      </div>
      {made && <div className="farewell-art" ref={art}>
        {flat ? <svg viewBox="-30 -30 460 460" aria-hidden="true"><path d={made.loop.d} />{[...made.dots].map((d) => { const [x, y] = d.split(',').map(Number); return <circle key={d} cx={x * 40} cy={y * 40} r={made.big.has(d) ? 6 : 4} />; })}</svg> : <canvas ref={board} aria-hidden="true" />}
      </div>}
    </section>
  );
}
