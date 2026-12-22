const viewport=document.getElementById('worldViewport'),plane=document.getElementById('worldPlane'),stations=[...document.querySelectorAll('.station')],scenes=[...document.querySelectorAll('.scene')];
const known=new Set(['entrada','mapa',...scenes.map(s=>s.id)]);
const index=document.getElementById('index'),indexButton=document.getElementById('indexButton'),scrim=document.getElementById('sceneScrim');
const mobile=()=>window.innerWidth<=650;
const installation=document.getElementById('entrada');
let camera={x:0,y:0,z:1},previous={x:0,y:0,z:1},current='entrada',discovered=new Set(),drag=null,blockClick=false,first=true;
try{discovered=new Set(JSON.parse(sessionStorage.getItem('mga-world-discovered')||'[]').filter(x=>scenes.some(s=>s.id===x)))}catch{}
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
function clampCamera(){const w=plane.offsetWidth*camera.z,h=plane.offsetHeight*camera.z,limitX=Math.max(0,(w-viewport.clientWidth)/2)+40,limitY=Math.max(0,(h-viewport.clientHeight)/2)+40;camera.x=clamp(camera.x,-limitX,limitX);camera.y=clamp(camera.y,-limitY,limitY)}
function apply(){plane.style.setProperty('--pan-x',camera.x+'px');plane.style.setProperty('--pan-y',camera.y+'px');plane.style.setProperty('--zoom',camera.z);document.getElementById('zoomIn').disabled=camera.z>=2.2;document.getElementById('zoomOut').disabled=camera.z<=.65}
function closeIndex(){index.hidden=true;indexButton.setAttribute('aria-expanded','false')}
indexButton.addEventListener('click',()=>{index.hidden=!index.hidden;indexButton.setAttribute('aria-expanded',String(!index.hidden))});
document.addEventListener('click',e=>{if(!index.hidden&&!index.contains(e.target)&&!indexButton.contains(e.target))closeIndex()});
function inWorld(){return current==='entrada'||current==='mapa'}
function route(){let request=location.hash.slice(1)||'entrada';let target=known.has(request)?request:'entrada';const wasWorld=inWorld();const prior=current;closeIndex();
 if(target==='entrada'||target==='mapa'){
  current=target;installation.inert=false;scenes.forEach(s=>s.hidden=true);scrim.hidden=true;document.body.classList.remove('scene-open');
  if(!wasWorld)camera={...previous};clampCamera();apply();if(!wasWorld){const previousStation=stations.find(s=>s.dataset.station===prior);if(previousStation)previousStation.focus({preventScroll:true})}
 }else{
  if(wasWorld)previous={...camera};
  current=target;installation.inert=true;discovered.add(target);try{sessionStorage.setItem('mga-world-discovered',JSON.stringify([...discovered]))}catch{}
  const station=stations.find(s=>s.dataset.station===target);let x=parseFloat(station.style.getPropertyValue('--x'))/100,y=parseFloat(station.style.getPropertyValue('--y'))/100;
  const z=mobile()?1.2:1.65;camera={x:-(x-.5)*plane.offsetWidth*z-(mobile()?0:viewport.clientWidth*.25),y:-(y-.5)*plane.offsetHeight*z,z};apply();
  scrim.hidden=false;document.body.classList.add('scene-open');scenes.forEach(s=>{s.hidden=s.id!==target;if(!s.hidden)s.scrollTop=0});
  const h=document.querySelector('#'+target+' h2');h.setAttribute('tabindex','-1');h.focus({preventScroll:true})
 }
 document.getElementById('visited').textContent=discovered.size+'/6 datos descubiertos';stations.forEach(s=>s.classList.toggle('visited',discovered.has(s.dataset.station)));first=false;document.dispatchEvent(new CustomEvent('worldroute',{detail:{target,prior,discovered:[...discovered]}}));
}
addEventListener('hashchange',route);
scrim.addEventListener('click',()=>{location.hash='entrada'});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!index.hidden){closeIndex();return}if(!inWorld()&&!document.querySelector('dialog[open]'))location.hash='entrada'}});
function changeZoom(factor){if(!inWorld())return;camera.z=clamp(camera.z*factor,.65,2.2);clampCamera();apply()}
document.getElementById('zoomIn').addEventListener('click',()=>changeZoom(1.23));document.getElementById('zoomOut').addEventListener('click',()=>changeZoom(1/1.23));document.getElementById('resetView').addEventListener('click',()=>{camera={x:0,y:0,z:1};apply()});
viewport.addEventListener('pointerdown',e=>{if(!inWorld()||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:camera.x,startY:camera.y,moved:false};blockClick=false});
viewport.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)>7){drag.moved=true;blockClick=true;viewport.classList.add('dragging');viewport.setPointerCapture(e.pointerId)}if(drag.moved){camera.x=drag.startX+dx;camera.y=drag.startY+dy;clampCamera();apply()}});
function stopDrag(e){if(!drag||drag.id!==e.pointerId)return;if(drag.moved){blockClick=true;setTimeout(()=>{blockClick=false},100)}drag=null;viewport.classList.remove('dragging')}
viewport.addEventListener('pointerup',stopDrag);viewport.addEventListener('pointercancel',stopDrag);viewport.addEventListener('lostpointercapture',stopDrag);
viewport.addEventListener('click',e=>{if(blockClick){e.preventDefault();e.stopPropagation()}},true);
viewport.addEventListener('wheel',e=>{if(!inWorld())return;e.preventDefault();changeZoom(e.deltaY<0?1.08:1/1.08)},{passive:false});
addEventListener('resize',()=>{if(inWorld()){clampCamera();apply()}else route()});
const concept=document.getElementById('introDialog');document.getElementById('introOpen').addEventListener('click',()=>{if(discovered.size===6){document.getElementById('journeyOpen').click()}else concept.showModal()});document.getElementById('introClose').addEventListener('click',()=>concept.close());document.getElementById('introCTA').addEventListener('click',()=>concept.close());
const ad=document.getElementById('advert');document.getElementById('adOpen').addEventListener('click',()=>ad.showModal());document.getElementById('adClose').addEventListener('click',()=>ad.close());document.getElementById('adCTA').addEventListener('click',()=>ad.close());
const travel=document.querySelector('.travel'),travelButton=document.getElementById('travelButton');travelButton.addEventListener('click',()=>{const moved=travel.classList.toggle('run');travelButton.textContent=moved?'Volver a Plasencia':'Dale marcha al viaje'});
const stages=['Buscar los datos que necesitamos y comprobar de dónde vienen.','Revisar si hay datos duplicados, incompletos o con formatos distintos.','Comparar los datos y buscar patrones, teniendo en cuenta sus limitaciones.','Mostrar los resultados de forma que otras personas puedan entenderlos.'];
document.querySelectorAll('.step').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.step').forEach(x=>x.classList.toggle('chosen',x===b));document.getElementById('pipelineText').textContent=stages[Number(b.dataset.step)]}));
const values=['Seguir probando hasta entender qué está fallando.','No venirme abajo si algo no sale como esperaba.','Aceptar una corrección y aprender de ella.'];
document.querySelectorAll('.judo-values button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.judo-values button').forEach(x=>x.classList.toggle('selected',x===b));document.getElementById('judoValue').textContent=values[Number(b.dataset.value)]}));
const tabs=[...document.querySelectorAll('[role=tab]')];function select(tab){tabs.forEach(t=>{const on=t===tab;t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1;document.getElementById(t.getAttribute('aria-controls')).hidden=!on})}tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>select(tab));tab.addEventListener('keydown',e=>{let j;if(e.key==='ArrowRight')j=(i+1)%tabs.length;else if(e.key==='ArrowLeft')j=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=tabs.length-1;else return;e.preventDefault();select(tabs[j]);tabs[j].focus()})});
const videoURL='';if(videoURL){const s=document.querySelector('#video-slot');s.replaceChildren();if(videoURL.startsWith('https://www.youtube-nocookie.com/embed/')||videoURL.startsWith('https://www.youtube.com/embed/')){const f=document.createElement('iframe');f.src=videoURL;f.title='Vídeo CV';f.allowFullscreen=true;s.append(f)}else{const v=document.createElement('video');v.src=videoURL;v.controls=true;v.playsInline=true;v.preload='metadata';s.append(v)}}
route();
// The opening is intentionally brief and never blocks interaction.
if(document.body.classList.contains('world-opening')){
 const finishOpening=()=>{document.body.classList.remove('world-opening');document.removeEventListener('pointerdown',finishOpening,true);document.removeEventListener('keydown',finishOpening,true);window.removeEventListener('hashchange',finishOpening)};
 document.addEventListener('pointerdown',finishOpening,true);document.addEventListener('keydown',finishOpening,true);window.addEventListener('hashchange',finishOpening);setTimeout(finishOpening,2150);
}
