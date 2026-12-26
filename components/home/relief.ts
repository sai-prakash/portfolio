// The engraving supplies ink and silhouette. Each strip of paper has its own
// hinge, spring velocity and variable overlap. No shadows baked into the art.
export function relief(canvas: HTMLCanvasElement, ink: HTMLImageElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const c = ctx;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const cols = 22, rows = 30, w = 800 / cols, h = 1000 / rows;
  const size = Math.min(1200, Math.max(720, Math.ceil(canvas.parentElement!.clientHeight * devicePixelRatio)));
  canvas.width = size; canvas.height = size;
  c.scale(size / 1100, size / 1100);
  c.translate(150,50);
  // Trace the outside only. Highlights and glasses are part of the paper.
  // Coordinates follow the original 4:5 engraving at 400 by 500.
  const outline = new Path2D([
    'M86 169 L87 151 Q61 132 77 122 Q77 48 144 36',
    'Q181 12 224 44 Q275 69 272 99 L273 149 L267 178',
    'Q291 198 266 229 L267 280 Q280 281 285 297',
    'Q369 319 400 384 V474 L72 474 Q120 441 129 399',
    'L146 362 L133 331 Q86 299 86 217 Q66 214 64 190 Q65 176 86 169 Z',
  ].join(' '));
  let resting: ImageData | undefined;
  function clipPortrait() {
    c.save();
    c.scale(2,2);
    c.clip(outline);
    c.scale(.5,.5);
  }
  const pieces = [];
  for (let j=0;j<rows;j++) for (let i=0;i<cols;i++) {
    const x=i*w, y=j*h;
    const outer = Math.min(1, Math.max(0,(x-490)/240,(y-575)/300,(160-y)/240));
    const curl = outer * (.56+.36*Math.sin(i*.57+j*.23));
    pieces.push({x,y,curl,z:0,v:0});
  }
  if (!pieces.length) return;
  const leaves = pieces.reverse();
  let frame=0, last=0, px=0, py=0, press=false, over=false, start=-2000;
  const shade=c.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'rgba(41,26,8,.6)');
  shade.addColorStop(1,'rgba(65,42,8,0)');
  function paint(now:number) {
    frame=0;
    const dt=Math.min(.032,(now-last)/1000);
    last=now;
    c.clearRect(-150,-50,1100,1100);
    clipPortrait();
    // The continuous sheet stays under the hinged pieces even at full lift.
    c.drawImage(ink,0,0,800,1000);
    let moving=false;
    for (const p of leaves) {
      const {x,y,curl}=p;
      const d=Math.hypot(x+w/2-px,y+h/2-py);
      const age=now-start-d*.56;
      const wave=age>0 && age<380 ? Math.sin(age*Math.PI/380)**2 : 0;
      const pull=over ? (press?1.2:.75)*Math.exp(-d*d/24000) : 0;
      const target=motion.matches ? 0 : Math.max(pull,wave*.96);
      p.v+=(target-p.z)*290*dt;
      p.v*=Math.exp(-17*dt);
      p.z+=p.v*dt;
      if (Math.abs(p.z-target)>.001 || Math.abs(p.v)>.01) moving=true;
      else {p.z=target;p.v=0;}
      const lift=Math.max(0,p.z);
      const angle=.36*curl+lift*(.48+.45*curl);
      if (angle<.015) continue;
      const depth=Math.sin(angle)*h;
      const offset=curl*curl*9+lift*4;
      const left=x+offset, top=y-offset*.45;
      c.save();
      c.translate(left,top);
      c.transform(1,-.13*curl-.08*lift,depth*.34/h,1,0,0);
      const height=h*Math.cos(Math.min(1.45,angle));
      c.fillStyle=shade;
      c.fillRect(depth*.2,height,w+depth*.23,depth*.92+1);
      c.fillStyle='rgba(221,158,24,'+Math.min(1,angle*2)+')';
      c.fillRect(0,height-1,w+1,1+depth*.078);
      c.drawImage(ink,x*ink.naturalWidth/800,y*ink.naturalHeight/1000,w*ink.naturalWidth/800,h*ink.naturalHeight/1000,0,0,w+1,height+.4);
      c.fillStyle='rgba(48,27,6,'+Math.min(.52,angle*.34)+')';
      c.fillRect(0,0,w+1,height);
      c.restore();
    }
    c.restore();
    if (!resting) resting=c.getImageData(0,0,size,size);
    if (!motion.matches && (moving || now-start<1180 || over)) {
      if (moving || now-start<1180) frame=requestAnimationFrame(paint);
    } else {
      c.putImageData(resting,0,0);
    }
  }
  function wake() {
    if (motion.matches) {
      for (const p of leaves) p.v=p.z=0;
      start=-2000;
    }
    if (!frame) frame=requestAnimationFrame(paint);
  }
  function point(e:PointerEvent) {
    const rect=canvas.getBoundingClientRect();
    px=(e.clientX-rect.left)*1100/rect.width-150;
    py=(e.clientY-rect.top)*1100/rect.height-50;
    over=true;
    if (e.type==='pointerdown') press=true;
    wake();
  }
  function release(e:PointerEvent) {
    if(press && e.type==='pointerup') start=performance.now();
    press=false; over=false; wake();
  }
  function keyboard(e:MouseEvent) {
    if(e.detail===0){px=400;py=480;start=performance.now();wake();}
  }
  const host=canvas.parentElement!;
  host.addEventListener('pointermove',point);
  host.addEventListener('pointerdown',point);
  host.addEventListener('pointerup',release);
  host.addEventListener('pointerleave',release);
  host.addEventListener('pointercancel',release);
  host.addEventListener('click',keyboard);
  motion.addEventListener('change',wake);
  paint(performance.now());
  canvas.hidden=false;
  return ()=>{
    cancelAnimationFrame(frame);
    host.removeEventListener('pointermove',point);
    host.removeEventListener('pointerdown',point);
    host.removeEventListener('pointerup',release);
    host.removeEventListener('pointerleave',release);
    host.removeEventListener('pointercancel',release);
    host.removeEventListener('click',keyboard);
    motion.removeEventListener('change',wake);
  };
}
