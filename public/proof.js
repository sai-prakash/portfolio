'use strict';
const $=s=>document.querySelector(s);
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const roles=[
 ['Applied AI','Document review','Processing time fell from 90 to 20 minutes per document.','golden-datasets'],
 ['Design systems','Design system checks','Over 1,000 designers have used the Figma plugin since launch.','design-system-checks'],
 ['Front end','Trading dashboards','At SAP I built live dashboards that handled over 100,000 data points.','price-dashboard']
];
const evidence=[
 ['Make AI answers verifiable',0,'A reviewer could trace an answer to the page.','I linked each proposed value to a source paragraph in the PDF. Reviewers could correct the value and keep the original proposal.','The viewer demonstrates how a correct citation can still support the wrong field. The clauses here are fictional. The timing result covers the entire document workflow.'],
 ['Help teams adopt a design system',1,'One team kept running the checks.','I mapped the team’s process and ran the evaluator on their AI-generated code. They used it before release, passed compliance review and recommended it to other teams.','The team’s behaviour is evidence of adoption. The 1,000+ figure counts cumulative Figma plugin users. It cannot establish repeat use across teams.'],
 ['Render dense live data',2,'A chart can hide its lowest price.','I built trading dashboards at SAP. This reconstruction shows how keeping the high and low of each interval can preserve a brief price drop.','This is a simulation with 100,000 generated prices. It demonstrates an algorithm. It does not measure production frame rates.'],
 ['Manage a team of 20 engineers',null,'I haven’t shown that here.','I mentored two engineers on a five-person team. That is evidence of mentoring. It does not establish that I managed twenty people.','The 20 in the document review case is minutes per document. It says nothing about team size.'],
 ['Ship a native SwiftUI app',null,'Native app delivery is unverified.','I worked on checks for AI-generated interfaces across platforms. Evaluating code and shipping a SwiftUI product are different responsibilities.','The portfolio describes evaluation work. It contains no example here that establishes ownership of a shipped SwiftUI app.']
];
const link=i=>'/work/'+roles[i][3];
let current=0, selected=0, stage=0, wide=false;
function appear(el){
 if(!motion.matches && el.animate)el.animate([{transform:'translateY(9px)',opacity:.42},{transform:'translateY(0)',opacity:1}],{duration:285,easing:'ease-out'});
}
function showEvidence(i){
 selected=i;
 const [need,id,claim,story,why]=evidence[i];
 [...$('.needs').children].forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
 $('#status').textContent=id===null?'Insufficient evidence':'Evidence · '+roles[id][1];
 $('#claim').textContent=claim;$('#story').textContent=story;$('#why').textContent=why;
 const src=$('#src');
 src.href=id===null?'/cv':link(id);src.textContent=id===null?'Check the CV':'Read the project';
 $('#email').href='mailto:saiprak@gmail.com?subject='+encodeURIComponent('Portfolio discussion — '+need);
 $('details').open=false;$('textarea').hidden=true;$('#copy').textContent='Copy brief';
 appear($('article'));requestAnimationFrame(connect);
}
evidence.forEach(([need],i)=>{
 const b=document.createElement('button');b.textContent=need;b.onclick=()=>{
 showEvidence(i);
 if(matchMedia('(max-width:870px)').matches)$('article').scrollIntoView({block:'nearest',behavior:motion.matches?'instant':'smooth'});
 };$('.needs').append(b);
});
$('#copy').onclick=async()=>{
 const [need,id,claim,story,why]=evidence[selected];
 const brief=['Sai Prakash · Design Engineer',need,$('#status').textContent,claim,story,why,$('#src').href,'saiprak@gmail.com'].join('\n\n');
 try{await navigator.clipboard.writeText(brief);$('#copy').textContent='Copied';}
 catch{const box=$('textarea');box.hidden=false;box.value=brief;box.select();}
};
function promptFor(hint,action){
 $('#hint').textContent=hint;$('#act').textContent=action;
}
// A curved crease and its offset reverse share both endpoints.
// Neither layer carries the actual decision state.
const paper=$('#paper'), lines=[];
for(let i=0;i<29;i++){
 const line=document.createElementNS('http://www.w3.org/2000/svg','path');
 $('#threads').append(line);lines.push(line);
}
let amount=0, anim=0, drag=null;
function draw(t,lift=0){
 amount=t;
 const r=551-235*t, y=76+lift, b=78-80*t, h=427;
 const crest='C'+(r-65)+' '+(y+175)+' '+(b+127)+' '+(h-200)+' '+b+' '+h;
 $('#border').setAttribute('d','M19 16 H'+(r+5)+' L'+r+' '+y+crest+' H19Z');
 $('#back').setAttribute('d','M'+r+' '+y+crest+' C'+(b+167)+' '+(h-128)+' '+(r-10)+' '+(y+267)+' '+r+' '+y+' Z');
 $('#curl').setAttribute('gradientTransform','translate('+(-139*t)+' '+lift/2+')');
 $('#grip').setAttribute('transform','translate('+r+','+y+')');
 lines.forEach((p,i)=>{
 const v=i/28;
 p.setAttribute('d','M0 '+(243+v*184)+' C150 '+(203+v*238)+' '+(194-99*t)+' '+(362+v*45)+' '+(323-145*t)+' '+(230+v*75+lift*.5)+' S'+(r-112)+' '+(y+v*76)+' '+r+' '+y);
 });
 paper.style.transform='translate('+(-104*t)+'%,'+(-7*t)+'%) rotate('+(-4-9*t)+'deg)';
 paper.style.opacity=String(Math.min(1,(1-t)*3));
}
function settle(to){
 cancelAnimationFrame(anim);
 const start=performance.now(),from=amount;
 if(motion.matches){draw(to);return;}
 function tick(now){
 const t=Math.min(1,(now-start)/470);
 draw(from+(to-from)*(1-Math.pow(1-t,3)));
 if(t<1)anim=requestAnimationFrame(tick);
 }
 anim=requestAnimationFrame(tick);
}
function documentState(){
 const obj=$('#object');
 obj.classList.toggle('open',!!stage);obj.classList.toggle('done',stage===2);
 paper.style.pointerEvents=stage?'none':'auto';
 settle(stage?1:0);
 const steps=[['The AI cited 60 days. Is that the payment term?','Check the source'],['60 days applies to records. Payment is due in 30 days.','Use clause 4.2'],['Corrected to 30 days. The original answer stays on record.','Reset']];
 promptFor(...steps[stage]);
 $('#case').href=link(0)+(stage===2?'#reviewed':'');
 $('#case').textContent=stage===2?'Inspect your correction in the PDF':'Read the case study';
}
paper.onpointerdown=e=>{
 if(stage||e.button!==0||drag)return;
 cancelAnimationFrame(anim);paper.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,w:$('#object').offsetWidth};
};
paper.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId||motion.matches)return;
 draw(Math.min(.99,Math.max(0,(drag.x-e.clientX)/(.75*drag.w))),Math.min(44,Math.max(-28,(e.clientY-drag.y)*.35)));
 $('#object').classList.toggle('open',amount>.13);
};
paper.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=drag.x-e.clientX;
 stage=dx>drag.w*.18||Math.hypot(dx,e.clientY-drag.y)<9?1:0;
 drag=null;documentState();
};
paper.onpointercancel=()=>{drag=null;documentState()};
function measure(){
 const px=Number($('#height').value);
 $('#example').style.height=px+'px';
 const actual=$('#example').offsetHeight;
 $('#readout').textContent=actual+' px';
 $('#rule').textContent=actual<44?(44-actual)+' px below the rule':'Pass · meets the rule';
 promptFor('Drag the slider to test the rendered button.',actual<44?'Set to 44 px':'Reset');
}
$('#height').oninput=measure;
function chart(){
 const data=Float32Array.from({length:100000},(_,i)=>92+4*Math.sin(i*.00037)+3*Math.cos(i*.00091)+2*Math.sin(i*.002));
 data[63531]=61;
 const points=[];
 for(let i=0;i<data.length;i+=250){
  if(!wide){points.push(i);continue}
  let a=i,b=i;
  for(let j=i+1;j<i+250;j++){if(data[j]<data[a])a=j;if(data[j]>data[b])b=j}
  points.push(Math.min(a,b),Math.max(a,b));
 }
 const xy=i=>[i*480/data.length,(104-data[i])*4];
 const low=points.reduce((a,b)=>data[a]<data[b]?a:b);
 $('#trace').setAttribute('d','M'+points.map(xy).join('L'));
 $('#low').setAttribute('cx',xy(low)[0]);$('#low').setAttribute('cy',xy(low)[1]);
 $('#chartText').textContent='Lowest price shown: '+data[low].toFixed(1);
 promptFor(wide?'Keeping both extremes reveals the brief drop.':'Every 250th price misses a drop.',wide?'Reset':'Keep highs & lows');
}
function choose(i){
 current=i;
 document.querySelectorAll('[data-pick]').forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
 ['object','lab','plot'].forEach((id,j)=>$('#'+id).hidden=i!==j);
 $('#project').textContent=roles[i][1];$('#result').textContent=roles[i][2];
 $('#case').textContent='Read the case study';$('#case').href=link(i);
 [documentState,measure,chart][i]();showEvidence(i);appear($('.stage'));appear($('.summary'));
}
$('#act').onclick=()=>{
 if(current===0){stage=(stage+1)%3;documentState()}
 if(current===1){$('#height').value=Number($('#height').value)<44?44:38;measure()}
 if(current===2){wide=!wide;chart()}
};
const keys=['ai','systems','frontend'];
document.querySelectorAll('[data-pick]').forEach((button,i)=>button.onclick=()=>{
 choose(i);history.replaceState(null,'','?role='+keys[i]);
});
draw(0);
choose(Math.max(0,keys.indexOf(new URLSearchParams(location.search).get('role'))));

// Draw from the selected row to the evidence. Reflow with the actual text.
function connect(){
 const wire=$('#wire'), region=$('#proof').getBoundingClientRect();
 const chosen=$('.needs [aria-pressed=true]').getBoundingClientRect();
 const result=$('#status').getBoundingClientRect();
 const x=chosen.right-region.left+3, y=chosen.top+chosen.height/2-region.top;
 const to=result.left-region.left-8, end=result.top+result.height/2-region.top;
 wire.setAttribute('width',region.width);wire.setAttribute('height',region.height);
 const group=wire.firstElementChild;
 group.replaceChildren();
 const stacked=matchMedia('(max-width:870px)').matches;
 const count=selected>2?1:7;
 for(let n=0;n<count;n++){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  const shift=n-(count-1)/2;
  const d=stacked?
   'M'+x+' '+y+' C'+(x+12+shift*2)+' '+y+' '+(x+12+shift*2)+' '+end+' '+x+' '+end:
   'M'+x+' '+y+' C'+(x+(to-x)*.55+shift*5)+' '+y+' '+(to-(to-x)*.55+shift*5)+' '+end+' '+to+' '+end;
  path.setAttribute('d',d);
  if(count===1)path.setAttribute('stroke-dasharray','3 5');
  group.append(path);
  if(!motion.matches && count>1){
   const length=path.getTotalLength();
   path.animate([{strokeDasharray:length+' '+length,strokeDashoffset:length},{strokeDasharray:length+' '+length,strokeDashoffset:0}],{duration:370,delay:n*16,fill:'backwards'});
  }
 }
}
new ResizeObserver(connect).observe($('#proof'));
