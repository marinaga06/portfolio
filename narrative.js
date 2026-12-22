(()=>{
const $=id=>document.getElementById(id);
const traits=[
 {id:'historia',word:'Adaptación',label:'Sobre mí',color:'#ed3636',shape:'square'},
 {id:'proyectos',word:'Curiosidad',label:'Proyectos',color:'#d5b533',shape:'square'},
 {id:'judo',word:'Disciplina',label:'Judo',color:'#ed3636',shape:'circle'},
 {id:'perfil',word:'Aprendizaje',label:'Currículum',color:'#0058cd',shape:'square'},
 {id:'blog',word:'Reflexión',label:'Blog',color:'#0058cd',shape:'triangle'},
 {id:'contacto',word:'Conexión',label:'Contacto',color:'#ed3636',shape:'circle'}
];
const dialog=$('journeyDialog'),secret=$('secretDialog'),tokens=$('journeyTokens'),progress=$('journeyOpen'),central=$('introOpen'),night=$('nightToggle');
const go=id=>{if(location.hash==='#'+id){if(dialog.open)dialog.close();return}location.hash=id};
for(const t of traits){
 const a=document.createElement('a');a.href='#'+t.id;a.className='journey-token';a.dataset.station=t.id;a.style.setProperty('--token-color',t.color);a.innerHTML='<i class="token-shape '+t.shape+'" aria-hidden="true"></i><span><b>'+t.word+'</b><small>'+t.label+'</small></span><i class="token-status" aria-hidden="true">○</i>';
 a.addEventListener('click',()=>dialog.close());tokens.append(a)
}
let lastCount=0;
function sync(target){
 const n=discovered.size,complete=n===traits.length;
 $('journeyCount').textContent=n+' / 6';
 $('visited').textContent=complete?'6/6':n+'/6 datos descubiertos';
 progress.classList.toggle('complete',complete);$('finalLabel').hidden=!complete;
 progress.setAttribute('aria-label',complete?'Seis datos descubiertos. Ver el desenlace':n+' de seis datos descubiertos. Ver recorrido');
 [...progress.querySelectorAll('i')].forEach((el,i)=>{const t=traits[i];el.classList.toggle('found',discovered.has(t.id));el.style.setProperty('--token-color',t.color)});
 for(const t of traits){
 const token=tokens.querySelector('[data-station="'+t.id+'"]'),found=discovered.has(t.id);
 token.classList.toggle('found',found);token.querySelector('.token-status').textContent=found?'✓':'○';token.setAttribute('aria-label',t.word+', '+t.label+(found?', descubierto':', por descubrir'));
 const station=document.querySelector('.station[data-station="'+t.id+'"]');station.classList.toggle('collected',found);
 const shortcut=document.querySelector('.station-index a[href="#'+t.id+'"]');if(shortcut)shortcut.classList.toggle('collected',found)
 }
 document.body.classList.toggle('journey-complete',complete);
 central.querySelector('.central-text').textContent=complete?'¿Y ahora?':'El concepto';
 central.setAttribute('aria-label',complete?'Abrir el desenlace de la historia':'Descubre el concepto de la instalación');
 if(complete){
 $('journeyTitle').innerHTML='Ya tienes los datos que faltaban<span>.</span>';
 $('journeyDescription').textContent='Pero todavía me quedan muchos por generar. Gracias por conocer un poco más de mí.';
 $('journeyContinue').textContent='Volver a la maqueta';
 }else{
 $('journeyTitle').innerHTML='Una persona,<br>seis datos<span>.</span>';
 $('journeyDescription').textContent='Visita los seis espacios para completar el recorrido.';
 $('journeyContinue').textContent='Seguir explorando'
 }
 if(n>lastCount&&target&&target!=='entrada'&&target!=='mapa'){
  const scene=document.getElementById(target),trait=traits.find(t=>t.id===target);
  if(scene&&trait){
   let tag=scene.querySelector('.scene-discovery');
   if(!tag){tag=document.createElement('div');tag.className='scene-discovery';tag.innerHTML='<i></i><span>Dato descubierto: <b></b></span>';scene.querySelector('.scene-body').prepend(tag)}
   tag.style.setProperty('--token-color',trait.color);tag.querySelector('b').textContent=trait.word;tag.classList.remove('stamp-in');void tag.offsetWidth;tag.classList.add('stamp-in');
  }
 }
 lastCount=n;
}
const openJourney=()=>{sync();dialog.classList.toggle('final-reveal',discovered.size===6);dialog.showModal()};
progress.addEventListener('click',openJourney);
$('journeyClose').addEventListener('click',()=>dialog.close());
$('journeyContinue').addEventListener('click',()=>dialog.close());
$('journeyCV').addEventListener('click',()=>dialog.close());
document.addEventListener('worldroute',e=>sync(e.detail.target));sync();
// An optional museum lighting switch, independent of the site's navigation.
night.addEventListener('click',()=>{const on=document.body.classList.toggle('night-world');night.setAttribute('aria-pressed',String(on));night.setAttribute('aria-label',on?'Encender las luces de la maqueta':'Apagar las luces de la maqueta')});
const notes=[
 {title:'Un dato no lo cuenta todo.',text:'Si comparase mi currículum con el de alguien de mi clase, seguramente tendríamos muchos datos en común. No por eso somos iguales.',image:'assets/pregunta.webp'},
 {title:'Fuera de clase',text:'No todo lo que aprendo viene de la carrera. Llevo haciendo judo desde pequeña y también me gusta conocer a gente y viajar.',image:'assets/judo.webp'}
];
document.querySelectorAll('.secret-pin').forEach(button=>button.addEventListener('click',()=>{const data=notes[Number(button.dataset.secret)];$('secretTitle').textContent=data.title;$('secretText').textContent=data.text;$('secretImage').src=data.image;button.classList.add('found');button.setAttribute('aria-label','Volver a abrir el hallazgo');secret.showModal()}));
$('secretClose').addEventListener('click',()=>secret.close());$('secretBack').addEventListener('click',()=>secret.close());
for(const d of [dialog,secret])d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
})();
