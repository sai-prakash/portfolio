'use client';
import { useEffect, useRef, useState } from 'react';
import { knock, setSounding, sounding } from './hear';
import { lay, laid, MATERIALS, NAMES, title, type Lay, type Name } from './materials';
import { isDark } from './materials';
import './surface.css';

/** The tray of materials. It opens where a finger was held, or from the command menu, and lays one surface or works two together. */
export default function Surface({ at, close }: { at: { x: number; y: number }; close: () => void }) {
  const box = useRef<HTMLDialogElement>(null), [now, setNow] = useState<Lay>(laid), [sound, setSound] = useState(sounding);
  /** Under the finger, and always whole on the screen. */
  const place = () => { const d = box.current; if (!d) return; const w = d.offsetWidth, h = d.offsetHeight, c = (v: number, m: number) => Math.max(12, Math.min(v, m - 12)); d.style.left = `${c(at.x - w / 2, innerWidth - w)}px`; d.style.top = `${c(at.y + 28, innerHeight - h)}px`; };
  useEffect(place, [now.b]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const d = box.current!; d.show(); place(); d.querySelector<HTMLElement>('[aria-pressed=true]')?.focus({ preventScroll: true });
    const out = (e: PointerEvent) => { if (!d.contains(e.target as Node)) close(); }, key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    const later = setTimeout(() => addEventListener('pointerdown', out), 50); addEventListener('keydown', key); return () => { clearTimeout(later); removeEventListener('pointerdown', out); removeEventListener('keydown', key); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Real pieces, drawn by the same floor under the same light
  useEffect(() => { const c = [...box.current!.querySelectorAll('canvas')]; void import('./painter').then(({ specimens }) => specimens(c.map((to, i) => ({ to, m: MATERIALS[NAMES[i]] })), isDark())).catch(() => { /* flat colours are left */ }); }, []);
  const use = (l: Lay, x = at.x, y = at.y) => { lay(l, x, y); setNow(l); if (sound) knock(0.35); };
  const press = (n: Name, e: React.MouseEvent) => {
    const x = e.clientX || at.x, y = e.clientY || at.y, { a, b } = now;
    if (n === a && !b) return; if (n === a) return use({ a: b! }, x, y); if (n === b) return use({ a }, x, y); use({ a: b ?? a, b: n, k: 0.5 }, x, y);
  };
  const surprise = () => { let next = now; while (title(next) === title(now)) { const a = NAMES[Math.floor(Math.random() * NAMES.length)], b = NAMES[Math.floor(Math.random() * NAMES.length)]; if (a !== b) next = { a, b, k: 0.2 + Math.random() * 0.6 }; } use(next); };
  return (
    <dialog className="surface" ref={box} aria-labelledby="surface-name">
      <h2 id="surface-name" aria-live="polite">{title(now)}</h2>
      <p>{now.b ? 'Two worked together. Slide to change how much of each.' : `${MATERIALS[now.a].says}. Press another to work it in.`}</p>
      <div className="surface-row" role="group" aria-label="Materials. Choose one or two.">{NAMES.map((n) => <button key={n} type="button" data-m={n} aria-pressed={n === now.a || n === now.b} onClick={(e) => press(n, e)}><canvas aria-hidden="true" />{MATERIALS[n].label}</button>)}</div>
      {now.b && <label className="surface-mix"><span>{MATERIALS[now.a].label}</span><input type="range" min={0.15} max={0.85} step={0.05} value={now.k ?? 0.5} aria-label={`How much ${MATERIALS[now.b].label.toLowerCase()}`} onChange={(e) => use({ ...now, k: +e.target.value })} /><span>{MATERIALS[now.b].label}</span></label>}
      <div className="surface-end">
        <button type="button" onClick={surprise}>Make me one</button>
        <button type="button" aria-pressed={sound} onClick={() => { setSounding(!sound); setSound(!sound); if (!sound) knock(0.35); }}>{sound ? 'Sound is on' : 'Turn sound on'}</button>
        <button type="button" onClick={close}>Done</button>
      </div>
    </dialog>
  );
}
