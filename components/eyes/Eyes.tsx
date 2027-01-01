'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { HOME } from '@/components/ground/Closing';
import { learn, look, miss, steady, tally, type Model, type Part, type Seen, type Spot } from '@/lib/gaze';
import { site } from '@/lib/site';
import { openCamera, type Eyes as Camera } from './camera';
import './eyes.css';

type Step = 'wait' | 'face' | 'dots' | 'unsure' | 'read' | 'result' | 'map' | 'no';
const DOTS = [[50, 50], [8, 10], [92, 10], [50, 10], [8, 90], [92, 90], [50, 90], [8, 50], [92, 50]], TEST = [[30, 30], [70, 32], [68, 70], [32, 68]], LONG = 60;
const WHY: Record<string, string> = { NotAllowedError: 'The camera is switched off for this site. You can allow it in your browser’s settings and try again.', NotFoundError: 'I couldn’t find a camera on this device.', NotReadableError: 'Another app is using the camera. Close it and try again.', none: 'This browser can’t open a camera here.' };
const secs = (ms: number) => `${Math.round(ms / 1000)} s`;

/** One minute of reading, seen from the eyes. It starts with a press, runs on this device, and ends with the camera off. */
export default function Eyes({ done }: { done: () => void }) {
  const router = useRouter(), path = usePathname(), box = useRef<HTMLDialogElement>(null), view = useRef<HTMLDivElement>(null), map = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState<Step>('wait'), [dot, setDot] = useState(0), [there, setThere] = useState(false), [left, setLeft] = useState(LONG), [why, setWhy] = useState(''), [parts, setParts] = useState<Part[]>([]), [off, setOff] = useState(0);
  const cam = useRef<Camera | null>(null), stop = useRef<AbortController | null>(null), model = useRef<Model | null>(null), seen = useRef<Seen[]>([]);
  const close = () => { stop.current?.abort(); cam.current?.end(); done(); };

  useEffect(() => {
    const a = new AbortController(); stop.current = a; const off = () => { if (document.hidden) { a.abort(); done(); } };
    openCamera(a.signal).then((c) => { if (a.signal.aborted) return c.end(); cam.current = c; c.on((f) => setThere(!!f)); setStep('face'); }).catch((e: Error) => { if (a.signal.aborted) return; setWhy(WHY[e.name] ?? WHY[e.message] ?? 'The experiment couldn’t start on this device.'); setStep('no'); });
    document.addEventListener('visibilitychange', off); return () => { document.removeEventListener('visibilitychange', off); a.abort(); cam.current?.end(); };
  }, [done]);
  useEffect(() => { const d = box.current; if (!d) return; if (!d.open) d.showModal(); }, [step]);
  useEffect(() => { const v = cam.current?.video; if (step === 'face' && v && view.current) view.current.append(v); }, [step]);

  /* Nine dots teach it. Four more, which it has not seen, show how far off it is. */
  useEffect(() => {
    if (step !== 'dots') return; const c = cam.current!, all = [...DOTS, ...TEST], looks: { f: number[]; at: Spot }[] = [], tests: { at: Spot; got: Spot }[] = []; let i = 0, held = 0, was = performance.now(), calm = steady();
    setDot(0); const at = () => ({ x: all[i][0] / 100 * innerWidth, y: all[i][1] / 100 * innerHeight });
    c.on((f, t) => {
      const d = Math.min(150, t - was); was = t; setThere(!!f); if (!f || i >= all.length) return; held += d;
      // The first moment is the eyes still travelling
      if (held > 650) { if (i < DOTS.length) looks.push({ f, at: at() }); else if (model.current) { const got = calm(look(model.current, f)); if (held > 1100) tests.push({ at: at(), got }); } }
      if (held < 1500) return; held = 0; calm = steady(); i++; if (i === DOTS.length) model.current = learn(looks); setDot(i);
      if (i === all.length) { const far = tests.length ? miss(tests) : 9999; c.on(() => {}); setOff(far); setStep(!model.current || far > Math.min(innerWidth, innerHeight) * 0.42 ? 'unsure' : 'read'); }
    });
    return () => c.on(() => {});
  }, [step]);

  /* Then they read the home page as they would anyway */
  useEffect(() => {
    if (step !== 'read') return; if (path !== '/') { if (!seen.current.length) router.push('/'); else finish(); return; }
    const c = cam.current!, calm = steady(), from = performance.now(); scrollTo({ top: 0, behavior: 'instant' });
    c.on((f, t) => { if (!f || !model.current) return; const p = calm(look(model.current, f)); seen.current.push({ x: Math.max(0, Math.min(innerWidth, p.x)) + scrollX, y: Math.max(0, Math.min(innerHeight, p.y)) + scrollY, t }); });
    const tick = setInterval(() => { const s = LONG - Math.floor((performance.now() - from) / 1000); setLeft(s); if (s <= 0) finish(); }, 250);
    return () => { clearInterval(tick); c.on(() => {}); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, path]);

  function finish() {
    cam.current?.end();
    const places = [...HOME.map(([at, , name]) => [at, name]), ['.yours', 'the kolam and contact']].flatMap(([at, name]) => { const b = document.querySelector(at)?.getBoundingClientRect(); return b?.width ? [{ name, x0: b.left + scrollX, y0: b.top + scrollY, x1: b.right + scrollX, y1: b.bottom + scrollY }] : []; });
    setParts(tally(seen.current, places, Math.max(60, off))); setStep('result');
  }

  /* Soft pools of light where the eyes rested */
  useEffect(() => {
    const c = map.current; if (step !== 'map' || !c) return; const k = 0.25, W = document.documentElement.clientWidth, H = document.body.scrollHeight, g = c.getContext('2d')!, r = Math.max(46, Math.min(130, off)) * k; c.width = W * k; c.height = H * k; c.style.height = `${H}px`; c.style.width = `${W}px`;
    const tone = getComputedStyle(c).color.replace('rgb(', 'rgba(').replace(')', ''); for (const p of seen.current) { const x = p.x * k, y = p.y * k, s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, `${tone}, .05)`); s.addColorStop(1, `${tone}, 0)`); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); }
    if (seen.current[0]) scrollTo({ top: 0, behavior: 'instant' });
  }, [step, off]);

  const total = parts.reduce((s, p) => s + p.ms, 0), missed = parts.filter((p) => p.ms < 700), most = parts[0], saw = parts.filter((p) => p.ms >= 700);
  const mail = `mailto:${site.email}?subject=${encodeURIComponent('What my eyes did on your website')}&body=${encodeURIComponent(`Hi Sai,\n\nI tried your eye experiment. This is how long I looked at each part of your home page:\n\n${saw.map((p) => `${secs(p.ms)}  ${p.name}`).join('\n')}\n\nNot looked at: ${missed.map((p) => p.name).join(', ') || 'nothing'}\nUsually off by about ${off} px on a ${innerWidth} px wide screen.\n`)}`;

  if (step === 'read') return <div className="eyes-pill" role="status"><i aria-hidden="true" /><span>Camera on. Read as you like. {left} s</span><button type="button" onClick={finish}>Finish</button></div>;
  if (step === 'map') return <><canvas ref={map} className="eyes-map" aria-hidden="true" /><div className="eyes-pill"><span>Where you looked. The camera is off.</span><button type="button" onClick={() => setStep('result')}>Back</button></div></>;
  const at = [...DOTS, ...TEST][Math.min(dot, DOTS.length + TEST.length - 1)];
  return (
    <dialog ref={box} className="eyes ph-no-capture" data-step={step} aria-labelledby="eyes-title" onCancel={(e) => { e.preventDefault(); close(); }}>
      {step === 'dots' ? <>
        <h2 id="eyes-title" className="visually-hidden">Look at each dot until it fills</h2>
        <p className="eyes-tip">{there ? (dot < DOTS.length ? 'Look at each dot until it fills' : 'Almost done. Four more to check it') : 'I can’t see your eyes. Move a little closer, or find more light'}</p>
        <span key={dot} className="eyes-dot" data-hold={there ? '' : undefined} style={{ left: `${at[0]}%`, top: `${at[1]}%` }} aria-hidden="true"><i /></span>
        <button type="button" className="marks-smooth eyes-out" onClick={close}>Stop and turn the camera off</button>
      </> : <div className="eyes-card">
        {step === 'wait' && <><h2 id="eyes-title">Getting ready</h2><p role="status">Your browser will ask about the camera. Then it loads a few megabytes, once.</p><button type="button" className="btn ghost" onClick={close}>Cancel</button></>}
        {step === 'face' && <><h2 id="eyes-title">Can you see yourself?</h2><div className="eyes-view" ref={view} /><p role="status">{there ? 'Good, I can see your eyes. Keep your head fairly still and look at 13 dots. It takes 20 seconds.' : 'Sit facing the screen, with light on your face.'}</p><div className="row"><button type="button" className="btn" disabled={!there} onClick={() => setStep('dots')}>Show me the dots</button><button type="button" className="btn ghost" onClick={close}>Turn the camera off</button></div></>}
        {step === 'unsure' && <><h2 id="eyes-title">I couldn’t follow your eyes well</h2><p>More light on your face, or a bit closer, usually helps. Glasses can make it harder.</p><div className="row"><button type="button" className="btn" onClick={() => setStep('dots')}>Try the dots again</button><button type="button" className="btn ghost" onClick={close}>Turn the camera off</button></div></>}
        {step === 'no' && <><h2 id="eyes-title">The camera didn’t start</h2><p role="status">{why}</p><button type="button" className="btn" onClick={close}>Close</button></>}
        {step === 'result' && <><h2 id="eyes-title">{total > 2000 && most ? `You looked longest at ${most.name}` : 'That was too short to tell'}</h2>
          {total > 2000 && <><ul className="eyes-list">{saw.map((p) => <li key={p.name}><span>{p.name}</span><b>{secs(p.ms)}</b><i style={{ width: `${p.ms / most.ms * 100}%` }} aria-hidden="true" /></li>)}</ul>{missed.length > 0 && <p>You didn’t stop at {missed.map((p) => p.name).join(', ')}.</p>}</>}
          <p className="small muted">The camera is off. This is usually off by about {off} pixels, so it knows the part of the page, not the word. It disappears when you close it, unless you send it.</p>
          <div className="row">{total > 2000 && <><a className="btn" href={mail}>Send it to Sai</a><button type="button" className="btn ghost" onClick={() => { box.current?.close(); setStep('map'); }}>Show it on the page</button></>}<button type="button" className="marks-smooth" onClick={close}>Close and delete</button></div></>}
      </div>}
    </dialog>
  );
}
