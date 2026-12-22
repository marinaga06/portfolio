(()=>{
const data=window.fireRiskMap,month=document.querySelector('#fireMonth'),select=document.querySelector('#fireMunicipality'),map=document.querySelector('#fireMap');
if(!data||!month||!select||!map)return;
const rows=data.municipalities,byId=new Map(rows.map(d=>[d.id,d])),paths=new Map(),ns='http://www.w3.org/2000/svg',months=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const $=id=>document.getElementById(id);
const fmt=new Intl.NumberFormat('es-ES',{style:'percent',maximumFractionDigits:1,minimumFractionDigits:1});
map.setAttribute('viewBox','0 0 '+data.width+' '+data.height);
for(const d of [...rows].sort((a,b)=>a.name.localeCompare(b.name,'es'))){const option=document.createElement('option');option.value=d.id;option.textContent=d.name;select.append(option)}
select.value=byId.has('28079')?'28079':rows[0].id;
const color=p=>{const a=p<.5?[40,67,77]:[227,186,88],b=p<.5?[227,186,88]:[233,85,54],t=p<.5?p*2:(p-.5)*2;return 'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')'};
for(const d of rows){const path=document.createElementNS(ns,'path');path.setAttribute('d',d.d);const title=document.createElementNS(ns,'title');path.append(title);path.addEventListener('click',()=>{select.value=d.id;render()});map.append(path);paths.set(d.id,{path,title})}
function render(){
 const i=Number(month.value),d=byId.get(select.value)||rows[0];
 for(const row of rows){const {path,title}=paths.get(row.id);path.setAttribute('fill',color(row.p[i]));path.classList.toggle('selected',row.id===d.id);title.textContent=row.name+' · '+fmt.format(row.p[i])}
 map.append(paths.get(d.id).path);
 $('fireZone').textContent=d.zone;$('fireName').textContent=d.name;$('fireProbability').textContent=fmt.format(d.p[i]);$('fireObserved').textContent=d.obs[i]+' / '+d.n[i];
 const chart=$('fireChart');chart.replaceChildren();for(let j=0;j<12;j++){const bar=document.createElement('i');bar.style.setProperty('--v',(d.p[j]*100)+'%');bar.classList.toggle('active',i===j);bar.title=months[j]+': '+fmt.format(d.p[j]);chart.append(bar)}
 chart.setAttribute('aria-label',d.p.map((p,j)=>months[j]+' '+fmt.format(p)).join(', '));
}
month.addEventListener('change',render);select.addEventListener('change',render);render();
})();
