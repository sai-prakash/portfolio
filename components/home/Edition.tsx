'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

const projects = [
  { title: 'Document review', url: '#review', art: 'agreement', note: '90 to 20 minutes per document' },
  { title: 'Design system checks', url: '/work/design-system-checks', art: 'button', note: 'Over 1,000 designers have used the plugin' },
  { title: 'Loan review', url: '/work/liquidity-co-pilot', art: 'amendments', note: '218 to 37 minutes for one loan facility' },
];
const plates = ['kinetic', ...projects.map(p => p.art)];
const count = 10;
const cells = Array.from({ length: count * count }, (_, i) => ({
  x: i % count, y: Math.floor(i / count),
}));
const artURL = (n: number) => '/plates/' + plates[n] + '.webp';

export default function Edition() {
  const surface = useRef<HTMLButtonElement>(null);
  const [side, setSide] = useState(0);
  const active = Math.max(0, side - 1);
  const [ready, setReady] = useState(false);
  const request = useRef(0);
  const drag = useRef<{ x:number; y:number } | null>(null);
  const skip = useRef(false);

  const timer = useRef<number | undefined>(undefined);
  function settle(delay: number) {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      surface.current?.removeAttribute('data-moving');
    }, delay);
  }

  useEffect(() => {
    const face = surface.current!;
    let stopped = false;
    const img = new Image();
    img.src = artURL(0);
    img.decode().then(() => { if (!stopped) setReady(true); }).catch(() => {});
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, x = -5, y = -5;
    function repaint() {
      frame = 0;
      const tiles = face.querySelectorAll<HTMLElement>('.leaf');
      tiles.forEach((tile,i) => {
        const d = Math.hypot(cells[i].x + .5 - x, cells[i].y + .5 - y);
        const lift = Math.max(0, 1 - d / 2.3);
        const style = lift ? 'perspective(400px) rotateX(' + (lift * 43) + 'deg)' : '';
        if (tile.style.transform !== style) tile.style.transform = style;
      });
    }
    function point(e: PointerEvent) {
      if(motion.matches) return;
      face.setAttribute('data-moving','');
      settle(800);
      const r = face.getBoundingClientRect();
      x = (e.clientX-r.left)/r.width*count;
      y = (e.clientY-r.top)/r.height*count - (e.pointerType === 'touch' ? 1 : 0);
      if(!frame) frame = requestAnimationFrame(repaint);
    }
    function clear() { x = y = -5; if(!frame) frame = requestAnimationFrame(repaint); }
    face.addEventListener('pointerdown',point);
    face.addEventListener('pointermove',point);
    face.addEventListener('pointerleave',clear);
    face.addEventListener('pointerup',clear);
    face.addEventListener('pointercancel',clear);
    return () => {
      stopped = true; window.clearTimeout(timer.current); request.current++; cancelAnimationFrame(frame);
      face.removeEventListener('pointerdown',point);
      face.removeEventListener('pointermove',point);
      face.removeEventListener('pointerleave',clear);
      face.removeEventListener('pointerup',clear);
      face.removeEventListener('pointercancel',clear);
    };
  },[]);

  async function turn(next: number) {
    const ticket = ++request.current;
    const image = new Image();
    image.src = artURL(next);
    try { await image.decode(); } catch { return; }
    if (ticket !== request.current || !surface.current) return;
    const face = surface.current;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const onlyStatic = still || next===side || !ready || !face.animate;
    if(!onlyStatic) face.setAttribute('data-moving','');
    face.querySelectorAll<HTMLElement>('.leaf').forEach((tile, i) => {
      const { x,y } = cells[i];
      tile.getAnimations().forEach(a => a.cancel());
      if (onlyStatic) return;
      const delay = (9-y)*18 + x*9;
      const back = tile.lastElementChild as HTMLElement;
      back.style.backgroundImage = 'url('+artURL(next)+')';
      const front = tile.firstElementChild as HTMLElement;
      front.style.backgroundImage = 'url('+artURL(side)+')';
      const animation = tile.animate([
        { transform: 'perspective(450px) rotateX(0deg)' },
        { transform: 'perspective(450px) rotateX(-180deg)' }
      ], { duration: 380, delay, easing:'cubic-bezier(.32,.05,.19,1)', fill:'both' });
      animation.onfinish = () => {
        if (ticket !== request.current) return;
        front.style.backgroundImage = back.style.backgroundImage;
        animation.cancel();
      };
    });
    if(onlyStatic) face.querySelectorAll<HTMLElement>('.leaf > i:first-child').forEach(t=>t.style.backgroundImage='url('+artURL(next)+')');
    setSide(next);
    settle(onlyStatic ? 0 : 675);
  }
  return <section className="edition" aria-label="Selected projects">
    <div className="identity">
      <p>Staff Design Engineer at JPMorgan Chase</p>
      <h1>I design and <br/>build AI tools<br/><span>people can check</span><i aria-hidden="true">.</i></h1>
    </div>
    <div className="kinetic">
      <button type="button" className="sculpture" disabled={!ready} ref={surface}
        aria-label={'Turn artwork. Showing ' + (side ? projects[side-1].title : 'Sai’s portrait') + '. Next: ' + (projects[side]?.title ?? 'Portrait')}
        onPointerDown={e=>{ skip.current=false; drag.current={x:e.clientX,y:e.clientY}; }}
        onPointerCancel={()=>{drag.current=null;}}
        onPointerUp={e=>{
          const start=drag.current;drag.current=null;
          if(!start)return;
          const dx=e.clientX-start.x;
          if(Math.abs(dx)>32 && Math.abs(dx)>Math.abs(e.clientY-start.y)){
            skip.current=true;void turn((side+(dx<0?1:3))%4);
          }
        }}
        onClick={e=>{if(!skip.current||!e.detail)void turn((side+1)%4);skip.current=false;}}>
        <img src={artURL(side)} width="1254" height="1254" alt="" fetchPriority="high" />
        {ready && <span className="relief" aria-hidden="true">{cells.map(({x,y},i)=>{
          const backgroundPosition = x*100/(count-1)+'% '+y*100/(count-1)+'%';
          return <span key={i} className="leaf"><i style={{backgroundPosition}}/><i style={{backgroundPosition}}/></span>;
        })}</span>}
      </button>
      {side>0 && <button type="button" className="back-face" onClick={()=>turn(0)}>Portrait</button>}
    </div>
    <div className="chapters">
      {projects.map((p,i)=><Link key={p.title} href={p.url} data-current={active===i?'yes':undefined}
        onPointerEnter={e=>{if(e.pointerType==='mouse')void turn(i+1);}}
        onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))void turn(i+1);}}>
        <small>0{i+1}</small><strong>{p.title}<span>{p.note}</span></strong><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 17 17 3M4 3H17V16" fill="none" stroke="currentColor" strokeWidth="1.7"/></svg>
      </Link>)}
    </div>
    <p className="location">Bengaluru · Open to the EU, UK or Dubai</p>
  </section>;
}
