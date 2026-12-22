(()=>{
const $=(s,el=document)=>el.querySelector(s), view=$('#view');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const eur=n=>n.toLocaleString('es-ES',{style:'currency',currency:'EUR'});
const img=(k,alt='',cls='')=>`<img class="${cls}" src="assets/img/${k}.jpg" alt="${esc(alt)}" loading="lazy">`;
const day=(iso,o)=>new Date(iso+'T12:00').toLocaleDateString('es-ES',o);
const cap=s=>s[0].toUpperCase()+s.slice(1);
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const saved=new Set(store.get('saved',[]));
const coupons=store.get('coupons',[]), avisos=store.get('avisos',[]), EV=store.get('ev',{});
const saveC=()=>store.set('coupons',coupons), saveA=()=>store.set('avisos',avisos);
const track=(id,k)=>{(EV[id]=EV[id]||{})[k]=(EV[id][k]||0)+1;store.set('ev',EV)};
const evc=(id,k)=>(EV[id]&&EV[id][k])||0;
const SEEDS={call:.15,wa:.27,maps:.11,cget:.08,credm:.05};
const stat=(b,k)=>Math.round(b.stats[2]*(SEEDS[k]||0))+evc(b.id,k);
const optin=()=>store.get('optin',true);
const SL=store.get('sellos',{arriate:6}), SD=store.get('sellosdia',{}), FL=store.get('flash',[]), BD=()=>store.get('bday',null);
const saveSL=()=>{store.set('sellos',SL);store.set('sellosdia',SD)}, saveFL=()=>store.set('flash',FL);
const hm=t=>new Date(t).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});
const SEED_FLASH=FLASH_SEED.map((s,i)=>({id:'s'+i,biz:s.biz,title:s.title,price:s.price,until:Date.now()+s.hours*36e5,seed:true}));
const flashAll=()=>[...SEED_FLASH,...FL].filter(f=>f.until>Date.now()).sort((a,b)=>a.until-b.until);
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const stampsHtml=(n,c)=>`<div class="stamps">${Array.from({length:n},(_,i)=>`<i class="${i<c?'on':''}"></i>`).join('')}</div>`;
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const when=t=>{const d=new Date(t);return (d.toDateString()===new Date().toDateString()?'hoy':d.toLocaleDateString('es-ES',{day:'numeric',month:'long'}))+', '+d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})};
const bizName=id=>(BUSINESSES.find(b=>b.id===id)||{}).name||'';
const activeCoupon=b=>coupons.find(c=>c.biz===b.id&&!c.kind&&!c.used&&c.until>=today());
const newCode=b=>b.id.slice(0,3).toUpperCase()+'-'+Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');
const couponCard=c=>`<div class="coupon ${c.used?'used':''}"><div class="qr" role="img" aria-label="Código QR del cupón">${qrSvg('MARCHENA-CUPON-'+c.code)}</div><div><strong>${esc(c.title)}</strong><span class="code">${c.code}</span><small>${esc(bizName(c.biz))}. ${c.used?'Ya usado':'Un solo uso, hasta el '+day(c.until,{day:'numeric',month:'long'})}</small></div></div>`;
function ensureGifts(){
  const b=BD(); if(!b) return false;
  const now=new Date(), y=now.getFullYear(), c=new Date(y,b.m-1,b.d,12);
  if(Math.abs(now-c)/864e5>3.5) return false;
  const until=isoOf(new Date(c.getTime()+3*864e5)); let ch=false;
  BUSINESSES.filter(x=>x.cumple).forEach(x=>{
    if(coupons.some(k=>k.kind==='cumple'&&k.biz===x.id&&k.year===y)) return;
    coupons.unshift({code:newCode(x),biz:x.id,title:'Regalo de cumpleaños: '+x.cumple,until,kind:'cumple',year:y});ch=true});
  if(ch) saveC(); return ch;
}
const left=t=>{const m=Math.max(1,Math.round((t-Date.now())/6e4));return m<60?{urgent:true,text:`Quedan ${m} min`}:m<180?{urgent:false,text:`Quedan ${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')} min`}:{urgent:false,text:'Hasta las '+hm(t)}};
const flashCard=f=>{const b=BUSINESSES.find(x=>x.id===f.biz)||{},l=left(f.until);
  return `<a class="flashcard" href="#negocio/${f.biz}"><span class="ph">${img(b.img||'market',f.title)}<b class="price">${esc(f.price)}</b><i class="left ${l.urgent?'urgent':''}">${l.text}</i></span><strong>${esc(f.title)}</strong><span class="by">${esc(b.name||'')}${b.addr?', '+esc(b.addr.replace(/^(C\/|Av\.|Ctra\.)\s*/,'')):''}</span></a>`};
function push(a){
  if(!optin()) return;
  document.querySelectorAll('.push').forEach(x=>x.remove());
  const el=document.createElement('button');el.className='push';
  el.innerHTML=`<b>${esc(bizName(a.biz))}</b><span>${esc(a.text)}</span>`;
  el.onclick=()=>{el.remove();location.hash='#negocio/'+a.biz};
  document.querySelector('.app').appendChild(el);
  requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('on')));
  setTimeout(()=>{el.classList.remove('on');setTimeout(()=>el.remove(),400)},6000);
}
const ICON={
  hoy:'<path d="M4 21V9l2 0V6h3v3h2V5h2v4h2V6h3v3h2v12h-6v-4a2 2 0 0 0-4 0v4z"/>',
  negocios:'<path d="M4 9l1.5-5h13L20 9a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0A2.7 2.7 0 0 1 4 9zM5 12.5V20h14v-7.5M10 20v-4h4v4"/>',
  agenda:'<path d="M5 5h14v15H5zM5 10h14M9 3v4M15 3v4"/>',
  tarjeta:'<path d="M3 6h18v12H3zM3 10h18M7 14h4"/>',
  comercios:'<path d="M4 8V5h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10"/>'
};
const NAV={hoy:'Hoy',negocios:'Negocios',agenda:'Agenda',tarjeta:'Tarjeta',comercios:'Comercios'};
$('nav').innerHTML=Object.entries(NAV).map(([k,v])=>`<a href="#${k}" data-k="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${v}</a>`).join('');

let timer;
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('on'),2600)}

function openState(b,now=new Date()){
  const h=now.getHours()+now.getMinutes()/60, fmt=x=>{const v=x%24;return Math.floor(v)+':'+String(Math.round((v%1)*60)).padStart(2,'0')};
  if(b.days.includes(now.getDay())) for(const [a,z] of b.hours){ if(h>=a&&h<z) return {open:true,text:'Abierto hasta las '+fmt(z)}; if(h<a) return {open:false,text:'Abre a las '+fmt(a)} }
  return {open:false,text:'Cerrado ahora'};
}
const state=b=>{const s=openState(b);return `<span class="state ${s.open?'open':''}">${s.text}</span>`};
const tel=n=>n.replace(/(\d{3})(\d{3})(\d{3})/,'$1 $2 $3');

const GU={}, isoOf=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
Object.entries(GUARDS).forEach(([n,k])=>GU['2026-12-'+String(n).padStart(2,'0')]=k);
function guardFor(date){return PHARMACIES[GU[isoOf(date)]]||null}
function guardPanel(){
  const now=new Date(), ref=new Date(now);
  if(now.getHours()*60+now.getMinutes()<570) ref.setDate(ref.getDate()-1);
  const g=guardFor(ref), night=now.getHours()>=22||ref.getDate()!==now.getDate();
  if(!g) return `<div class="guard">
    <p class="who"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"/></svg>Farmacia de guardia</p>
    <p class="street">Calendario pendiente</p>
    <p class="when">Aún no tenemos el turno de esta fecha. Puedes consultarlo en el buscador oficial o llamar al Colegio de Farmacéuticos de Sevilla.</p>
    <div class="actions"><a class="btn light" href="https://www.farmaceuticos.com/farmacias-de-guardia/sevilla/" target="_blank" rel="noopener">Buscador oficial</a><a class="btn ghost" href="tel:+34954979600">Llamar al Colegio</a></div>
    <p class="src">También aparece en el cartel de la puerta de cualquier farmacia.</p>
  </div>`;
  const next=[1,2,3,4,5].map(i=>{const d=new Date(ref);d.setDate(d.getDate()+i);const p=guardFor(d);return p?`<li><span>${cap(d.toLocaleDateString('es-ES',{weekday:'long',day:'numeric'}))}</span><a href="tel:+34${p[1]}">${p[0]}</a></li>`:''}).join('');
  const map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('Farmacia '+g[0]+', Marchena, Sevilla');
  return `<div class="guard">
    <p class="who"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"/></svg>Farmacia de guardia ${night?'ahora':'esta noche'}</p>
    <p class="street">${g[0]}</p>
    <p class="when">De 22:00 a 9:30. Teléfono ${tel(g[1])}</p>
    <div class="actions"><a class="btn light" href="tel:+34${g[1]}">Llamar</a><a class="btn ghost" href="${map}" target="_blank" rel="noopener">Cómo llegar</a></div>
    ${next?`<details><summary>Guardias de los próximos días</summary><ul>${next}</ul></details>`:''}
    <p class="src">Según el Colegio de Farmacéuticos de Sevilla. Llama antes de ir.</p>
  </div>`;
}

function skyline(){ // muralla, torres y arco de herradura apuntado
  let m='';for(let x=4;x<400;x+=26) if(x<112||x>272) m+=`<rect x="${x}" y="54" width="14" height="11"/>`;
  const almenas=x=>[0,18,36].map(d=>`<rect x="${x+d}" y="12" width="11" height="12"/>`).join('');
  return `<svg class="wall" viewBox="0 0 400 110" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <path d="M0 64H128V22h47v18h50V22h47v42H400v46H0z"/>${m}${almenas(128)}${almenas(225)}
  <path class="hole" d="M184 110V90C172 74 178 58 200 48C222 58 228 74 216 90V110z"/></svg>`;
}

const todayEvents=()=>{const t=today(),h=new Date().getHours()+new Date().getMinutes()/60;
  return EVENTS.filter(e=>e.date===t).filter(e=>{const [a,m]=e.time.split(':');return +a+(+m)/60+4>h}).sort((a,b)=>a.time.localeCompare(b.time))};
const todayCard=e=>{const [a,m]=e.time.split(':'),h=new Date().getHours()+new Date().getMinutes()/60,started=+a+(+m)/60<=h;
  return `<a class="today" href="#evento/${e.id}">${img(e.img,e.title)}<span class="tag ${started?'live':''}">${started?'En marcha, desde las '+e.time:'Hoy, a las '+e.time}</span><span class="txt"><strong>${esc(e.title)}</strong><small>${esc(e.place)}${e.price?', '+esc(e.price):''}</small></span></a>`};
const eventRow=e=>`<li><a class="event" href="#evento/${e.id}"><time datetime="${e.date}"><b>${day(e.date,{day:'numeric'})}</b>${day(e.date,{weekday:'short'}).replace('.','')}</time>
  <span><strong>${e.title}</strong>${e.time} en ${e.place}</span>${img(e.img,'','mini')}</a></li>`;
const bizRow=b=>`<li><a class="biz" href="#negocio/${b.id}">${img(b.img,'','thumb')}<span><strong>${b.name}</strong>${b.kind}<br>${state(b)}</span><em>${b.discount}&nbsp;%<small>socios</small></em></a></li>`;
const poster=(f,cls='')=>`<span class="poster ${cls}"><img src="assets/img/cine-${f.id}.svg" alt="" onerror="this.style.visibility='hidden'"><b>${f.title}</b></span>`;
const dayKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const sessions=(f,d)=>{const now=new Date(),t=now.toTimeString().slice(0,5);return (f.times[d.getDay()]||[]).map(h=>({h,past:dayKey(d)===dayKey(now)&&h<=t}))};
const agendaSwitch=cur=>`<div class="tabs two"><a href="#agenda" ${cur==='agenda'?'aria-current="page"':''}>Planes</a><a href="#cine" ${cur==='cine'?'aria-current="page"':''}>Cine</a></div>`;
let cineDay=0;
const days=()=>Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return d});
const dayChips=()=>`<div class="chips">${days().map((d,i)=>`<button data-day="${i}" aria-pressed="${i===cineDay}">${i===0?'Hoy':i===1?'Mañana':cap(d.toLocaleDateString('es-ES',{weekday:'short',day:'numeric'}).replace('.','').replace(',',''))}</button>`).join('')}</div>`;
const times=(f,d)=>sessions(f,d).map(s=>`<button class="time" data-say="Entrada reservada (simulada): ${f.title}, ${s.h}" ${s.past?'disabled':''}>${s.h}</button>`).join('');
const bindDays=again=>view.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{cineDay=+b.dataset.day;again()});
const bigAd=a=>`<a class="ad" href="#negocio/${a.biz}" data-ad="${a.biz}">${img(a.img,a.title)}<span class="adtag">Publicidad</span><div class="adtx"><small>${esc(bizName(a.biz))}</small><strong>${esc(a.title)}</strong><span>${esc(a.sub)}</span><b class="adcta">${esc(a.cta)}</b></div></a>`;
const slimAd=a=>`<a class="adslim" href="#negocio/${a.biz}" data-ad="${a.biz}">${img(a.img,a.title)}<div><span class="adtag in">Publicidad</span><strong>${esc(a.title)}</strong><small>${esc(bizName(a.biz))}, ${esc(a.sub.toLowerCase())}</small></div></a>`;
const adsBig=()=>{const l=BANNERS.filter(a=>a.slot==='big');return l.length?`<section class="adsec"><div class="adrail" id="adrail">${l.map(bigAd).join('')}</div>${l.length>1?`<div class="addots" id="addots">${l.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:''}</section>`:''};
const adSlim=i=>{const l=BANNERS.filter(a=>a.slot==='slim');return l[i]?slimAd(l[i]):''};
let adTimer=null;
function startAds(){
  clearInterval(adTimer);const r=document.getElementById('adrail');if(!r)return;
  const dots=[...document.querySelectorAll('#addots i')],n=dots.length;let idx=0,hold=false;
  r.addEventListener('scroll',()=>{idx=Math.round(r.scrollLeft/r.clientWidth);dots.forEach((x,i)=>x.classList.toggle('on',i===idx))},{passive:true});
  ['pointerdown','touchstart','wheel'].forEach(ev=>r.addEventListener(ev,()=>{hold=true},{passive:true}));
  if(n<2||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  adTimer=setInterval(()=>{if(hold||!r.isConnected){if(!r.isConnected)clearInterval(adTimer);return}r.scrollTo({left:((idx+1)%n)*r.clientWidth,behavior:'smooth'})},5000);
}
const CAT_ICON={
 'Restaurantes y bares':'<path d="M6 3v7a2 2 0 0 0 4 0V3M8 3v18M17 21V3c-2.2 1.2-3.5 4-3.5 7.5H17"/>',
 'Panaderías y pastelerías':'<path d="M4.5 11a4 4 0 0 1 2.5-6h10a4 4 0 0 1 2.5 6v7.5a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1z"/><path d="m9 11 1.5 2.5M13.5 11 15 13.5"/>',
 'Alimentación':'<path d="M3 10h18l-2 10H5zM8 10l3-6M16 10l-3-6"/>',
 'Salud y belleza':'<path d="M12 20s-7.5-4.6-7.5-10.2A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 2.2C19.500 15.400 12 20 12 20z"/><path d="M12 10v5M9.500 12.500h5"/>',
 'Compras':'<path d="M5 8h14l-1 12H6zM9 8V6.500a3 3 0 0 1 6 0V8"/>',
 'Servicios':'<path d="M14.700 6.300a1 1 0 0 0 0 1.400l1.600 1.600a1 1 0 0 0 1.400 0l3.770-3.770a6 6 0 0 1-7.940 7.940l-6.910 6.910a2.120 2.120 0 0 1-3-3l6.910-6.910a6 6 0 0 1 7.940-7.940l-3.760 3.760z"/>'};
const catIcon=c=>`<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CAT_ICON[c]||''}</svg>`;
const catCount=c=>BUSINESSES.filter(b=>b.cat===c).length;
const catGrid=()=>`<div class="catgrid">${CATS.map(c=>`<button class="cattile" data-cat="${c}">${catIcon(c)}<strong>${c}</strong><small>${catCount(c)} ${catCount(c)===1?'comercio':'comercios'}</small></button>`).join('')}</div>`;
const catRow=()=>`<section><div class="catrow">${CATS.map(c=>`<a href="#negocios" data-cat="${c}">${catIcon(c)}<span>${c}</span></a>`).join('')}</div></section>`;
let news=[], newsFilter='Todo';
const CHANNEL='https://www.youtube.com/channel/UCo4rlRz_8JA1amfv1qM7a4Q';
const newsRow=n=>`<li><a class="news" href="${esc(n.url)}" target="_blank" rel="noopener"><strong>${esc(n.title)}</strong><span>${n.type==='video'?'▶ Vídeo, ':''}${esc(n.source)}, ${new Date(n.date).toLocaleDateString('es-ES',{day:'numeric',month:'long'})}</span></a></li>`;
const frontNews=()=>{const first=[...new Set(news.map(n=>n.source))].map(s=>news.find(n=>n.source===s));
  return [...first,...news.filter(n=>!first.includes(n))].slice(0,3).sort((a,b)=>b.date.localeCompare(a.date))};
const videoLink=()=>`<a class="promo" href="${CHANNEL}" target="_blank" rel="noopener"><strong>▶ Vídeos de RTV Marchena</strong><span>Abrir su canal de YouTube</span></a>`;
const top=(title,sub='')=>`<header class="top"><h2>${title}</h2>${sub?`<p>${sub}</p>`:''}</header>`;

let filter='Todo', query='', evType='Todo', focusQ=false;
const chips=(list,cur,attr)=>`<div class="chips">${list.map(c=>`<button ${attr}="${c}" aria-pressed="${c===cur}">${c}</button>`).join('')}</div>`;

const screens={
hoy(){
  const d=new Date(), h=d.getHours(), hello=h>=6&&h<14?'Buenos días':h>=14&&h<21?'Buenas tardes':'Buenas noches';
  view.innerHTML=`<header class="hero"><div><p>${cap(d.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'}))}</p><h2>${hello}, Marchena</h2><a class="searchbar" href="#negocios" data-search>Buscar un comercio: pan, flores, llaves…</a></div>${skyline()}</header>
  <div class="pad">
  ${todayEvents().length?`<section><div class="head"><h3>Hoy en Marchena</h3><a href="#agenda">Ver agenda</a></div><div class="${todayEvents().length>1?'rail':'stack'}">${todayEvents().map(todayCard).join('')}</div></section>`:''}
  ${catRow()}
  ${flashAll().length?`<section class="flashsec"><div class="head"><h3><span class="dot" aria-hidden="true"></span>Última hora</h3><span class="muted">Solo por hoy</span></div><div class="rail">${flashAll().map(flashCard).join('')}</div></section>`:''}
  ${adsBig()}
  ${guardPanel()}
  ${optin()&&avisos.length?`<section><div class="head"><h3>Avisos de tus comercios</h3></div><ul class="list">${avisos.slice(0,3).map(a=>`<li><a class="news" href="#negocio/${a.biz}"><strong>${esc(a.text)}</strong><span>${esc(bizName(a.biz))}, ${when(a.at)}</span></a></li>`).join('')}</ul></section>`:''}
  ${news.length?`<section><div class="head"><h3>Noticias</h3><a href="#noticias">Ver todas</a></div><ul class="list">${frontNews().map(newsRow).join('')}</ul></section>`:''}
  ${adSlim(0)}
  <section><div class="head"><h3>Ofertas de la semana</h3><a href="#negocios">Ver negocios</a></div>
    <div class="rail">${BUSINESSES.filter(b=>b.offer).map(b=>`<a class="offer" href="#negocio/${b.id}">${img(b.offer.img,b.offer.title)}<strong>${b.offer.title}</strong><span>${b.name}</span></a>`).join('')}</div></section>
  ${adSlim(1)}
  <section><div class="head"><h3>En el cine</h3><a href="#cine">Ver cartelera</a></div>
    <div class="rail">${FILMS.map(f=>`<a class="film" href="#peli/${f.id}">${poster(f)}<span>${sessions(f,d).filter(s=>!s.past).map(s=>s.h).join('  ')||'Hoy sin más sesiones'}</span></a>`).join('')}</div></section>
  <section><div class="head"><h3>Próximos planes</h3><a href="#agenda">Ver agenda</a></div><ul class="list">${EVENTS.slice(0,3).map(eventRow).join('')}</ul></section>
  <a class="promo" href="#tarjeta"><strong>Tu tarjeta de socio</strong><span>Descuento en ${BUSINESSES.length} comercios del pueblo</span></a>
  <p class="demo">Demostración. Negocios, ofertas y eventos son inventados.</p></div>`;
  view.querySelector('[data-search]').onclick=()=>{focusQ=true};
  view.querySelectorAll('[data-cat]').forEach(a=>a.onclick=()=>{filter=a.dataset.cat;query=''});
  startAds();
},
noticias(){
  const sources=['Todo',...new Set(news.map(n=>n.source))];
  if(!sources.includes(newsFilter)) newsFilter='Todo';
  view.innerHTML=top('Noticias','Cada titular se abre en su medio')+`<div class="pad"><a class="back-link" href="#hoy">‹ Hoy</a>
  ${chips(sources,newsFilter,'data-n')}<ul class="list">${news.filter(n=>newsFilter==='Todo'||n.source===newsFilter).map(newsRow).join('')||'<li class="empty">No hemos podido cargar las noticias. Vuelve a intentarlo en un rato.</li>'}</ul>
  ${news.some(n=>n.type==='video')?'':videoLink()}</div>`;
  view.querySelectorAll('[data-n]').forEach(c=>c.onclick=()=>{newsFilter=c.dataset.n;screens.noticias()});
},
negocios(){
  view.innerHTML=top('Comercios del pueblo','Compra cerca y enseña tu tarjeta')+`<div class="pad">
  <input type="search" id="q" placeholder="Buscar: pan, flores, una calle…" aria-label="Buscar comercios" value="${esc(query)}">
  <div id="cats"></div>${chips(['Todo','Abierto ahora','Con sellos'],CATS.includes(filter)?'':filter,'data-f')}<p class="muted" id="rc" aria-live="polite"></p><ul class="list" id="res"></ul>
  <a class="promo" href="#alta"><strong>¿Tienes un comercio?</strong><span>Apúntalo para salir aquí</span></a></div>`;
  const hay=b=>norm([b.name,b.kind,b.cat,b.about,b.addr,b.tags,b.offer&&b.offer.title,b.offer&&b.offer.text].filter(Boolean).join(' '));
  const hit=(h,w)=>h.includes(w)||(w.length>3&&/s$/.test(w)&&h.includes(w.replace(/(es|s)$/,'')))||(w.length>3&&/s$/.test(w)&&h.includes(w.slice(0,-1)));
  const paint=()=>{
    const ws=norm(query).split(/\s+/).filter(Boolean), inCat=CATS.includes(filter);
    $('#cats').innerHTML=inCat?`<button class="back-link" id="catback">‹ Todas las categorías</button><h3 class="cattitle">${catIcon(filter)}${filter}</h3>`:(filter==='Todo'&&!query?catGrid():'');
    view.querySelectorAll('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.f===filter));
    view.querySelectorAll('#cats [data-cat]').forEach(c=>c.onclick=()=>{filter=c.dataset.cat;paint();scrollTo(0,0)});
    const cb=$('#catback');if(cb)cb.onclick=()=>{filter='Todo';paint()};
    const r=BUSINESSES.filter(b=>(filter==='Todo'||(filter==='Abierto ahora'?openState(b).open:filter==='Con sellos'?!!b.sellos:b.cat===filter))&&ws.every(w=>hit(hay(b),w)));
    $('#res').innerHTML=r.map(bizRow).join('')||'<li class="empty">Ningún comercio coincide. Prueba con otra palabra o pulsa Todo.</li>';
    $('#rc').textContent=(filter==='Todo'&&!query?'Todos los comercios: ':'')+r.length+(r.length===1?' comercio':' comercios');
  };
  $('#q').oninput=e=>{query=e.target.value;paint()};
  view.querySelectorAll('[data-f]').forEach(c=>c.onclick=()=>{filter=c.dataset.f;view.querySelectorAll('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===c));paint()});
  paint();
  if(focusQ){focusQ=false;$('#q').focus()}
},
negocio(id){
  const b=BUSINESSES.find(x=>x.id===id); if(!b) return screens.negocios();
  const names=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'], f=x=>Math.floor(x%24)+':'+String((x%1)*60).padStart(2,'0');
  view.innerHTML=`<div class="cover">${img(b.img,b.name)}<a class="back" href="#negocios" aria-label="Volver a los comercios">‹</a></div>
  <div class="pad"><div><h2>${b.name}</h2><p class="muted">${b.kind}. ${state(b)}</p>${b.addr?`<p class="muted">${esc(b.addr)}, Marchena</p>`:''}</div><p>${b.about}</p>
  <div class="actions three"><button class="btn" id="call">Llamar</button><button class="btn line" id="wa" aria-expanded="false">WhatsApp</button><a class="btn line" id="maps" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.name+', '+(b.addr?b.addr+', ':'')+'Marchena, Sevilla')}">Cómo llegar</a></div>
  <div class="sheet" id="sheet" hidden><label>Tu mensaje<textarea id="wam" rows="3" maxlength="200"></textarea></label><a class="btn" id="wago" target="_blank" rel="noopener">Abrir WhatsApp</a><p class="muted">Demostración: en la app real se abre directamente el chat de ${b.name}.</p></div>
  ${b.offer?`<div class="ticket"><strong>${b.offer.title}</strong><p>${b.offer.text}</p><small>Hasta el ${day(b.offer.until,{day:'numeric',month:'long'})}</small></div>${activeCoupon(b)?couponCard(activeCoupon(b)):`<button class="btn" id="getc">Conseguir cupón de esta oferta</button>`}`:''}
  ${flashAll().filter(f=>f.biz===b.id).map(f=>`<div class="flashbox"><b class="price">${esc(f.price)}</b><div><small>Última hora</small><strong>${esc(f.title)}</strong><span class="left ${left(f.until).urgent?'urgent':''}">${left(f.until).text}, mientras queden</span></div></div>`).join('')}
  <a class="promo" href="#tarjeta"><strong>${b.discount} % para socios</strong><span>Enseña tu tarjeta al pagar</span></a>
  ${b.sellos?`<section><h3>Tarjeta de sellos</h3>${stampsHtml(b.sellos.n,SL[b.id]||0)}<p class="muted">Llevas ${SL[b.id]||0} de ${b.sellos.n}. Al completarla: ${esc(b.sellos.premio.toLowerCase())}. Te ponen un sello al pagar con tu tarjeta, uno al día.</p></section>`:''}
  ${b.cumple?`<a class="promo" href="#tarjeta"><strong>Regalo de cumpleaños</strong><span>${esc(b.cumple)}. Añade tu cumpleaños en tu tarjeta.</span></a>`:''}
  <section><h3>Horario</h3><table>${[1,2,3,4,5,6,0].map(d=>`<tr class="${d===new Date().getDay()?'now':''}"><th>${names[d]}</th><td>${b.days.includes(d)?b.hours.map(h=>f(h[0])+' a '+f(h[1])).join(' y '):'Cerrado'}</td></tr>`).join('')}</table></section></div>`;
  track(b.id,'visit');
  $('#call').onclick=()=>{track(b.id,'call');toast('En la app, aquí se llama a '+b.name)};
  $('#maps').onclick=()=>track(b.id,'maps');
  const wam=$('#wam'),go=$('#wago');
  const link=()=>go.href='https://wa.me/?text='+encodeURIComponent(wam.value);
  wam.value=`Hola, he visto vuestra ficha en Marchena 360${b.offer?' y quería preguntar por «'+b.offer.title+'»':''}.`;wam.oninput=link;link();
  go.onclick=()=>track(b.id,'wa');
  $('#wa').onclick=e=>{const h=$('#sheet').hidden=!$('#sheet').hidden;e.currentTarget.setAttribute('aria-expanded',!h);if(!h)wam.focus()};
  const gc=$('#getc');if(gc)gc.onclick=async()=>{gc.disabled=true;
    try{const r=await rpc('conseguir_cupon',{p_negocio:b.id,p_device:device()});
      if(!coupons.some(c=>c.code===r.code))coupons.unshift({code:r.code,biz:b.id,title:r.titulo,until:r.hasta,used:r.canjeado_at?Date.parse(r.canjeado_at):null,server:true});
      saveC();track(b.id,'cget');toast('Cupón guardado en tu tarjeta');screens.negocio(id)}
    catch(e){
      if(e==='red'||e==='error'){coupons.unshift({code:newCode(b),biz:b.id,title:b.offer.title,until:b.offer.until,used:null});saveC();track(b.id,'cget');toast('Cupón guardado en tu tarjeta');screens.negocio(id);return}
      gc.disabled=false;toast(e==='ya_usado'?'Ya usaste esta oferta':e==='sin_oferta'?'Esta oferta ya no está disponible':e==='demasiados_cupones'?'Has pedido muchos cupones. Prueba mañana.':'No se pudo conseguir el cupón')}};
},
agenda(){
  const r=EVENTS.filter(e=>evType==='Todo'||(evType==='Guardados'?saved.has(e.id):e.type===evType));
  view.innerHTML=top('Agenda','Lo que viene en diciembre')+`<div class="pad">${agendaSwitch('agenda')}${chips(['Todo','Guardados','Música','Mercado','Talleres','Comer'],evType,'data-e')}
  <ul class="list">${r.map(eventRow).join('')||'<li class="empty">Aún no has guardado ningún plan. Abre uno y pulsa Guardar.</li>'}</ul></div>`;
  view.querySelectorAll('[data-e]').forEach(c=>c.onclick=()=>{evType=c.dataset.e;screens.agenda()});
},
cine(){
  const d=days()[cineDay], on=FILMS.filter(f=>f.times[d.getDay()]);
  view.innerHTML=top('Cartelera',CINEMA.name)+`<div class="pad">${agendaSwitch('cine')}${dayChips()}
  <ul class="list">${on.map(f=>`<li class="show"><a href="#peli/${f.id}">${poster(f,'small')}</a><div><a href="#peli/${f.id}"><strong>${f.title}</strong></a><p>${f.genre}, ${f.min} min. ${f.age}</p><div class="times">${times(f,d)}</div></div></li>`).join('')}</ul>
  <p class="promo"><strong>${eur(CINEMA.price)} la entrada</strong><span>${CINEMA.note}</span></p>
  <p class="demo">Cine, películas y horarios inventados.</p></div>`;
  bindDays(screens.cine);
},
peli(id){
  const f=FILMS.find(x=>x.id===id); if(!f) return screens.cine();
  const d=days()[cineDay];
  view.innerHTML=top(f.title,`${f.genre}, ${f.min} min. ${f.age}`)+`<div class="pad"><a class="back-link" href="#cine">‹ Cartelera</a>${poster(f,'big')}<p>${f.about}</p>
  <section><h3>Sesiones</h3>${dayChips()}<div class="times">${times(f,d)||'<p class="muted">Este día no se proyecta. Prueba con otro.</p>'}</div></section>
  <p class="muted">${CINEMA.name}. Entrada ${eur(CINEMA.price)}. ${CINEMA.note} Película inventada.</p></div>`;
  bindDays(()=>screens.peli(id));
},
evento(id){
  const e=EVENTS.find(x=>x.id===id); if(!e) return screens.agenda();
  view.innerHTML=`<div class="cover">${img(e.img,e.title)}<a class="back" href="#agenda" aria-label="Volver a la agenda">‹</a></div>
  <div class="pad"><h2>${e.title}</h2><dl><dt>Cuándo</dt><dd>${cap(day(e.date,{weekday:'long',day:'numeric',month:'long'}))}, a las ${e.time}</dd><dt>Dónde</dt><dd>${e.place}</dd><dt>Precio</dt><dd>${e.price}</dd></dl>
  <p>${e.about}</p><div class="actions"><button class="btn" id="save">${saved.has(id)?'Guardado':'Guardar'}</button><button class="btn line" id="share">Compartir</button></div></div>`;
  $('#save').onclick=ev=>{saved.has(id)?saved.delete(id):saved.add(id);store.set('saved',[...saved]);ev.target.textContent=saved.has(id)?'Guardado':'Guardar';toast(saved.has(id)?'Guardado en tu agenda':'Quitado de tu agenda')};
  $('#share').onclick=async()=>{const data={title:e.title,text:`${e.title}, ${day(e.date,{day:'numeric',month:'long'})} a las ${e.time}`,url:location.href};
    try{if(navigator.share) await navigator.share(data);else{await navigator.clipboard.writeText(data.url);toast('Enlace copiado')}}catch{}};
},
tarjeta(){
  ensureGifts();
  const bd=BD(), mine=BUSINESSES.filter(b=>b.sellos&&(SL[b.id]||0)>0), nS=BUSINESSES.filter(b=>b.sellos).length;
  view.innerHTML=top('Tu tarjeta','Enséñala al pagar')+`<div class="pad">
  <div class="member"><p>Marchena 360</p><div class="qr" role="img" aria-label="Código QR de socio">${qrSvg(CARD)}</div><strong>Marta García</strong><span>Socia n.º 00001 (ejemplo)</span></div>
  <div class="figures"><p><b>${eur(23.4)}</b>ahorrados este año</p><p><b>11</b>compras con la tarjeta</p></div>
  <section><h3>Tus cupones</h3>${coupons.length?`<div class="stack">${coupons.map(couponCard).join('')}</div>`:'<p class="muted">Aún no tienes cupones. Abre la ficha de un comercio con oferta y pulsa Conseguir cupón.</p>'}</section>
  <section><label class="check"><input type="checkbox" id="optin" ${optin()?'checked':''}> Recibir avisos de los comercios</label><p class="muted">Cada comercio puede enviarte como mucho 2 avisos por semana. Lo cambias cuando quieras.</p></section>
  <section><h3>Tus sellos</h3>${mine.map(b=>`<a class="stampcard" href="#negocio/${b.id}"><span>${esc(b.name)}<small>${SL[b.id]} de ${b.sellos.n}</small></span>${stampsHtml(b.sellos.n,SL[b.id])}</a>`).join('')||'<p class="muted">Aún no tienes sellos.</p>'}<p class="muted">${nS} comercios tienen tarjeta de sellos. <a href="#negocios" id="vs">Verlos</a></p></section>
  <section><h3>Tu cumpleaños</h3><p class="muted">Opcional. Los comercios que lo ofrecen te regalan algo la semana de tu cumpleaños. Solo guardamos el día y el mes, y los comercios no los ven.</p>
    <div class="two"><label>Día<select id="bd">${Array.from({length:31},(_,i)=>`<option ${bd&&bd.d===i+1?'selected':''}>${i+1}</option>`).join('')}</select></label><label>Mes<select id="bm">${MESES.map((m,i)=>`<option value="${i+1}" ${bd&&bd.m===i+1?'selected':''}>${m}</option>`).join('')}</select></label></div>
    <div class="actions"><button class="btn" id="bsave">Guardar</button>${bd?'<button class="btn line" id="bdel">Quitar</button>':''}</div>
    ${bd?`<p class="muted">Guardado: ${bd.d} de ${MESES[bd.m-1]}.</p>`:''}<button class="link" id="btoday">Probar con la fecha de hoy</button></section>
  <section><h3>Dónde tienes descuento</h3><ul class="plain">${BUSINESSES.map(b=>`<li><a href="#negocio/${b.id}"><span>${b.name}</span><b>${b.discount} %</b></a></li>`).join('')}</ul></section></div>`;
},
alta(){
  const d=store.get('alta',{}), v=k=>esc(d[k]||'');
  const sel=(k,o)=>o.map(x=>`<option ${d[k]===x?'selected':''}>${x}</option>`).join('');
  view.innerHTML=top('Apunta tu comercio','Solicitud para salir en Marchena 360')+`<div class="pad"><a class="back-link" href="#comercios">‹ Zona de comercios</a>
  <form id="f" class="stack" novalidate>
    <label>Nombre del negocio<input name="name" value="${v('name')}" autocomplete="organization"></label>
    <label>Tipo de negocio<select name="cat">${sel('cat',[...CATS,'Otro'])}</select></label>
    <label>Qué ofreces, en una frase<textarea name="about" rows="2" maxlength="140">${v('about')}</textarea></label>
    <label>Dirección<input name="addr" value="${v('addr')}" autocomplete="street-address" placeholder="Calle y número"></label>
    <label>Horario<input name="hours" value="${v('hours')}" placeholder="L a V de 9 a 14 y de 17 a 20"></label>
    <label>Tu nombre<input name="who" value="${v('who')}" autocomplete="name"></label>
    <label>Teléfono móvil<input name="tel" type="tel" inputmode="tel" value="${v('tel')}" autocomplete="tel"></label>
    <label>Correo (opcional)<input name="mail" type="email" value="${v('mail')}" autocomplete="email"></label>
    <label>Descuento para socios<select name="disc">${sel('disc',['Aún no lo sé','5 %','8 %','10 %','Otro'])}</select></label>
    <label id="discx" ${d.disc==='Otro'?'':'hidden'}>Cuál quieres ofrecer<input name="disc2" value="${v('disc2')}" placeholder="Por ejemplo 15 % o un café gratis a partir de 10 €"></label>
    <label>Oferta de lanzamiento (opcional)<input name="offer" value="${v('offer')}" placeholder="2x1 en tostadas los martes"></label>
    <label class="check"><input type="checkbox" name="ok" ${d.ok?'checked':''}> Acepto que me contacten para hablar de mi solicitud. Solo usaremos estos datos para eso.</label>
    <p class="err" id="err" role="alert" hidden></p>
    <button class="btn" type="submit">Preparar solicitud</button>
  </form><p class="muted">Preparar la solicitud no te cuesta nada ni te compromete a nada.</p></div>`;
  const f=$('#f');
  const read=()=>Object.fromEntries(new FormData(f));
  const syncDisc=()=>{const on=f.elements.disc.value==='Otro';$('#discx').hidden=!on;if(on&&e0)f.elements.disc2.focus()};let e0=false;
  f.elements.disc.onchange=()=>{e0=true;syncDisc();e0=false;store.set('alta',read())};
  f.oninput=e=>{e.target.removeAttribute('aria-invalid');$('#err').hidden=true;store.set('alta',read())};
  f.onsubmit=e=>{
    e.preventDefault();const o=read();store.set('alta',o);
    const tel=(o.tel||'').replace(/[\s.-]/g,'').replace(/^\+34/,'');
    const bad=(k,m)=>{const el=f.elements[k];el.setAttribute('aria-invalid','true');$('#err').textContent=m;$('#err').hidden=false;el.focus()};
    if(!(o.name||'').trim()) return bad('name','Escribe el nombre del negocio.');
    if(!(o.who||'').trim()) return bad('who','Escribe tu nombre.');
    if(!/^[6-9]\d{8}$/.test(tel)) return bad('tel','Escribe un móvil de 9 cifras, por ejemplo 600 123 456.');
    if(o.mail&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.mail.trim())) return bad('mail','El correo no parece correcto.');
    if(o.disc==='Otro'&&!(o.disc2||'').trim()) return bad('disc2','Escribe qué descuento quieres ofrecer.');
    if(!o.ok) return bad('ok','Marca la casilla para que podamos contactarte.');
    const btn=f.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Enviando…';
    enviarAlta(o,tel).then(()=>{store.set('alta',{});altaEnviada(o)},m=>{btn.disabled=false;btn.textContent='Preparar solicitud';
      if(m==='demasiadas_solicitudes'){$('#err').textContent='Ya hay varias solicitudes con este teléfono. Espera una hora o llámanos.';$('#err').hidden=false}
      else altaListo(o,tel,'No hemos podido enviarla desde aquí. Puedes compartirla o copiarla y mandárnosla por otro medio.')});
  };
},
comercios(){merchant()}
};
async function syncCoupons(){
  if(!coupons.some(c=>c.server)) return false;
  try{const l=await rpc('mis_cupones',{p_device:device()});let ch=false;
    l.forEach(x=>{const c=coupons.find(y=>y.code===x.code);if(c&&!c.used&&x.canjeado_at){c.used=Date.parse(x.canjeado_at);ch=true}});
    if(ch)saveC();return ch}catch{return false}
}
screens.tarjeta=(f=>function(){f();syncCoupons().then(ch=>{if(ch&&location.hash==='#tarjeta')screens.tarjeta()});const o=$('#optin');const vs=$('#vs');if(vs)vs.onclick=()=>{filter='Con sellos'};
  const bs=$('#bsave');if(bs){
    const put=(d,m)=>{if(new Date(2024,m-1,d).getMonth()!==m-1){toast('Esa fecha no existe');return}store.set('bday',{d,m});ensureGifts();toast('Cumpleaños guardado');screens.tarjeta()};
    bs.onclick=()=>put(+$('#bd').value,+$('#bm').value);
    $('#btoday').onclick=()=>{const t=new Date();put(t.getDate(),t.getMonth()+1)};
    const bx=$('#bdel');if(bx)bx.onclick=()=>{store.set('bday',null);toast('Cumpleaños borrado');screens.tarjeta()}}
  if(o)o.onchange=()=>{store.set('optin',o.checked);toast(o.checked?'Avisos activados':'Avisos desactivados')}})(screens.tarjeta);

// Zona de comercios (demostración: los cambios duran hasta recargar la página)
let me=null, tab='cobrar';
const mkPanel=b=>{const [n,sales,visits]=b.stats;b.panel={n,sales,visits,saved:sales*b.discount/100,log:[],offers:b.offer?[{title:b.offer.title,status:'Publicada'}]:[]}};
BUSINESSES.forEach(mkPanel);
function merchant(){
  if(!me){
    if(sess){
      view.innerHTML=top('Zona de comercios','Entrando…')+'<div class="pad"><p class="muted">Comprobando tu comercio…</p></div>';
      rpc('mi_comercio',{},true).then(r=>{
        if(!r){view.innerHTML=top('Zona de comercios','Sin comercio asociado')+`<div class="pad"><div class="valid warn"><strong>Este correo no tiene comercio</strong>Si tu comercio ya está en Marchena 360, dinos con qué correo quieres entrar y lo vinculamos.</div><button class="btn line" id="out2">Entrar con otro correo</button></div>`;
          $('#out2').onclick=()=>{sess=null;store.set('sess',null);merchant()};return}
        me={id:r.id,name:r.name,discount:r.discount,tipo:r.tipo||'comercio',days:r.days||[],hours:r.hours||[],stats:[0,0,0],offer:null,sellos:r.sellos_n?{n:r.sellos_n,premio:r.sellos_premio||''}:null,cumple:r.cumple_regalo||null};mkPanel(me);real=true;tab=me.tipo==='cine'?'cartelera':'cobrar';merchant();
      },e=>{if(e==='sin_sesion'){sess=null;store.set('sess',null);return merchant()}
        view.innerHTML=top('Zona de comercios','Sin conexión')+`<div class="pad"><div class="valid warn"><strong>No se pudo comprobar</strong>Revisa la conexión e inténtalo de nuevo.</div><button class="btn" id="retry">Reintentar</button></div>`;$('#retry').onclick=merchant});
      return;
    }
    view.innerHTML=top('Zona de comercios','Cobra a socios y canjea cupones')+`<div class="pad stack">
    <form id="lf" class="stack" novalidate><label>Tu correo<input name="email" type="email" inputmode="email" autocomplete="email" placeholder="tucomercio@correo.com"></label>
    <p class="err" id="lerr" role="alert" hidden></p>
    <button class="btn" type="submit">Enviarme el enlace para entrar</button></form>
    <p class="muted">Sin contraseña: te mandamos un enlace al correo y al abrirlo entras. Funciona en el mismo móvil.</p>
    <a class="promo" href="#alta"><strong>¿Tu comercio aún no sale?</strong><span>Apúntalo en un minuto</span></a>
    <details class="demo-login"><summary>Probar la demostración con un comercio de ejemplo</summary>
      <label>Tu negocio<select id="who">${BUSINESSES.map(b=>`<option value="${b.id}">${b.name}</option>`).join('')}</select></label>
      <button class="btn line" id="enter">Entrar a la demostración</button>
      <p class="muted">La demostración no guarda nada real: sus cupones, avisos y cifras son de ejemplo.</p></details></div>`;
    $('#enter').onclick=()=>{me=BUSINESSES.find(b=>b.id===$('#who').value);real=false;tab='cobrar';merchant()};
    $('#lf').onsubmit=e=>{e.preventDefault();const em=e.target.email.value.trim().toLowerCase(),er=$('#lerr'),bt=e.target.querySelector('button');
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){er.textContent='Escribe un correo válido.';er.hidden=false;e.target.email.focus();return}
      er.hidden=true;bt.disabled=true;bt.textContent='Enviando…';
      pedirEnlace(em).then(()=>{view.innerHTML=top('Revisa tu correo','Te hemos enviado un enlace')+`<div class="pad stack"><div class="valid"><strong>Enlace enviado</strong>Mira la bandeja de ${esc(em)} (y el correo no deseado) y ábrelo en este mismo móvil.</div><button class="link" id="again">Usar otro correo</button></div>`;$('#again').onclick=merchant},
        m=>{bt.disabled=false;bt.textContent='Enviarme el enlace para entrar';
          er.textContent=m==='over_email_send_rate_limit'||m==='over_request_rate_limit'?'Se han pedido muchos enlaces. Espera unos minutos y prueba otra vez.':m==='red'?'Sin conexión. Inténtalo de nuevo.':'No hemos podido enviar el enlace. Inténtalo en unos minutos.';er.hidden=false})};
    return;
  }
  const p=me.panel, cine=real&&me.tipo==='cine';
  const TABS=real?(cine?[['cartelera','Cartelera'],['copiloto','Copiloto']]:[['cobrar','Cobrar'],['ofertas','Ofertas'],['flash','Última hora'],['horario','Horario'],['fidel','Fidelización'],['copiloto','Copiloto']]):[['cobrar','Cobrar'],['ofertas','Ofertas'],['flash','Última hora'],['fidel','Fidelización'],['avisos','Avisos'],['resumen','Resumen'],['copiloto','Copiloto']];
  view.innerHTML=top(me.name,cine?'Cartelera del cine':`Descuento a socios: ${me.discount} %`)+`<div class="pad">
  ${TABS.length>1?`<div class="tabs ${TABS.length<=2?'two':'six'}">${TABS.map(([k,v])=>`<button data-t="${k}" aria-pressed="${k===tab}">${v}</button>`).join('')}</div>`:''}
  <div id="panel" class="stack"></div><button class="link" id="out">Salir de ${me.name}</button></div>`;
  view.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;merchant()});
  $('#out').onclick=()=>{if(real){sess=null;store.set('sess',null);real=false}me=null;merchant()};
  const PAN=real?{cobrar,ofertas:rOfertas,flash:rFlash,horario:rHorario,fidel:fidelPanel,cartelera:rCartelera,copiloto:rCopiloto}:{cobrar,ofertas,flash:flashPanel,fidel:fidelPanel,avisos:avisosPanel,resumen,copiloto:rCopiloto};
  PAN[TABS.some(t=>t[0]===tab)?tab:TABS[0][0]]($('#panel'),p);
  if(real&&!cine)$('#panel').insertAdjacentHTML('afterend','<p class="muted">Avisos a socios y resumen llegarán cuando abramos el registro de socios.</p>');
}

const SB='https://uyrvosvnrxdhjymdwtya.supabase.co', SBKEY='sb_publishable_wIQ1JVUgH4nZe9F3xMW18g_5eKfxLu0';
let sess=store.get('sess',null), real=false;
const device=()=>{let d=store.get('device',null);if(!d){d=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2)+'0000000000');store.set('device',d)}return d};
async function token(){
  if(!sess) return null;
  if(sess.exp*1000-Date.now()<60000){
    try{const r=await fetch(`${SB}/auth/v1/token?grant_type=refresh_token`,{method:'POST',headers:{apikey:SBKEY,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:sess.rt}),signal:AbortSignal.timeout(8000)});
      if(!r.ok) throw 0; const j=await r.json(); sess={at:j.access_token,rt:j.refresh_token,exp:j.expires_at||Math.floor(Date.now()/1000)+j.expires_in}; store.set('sess',sess)}
    catch{sess=null;store.set('sess',null);return null}
  }
  return sess.at;
}
async function rpc(name,args,auth){
  const h={apikey:SBKEY,'Content-Type':'application/json'};
  if(auth){const t=await token();if(!t) throw 'sin_sesion';h.Authorization='Bearer '+t}
  let r;try{r=await fetch(`${SB}/rest/v1/rpc/${name}`,{method:'POST',headers:h,signal:AbortSignal.timeout(8000),body:JSON.stringify(args||{})})}catch{throw 'red'}
  if(!r.ok){const e=await r.json().catch(()=>({}));throw e.message||'error'}
  return r.json();
}
async function pedirEnlace(email){
  let r;try{r=await fetch(`${SB}/auth/v1/otp?redirect_to=${encodeURIComponent(location.origin+location.pathname)}`,{method:'POST',headers:{apikey:SBKEY,'Content-Type':'application/json'},body:JSON.stringify({email,create_user:true}),signal:AbortSignal.timeout(10000)})}catch{throw 'red'}
  if(!r.ok){const e=await r.json().catch(()=>({}));throw (e.error_code||e.msg||'error')}
}
// Vuelta desde el enlace del correo: la sesión llega en la parte # de la dirección
function recogerSesion(){
  const h=location.hash;if(!/access_token=|error_code=|error=/.test(h)) return;
  const q=new URLSearchParams(h.replace(/^#\/?/,''));
  history.replaceState(null,'',location.pathname+'#comercios');
  if(q.get('access_token')){sess={at:q.get('access_token'),rt:q.get('refresh_token'),exp:+q.get('expires_at')||Math.floor(Date.now()/1000)+(+q.get('expires_in')||3600)};store.set('sess',sess);toast('Has entrado')}
  else toast('El enlace ha caducado o ya se usó. Pide otro.');
}
const sbGet=t=>fetch(`${SB}/rest/v1/${t}`,{headers:{apikey:SBKEY},signal:AbortSignal.timeout(6000)}).then(r=>{if(!r.ok)throw 0;return r.json()});
function enviarAlta(o,tel){
  return fetch(`${SB}/rest/v1/rpc/enviar_solicitud`,{method:'POST',headers:{apikey:SBKEY,'Content-Type':'application/json'},signal:AbortSignal.timeout(8000),
    body:JSON.stringify({p:{...o,tel}})}).then(async r=>{if(!r.ok){const e=await r.json().catch(()=>({}));throw e.message||'error'}}).catch(e=>{throw typeof e==='string'?e:'error'});
}
function altaEnviada(o){
  view.innerHTML=top('Solicitud enviada','Gracias, '+esc((o.who||'').split(' ')[0]))+`<div class="pad">
  <div class="valid"><strong>Ya la tenemos</strong>${esc(o.name)} está en nuestra lista para revisar.</div>
  <section><h3>Qué pasa después</h3><ol class="steps"><li>Revisamos tu solicitud.</li><li>Te llamamos para confirmar los datos y el descuento.</li><li>Tu ficha sale en la app.</li></ol></section>
  <a class="btn line" href="#comercios">Volver a la zona de comercios</a></div>`;
}
function altaListo(o,tel,aviso){
  const line=(t,x)=>x&&String(x).trim()?`${t}: ${String(x).trim()}\n`:'';
  const text='Solicitud para Marchena 360\n'+line('Negocio',o.name)+line('Tipo',o.cat)+line('Qué ofrece',o.about)+line('Dirección',o.addr)+line('Horario',o.hours)+line('Contacto',o.who)+line('Teléfono',tel)+line('Correo',o.mail)+line('Descuento a socios',o.disc==='Otro'?o.disc2:o.disc)+line('Oferta de lanzamiento',o.offer);
  const enc=encodeURIComponent(text.trim());
  const send=CONTACTO.whatsapp?`<a class="btn" href="https://wa.me/${CONTACTO.whatsapp}?text=${enc}" target="_blank" rel="noopener">Enviar por WhatsApp</a>`
    :CONTACTO.email?`<a class="btn" href="mailto:${CONTACTO.email}?subject=${encodeURIComponent('Solicitud para Marchena 360')}&body=${enc}">Enviar por correo</a>`
    :`<button class="btn" id="share">Compartir solicitud</button>`;
  view.innerHTML=top('Solicitud preparada','Falta enviarla')+`<div class="pad"><a class="back-link" href="#alta" id="edit">‹ Editar los datos</a>
  <div class="valid ${aviso?'warn':''}"><strong>${aviso?'Falta un paso':'Casi está'}</strong>${aviso||'Envíala para que la revisemos.'}</div>
  <div class="sol" aria-label="Resumen de la solicitud">${esc(text.trim())}</div>
  ${send}<button class="btn line" id="copy">Copiar el texto</button>
  ${CONTACTO.whatsapp||CONTACTO.email?'':'<p class="muted">Demostración: en la versión real, la solicitud llega directamente a nuestro panel.</p>'}
  <section><h3>Qué pasa después</h3><ol class="steps"><li>Revisamos tu solicitud.</li><li>Te llamamos para confirmar los datos y el descuento.</li><li>Tu ficha sale en la app.</li></ol></section>
  <button class="link" id="again">Apuntar otro comercio</button></div>`;
  const copy=async()=>{try{await navigator.clipboard.writeText(text.trim());toast('Texto copiado')}catch{toast('No se pudo copiar. Selecciónalo y cópialo a mano.')}};
  $('#copy').onclick=copy;
  const sh=$('#share');if(sh)sh.onclick=async()=>{try{if(navigator.share)await navigator.share({title:'Solicitud para Marchena 360',text:text.trim()});else await copy()}catch{}};
  $('#edit').onclick=e=>{e.preventDefault();screens.alta()};
  $('#again').onclick=()=>{store.set('alta',{});screens.alta();toast('Formulario vacío')};
}
const CARD='MARCHENA-SOCIO-00001';
function qrSvg(text){const q=qrcode(0,'M');q.addData(text);q.make();return q.createSvgTag({cellSize:4,margin:0,scalable:true})}
function cobrar(el,p){
  let stream=null,alive=true;
  const stop=()=>{alive=false;if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}};
  const home=()=>{stop();el.innerHTML=`<button class="scanner" id="scan"><span class="frame"></span>Escanear tarjeta del socio</button>
    ${real?'':'<button class="link" id="fake">No tengo cámara: simular lectura</button>'}
    <section class="stack"><h3>¿Viene con un cupón?</h3><label>Código del cupón<input id="cc" placeholder="ARR-7KQ2" autocapitalize="characters" autocomplete="off" spellcheck="false"></label><button class="btn line" id="cgo">Canjear cupón</button></section>`;
    $('#scan').onclick=camera;if($('#fake'))$('#fake').onclick=()=>found(CARD);
    const go=()=>redeem($('#cc').value);$('#cgo').onclick=go;$('#cc').onkeydown=e=>{if(e.key==='Enter')go()}};
  const bad=msg=>{stop();el.innerHTML=`<div class="valid warn"><strong>No se puede canjear</strong>${esc(msg)}</div><button class="btn" id="back">Volver</button>`;$('#back').onclick=home};
  const redeem=async raw=>{
    stop();
    const code=String(raw||'').trim().toUpperCase().replace(/^MARCHENA-CUPON-/,'');
    if(!code){toast('Escribe el código del cupón');return}
    if(real){
      el.innerHTML='<p class="muted">Comprobando el cupón…</p>';
      let r;try{r=await rpc('canjear_cupon',{p_code:code,p_solo_ver:true},true)}catch(e){return bad(e==='sin_sesion'?'Tu sesión ha caducado. Sal y vuelve a entrar.':'No se pudo comprobar el cupón. Revisa la conexión.')}
      if(r.estado==='no_existe') return bad('No encontramos ese cupón. Revisa el código.');
      if(r.estado==='otro_comercio') return bad('Ese cupón no es de tu comercio.');
      if(r.estado==='usado') return bad('Ya se usó el '+when(Date.parse(r.cuando))+'.');
      if(r.estado==='caducado') return bad('Caducó el '+day(r.hasta,{day:'numeric',month:'long'})+'.');
      el.innerHTML=`<div class="valid"><strong>Cupón válido</strong>${esc(r.titulo)}</div><p class="muted">Hasta el ${day(r.hasta,{day:'numeric',month:'long'})}. Al canjearlo dejará de valer.</p>
        <button class="btn" id="ok">Canjear cupón</button><button class="link" id="back">Cancelar</button>`;
      $('#back').onclick=home;
      $('#ok').onclick=async()=>{$('#ok').disabled=true;try{const x=await rpc('canjear_cupon',{p_code:code},true);if(x.estado==='canjeado'){toast('Cupón canjeado');home()}else bad(x.estado==='usado'?'Alguien acaba de canjearlo.':'No se pudo canjear.')}catch{bad('No se pudo canjear. Revisa la conexión y comprueba el cupón otra vez.')}};
      return;
    }
    const c=coupons.find(x=>x.code===code);
    if(!c) return bad('No encontramos ese cupón. Revisa el código.');
    if(c.biz!==me.id) return bad('Ese cupón es de '+bizName(c.biz)+', no de tu comercio.');
    if(c.used) return bad('Ya se usó el '+when(c.used)+'.');
    if(c.until<today()) return bad('Caducó el '+day(c.until,{day:'numeric',month:'long'})+'.');
    el.innerHTML=`<div class="valid"><strong>Cupón válido</strong>${esc(c.title)}</div><p class="muted">Hasta el ${day(c.until,{day:'numeric',month:'long'})}. Al canjearlo dejará de valer.</p>
      <button class="btn" id="ok">Canjear cupón</button><button class="link" id="back">Cancelar</button>`;
    $('#back').onclick=home;
    $('#ok').onclick=()=>{c.used=Date.now();saveC();track(me.id,'credm');if(c.kind==='cumple')track(me.id,'cumple');toast('Cupón canjeado');home()};
  };
  const paintStamp=()=>{const el2=$('#stp');if(!el2)return;const n=me.sellos.n,c=SL[me.id]||0,done=SD[me.id]===today();
    el2.innerHTML=`<h3>Tarjeta de sellos</h3>${stampsHtml(n,c)}<p class="muted">Lleva ${c} de ${n}. Premio: ${esc(me.sellos.premio.toLowerCase())}.</p><button class="btn line" id="stamp" ${done?'disabled':''}>${done?'Hoy ya tiene sello':'Poner sello'}</button>`;
    $('#stamp').onclick=()=>{SL[me.id]=(SL[me.id]||0)+1;SD[me.id]=today();track(me.id,'sello');
      if(SL[me.id]>=n){SL[me.id]=0;coupons.unshift({code:newCode(me),biz:me.id,title:'Premio de la tarjeta de sellos: '+me.sellos.premio,until:isoOf(new Date(Date.now()+60*864e5)),kind:'sellos'});saveC();track(me.id,'premio');toast('Tarjeta completa. El premio está en los cupones del socio')}
      else toast('Sello puesto');
      saveSL();paintStamp()};
  };
  const found=txt=>{
    stop();
    if(/^MARCHENA-CUPON-/.test(txt||'')) return redeem(txt);
    const m=/^MARCHENA-SOCIO-(\d{5})$/.exec(txt||'');
    if(!m){toast('Ese código no es de una tarjeta de socio');home();return}
    const name=m[1]==='00001'?'Marta García':'Socio';
    el.innerHTML=`<div class="valid"><strong>Socio válido</strong>${name}, n.º ${m[1]}</div>
      <label>Importe de la compra en euros<input id="amt" inputmode="decimal" placeholder="20,00" autocomplete="off"></label>
      <div class="total"><span id="det">Escribe el importe</span><strong id="tot">${eur(0)}</strong></div>
      <button class="btn" id="done" disabled>Confirmar cobro</button><p class="muted">El pago se hace en tu caja, como siempre.</p>${!real&&me.sellos?'<section class="stack" id="stp"></section>':''}`;
    paintStamp();
    let a=0;
    $('#amt').oninput=e=>{a=parseFloat(e.target.value.replace(',','.'))||0;const ok=a>0;$('#done').disabled=!ok;
      $('#tot').textContent=eur(ok?a*(1-me.discount/100):0);$('#det').textContent=ok?`${eur(a)} menos el ${me.discount} %. Cobra:`:'Escribe el importe'};
    $('#done').onclick=()=>{const d=a*me.discount/100;p.n++;p.sales+=a;p.saved+=d;p.log.unshift({a,d,at:new Date()});toast('Cobro registrado');home()};
  };
  async function camera(){
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){toast('Este navegador no deja usar la cámara');return}
    alive=true;
    el.innerHTML=`<div class="cam"><video id="vid" playsinline muted></video><span class="aim"></span></div>
      <p class="muted" id="hint">Apunta al código de la tarjeta de socio.</p><button class="link" id="cancel">Cancelar</button>`;
    $('#cancel').onclick=home;
    try{
      stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false});
    }catch(e){
      el.innerHTML=`<div class="valid warn"><strong>No se pudo abrir la cámara</strong>${e&&e.name==='NotAllowedError'?'Has denegado el permiso. Actívalo en los ajustes del navegador y vuelve a intentarlo.':'Este dispositivo no tiene cámara disponible.'}</div>
        <button class="btn" id="retry">Reintentar</button><button class="link" id="fake">Simular lectura de la demo</button>`;
      $('#retry').onclick=camera;$('#fake').onclick=()=>found(CARD);return;
    }
    const v=$('#vid');v.srcObject=stream;await v.play().catch(()=>{});
    const det=('BarcodeDetector' in window)?new BarcodeDetector({formats:['qr_code']}):null;
    const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
    const tick=async()=>{
      if(!alive||!el.isConnected||tab!=='cobrar'){stop();return}
      if(v.videoWidth){
        let txt=null;
        try{
          if(det){const r=await det.detect(v);if(r[0])txt=r[0].rawValue}
          else if(window.jsQR){const w=Math.min(640,v.videoWidth),h=Math.round(w*v.videoHeight/v.videoWidth);cv.width=w;cv.height=h;cx.drawImage(v,0,0,w,h);const r=jsQR(cx.getImageData(0,0,w,h).data,w,h);if(r)txt=r.data}
        }catch(e){}
        if(txt){found(txt);return}
      }
      setTimeout(tick,det?120:180);
    };
    tick();
  }
  home();
  window.addEventListener('hashchange',stop,{once:true});
}
function ofertas(el,p){
  el.innerHTML=`<ul class="plain">${p.offers.map((o,i)=>`<li><span><strong>${esc(o.title)}</strong><br><small class="${o.status==='Publicada'?'ok':'wait'}">${o.status}</small></span><button class="link" data-del="${i}">Retirar</button></li>`).join('')||'<li class="empty">No tienes ofertas. Escribe la primera aquí abajo.</li>'}</ul>
  <h3>Nueva oferta</h3><label>Título<input id="t" maxlength="40" placeholder="Desayuno completo a 3 €"></label>
  <label>Condiciones<input id="d" maxlength="120" placeholder="De lunes a viernes hasta las 11"></label>
  <label>Válida hasta<input id="h" type="date" value="2026-12-31"></label>
  <div class="ticket"><strong id="pt"></strong><p id="pd"></p><small>${me.name}</small></div>
  <button class="btn" id="send">Enviar para revisión</button><p class="muted">La publicamos cuando la revisemos, con el mismo diseño que las demás.</p>`;
  const prev=()=>{$('#pt').textContent=$('#t').value||'Así se verá el título';$('#pd').textContent=$('#d').value||'Y aquí las condiciones.'};
  $('#t').oninput=$('#d').oninput=prev;prev();
  el.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{p.offers.splice(+b.dataset.del,1);ofertas(el,p);toast('Oferta retirada')});
  $('#send').onclick=()=>{const t=$('#t').value.trim();if(!t){toast('Escribe un título para la oferta');$('#t').focus();return}p.offers.push({title:t,status:'Pendiente de revisión'});ofertas(el,p);toast('Enviada para revisión')};
}
function flashPanel(el){
  const day0=new Date().setHours(0,0,0,0), nToday=FL.filter(f=>f.biz===me.id&&f.at>=day0).length, left=Math.max(0,3-nToday), mine=flashAll().filter(f=>f.biz===me.id);
  el.innerHTML=`<p class="muted">Para lo que te sobra hoy: pan, fruta, tapas. Sale en Hoy y en tu ficha hasta que acabe el tiempo.</p>
  <label>Qué ofreces<input id="ft" maxlength="50" placeholder="Bollería del día a mitad de precio" ${left?'':'disabled'}></label>
  <label>Precio o descuento<input id="fp" maxlength="20" placeholder="-50 % o 2 €" ${left?'':'disabled'}></label>
  <label>Hasta cuándo<select id="fd" ${left?'':'disabled'}><option value="close">Hasta el cierre</option><option value="2">2 horas</option><option value="4">4 horas</option></select></label>
  <div class="flashbox"><b class="price" id="fpp">Precio</b><div><small>Última hora</small><strong id="fpt"></strong><span class="left">Mientras queden</span></div></div>
  <button class="btn" id="fgo" ${left?'':'disabled'}>Publicar ahora</button>
  <p class="muted">${left?`Puedes publicar ${left} más hoy.`:'Ya has publicado 3 hoy. Mañana podrás más.'}</p>
  <h3>Activas ahora</h3><ul class="plain">${mine.map(f=>`<li><span><strong>${esc(f.title)}</strong><br><small class="muted">${esc(f.price)}, hasta las ${hm(f.until)}</small></span><button class="link" data-fdel="${f.id}">Retirar</button></li>`).join('')||'<li class="empty">No tienes ninguna activa.</li>'}</ul>`;
  const prev=()=>{$('#fpt').textContent=$('#ft').value||'Así se verá tu oferta';$('#fpp').textContent=$('#fp').value||'Precio'};
  $('#ft').oninput=$('#fp').oninput=prev;prev();
  el.querySelectorAll('[data-fdel]').forEach(b=>b.onclick=()=>{const id=b.dataset.fdel,i=FL.findIndex(f=>f.id===id);if(i>=0){FL.splice(i,1);saveFL()}else{const j=SEED_FLASH.findIndex(f=>f.id===id);if(j>=0)SEED_FLASH.splice(j,1)}toast('Retirada');flashPanel(el)});
  $('#fgo').onclick=()=>{const t=$('#ft').value.trim(),pr=$('#fp').value.trim();
    if(t.length<4){toast('Escribe qué ofreces');$('#ft').focus();return}
    if(!pr){toast('Escribe el precio o el descuento');$('#fp').focus();return}
    const v=$('#fd').value;let until;
    if(v==='close'){const L=Math.min(Math.max(...me.hours.map(h=>h[1])),23.98),d=new Date();d.setHours(Math.floor(L),Math.round((L%1)*60),0,0);until=d.getTime()<=Date.now()+36e5?Date.now()+2*36e5:d.getTime()}
    else until=Date.now()+(+v)*36e5;
    FL.unshift({id:'u'+Date.now(),biz:me.id,title:t,price:pr,until,at:Date.now()});saveFL();track(me.id,'flash');toast('Publicada');flashPanel(el)};
}
function fidelPanel(el){
  const s=me.sellos,c=me.cumple;
  el.innerHTML=`<section class="stack"><label class="check"><input type="checkbox" id="son" ${s?'checked':''}> Tarjeta de sellos</label>
    <p class="muted">Cada visita con la tarjeta de socio suma un sello, uno al día. Al completarla, el socio recibe el premio que elijas.</p>
    <div class="stack" id="sbox" ${s?'':'hidden'}><label>Sellos para el premio<select id="sn">${[5,6,8,10,12].map(n=>`<option ${s&&s.n===n?'selected':''}>${n}</option>`).join('')}</select></label>
    <label>Premio<input id="sp" maxlength="60" value="${esc(s?s.premio:'')}" placeholder="Un café gratis"></label></div></section>
  <section class="stack"><label class="check"><input type="checkbox" id="con" ${c?'checked':''}> Regalo de cumpleaños</label>
    <p class="muted">Se ofrece al socio la semana de su cumpleaños. Tú decides qué regalas. No ves su fecha de nacimiento.</p>
    <div class="stack" id="cbox" ${c?'':'hidden'}><label>Regalo<input id="cp" maxlength="60" value="${esc(c||'')}" placeholder="Un café de regalo"></label></div></section>
  <button class="btn" id="fsave">Guardar cambios</button>`;
  $('#son').onchange=e=>{$('#sbox').hidden=!e.target.checked};$('#con').onchange=e=>{$('#cbox').hidden=!e.target.checked};
  $('#fsave').onclick=()=>{
    if($('#son').checked&&!$('#sp').value.trim()){toast('Escribe el premio de la tarjeta de sellos');$('#sp').focus();return}
    if($('#con').checked&&!$('#cp').value.trim()){toast('Escribe el regalo de cumpleaños');$('#cp').focus();return}
    const ns=$('#son').checked?{n:+$('#sn').value,premio:$('#sp').value.trim()}:null, nc=$('#con').checked?$('#cp').value.trim():null;
    if(real){act('guardar_fidelizacion',{p_sellos_n:ns?ns.n:null,p_premio:ns?ns.premio:null,p_cumple:nc},'Guardado',()=>{me.sellos=ns;me.cumple=nc;fidelPanel(el)});return}
    me.sellos=ns;me.cumple=nc;
    toast('Guardado');fidelPanel(el)};
  if(real)el.insertAdjacentHTML('beforeend','<p class="muted">Ya queda guardado. Empezará a funcionar cuando abramos el registro de socios.</p>');
}
function avisosPanel(el,p){
  const week=Date.now()-7*864e5, sent=avisos.filter(a=>a.biz===me.id&&a.at>week).length, left=Math.max(0,2-sent), reach=Math.round(p.visits*.8/10)*10;
  el.innerHTML=`<label>Mensaje para tus socios<textarea id="am" rows="3" maxlength="80" placeholder="Hoy, croquetas caseras a 1 €" ${left?'':'disabled'}></textarea></label><small class="muted" id="cnt">80 caracteres</small>
  <div class="push-prev"><b>${esc(me.name)}</b><span id="apv">Así lo verá el socio en su móvil.</span></div>
  <p class="muted">Llegará a unos ${reach} socios (cifra de ejemplo). ${left?`Te queda${left>1?'n':''} ${left} aviso${left>1?'s':''} esta semana.`:'Has enviado 2 avisos esta semana. Podrás enviar otro en unos días.'}</p>
  <button class="btn" id="asend" ${left?'':'disabled'}>Enviar aviso a los socios</button>
  <h3>Enviados</h3><ul class="plain">${avisos.filter(a=>a.biz===me.id).map(a=>`<li><span>${esc(a.text)}<br><small class="muted">${when(a.at)}</small></span></li>`).join('')||'<li class="empty">Aún no has enviado ningún aviso.</li>'}</ul>`;
  const am=$('#am');
  am.oninput=()=>{$('#cnt').textContent=(80-am.value.length)+' caracteres';$('#apv').textContent=am.value||'Así lo verá el socio en su móvil.'};
  $('#asend').onclick=()=>{const text=am.value.trim();if(text.length<5){toast('Escribe el mensaje del aviso');am.focus();return}
    const a={biz:me.id,text,at:Date.now()};avisos.unshift(a);saveA();track(me.id,'aviso');toast('Aviso enviado');avisosPanel(el,p);setTimeout(()=>push(a),900)};
}
function resumen(el,p){
  const weeks=[.18,.22,.27,.33].map(x=>Math.round(p.n*x)), max=Math.max(...weeks);
  el.innerHTML=`<div class="figures"><p><b>${p.n}</b>socios atendidos</p><p><b>${eur(p.sales)}</b>en sus compras</p><p><b>${eur(p.saved)}</b>descontado</p><p><b>${p.visits+evc(me.id,'visit')}</b>visitas a tu ficha</p></div>
  <h3>Qué hace la gente en tu ficha</h3><div class="figures three"><p><b>${stat(me,'call')}</b>llamadas</p><p><b>${stat(me,'wa')}</b>WhatsApp</p><p><b>${stat(me,'maps')}</b>cómo llegar</p></div>
  <h3>Cupones</h3><div class="figures"><p><b>${stat(me,'cget')}</b>conseguidos</p><p><b>${stat(me,'credm')}</b>canjeados (${Math.round(stat(me,'credm')/Math.max(1,stat(me,'cget'))*100)} %)</p></div>
  <h3>Fidelización</h3><div class="figures three"><p><b>${evc(me.id,'sello')}</b>sellos puestos</p><p><b>${evc(me.id,'premio')}</b>premios</p><p><b>${evc(me.id,'cumple')}</b>regalos de cumpleaños</p></div>
  <h3>Socios atendidos por semana</h3><div class="bars">${weeks.map((w,i)=>`<div><b>${w}</b><i style="height:${w/max*90}px"></i><span>Sem. ${i+1}</span></div>`).join('')}</div>
  <h3>Últimos cobros</h3><ul class="plain">${p.log.map(l=>`<li><span>Marta García, ${l.at.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}</span><b>${eur(l.a-l.d)}</b></li>`).join('')||'<li class="empty">Aquí aparecerán los cobros que hagas.</li>'}</ul>
  <p class="muted">Cifras de ejemplo, más lo que hagas en esta demostración.</p><button class="link" id="rst">Borrar los datos de la demostración</button>`;
  $('#rst').onclick=()=>{coupons.length=0;avisos.length=0;Object.keys(SL).forEach(k=>delete SL[k]);SL.arriate=6;Object.keys(SD).forEach(k=>delete SD[k]);FL.length=0;saveSL();saveFL();store.set('bday',null);Object.keys(EV).forEach(k=>delete EV[k]);saveC();saveA();store.set('ev',EV);toast('Demostración reiniciada');merchant()};
}

// Paneles reales del comercio (guardan en Supabase)
const ERR={titulo_invalido:'El título es demasiado corto o demasiado largo.',texto_largo:'Algún texto es demasiado largo.',fecha_invalida:'Elige una fecha entre hoy y dentro de seis meses.',demasiadas_ofertas:'Ya tienes 3 ofertas. Retira una para añadir otra.',precio_invalido:'Escribe el precio o el descuento (máximo 20 caracteres).',hora_invalida:'El fin debe estar entre 10 minutos y 14 horas desde ahora.',limite_diario:'Ya has publicado 3 hoy. Mañana podrás más.',dias_invalidos:'Revisa los días.',horas_invalidas:'Revisa las horas: en orden, sin solaparse y con formato 18:30.',sellos_invalidos:'Elige entre 3 y 20 sellos y escribe el premio.',duracion_invalida:'La duración debe estar entre 20 y 400 minutos.',no_existe:'Ya no existe.',red:'Sin conexión. Inténtalo de nuevo.',sin_comercio:'Esta cuenta no tiene comercio.'};
function act(name,args,okMsg,after){
  return rpc(name,args,true).then(r=>{if(okMsg)toast(okMsg);after&&after(r);return true},e=>{
    if(e==='sin_sesion'){sess=null;store.set('sess',null);real=false;me=null;toast('Tu sesión ha caducado. Vuelve a entrar.');return merchant()}
    toast(ERR[e]||'No se pudo guardar. Inténtalo de nuevo.');return false});
}
const loading=el=>{el.innerHTML='<p class="muted">Cargando…</p>'};
const failed=(el,again)=>{el.innerHTML='<div class="valid warn"><strong>No se pudo cargar</strong>Revisa la conexión.</div><button class="btn line" id="again">Reintentar</button>';$('#again').onclick=again};
function rOfertas(el){
  loading(el);
  rpc('mis_ofertas',{},true).then(l=>{
    const vivas=l.filter(o=>!o.until||o.until>=today());
    el.innerHTML=`<ul class="plain">${vivas.map(o=>`<li><span><strong>${esc(o.title)}</strong><br><small class="${o.estado==='publicada'?'ok':'wait'}">${o.estado==='publicada'?'Publicada':'Pendiente de revisión'}, hasta el ${day(o.until,{day:'numeric',month:'long'})}</small></span><button class="link" data-del="${o.id}">Retirar</button></li>`).join('')||'<li class="empty">No tienes ofertas. Escribe la primera aquí abajo.</li>'}</ul>
    <h3>Nueva oferta</h3><label>Título<input id="t" maxlength="80" placeholder="Desayuno completo a 3 €"></label>
    <label>Condiciones<input id="d" maxlength="200" placeholder="De lunes a viernes hasta las 11"></label>
    <label>Válida hasta<input id="h" type="date" min="${today()}" value="${isoOf(new Date(Date.now()+14*864e5))}"></label>
    <div class="ticket"><strong id="pt"></strong><p id="pd"></p><small>${esc(me.name)}</small></div>
    <button class="btn" id="send">Enviar para revisión</button><p class="muted">Puedes tener hasta 3 ofertas a la vez. Las publicamos cuando las revisemos, con el mismo diseño que las demás.</p>`;
    const prev=()=>{$('#pt').textContent=$('#t').value||'Así se verá el título';$('#pd').textContent=$('#d').value||'Y aquí las condiciones.'};
    $('#t').oninput=$('#d').oninput=prev;prev();
    el.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>act('retirar_oferta',{p_id:b.dataset.del},'Oferta retirada',()=>rOfertas(el)));
    $('#send').onclick=()=>{const t=$('#t').value.trim();if(t.length<4){toast('Escribe un título para la oferta');$('#t').focus();return}
      if(!$('#h').value){toast('Elige hasta cuándo vale');return}
      $('#send').disabled=true;act('proponer_oferta',{p_title:t,p_text:$('#d').value.trim(),p_until:$('#h').value},null,r=>{toast(r&&r.estado==='publicada'?'Oferta publicada':'Enviada para revisión');rOfertas(el)}).then(ok=>{if(!ok&&$('#send'))$('#send').disabled=false})};
  },()=>failed(el,()=>rOfertas(el)));
}
function rFlash(el){
  loading(el);
  rpc('mis_ultima_hora',{},true).then(r=>{
    const left3=Math.max(0,3-r.hoy);
    el.innerHTML=`<p class="muted">Para lo que te sobra hoy: pan, fruta, tapas. Sale en Hoy y en tu ficha hasta que acabe el tiempo.</p>
    <label>Qué ofreces<input id="ft" maxlength="50" placeholder="Bollería del día a mitad de precio" ${left3?'':'disabled'}></label>
    <label>Precio o descuento<input id="fp" maxlength="20" placeholder="-50 % o 2 €" ${left3?'':'disabled'}></label>
    <label>Hasta cuándo<select id="fd" ${left3?'':'disabled'}><option value="1">1 hora</option><option value="2" selected>2 horas</option><option value="4">4 horas</option><option value="8">8 horas</option></select></label>
    <div class="flashbox"><b class="price" id="fpp">Precio</b><div><small>Última hora</small><strong id="fpt"></strong><span class="left">Mientras queden</span></div></div>
    <button class="btn" id="fgo" ${left3?'':'disabled'}>Publicar ahora</button>
    <p class="muted">${left3?`Puedes publicar ${left3} más hoy.`:'Ya has publicado 3 hoy. Mañana podrás más.'}</p>
    <h3>Activas ahora</h3><ul class="plain">${r.activas.map(f=>`<li><span><strong>${esc(f.title)}</strong><br><small class="muted">${esc(f.price)}, hasta las ${hm(f.until)}</small></span><button class="link" data-fdel="${f.id}">Retirar</button></li>`).join('')||'<li class="empty">No tienes ninguna activa.</li>'}</ul>`;
    const prev=()=>{$('#fpt').textContent=$('#ft').value||'Así se verá tu oferta';$('#fpp').textContent=$('#fp').value||'Precio'};
    $('#ft').oninput=$('#fp').oninput=prev;prev();
    el.querySelectorAll('[data-fdel]').forEach(b=>b.onclick=()=>act('retirar_ultima_hora',{p_id:b.dataset.fdel},'Retirada',()=>{const i=SEED_FLASH.findIndex(f=>f.id===b.dataset.fdel);if(i>=0)SEED_FLASH.splice(i,1);rFlash(el)}));
    $('#fgo').onclick=()=>{const t=$('#ft').value.trim(),pr=$('#fp').value.trim();
      if(t.length<4){toast('Escribe qué ofreces');$('#ft').focus();return}
      if(!pr){toast('Escribe el precio o el descuento');$('#fp').focus();return}
      $('#fgo').disabled=true;
      act('publicar_ultima_hora',{p_title:t,p_price:pr,p_hasta:new Date(Date.now()+(+$('#fd').value)*36e5).toISOString()},'Publicada',id=>{SEED_FLASH.push({id,biz:me.id,title:t,price:pr,until:Date.now()+(+$('#fd').value)*36e5});rFlash(el)}).then(ok=>{if(!ok&&$('#fgo'))$('#fgo').disabled=false})};
  },()=>failed(el,()=>rFlash(el)));
}
const toT=x=>String(Math.floor(x)).padStart(2,'0')+':'+String(Math.round((x%1)*60)).padStart(2,'0');
const fromT=v=>{const m=/^(\d{1,2}):(\d{2})$/.exec(v||'');return m?(+m[1])+(+m[2])/60:null};
function rHorario(el){
  const H=me.hours||[], D=me.days||[], NAMES=[[1,'Lun'],[2,'Mar'],[3,'Mié'],[4,'Jue'],[5,'Vie'],[6,'Sáb'],[0,'Dom']];
  el.innerHTML=`<p class="muted">Marca los días que abres y tu horario. Se ve en tu ficha y en el estado “Abierto ahora”.</p>
  <div class="daychips">${NAMES.map(([n,l])=>`<label class="chk"><input type="checkbox" data-d="${n}" ${D.includes(n)?'checked':''}><span>${l}</span></label>`).join('')}</div>
  <h3>Mañana</h3><div class="two"><label>Abre<input type="time" id="a1" value="${H[0]?toT(H[0][0]):''}"></label><label>Cierra<input type="time" id="z1" value="${H[0]?toT(H[0][1]):''}"></label></div>
  <h3>Tarde (si cierras al mediodía)</h3><div class="two"><label>Abre<input type="time" id="a2" value="${H[1]?toT(H[1][0]):''}"></label><label>Cierra<input type="time" id="z2" value="${H[1]?toT(H[1][1]):''}"></label></div>
  <p class="muted">Si abres de corrido, deja la tarde vacía. Cierras pasada la medianoche: pon como hora de cierre 23:59.</p>
  <button class="btn" id="hs">Guardar horario</button>`;
  $('#hs').onclick=()=>{
    const days=[...el.querySelectorAll('[data-d]:checked')].map(c=>+c.dataset.d), hours=[];
    for(const k of ['1','2']){const a=$('#a'+k).value,z=$('#z'+k).value;if(!a&&!z)continue;const x=fromT(a),y=fromT(z);if(x===null||y===null||x>=y){toast('Revisa las horas de '+(k==='1'?'la mañana':'la tarde'));return}hours.push([x,y])}
    if(days.length&&!hours.length){toast('Escribe al menos un horario');return}
    for(let i=1;i<hours.length;i++)if(hours[i][0]<hours[i-1][1]){toast('La tarde empieza antes de que acabe la mañana');return}
    act('guardar_horario',{p_days:days,p_hours:hours},'Horario guardado',()=>{me.days=days;me.hours=hours;const b=BUSINESSES.find(x=>x.id===me.id);if(b){b.days=days;b.hours=hours}})};
}
const DAYS7=[[1,'Lunes'],[2,'Martes'],[3,'Miércoles'],[4,'Jueves'],[5,'Viernes'],[6,'Sábado'],[0,'Domingo']];
function rCartelera(el,_p,edit){
  loading(el);
  sbGet('peliculas?select=*&negocio_id=eq.cine&order=title').then(list=>{
    if(edit!==undefined){
      const f=edit==='new'?{times:{}}:list.find(x=>x.id===edit)||{times:{}};
      el.innerHTML=`<h3>${edit==='new'?'Nueva película':esc(f.title)}</h3>
      <label>Título<input id="ct" maxlength="60" value="${esc(f.title||'')}"></label>
      <div class="two"><label>Género<input id="cg" maxlength="30" value="${esc(f.genre||'')}" placeholder="Comedia"></label><label>Edad<input id="ca" maxlength="30" value="${esc(f.age||'')}" placeholder="+12"></label></div>
      <label>Duración en minutos<input id="cm" inputmode="numeric" value="${f.min||''}" placeholder="105"></label>
      <label>Sinopsis breve<textarea id="cs" rows="3" maxlength="300">${esc(f.about||'')}</textarea></label>
      <h3>Sesiones de la semana</h3><p class="muted">Escribe las horas separadas por comas, por ejemplo 18:00, 20:30. Deja vacío el día sin sesión.</p>
      ${DAYS7.map(([n,l])=>`<label>${l}<input data-day="${n}" value="${esc(((f.times||{})[n]||[]).join(', '))}" placeholder="18:00, 20:30"></label>`).join('')}
      <button class="btn" id="cs1">Guardar película</button><button class="link" id="cc">Cancelar</button>`;
      $('#cc').onclick=()=>rCartelera(el);
      $('#cs1').onclick=()=>{
        const times={};let bad=false;
        el.querySelectorAll('[data-day]').forEach(i=>{const hs=i.value.split(/[\s,;]+/).filter(Boolean).map(v=>{const m=/^(\d{1,2})[:.](\d{2})$/.exec(v);return m&&+m[1]<24&&+m[2]<60?String(+m[1]).padStart(2,'0')+':'+m[2]:(bad=true,null)});if(hs.length)times[i.dataset.day]=hs});
        if(bad){toast('Hay una hora mal escrita. Usa el formato 18:30');return}
        if($('#ct').value.trim().length<2){toast('Escribe el título');$('#ct').focus();return}
        if(!Object.keys(times).length){toast('Añade al menos una sesión');return}
        const o={title:$('#ct').value.trim(),genre:$('#cg').value.trim(),age:$('#ca').value.trim(),min:+$('#cm').value,about:$('#cs').value.trim(),times};
        if(edit!=='new')o.id=edit;
        $('#cs1').disabled=true;
        act('guardar_pelicula',{p:o},'Película guardada',()=>{refreshFilms();rCartelera(el)}).then(ok=>{if(!ok&&$('#cs1'))$('#cs1').disabled=false})};
      return;
    }
    el.innerHTML=`<p class="muted">Aquí cambias la cartelera cada semana. Los cambios se ven al momento en la app.</p>
    <ul class="plain">${list.map(f=>`<li><span><strong>${esc(f.title)}</strong><br><small class="muted">${Object.values(f.times||{}).reduce((a,b)=>a+b.length,0)} sesiones a la semana</small></span><span><button class="link" data-e="${esc(f.id)}">Editar</button> <button class="link" data-r="${esc(f.id)}">Retirar</button></span></li>`).join('')||'<li class="empty">No hay películas en cartelera.</li>'}</ul>
    <button class="btn" id="cn">Añadir película</button>`;
    $('#cn').onclick=()=>rCartelera(el,null,'new');
    el.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>rCartelera(el,null,b.dataset.e));
    el.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{if(confirm('¿Quitar esta película de la cartelera?'))act('retirar_pelicula',{p_id:b.dataset.r},'Película retirada',()=>{refreshFilms();rCartelera(el)})});
  },()=>failed(el,()=>rCartelera(el)));
}
function refreshFilms(){sbGet('peliculas?select=*').then(pe=>{FILMS.splice(0,FILMS.length,...pe.map(f=>({id:f.id,title:f.title,genre:f.genre,age:f.age,min:f.min,about:f.about,times:f.times})))}).catch(()=>{})}

/* ===== Copiloto: escribe lo que quieres y lo prepara para que lo confirmes (sin IA, todo en el móvil) ===== */
const COPTIPO={ultima_hora:'Última hora',oferta:'Oferta',horario:'Horario',fidelizacion:'Sellos y cumpleaños',pelicula:'Película',retirar:'Quitar'};
async function copContexto(){
  const cine=real&&me.tipo==='cine', d=new Date(), hs=me.hours||[];
  const c={tipo:cine?'cine':'comercio',hoy:today(),ahora:Date.now(),dias:me.days||[],horas:hs,sellos:me.sellos||null,cumple:me.cumple||null,ofertas:[],flash:[],films:[],
    cierreHoy:(me.days||[]).includes(d.getDay())&&hs.length?Math.min(Math.max(...hs.map(h=>h[1])),23.98):null};
  try{
    if(!real){const p=me.panel;c.ofertas=(p?p.offers:[]).map((o,i)=>({id:i,title:o.title}));c.flash=flashAll().filter(f=>f.biz===me.id).map(f=>({id:f.id,title:f.title}))}
    else if(cine)c.films=await sbGet('peliculas?select=*&negocio_id=eq.cine&order=title');
    else{const [o,f]=await Promise.all([rpc('mis_ofertas',{},true),rpc('mis_ultima_hora',{},true)]);c.ofertas=o.filter(x=>!x.until||x.until>=today()).map(x=>({id:x.id,title:x.title}));c.flash=(f.activas||[]).map(x=>({id:x.id,title:x.title}))}
  }catch(e){if(e==='sin_sesion'){sess=null;store.set('sess',null);real=false;me=null;toast('Tu sesión ha caducado. Vuelve a entrar.');merchant();throw e}}
  return c;
}
const finTxt=h=>{const v=+h;if(!(v>0))return '';return 'Termina a las '+hm(Date.now()+v*36e5)};
function copFields(a){
  const v=x=>esc(x==null?'':x);
  if(a.tipo==='ultima_hora')return `<label>Qué ofreces<input data-f="t" maxlength="50" value="${v(a.titulo)}" placeholder="Bollería del día"></label>
    <div class="two"><label>Precio o descuento<input data-f="p" maxlength="20" value="${v(a.precio)}" placeholder="-50 % o 2 €"></label><label>Horas que dura<input data-f="h" type="number" inputmode="decimal" min="0.25" max="14" step="0.25" value="${a.horas}"></label></div><small class="muted" data-f="fin">${finTxt(a.horas)}</small>`;
  if(a.tipo==='oferta')return `<label>Título<input data-f="t" maxlength="80" value="${v(a.titulo)}" placeholder="2x1 en desayunos"></label>
    <label>Condiciones<input data-f="d" maxlength="200" value="${v(a.detalle)}" placeholder="De lunes a viernes hasta las 11"></label>
    <label>Válida hasta<input data-f="f" type="date" min="${today()}" value="${v(a.hasta)}"></label>`;
  if(a.tipo==='horario'){const H=a.tramos||[];return `<div class="daychips">${[[1,'Lun'],[2,'Mar'],[3,'Mié'],[4,'Jue'],[5,'Vie'],[6,'Sáb'],[0,'Dom']].map(([n,l])=>`<label class="chk"><input type="checkbox" data-d="${n}" ${a.dias.includes(n)?'checked':''}><span>${l}</span></label>`).join('')}</div>
    <div class="two"><label>Abre<input data-f="a1" type="time" value="${H[0]?toT(H[0][0]):''}"></label><label>Cierra<input data-f="z1" type="time" value="${H[0]?toT(H[0][1]):''}"></label></div>
    <div class="two"><label>Abre (tarde)<input data-f="a2" type="time" value="${H[1]?toT(H[1][0]):''}"></label><label>Cierra (tarde)<input data-f="z2" type="time" value="${H[1]?toT(H[1][1]):''}"></label></div>`}
  if(a.tipo==='fidelizacion'){const s=a.sellos===undefined?me.sellos:a.sellos,c=a.cumple===undefined?me.cumple:a.cumple;
    return `<div class="two"><label>Sellos para el premio<input data-f="n" type="number" inputmode="numeric" min="3" max="20" value="${s?s.n:''}" placeholder="10"></label><label>Premio<input data-f="s" maxlength="60" value="${v(s&&s.premio)}" placeholder="Un café gratis"></label></div>
    <label>Regalo de cumpleaños<input data-f="c" maxlength="60" value="${v(c)}" placeholder="Un café de regalo"></label><small class="muted">Deja los sellos vacíos para quitar la tarjeta, y el regalo vacío para quitarlo.</small>`}
  if(a.tipo==='pelicula')return `<label>Título<input data-f="t" maxlength="60" value="${v(a.titulo)}"></label>
    <div class="two"><label>Género<input data-f="g" maxlength="30" value="${v(a.genero)}" placeholder="Comedia"></label><label>Edad<input data-f="e" maxlength="30" value="${v(a.edad)}" placeholder="+12"></label></div>
    <label>Duración en minutos<input data-f="m" inputmode="numeric" value="${a.min||''}" placeholder="105"></label>
    <label>Sinopsis breve<textarea data-f="s" rows="2" maxlength="300">${v(a.sinopsis)}</textarea></label>
    <p class="muted">Sesiones de la semana (horas separadas por comas)</p>
    ${DAYS7.map(([n,l])=>`<label>${l}<input data-day="${n}" value="${v(((a.times||{})[n]||[]).join(', '))}" placeholder="18:00, 20:30"></label>`).join('')}`;
  if(a.tipo==='retirar')return `<p>Quitar <strong>“${v(a.titulo)}”</strong> ${a.que==='pelicula'?'de la cartelera':a.que==='flash'?'de la última hora':'de tus ofertas'}.</p>`;
  return '';
}
function copLeer(card,a){
  const f=k=>{const i=card.querySelector(`[data-f="${k}"]`);return i?i.value.trim():''};
  if(a.tipo==='ultima_hora')return {t:f('t'),p:f('p'),h:+f('h')};
  if(a.tipo==='oferta')return {t:f('t'),d:f('d'),f:f('f')};
  if(a.tipo==='horario'){const days=[...card.querySelectorAll('[data-d]:checked')].map(c=>+c.dataset.d),hours=[];
    for(const k of ['1','2']){const x=f('a'+k),y=f('z'+k);if(!x&&!y)continue;const p=fromT(x),q=fromT(y);if(p===null||q===null||p>=q)return {error:'Revisa las horas de '+(k==='1'?'la mañana':'la tarde')};hours.push([p,q])}
    if(days.length&&!hours.length)return {error:'Escribe al menos un horario'};
    for(let i=1;i<hours.length;i++)if(hours[i][0]<hours[i-1][1])return {error:'La tarde empieza antes de que acabe la mañana'};
    return {days,hours}}
  if(a.tipo==='fidelizacion')return {n:f('n'),s:f('s'),c:f('c')};
  if(a.tipo==='pelicula'){const times={};let bad=false;
    card.querySelectorAll('[data-day]').forEach(i=>{const hs=i.value.split(/[\s,;]+/).filter(Boolean).map(x=>{const m=/^(\d{1,2})[:.](\d{2})$/.exec(x);return m&&+m[1]<24&&+m[2]<60?String(+m[1]).padStart(2,'0')+':'+m[2]:(bad=true,null)});if(hs.length)times[i.dataset.day]=hs});
    if(bad)return {error:'Hay una hora mal escrita. Usa el formato 18:30'};
    return {title:f('t'),genre:f('g'),age:f('e'),min:+f('m'),about:f('s'),times}}
  return {};
}
// Guarda un borrador. Devuelve una promesa con true si se ha guardado.
function copAplicar(card,a){
  const x=copLeer(card,a);if(x.error){toast(x.error);return Promise.resolve(false)}
  if(a.tipo==='ultima_hora'){
    if(x.t.length<4){toast('Escribe qué ofreces (mínimo 4 letras)');return Promise.resolve(false)}
    if(!x.p){toast('Escribe el precio o el descuento');return Promise.resolve(false)}
    if(!(x.h>=0.17&&x.h<=14)){toast('Las horas deben estar entre 0,25 y 14');return Promise.resolve(false)}
    const hasta=Date.now()+x.h*36e5;
    if(!real){const p0=new Date().setHours(0,0,0,0);if(FL.filter(f=>f.biz===me.id&&f.at>=p0).length>=3){toast('Ya has publicado 3 hoy (demostración)');return Promise.resolve(false)}
      FL.unshift({id:'u'+Date.now(),biz:me.id,title:x.t,price:x.p,until:hasta,at:Date.now()});saveFL();track(me.id,'flash');toast('Publicada (demostración)');return Promise.resolve(true)}
    return act('publicar_ultima_hora',{p_title:x.t,p_price:x.p,p_hasta:new Date(hasta).toISOString()},'Publicada',id=>{SEED_FLASH.push({id,biz:me.id,title:x.t,price:x.p,until:hasta})})}
  if(a.tipo==='oferta'){
    if(x.t.length<4){toast('Escribe un título para la oferta');return Promise.resolve(false)}
    if(!x.f){toast('Elige hasta cuándo vale');return Promise.resolve(false)}
    if(!real){me.panel.offers.push({title:x.t,status:'Pendiente de revisión'});toast('Enviada para revisión (demostración)');return Promise.resolve(true)}
    return act('proponer_oferta',{p_title:x.t,p_text:x.d,p_until:x.f},null,r=>toast(r&&r.estado==='publicada'?'Oferta publicada':'Enviada para revisión'))}
  if(a.tipo==='horario'){
    const set=()=>{me.days=x.days;me.hours=x.hours;const b=BUSINESSES.find(y=>y.id===me.id);if(b){b.days=x.days;b.hours=x.hours}};
    if(!real){set();toast('Horario guardado (demostración)');return Promise.resolve(true)}
    return act('guardar_horario',{p_days:x.days,p_hours:x.hours},'Horario guardado',set)}
  if(a.tipo==='fidelizacion'){
    const n=x.n?+x.n:null;
    if(n!==null&&(!(n>=3&&n<=20)||!x.s)){toast(!x.s?'Escribe el premio de la tarjeta de sellos':'Los sellos van de 3 a 20');return Promise.resolve(false)}
    const ns=n?{n,premio:x.s}:null,nc=x.c||null,set=()=>{me.sellos=ns;me.cumple=nc};
    if(!real){set();toast('Guardado (demostración)');return Promise.resolve(true)}
    return act('guardar_fidelizacion',{p_sellos_n:ns?ns.n:null,p_premio:ns?ns.premio:null,p_cumple:nc},'Guardado',set)}
  if(a.tipo==='pelicula'){
    if(x.title.length<2){toast('Escribe el título');return Promise.resolve(false)}
    if(!(x.min>=20&&x.min<=400)){toast('Escribe la duración en minutos');return Promise.resolve(false)}
    if(!Object.keys(x.times).length){toast('Añade al menos una sesión');return Promise.resolve(false)}
    const o={title:x.title,genre:x.genre,age:x.age,min:x.min,about:x.about,times:x.times};if(a.id)o.id=a.id;
    return act('guardar_pelicula',{p:o},'Película guardada',()=>refreshFilms())}
  if(a.tipo==='retirar'){
    if(!real){if(a.que==='oferta'){const i=me.panel.offers.findIndex(o=>o.title===a.titulo);if(i>=0)me.panel.offers.splice(i,1)}else{const i=FL.findIndex(f=>f.id===a.id);if(i>=0){FL.splice(i,1);saveFL()}else{const j=SEED_FLASH.findIndex(f=>f.id===a.id);if(j>=0)SEED_FLASH.splice(j,1)}}toast('Quitada (demostración)');return Promise.resolve(true)}
    if(a.que==='oferta')return act('retirar_oferta',{p_id:a.id},'Oferta retirada');
    if(a.que==='flash')return act('retirar_ultima_hora',{p_id:a.id},'Retirada',()=>{const i=SEED_FLASH.findIndex(f=>f.id===a.id);if(i>=0)SEED_FLASH.splice(i,1)});
    return act('retirar_pelicula',{p_id:a.id},'Película retirada',()=>refreshFilms())}
  return Promise.resolve(false);
}
const COPBTN={ultima_hora:'Publicar ahora',oferta:'Guardar oferta',horario:'Guardar horario',fidelizacion:'Guardar',pelicula:'Guardar película',retirar:'Quitar'};
function rCopiloto(el){
  const cine=real&&me.tipo==='cine', ex=COP.EJEMPLOS[cine?'cine':'comercio'];
  el.innerHTML=`<p class="muted">Escríbeme lo que quieres cambiar, como se lo dirías a un empleado. Yo lo preparo y tú lo revisas antes de guardar. Funciona sin inteligencia artificial y lo que escribes no sale de tu móvil.</p>
  <label>Qué quieres hacer<textarea id="ct" rows="4" maxlength="1500" placeholder="${esc(ex[0])}"></textarea></label>
  <div class="cchips">${ex.map((e,i)=>`<button type="button" data-ex="${i}">${esc(e.length>44?e.slice(0,42)+'…':e)}</button>`).join('')}</div>
  <button class="btn" id="cgo">Preparar cambios</button>
  <div id="cres" class="stack" aria-live="polite"></div>`;
  el.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{$('#ct').value=ex[+b.dataset.ex];$('#ct').focus()});
  const AYUDA=cine?`<div class="draft"><strong>Qué puedo hacer</strong><p>Preparo la cartelera a partir de un texto: película, duración, edad, género y las sesiones de cada día. Puedes pegar varias películas, una por línea. También puedo quitar una película. Ejemplo:</p><p class="ejemplo">${esc(ex[0])}</p></div>`:`<div class="draft"><strong>Qué puedo hacer</strong><p>Última hora (“hoy me sobran 10 roscos, a 1 € hasta que cierre”), ofertas (“2x1 en cañas los jueves hasta el 31 de enero”), tu horario (“abrimos de lunes a sábado de 9 a 14 y de 17 a 20:30”), los sellos y el regalo de cumpleaños, y quitar ofertas o última hora. Puedes escribir varias cosas, una por línea.</p></div>`;
  $('#cgo').onclick=async()=>{
    const txt=$('#ct').value.trim();if(!txt){toast('Escribe qué quieres cambiar');$('#ct').focus();return}
    $('#cgo').disabled=true;const out=$('#cres');
    let c;try{c=await copContexto()}catch{return}
    const r=COP.parse(txt,c);$('#cgo').disabled=false;
    if(r.ayuda){out.innerHTML=AYUDA;return}
    if(!r.acciones.length){out.innerHTML=`<div class="draft"><strong>No he sabido qué cambiar</strong>${r.dudas.map(d=>`<p class="dnote">${esc(d)}</p>`).join('')}<p class="muted">Prueba con una frase como estas, o escribe “ayuda”:</p><ul class="plain">${ex.map(e=>`<li><span>${esc(e)}</span></li>`).join('')}</ul></div>`;return}
    out.innerHTML=`<p class="muted">${r.acciones.length===1?'He preparado 1 cambio.':'He preparado '+r.acciones.length+' cambios.'} Revísalo y guarda cada uno. Hasta que no lo guardes, no cambia nada.</p>`+
      r.acciones.map((a,i)=>`<article class="draft" data-i="${i}"><div class="dh"><span class="dtag">${COPTIPO[a.tipo]}</span>${a.existe?'<span class="dtag soft">Ya está: se actualiza</span>':''}</div>${(a.notas||[]).map(n=>`<p class="dnote">${esc(n)}</p>`).join('')}${copFields(a)}<div class="acts"><button class="btn" data-ok>${COPBTN[a.tipo]}</button><button class="link" data-no>Descartar</button></div></article>`).join('')+
      (r.dudas.length?`<div class="dnote">${r.dudas.map(esc).join('<br>')}</div>`:'')+
      (r.acciones.length>1?'<button class="btn line" id="call">Guardar todo</button>':'');
    const cards=[...out.querySelectorAll('.draft')];
    const fin=(card,a)=>{card.classList.add('done');card.innerHTML=`<div class="dh"><span class="dtag ok">Hecho</span></div><p>${a.tipo==='retirar'?'Quitada':'Guardado'}: <strong>${esc(a.titulo||COPTIPO[a.tipo])}</strong></p>`;card._done=true};
    cards.forEach(card=>{const a=r.acciones[+card.dataset.i];
      const ft=card.querySelector('[data-f="h"]');if(ft)ft.oninput=()=>{card.querySelector('[data-f="fin"]').textContent=finTxt(ft.value)};
      card._apply=()=>copAplicar(card,a).then(ok=>{if(ok)fin(card,a);return ok});
      card.querySelector('[data-ok]').onclick=async e=>{const b=e.target;b.disabled=true;const ok=await card._apply();if(!ok&&b.isConnected)b.disabled=false};
      card.querySelector('[data-no]').onclick=()=>card.remove()});
    const all=$('#call');if(all)all.onclick=async()=>{all.disabled=true;let n=0,mal=0;for(const c2 of cards){if(c2._done||!c2.isConnected)continue;(await c2._apply())?n++:mal++}all.disabled=false;if(mal)toast(n+' guardados. Revisa los que faltan.');};
    out.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  };
}

function route(){
  recogerSesion();
  const [s,id]=(location.hash.slice(1)||'hoy').split('/'), name=screens[s]?s:'hoy';
  view.className=name; screens[name](id);
  view.classList.remove('enter');void view.offsetWidth;view.classList.add('enter');
  const current={negocio:'negocios',evento:'agenda',cine:'agenda',noticias:'hoy',peli:'agenda',alta:'comercios'}[name]||name;
  document.querySelectorAll('nav a').forEach(a=>a.dataset.k===current?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  view.scrollTop=0;scrollTo(0,0);
}
view.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b)toast(b.dataset.say)});
addEventListener('hashchange',route);route();
// Datos reales: si Supabase responde se usan; si no, siguen los de ejemplo del propio archivo.
(async()=>{try{
  const [ng,of,ev,fa,gu,pe,uh]=await Promise.all(['negocios?select=*&tipo=eq.comercio&order=orden','ofertas?select=*&order=created_at.desc','eventos?select=*&order=date,time','farmacias?select=*','guardias?select=*','peliculas?select=*','ultima_hora?select=*&order=until'].map(sbGet));
  if(!ng.length) return;
  const sig=a=>JSON.stringify(a.map(({panel,stats,...r})=>r));
  const base=Object.fromEntries(BUSINESSES.map(b=>[b.id,b.stats]));
  const nb=ng.map(n=>{const x=of.find(f=>f.negocio_id===n.id&&(!f.until||f.until>=today()));return {id:n.id,name:n.name,cat:n.cat,kind:n.kind,img:n.img,discount:n.discount,addr:n.addr,tags:n.tags,about:n.about,days:n.days,hours:n.hours,
    sellos:n.sellos_n?{n:n.sellos_n,premio:n.sellos_premio||''}:null,cumple:n.cumple_regalo||null,offer:x?{title:x.title,text:x.text,until:x.until,img:x.img}:null,stats:base[n.id]||[0,0,0]}});
  const ne=ev.map(e=>({id:e.id,date:e.date,time:(e.time||'').slice(0,5),title:e.title,place:e.place,type:e.type,img:e.img,price:e.price,about:e.about}));
  const nf=pe.map(f=>({id:f.id,title:f.title,genre:f.genre,age:f.age,min:f.min,about:f.about,times:f.times}));
  let changed=false;
  if(sig(nb)!==sig(BUSINESSES)){const keep=me&&me.id;BUSINESSES.splice(0,BUSINESSES.length,...nb);BUSINESSES.forEach(mkPanel);if(keep&&!real)me=BUSINESSES.find(b=>b.id===keep)||null;changed=true}
  if(JSON.stringify(ne)!==JSON.stringify(EVENTS)){EVENTS.splice(0,EVENTS.length,...ne);changed=true}
  if(JSON.stringify(nf)!==JSON.stringify(FILMS)){FILMS.splice(0,FILMS.length,...nf);changed=true}
  const nu=uh.map(u=>({id:u.id,biz:u.negocio_id,title:u.title,price:u.price,until:Date.parse(u.until)}));
  if(JSON.stringify(nu)!==JSON.stringify(SEED_FLASH)){SEED_FLASH.splice(0,SEED_FLASH.length,...nu);changed=true}
  const np=Object.fromEntries(fa.map(f=>[f.id,[f.name,f.phone]]));
  if(JSON.stringify(np)!==JSON.stringify(PHARMACIES)){Object.keys(PHARMACIES).forEach(k=>delete PHARMACIES[k]);Object.assign(PHARMACIES,np);changed=true}
  const ng2=Object.fromEntries(gu.map(g=>[g.fecha,g.farmacia_id]));
  if(JSON.stringify(ng2)!==JSON.stringify(GU)){Object.keys(GU).forEach(k=>delete GU[k]);Object.assign(GU,ng2);changed=true}
  if(changed&&!/^#?(comercios|alta)/.test(location.hash)) route();
}catch{}})();
fetch('noticias.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).then(d=>{news=d;if(/^#?(hoy|noticias)?$/.test(location.hash))route()}).catch(()=>{});
if('serviceWorker' in navigator&&location.protocol==='https:') navigator.serviceWorker.register('sw.js');
})();
