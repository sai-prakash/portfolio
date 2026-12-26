'use client';
import { useEffect, useRef } from 'react';

// A family of engraved curves. The folds are sampled only while the pointer
// is displacing the sheet or a release wave is travelling through it.
export default function Etched() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current!;
    const ctx=canvas.getContext('2d');
    if(!ctx) return;
    const c=ctx;
    c.setTransform(2,0,0,2,0,0);
    const host=canvas.closest<HTMLElement>('.proof')!;
    const palette=getComputedStyle(host);
    const gold=palette.getPropertyValue('--haldi').trim();
    const paper=palette.getPropertyValue('--stock').trim();
    const ink=palette.getPropertyValue('--sheet-ink').trim();
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0, last=0, x=350, y=115, z=0, goal=0, speed=0, released=-2000;
    const lines=Array.from({length:54},(_,i)=>{
      const t=i/53;
      return Array.from({length:101},(_,j)=>{
        const u=j/100;
        const crest=Math.sin(7*u+1.65*t+.6)*42 + Math.cos(12*u-1.85*t)*18;
        const ridge=39*Math.exp(-((u-.68)**2)*40);
        return 155+t*220+(crest-ridge)*(1-.38*t);
      });
    });
    function paint(now:number){
      frame=0;
      const dt=Math.min(.03,(now-last)/1000);
      last=now;
      speed+=(goal-z)*215*dt;
      speed*=Math.exp(-15*dt);
      z+=speed*dt;
      const travel=now-released;
      const moving=Math.abs(speed)>.01||Math.abs(goal-z)>.001;
      if(!moving){z=goal;speed=0;}
      c.clearRect(0,0,600,270);
      c.fillStyle=gold;
      c.beginPath(); c.arc(450+(x-450)*z*.06,83-z*10,68,0,Math.PI*2);c.fill();
      c.strokeStyle=ink;
      c.fillStyle=paper;
      c.beginPath();
      for(let i=0;i<lines.length;i++){
        const row=lines[i];
        for(let j=0;j<row.length;j++){
          const u=j*6, v=row[j];
          let lift=0;
          if(z || travel<850){
            const d=Math.sqrt((u-x)**2+(v-y)**2);
            const phase=(travel-d*.8)/300;
            lift=z*52*Math.exp(-d*d/11000);
            if(phase>0 && phase<1)lift+=Math.sin(phase*Math.PI)**2*14*(1-d/750);
          }
          if(j===0)c.moveTo(u,v-lift);else c.lineTo(u,v-lift);
        }
        // Paint the entire hillside once. Batch the engraving in three inks.
        if(i===0){
          c.save(); c.lineTo(605,300);c.lineTo(-5,300);c.fill(); c.restore();
          c.lineWidth=1.3;c.stroke();c.beginPath();
        } else if(i===12 || i===29 || i===lines.length-1){
          c.lineWidth=i===12?1.9:i===29?1.28:.86;
          c.stroke();c.beginPath();
        }
      }

      if(moving || travel<850) frame=requestAnimationFrame(paint);
    }
    function wake(){if(!frame)frame=requestAnimationFrame(paint);}
    function point(e:PointerEvent){
      if(motion.matches || host.dataset.step!=='proposed')return;
      const b=canvas.getBoundingClientRect();
      if(!b.width||!b.height)return;
      x=(e.clientX-b.left)*600/b.width;
      y=Math.max(45,Math.min(260,(e.clientY-b.top)*270/b.height));
      goal=e.buttons?1.24:.73;wake();
    }
    function end(){
      if(goal)released=performance.now();
      goal=0;wake();
    }
    function reset(){speed=goal=z=0;released=-2000;wake();}
    host.addEventListener('pointermove',point);
    host.addEventListener('pointerdown',point);
    host.addEventListener('pointerleave',end);
    host.addEventListener('pointercancel',end);
    host.addEventListener('pointerup',end);
    motion.addEventListener('change',reset);
    paint(performance.now());
    return ()=>{
      cancelAnimationFrame(frame);
      host.removeEventListener('pointermove',point);
      host.removeEventListener('pointerdown',point);
      host.removeEventListener('pointerleave',end);
      host.removeEventListener('pointercancel',end);
      host.removeEventListener('pointerup',end);
      motion.removeEventListener('change',reset);
    };
  },[]);
  return <canvas ref={ref} width={1200} height={540} aria-hidden="true"/>;
}
