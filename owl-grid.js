const gallery=document.querySelector(".owl-gallery");
const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
const order=[0,42,59,39,22,26,30,54,1,45,10,35,18,63,44,7,51,34,16,60,5,46,2,32,15,57,20,49,11,48,29,53,17,58,50,12,28,38,21,52,6,40,3,33,62,25,61,43,9,41,13,36,14,4,55,47,31,24,27,64,8,56,23,37,19];
const video=document.querySelector(".wafer-demo");
// The four color sweeps in the square crop, in seconds from the first video frame.
const beats=[
  {at:1.20, color:"#ABF0E3", phase:(x,y)=>.42*x+.58*(1-y)},
  {at:3.81, color:"#FFDC24", phase:(x,y)=>.42*x+.58*y},
  {at:6.25, color:"#4DCD80", phase:(x,y)=>Math.min(1,Math.hypot(x-.45,y-.4)/.77)},
  {at:9.17, color:"#FFDC24", phase:(x,y)=>.42*(1-x)+.58*y}
];
const duration=.88, separation=.88, sweep=.25;
const halfWindow=(duration+separation+sweep)/2;
const ease=t=>t*t*t*(10+t*(-15+6*t));
const clamp=t=>Math.max(0,Math.min(1,t));
const mix=(x,y,t)=>x+(y-x)*t;
const lid=new Path2D("M0 8q12-15 24 0-12-8-24 0z");
const cells=Array.from({length:16},()=>{
  const canvas=document.createElement("canvas");
  canvas.setAttribute("aria-hidden","true");
  gallery.append(canvas);
  return canvas.getContext("2d");
});

function pathBetween(a,b,t){
  if(t<=0||a===b)return a.path;
  if(t>=1)return b.path;
  const p=new Path2D();
  for(let i=0;i<a.points.length;i+=2){
    const x=mix(a.points[i],b.points[i],t), y=mix(a.points[i+1],b.points[i+1],t);
    if(i===0)p.moveTo(x,y);else p.lineTo(x,y);
  }
  p.closePath();
  return p;
}
// A checker wipe inside the changing silhouette. Pair the two tile passes
// with the grid's own alternating cells and the direction of the color wave.
function checker(ctx,p,beat){
  const n=8, size=ctx.canvas.width, step=size/n;
  ctx.save();
  ctx.resetTransform();
  ctx.globalCompositeOperation="source-atop";
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const alt=(x+y)&1;
    const d=.14*beat.phase(x/(n-1),y/(n-1))+.075*alt;
    const k=ease(clamp((p-d)/.15))*(1-ease(clamp((p-.635-d)/.15)));
    if(!k)continue;
    const gap=(1-k)/2, x0=Math.round((x+gap)*step), y0=Math.round((y+gap)*step);
    const w=Math.round((x+1-gap)*step)-x0,h=Math.round((y+1-gap)*step)-y0;
    ctx.fillStyle=alt?beat.color:"#1D1C12";
    ctx.fillRect(x0,y0,w,h);
    if(alt && k>.2){
      ctx.fillStyle="#1D1C12";
      ctx.beginPath();
      ctx.arc(x0+w/2,y0+h/2,step*k*.118,0,Math.PI*2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function paint(ctx,from,to,p,beat){
  const scale=ctx.canvas.width/120;
  ctx.setTransform(scale,0,0,scale,0,0);
  ctx.clearRect(0,0,120,120);
  const owl=p<.5?from:to;
  const [shell,print,face,ink,iris,bill]=owl.c;
  const t=ease(p);
  const head=pathBetween(from.head,to.head,t);
  const mask=pathBetween(from.mask,to.mask,t);
  const beak=pathBetween(from.beak,to.beak,t);
  ctx.strokeStyle=ctx.fillStyle=shell;
  ctx.lineWidth=3.4;ctx.lineJoin="miter";
  ctx.stroke(head);ctx.fill(head);
  ctx.save();
  ctx.clip(head);
  ctx.fillStyle=print;ctx.fill(owl.pattern);
  ctx.restore();

  ctx.strokeStyle=ink;ctx.lineJoin=owl.m>=5&&(owl.h<2||owl.h===4)?"round":"miter";ctx.lineWidth=5;
  ctx.stroke(mask);ctx.fillStyle=face;ctx.fill(mask);
  ctx.fillStyle=ink;
  for(const pattern of owl.eyes)ctx.fill(pattern,"evenodd");
  for(const x of [35,85]){
    ctx.save();ctx.translate(x,53);
    for(const radius of [13,10,6]){
      ctx.fillStyle=radius===10?iris:"#1D1C12";
      ctx.beginPath();ctx.arc(0,0,radius,0,2*Math.PI);ctx.fill();
    }
    ctx.fillStyle=ink;ctx.translate(-12,-14);ctx.fill(lid);
    ctx.restore();
  }
  ctx.lineJoin="round";ctx.lineWidth=4;ctx.strokeStyle="#1D1C12";
  ctx.stroke(beak);ctx.fillStyle=bill;ctx.fill(beak);
  if(p>0 && p<1)checker(ctx,p,beat);
}

let designs,side=4,visible=false,raf,lastSlot=-1,loops=0,lastTime=0;
function draw(seconds){
  const next=beats.findIndex(b=>seconds<b.at+halfWindow);
  const slot=loops*beats.length+(next<0?beats.length:next);
  const beat=beats[next];
  const waiting=!beat || seconds<beat.at-halfWindow;
  if(waiting && lastSlot===slot)return;
  const count=side*side;
  const id=i=>designs[order[(slot*count+i)%order.length]];
  for(let i=0;i<count;i++){
    const x=i%side,y=Math.floor(i/side);
    const parity=(x+y)&1;
    let p=0;
    if(!waiting){
      const rank=beat.phase(x/(side-1),y/(side-1));
      const start=beat.at-halfWindow+separation*parity+sweep*rank;
      p=clamp((seconds-start)/duration);
    }
    paint(cells[i],id(i),id(i+count),p,beat);
  }
  lastSlot=slot;
}

function tick(){
  const time=video.currentTime;
  // Advance four designs per cell each time the adjacent 10.8 s loop wraps.
  if(lastTime>10 && time<1)loops=(loops+1)%order.length;
  lastTime=time;
  draw(time);
  if(!video.paused)raf=requestAnimationFrame(tick);
}
function update(){
  cancelAnimationFrame(raf);
  if(!visible || document.hidden || !designs)return;
  lastSlot=-1;
  if(reducedMotion.matches){draw(0);return}
  tick();
}
video.addEventListener("playing",update);
video.addEventListener("seeked",update);
function resize(){
  if(!gallery.offsetWidth)return;
  side=Number(getComputedStyle(gallery).getPropertyValue("--side"));
  const size=Math.ceil(cells[0].canvas.getBoundingClientRect().width*Math.max(2,devicePixelRatio));
  for(const {canvas} of cells){
    if(canvas.width!==size)canvas.width=canvas.height=size;
  }
  update();
}
async function prepare(){
  const res=await fetch("./owl-art.json?v=8bf22565");
  if(!res.ok)throw new Error('Owl artwork unavailable');
  const {heads,masks,beaks,patterns,eyePatterns,designs:items}=await res.json();
  for(const shape of [...heads,...masks,...beaks])shape.path=new Path2D(shape.d);
  const eyes=eyePatterns.map(pair=>pair.map(d=>new Path2D(d)));
  designs=items.map((owl,i)=>({
    ...owl, head:heads[owl.h], mask:masks[owl.m], beak:beaks[owl.b],
    pattern:new Path2D(patterns[i]),eyes:eyes[owl.e]
  }));
  resize();
}
new ResizeObserver(resize).observe(gallery);
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(visible)resize();else update();
}).observe(gallery);
reducedMotion.addEventListener("change",update);
document.addEventListener("visibilitychange",update);
prepare().catch(()=>{gallery.hidden=true});
