const gallery=document.querySelector(".owl-gallery");
const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
const order=[0,42,59,56,29,19,38,3,46,41,13,6,22,64,35,44,34,18,10,17,27,60,51,55,4,28,24,26,39,5,61,12,32,43,33,49,16,52,21,57,9,45,11,23,53,14,58,7,37,2,30,54,25,48,20,40,1,62,8,36,47,31,63,15,50];
const cycle=2020, change=910;
const ease=t=>t*t*t*(10+t*(-15+6*t));
const clamp=t=>Math.max(0,Math.min(1,t));
const mix=(x,y,t)=>x+(y-x)*t;
const lid=new Path2D("M0 8q12-15 24 0-12-8-24 0z");
const cells=Array.from({length:15},()=>{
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
function shade(a,b,t){
  return 'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],t))).join(',')+')';
}
function paint(ctx,from,to,progress){
  const t=ease(progress);
  const size=ctx.canvas.width;
  ctx.setTransform(size/120,0,0,size/120,0,0);
  ctx.clearRect(0,0,120,120);
  const get=i=>shade(from.colors[i],to.colors[i],t);
  const head=pathBetween(from.head,to.head,t);
  ctx.strokeStyle=ctx.fillStyle=get(0);
  ctx.lineWidth=3.4;
  ctx.lineJoin="miter";
  ctx.stroke(head);ctx.fill(head);

  // Recede into the silhouette as it reshapes, then reveal the next print.
  const print=t<.5?from:to;
  ctx.save();
  ctx.clip(head);
  ctx.globalAlpha=Math.abs(1-2*t);
  ctx.fillStyle=print.c[1];
  ctx.fill(print.pattern);
  ctx.restore();

  const mask=pathBetween(from.mask,to.mask,t);
  const ink=get(3);
  const reverse=(from.c[3]==="#1D1C12")!==(to.c[3]==="#1D1C12");
  const open=reverse?ease(clamp((Math.abs(progress-.5)-.022)*5.8)):1;
  const face=get(2);
  ctx.strokeStyle=ink;
  ctx.lineJoin=print.m>=5?"round":"miter";
  ctx.lineWidth=5;
  ctx.stroke(mask);ctx.fillStyle=face;ctx.fill(mask);
  if(open<1){
    ctx.globalAlpha=.44*(1-open);
    ctx.fillStyle="#ABF0E3";ctx.fill(mask);
    ctx.globalAlpha=1;
  }
  const iris=get(4);
  // Close briefly when the face changes from light to dark or back.
  for(const x of [35,85]){
    ctx.save();
    ctx.translate(x,53);
    ctx.save();
    ctx.globalAlpha=clamp(open*3);
    ctx.scale(1,Math.max(.06,open));
    for(const radius of [13,10,6]){
      ctx.fillStyle=radius===10?iris:ink;
      ctx.beginPath();ctx.arc(0,0,radius,0,2*Math.PI);ctx.fill();
    }
    ctx.translate(-12,-14);ctx.fill(lid);
    ctx.restore();
    if(open<.65){
      ctx.globalAlpha=1-ease(open/.65);
      ctx.lineCap="round";ctx.lineWidth=3.6;ctx.strokeStyle="#1D1C12";
      ctx.beginPath();ctx.moveTo(-10,1.3);ctx.quadraticCurveTo(0,-5.5,10,1.3);ctx.stroke();
    }
    ctx.restore();
  }
  const bill=pathBetween(from.beak,to.beak,t);
  ctx.lineJoin="round";
  ctx.lineWidth=4;ctx.strokeStyle="#1D1C12";ctx.stroke(bill);
  ctx.fillStyle=get(5);ctx.fill(bill);
}

let designs,visible=false,started=0,elapsed=0,raf,timer,lastSlot=-1;
function draw(ms){
  const slot=Math.floor(ms/cycle), within=ms%cycle;
  const wait=cycle-change;
  if(within<wait&&lastSlot===slot)return;
  const id=i=>designs[order[(slot*15+i)%order.length]];
  for(let i=0;i<cells.length;i++){
    if(!cells[i].canvas.offsetWidth)continue;
    const delay=(i%3)*18+Math.floor(i/3)*16;
    paint(cells[i],id(i),id(i+15),clamp((within-wait-delay)/(change-100)));
  }
  lastSlot=slot;
}
function tick(now){
  const ms=elapsed+Math.max(0,now-started);
  draw(ms);
  const until=cycle-change-ms%cycle;
  if(until>18)timer=setTimeout(()=>{raf=requestAnimationFrame(tick)},until-8);
  else raf=requestAnimationFrame(tick);
}
function update(){
  cancelAnimationFrame(raf);clearTimeout(timer);
  const now=performance.now();
  if(started){elapsed+=now-started;started=0}
  if(!visible||document.hidden||!designs)return;
  lastSlot=-1;
  if(reducedMotion.matches){elapsed=0;draw(0);return}
  started=now;
  tick(now);
}
function resize(){
  if(!gallery.offsetWidth)return;
  const size=Math.ceil(cells[0].canvas.getBoundingClientRect().width*Math.max(2,devicePixelRatio));
  for(const {canvas} of cells){
    if(canvas.width!==size)canvas.width=canvas.height=size;
  }
  update();
}
async function prepare(){
  const res=await fetch("./owl-art.json");
  if(!res.ok)throw new Error('Owl artwork unavailable');
  const {heads,masks,beaks,patterns,designs:items}=await res.json();
  for(const shape of [...heads,...masks,...beaks])shape.path=new Path2D(shape.d);
  designs=items.map((owl,i)=>({
    ...owl, head:heads[owl.h], mask:masks[owl.m], beak:beaks[owl.b],
    pattern:new Path2D(patterns[i]),
    colors:owl.c.map(hex=>hex.match(/[0-9a-f]{2}/gi).map(pair=>parseInt(pair,16)))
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
