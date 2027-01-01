'use client';
import { useEffect, useRef, useState, type ComponentType } from 'react';
import { usePathname } from 'next/navigation';
import type { Ground as Sheet } from './paper';
import { dress, isDark, laid, mix } from './materials';
import { HANDS, lamp } from './lamp';
import { breathe } from '@/lib/turns';
import './ground.css';

let now: Sheet | null = null; const waiting = new Set<() => void>();
/** Calls back with the floor under this page, now and whenever it is laid again. */
export const onPaper = (f: (paper: Sheet | null) => void) => { const tell = () => f(now); waiting.add(tell); if (now) tell(); return () => { waiting.delete(tell); }; };
const SURFACE = 'surface:open';
/** Opens the tray of materials. The command menu uses this, so a keyboard and a thumb find what a held mouse finds. */
export const openSurface = () => dispatchEvent(new CustomEvent(SURFACE, { detail: { x: innerWidth / 2, y: innerHeight * 0.3 } }));
/** Waits for the first quiet moment after the words are up. It doesn't wait for everything else to load. */
const later = (f: () => void) => { let id = 0, off = false; const idle = 'requestIdleCallback' in window, first = requestAnimationFrame(() => { if (!off) id = idle ? requestIdleCallback(f, { timeout: 600 }) : (setTimeout(f, 60) as unknown as number); }); return () => { off = true; cancelAnimationFrame(first); idle ? cancelIdleCallback(id) : clearTimeout(id); }; };

const RAISED = '.demo, main .card, .scr, .film-stage, .eng-feature, .trial, .canvas, .wb-sheet, .ask-passage';

/** The floor under every page. It is decoration: without it the site is the same site. */
export default function Ground() {
  const ref = useRef<HTMLCanvasElement>(null), path = usePathname(), [tray, setTray] = useState<{ x: number; y: number } | null>(null), [Tray, setTrayUI] = useState<ComponentType<{ at: { x: number; y: number }; close: () => void }> | null>(null);
  useEffect(() => {
    let g: Sheet | null = null, light: ReturnType<typeof lamp> | null = null, gone = false; dress(); const code = import('./paper').then(async (m) => { if (!gone && ref.current) await m.warm(ref.current, mix(laid()), isDark()); return m; });
    // One lamp for the page, in the visitor's hand. A thumb has none over the floor, and phones scroll better without it.
    const shine = (x: number, y: number, touch: boolean) => { if (!touch) g?.lamp(x + scrollX, y + scrollY); };
    const wait = later(() => {
      light = lamp(); HANDS.add(shine); light.hold('main .btn, dialog .btn'); light.hold(RAISED); light.hold('.project-art, .case-sketch', 9); light.hold('.sample-frame', 2.2); light.hold('.yours-board', 6);
      code.then(async ({ layGround }) => { await breathe(); if (gone || !ref.current) return; const laidNow = await layGround(ref.current, path); if (gone) { laidNow?.end(); return; } g = laidNow; now = g; waiting.forEach((f) => f()); }).catch(() => { /* the plain page is the fallback */ });
    });
    const tone = new MutationObserver(dress); tone.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => { gone = true; wait(); tone.disconnect(); HANDS.delete(shine); light?.end(); g?.end(); now = null; };
  }, [path]);

  /* Hold the mouse on the bare floor, and it offers to become something else */
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>, ring: SVGSVGElement | null = null, frame = 0, start = { x: 0, y: 0 }; const stop = new AbortController(), listen = { signal: stop.signal, passive: true };
    const drop = () => { clearTimeout(timer); cancelAnimationFrame(frame); ring?.remove(); ring = null; };
    const open = (x: number, y: number) => { drop(); import('./Surface').then((m) => { setTrayUI(() => m.default); setTray({ x, y }); }).catch(() => {}); };
    addEventListener('pointerdown', (e) => {
      drop(); if (e.pointerType === 'touch' || e.button || !e.isPrimary || !bare(e.target as Element, e.clientX, e.clientY)) return; const { clientX: x, clientY: y } = e; start = { x, y };
      timer = setTimeout(() => {
        ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ring.setAttribute('class', 'hold'); ring.setAttribute('viewBox', '0 0 84 84'); ring.setAttribute('aria-hidden', 'true'); ring.style.transform = `translate(${x}px, ${y}px)`; const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', '42'); c.setAttribute('cy', '42'); c.setAttribute('r', '36'); ring.append(c); document.body.append(ring); const from = performance.now();
        const grow = () => { const k = Math.min(1, (performance.now() - from) / 650); if (ring) { ring.style.clipPath = `inset(${(1 - k) * 100}% 0 0 0)`; ring.style.opacity = `${0.35 + k * 0.65}`; } if (k < 1) frame = requestAnimationFrame(grow); else { try { navigator.vibrate?.(14); } catch { /* not every phone */ } addEventListener('click', (q) => { q.preventDefault(); q.stopPropagation(); }, { capture: true, once: true, signal: AbortSignal.timeout(700) }); getSelection()?.removeAllRanges(); open(x, y); } }; grow();
      }, 300);
    }, listen);
    addEventListener('pointermove', (e) => { if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 9) drop(); }, listen); for (const t of ['pointerup', 'pointercancel', 'scroll', 'blur']) addEventListener(t, drop, listen);
    addEventListener(SURFACE, (e) => open((e as CustomEvent).detail.x, (e as CustomEvent).detail.y), listen);
    // With sound on, keys answer in the voice of the material
    addEventListener('pointerdown', (e) => { if (!(e.target as Element).closest('.btn, .cbtn, .head-btn')) return; import('./hear').then((m) => { if (m.sounding()) m.knock(e.clientX / innerWidth, 0.7); }).catch(() => {}); }, listen);
    return () => { drop(); stop.abort(); };
  }, []);
  return <><canvas key={path} ref={ref} className="ground" aria-hidden="true" />{tray && Tray && <Tray at={tray} close={() => setTray(null)} />}</>;
}

/** Is this the floor itself, away from anything to press or read? */
function bare(e: Element | null, x: number, y: number) {
  if (!e || e.closest('a, button, input, textarea, select, label, summary, dialog, canvas, svg, img, video, [role=button], [tabindex]:not([tabindex="-1"])')) return false;
  for (let n: Element | null = e; n && n !== document.body; n = n.parentElement) if (!/^(rgba\(0, 0, 0, 0\)|transparent)$/.test(getComputedStyle(n).backgroundColor)) return false;
  // Words are for selecting. Only the space around them counts.
  for (const n of e.childNodes) { if (n.nodeType !== 3 || !n.textContent?.trim()) continue; const r = document.createRange(); r.selectNodeContents(n); for (const b of r.getClientRects()) if (x > b.left - 6 && x < b.right + 6 && y > b.top - 4 && y < b.bottom + 4) return false; } return true;
}
