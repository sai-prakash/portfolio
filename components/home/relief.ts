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
  const sample = document.createElement('canvas');
  sample.width = cols; sample.height = rows;
  const scan = sample.getContext('2d');
  if (!scan) return;
  scan.drawImage(ink,0,0,cols,rows);
  const pixels = scan.getImageData(0,0,cols,rows).data;
  const pieces = [];
  for (let j=0;j<rows;j++) for (let i=0;i<cols;i++) {
    const tone = 1-pixels[(j*cols+i)*4]/255;
    const x=i*w, y=j*h;
    const outer = Math.max(0,Math.min(1,(x-420)/230),1-y/280,(y-560)/340);
    if (tone<.023 && !(i>6 && i<13 && j>5 && j<18)) continue;
    const curl = outer * (.35+.65*Math.sin(i*81+j*37)**2);
    pieces.push({x,y,tone,curl,z:0,v:0});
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
    let moving=false;
    for (const p of leaves) {
      const {x,y,curl,tone}=p;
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
      const angle=.54*curl+.045*tone+lift*1.04;
      const depth=Math.sin(angle)*h;
      const offset=curl*curl*42+lift*9;
      const left=x+offset, top=y-offset*.45;
      c.save();
      c.translate(left,top);
      c.transform(1,-.13*curl-.08*lift,depth*.34/h,1,0,0);
      const height=h*Math.cos(Math.min(1.45,angle));
      c.fillStyle=shade;
      c.fillRect(depth*.2,height,w+depth*.23,depth*.83+1);
      c.fillStyle=angle>.21?'#e7ad23':'#c7baa2';
      c.fillRect(0,height-1,w+1,1+depth*.078);
      c.drawImage(ink,x*ink.naturalWidth/800,y*ink.naturalHeight/1000,w*ink.naturalWidth/800,h*ink.naturalHeight/1000,0,0,w+1,height+.4);
      c.fillStyle='rgba(48,27,6,'+Math.min(.52,angle*.34)+')';
      c.fillRect(0,0,w+1,height);
      c.restore();
    }
    if (!motion.matches && (moving || now-start<1180)) frame=requestAnimationFrame(paint);
  }
  function wake() { if (!frame) frame=requestAnimationFrame(paint); }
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
