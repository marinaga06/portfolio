(function(){
const stage=document.getElementById('portraitStage'),viz=document.getElementById('portraitViz'),canvas=document.getElementById('portraitCanvas'),img=document.getElementById('portraitFallback');
const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
const dataButton=document.getElementById('dataMode'),personButton=document.getElementById('portraitMode'),hint=document.getElementById('portraitHint'),counter=document.getElementById('particleCount');
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let points=[],particles=[],width=0,height=0,mode='person',pointer=null,frame=0,nativeRatio=1,ready=false,enterTimer=0,tick=0;
function sample(){
 if(!img.naturalWidth)return;
 const scale=Math.min(1,370/Math.max(img.naturalWidth,img.naturalHeight));
 const src=document.createElement('canvas');src.width=Math.round(img.naturalWidth*scale);src.height=Math.round(img.naturalHeight*scale);
 const sctx=src.getContext('2d',{willReadFrequently:true});sctx.drawImage(img,0,0,src.width,src.height);
 const data=sctx.getImageData(0,0,src.width,src.height).data;
 let raw=[];const step=2;
 for(let y=1;y<src.height-1;y+=step)for(let x=1;x<src.width-1;x+=step){const j=(y*src.width+x)*4;const r=data[j],g=data[j+1],b=data[j+2],a=data[j+3];if(a>155&&b>90&&b>r*1.4&&b>g+24){let count=0;for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++){let k=((y+yy)*src.width+x+xx)*4;if(data[k+3]>145&&data[k+2]>data[k]+28)count++}if(count>=6)raw.push({x,y})}}
 if(!raw.length)return;
 const xs=raw.map(p=>p.x).sort((a,b)=>a-b),ys=raw.map(p=>p.y).sort((a,b)=>a-b);
 const lo=Math.floor(raw.length*.009),hi=Math.floor(raw.length*.991);
 const minX=xs[lo],maxX=xs[hi],minY=ys[lo],maxY=ys[hi];nativeRatio=(maxX-minX)/Math.max(1,maxY-minY);
 points=raw.filter(p=>p.x>=minX&&p.x<=maxX&&p.y>=minY&&p.y<=maxY).map(p=>({x:(p.x-minX)/(maxX-minX||1),y:(p.y-minY)/(maxY-minY||1)}));
 const max=2150;if(points.length>max){const stride=points.length/max;points=Array.from({length:max},(_,i)=>points[Math.floor(i*stride)])}
 counter.textContent=points.length.toLocaleString('es-ES')+' puntos';
 ready=true;stage.classList.add('ready');resize(true);
 if(reduce){setMode('person')}else{setMode('data',false);enterTimer=setTimeout(()=>setMode('person'),850)}
}
function layout(){
 const targetW=Math.min(width*.69,height*.72*nativeRatio);const targetH=targetW/nativeRatio;
 for(const p of particles){p.homeX=width/2+(p.u-.5)*targetW;p.homeY=height*.5+(p.v-.5)*targetH;p.scatterX=width*(.03+p.sx*.94);p.scatterY=height*(.04+p.sy*.92)}
}
function resize(reset=false){
 const r=viz.getBoundingClientRect();if(!r.width||!r.height)return;
 const oldW=width,oldH=height;width=r.width;height=r.height;const dpr=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
 if(!particles.length||reset){particles=points.map(p=>{const sx=Math.random(),sy=Math.random();return {u:p.x,v:p.y,sx,sy,x:sx*width,y:sy*height,vx:0,vy:0,r:1.15+Math.random()*1.25,shade:Math.random(),phase:Math.random()*Math.PI*2}})}else if(oldW&&oldH){for(const p of particles){p.x*=width/oldW;p.y*=height/oldH}}
 layout();if(reduce)staticDraw();else start();
}
function setMode(m,announce=true){
 clearTimeout(enterTimer);mode=m;stage.classList.toggle('scatter',mode==='data');
 dataButton.setAttribute('aria-pressed',mode==='data'?'true':'false');personButton.setAttribute('aria-pressed',mode==='person'?'true':'false');
 if(announce){hint.textContent=mode==='data'?'Pulsa Persona para reconstruir el retrato.':(matchMedia('(pointer:coarse)').matches?'Toca el retrato o cambia a Datos.':'Mueve el cursor sobre el retrato.')}
 if(reduce)staticDraw();else start();
}
function render(){
 ctx.clearRect(0,0,width,height);
 const size=Math.max(.7,Math.min(1.3,width/430));
 for(const p of particles){ctx.fillStyle=p.shade<.085?'#ffcd55':p.shade<.32?'#b8d5ff':'#f5f4ee';const r=p.r*size;ctx.fillRect(p.x-r/2,p.y-r/2,r,r)}
}
function staticDraw(){for(const p of particles){p.x=mode==='person'?p.homeX:p.scatterX;p.y=mode==='person'?p.homeY:p.scatterY}render()}
function animate(){
 frame=0;if(!ready||document.getElementById('entrada').hidden||document.hidden)return;
 tick+=.018;let moving=!!pointer;const range=Math.max(50,Math.min(90,width*.15));
 for(const p of particles){
  let x=mode==='person'?p.homeX:p.scatterX,y=mode==='person'?p.homeY:p.scatterY;
  if(mode==='data'){x+=Math.sin(tick+p.phase)*3;y+=Math.cos(tick*.8+p.phase)*3}
  if(pointer&&mode==='person'){const dx=x-pointer.x,dy=y-pointer.y,d=Math.hypot(dx,dy);if(d<range&&d>.001){const amount=(range-d)*.75;x+=dx/d*amount;y+=dy/d*amount}}
  p.vx=(p.vx+(x-p.x)*.055)*.79;p.vy=(p.vy+(y-p.y)*.055)*.79;p.x+=p.vx;p.y+=p.vy;
  if(Math.abs(x-p.x)+Math.abs(y-p.y)+Math.abs(p.vx)+Math.abs(p.vy)>.2)moving=true;
 }
 render();if(moving||mode==='data')frame=requestAnimationFrame(animate)
}
function start(){if(!frame&&ready&&!document.getElementById('entrada').hidden&&!document.hidden)frame=requestAnimationFrame(animate)}
dataButton.addEventListener('click',()=>setMode('data'));personButton.addEventListener('click',()=>setMode('person'));
canvas.addEventListener('pointermove',e=>{if(reduce||e.pointerType==='touch')return;const r=canvas.getBoundingClientRect();pointer={x:e.clientX-r.left,y:e.clientY-r.top};start()});
canvas.addEventListener('pointerleave',()=>{pointer=null;start()});canvas.addEventListener('click',()=>setMode(mode==='person'?'data':'person'));
addEventListener('portrait-visible',()=>{if(ready)requestAnimationFrame(()=>resize());else if(img.complete)sample()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)start()});
if(typeof ResizeObserver==='function')new ResizeObserver(()=>{if(ready)resize()}).observe(viz);else addEventListener('resize',()=>{if(ready)resize()});
if(img.complete)sample();else img.addEventListener('load',sample,{once:true});
if(matchMedia('(pointer:coarse)').matches)hint.textContent='Toca el retrato o cambia a Datos.';
})();
