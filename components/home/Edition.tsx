'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { relief } from './relief';
const projects = [
  { title: 'Document review', url: '#review', art: 'agreement', note: '90 to 20 minutes per document' },
  { title: 'Design system checks', url: '/work/design-system-checks', art: 'button', note: 'Over 1,000 designers have used the plugin' },
  { title: 'Loan review', url: '/work/liquidity-co-pilot', art: 'amendments', note: '218 to 37 minutes for one loan facility' },
];

export default function Edition() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const [side,setSide] = useState(0);
  const active = side-1;
  useEffect(() => {
    const art=image.current!, paper=canvas.current!;
    let stopped=false, dispose:(()=>void)|undefined;
    paper.hidden=true;
    art.decode().then(()=>{
      if(!stopped) dispose=relief(paper,art);
    }).catch(()=>{ /* Leave the original visible. */ });
    return ()=>{stopped=true; dispose?.();};
  },[side]);
  function turn(index:number){setSide(index);}
  return <section className="edition" aria-label="Selected projects">
    <div className="identity">
      <p>Staff Design Engineer at JPMorgan Chase</p>
      <h1>I design and <br/>build AI tools<br/><span>people can check</span><i aria-hidden="true">.</i></h1>
    </div>
    <div className="kinetic">
      <button type="button" className="sculpture" aria-label="Ripple the paper">
        <img ref={image} src={'/plates/'+(side?projects[side-1].art:'me')+'.webp'} width="1280" height="1600" alt={side?projects[side-1].title:"Sai Prakash"} draggable={false} fetchPriority="high" />
        <canvas hidden ref={canvas} aria-hidden="true"/>
      </button>
      {side>0 && <button type="button" className="back-face" onClick={()=>turn(0)}>Portrait</button>}
    </div>
    <div className="chapters" onPointerLeave={()=>turn(0)} onBlur={()=>turn(0)}>
      {projects.map((p,i)=><Link key={p.title} href={p.url} data-current={active===i?'yes':undefined}
        onPointerEnter={e=>{if(e.pointerType==='mouse')void turn(i+1);}}
        onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))void turn(i+1);}}>
        <small>0{i+1}</small><strong>{p.title}<span>{p.note}</span></strong><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 17 17 3M4 3H17V16" fill="none" stroke="currentColor" strokeWidth="1.7"/></svg>
      </Link>)}
    </div>
    <p className="location">Bengaluru · Open to the EU, UK or Dubai</p>
  </section>;
}
