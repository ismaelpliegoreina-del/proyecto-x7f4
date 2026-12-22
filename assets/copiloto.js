/* Copiloto de Marchena 360. Entiende textos sencillos con reglas, sin inteligencia artificial.
   Todo se calcula en el móvil: no se envía ningún texto a ningún servicio externo.
   parse(texto, ctx) devuelve borradores que el comercio revisa y confirma antes de guardar. */
(function(root){
'use strict';
const DM={lunes:1,martes:2,miercoles:3,jueves:4,viernes:5,sabado:6,sabados:6,domingo:0,domingos:0};
const DIAS_RX='lunes|martes|miercoles|jueves|viernes|sabados?|domingos?';
const ORDEN=[1,2,3,4,5,6,0];
const DIA_NOMBRE=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const NUM={un:1,uno:1,una:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,quince:15,veinte:20};
const ORD={primero:1,segundo:2,tercero:3,cuarto:4,quinto:5,sexto:6,septimo:7,octavo:8,noveno:9,decimo:10,undecimo:11,duodecimo:12};
const GENEROS=[['ciencia ficcion|sci-?fi|ci-?fi','Ciencia ficción'],['comedia|comico','Comedia'],['drama|dramatica','Drama'],['terror','Terror'],['accion','Acción'],['animacion|animada|dibujos','Animación'],['aventuras?','Aventuras'],['familiar','Familiar'],['thriller','Thriller'],['suspense','Suspense'],['romance|romantica','Romance'],['documental','Documental'],['musical','Musical'],['fantasia','Fantasía'],['biografica|biopic','Biografía'],['belica|guerra','Bélico'],['western','Western'],['crimen|policiaca|policiaco','Crimen']];
const p2=n=>String(n).padStart(2,'0');
const hhmm=f=>{const h=Math.floor(f+1e-9),m=Math.round((f-h)*60);return p2(h)+':'+p2(m)};
const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const addDias=(isoStr,k)=>{const d=new Date(isoStr+'T12:00');d.setDate(d.getDate()+k);return iso(d)};
const finMes=(y,m)=>y+'-'+p2(m+1)+'-'+p2(new Date(y,m+1,0).getDate());

// Misma longitud que el original: se puede borrar en ambos a la vez
function nrm(s){s=String(s==null?'':s).normalize('NFC');let o='';for(let i=0;i<s.length;i++){const c=s[i],d=c.normalize('NFD');o+=(d[0]||c).toLowerCase().charAt(0)}return o}
const T=o=>({o:String(o),n:nrm(o)});
function wipe(t,re){const r=new RegExp(re.source,'g'+re.flags.replace('g',''));const sp=[];let m;while((m=r.exec(t.n))){sp.push([m.index,m.index+m[0].length]);if(!m[0].length)r.lastIndex++}
  if(!sp.length)return false;const o=t.o.split(''),n=t.n.split('');sp.forEach(([a,b])=>{for(let i=a;i<b;i++){o[i]=' ';n[i]=' '}});t.o=o.join('');t.n=n.join('');return true}
const num=s=>/^\d+$/.test(s)?+s:(NUM[s]!=null?NUM[s]:null);
function limpia(s,keep){s=String(s).replace(/\s+/g,' ').replace(/^[\s,;:.\-–—=¡!¿?'"()]+|[\s,;:.\-–—=¡!¿?'"()]+$/g,'');
  for(let i=0;i<4;i++){const q=s.replace(keep?/^(?:y|e)\s+/i:/^(?:y|e|de|del|a|al|con|en|el|la|los|las|para|por|que|me|te|se)\s+/i,'').replace(/\s+(?:y|e|de|del|a|al|con|en|el|la|los|las|para|por|que|desde|hasta)$/i,'');if(q===s)break;s=q.replace(/^[\s,;:.\-–—=]+|[\s,;:.\-–—=]+$/g,'')}
  return s}
const mayus=s=>s?s[0].toUpperCase()+s.slice(1):s;
function titulo(s){s=limpia(s,1);if(s&&s===s.toLowerCase())s=s.replace(/(^|\s)([a-záéíóúñü])/g,(m,a,b,i)=>/^(?:de|del|la|el|los|las|y|en|a|un|una|con|al)$/.test(s.slice(i+a.length).split(' ')[0])&&i>0?m:a+b.toUpperCase());return s}
function corta(s,max){s=String(s);if(s.length<=max)return s;const c=s.slice(0,max+1);const i=c.lastIndexOf(' ');return (i>max*.6?c.slice(0,i):s.slice(0,max)).replace(/[\s,;:.\-]+$/,'')}

/* ---------- días ---------- */
const nomDias=l=>{l=[...l].sort((a,b)=>ORDEN.indexOf(a)-ORDEN.indexOf(b));if(l.length>=3&&l.every((d,i)=>i===0||ORDEN.indexOf(d)===ORDEN.indexOf(l[i-1])+1))return DIA_NOMBRE[l[0]]+' a '+DIA_NOMBRE[l[l.length-1]];const x=l.map(d=>DIA_NOMBRE[d]);return x.length>1?x.slice(0,-1).join(', ')+' y '+x[x.length-1]:x[0]};
const diasDeRango=(a,b)=>{let i=ORDEN.indexOf(a),j=ORDEN.indexOf(b),r=[];for(let k=0;k<7;k++){r.push(ORDEN[(i+k)%7]);if((i+k)%7===j)break}return r};
const DIATOK='(?:de(?:l)? )?(?:'+DIAS_RX+') (?:a|al|hasta(?: el)?) (?:'+DIAS_RX+')|todos los dias|a diario|diariamente|cada dia|toda la semana|entre semana|dias laborables|laborables|fin(?:es)? de semana|findes?|'+DIAS_RX;
function diasDe(txt){const n=txt;let m;
  if((m=n.match(new RegExp('('+DIAS_RX+') (?:a|al|hasta(?: el)?) ('+DIAS_RX+')'))))return diasDeRango(DM[m[1]],DM[m[2]]);
  if(/todos los dias|a diario|diariamente|cada dia|toda la semana/.test(n))return [0,1,2,3,4,5,6];
  if(/entre semana|dias laborables|laborables/.test(n))return [1,2,3,4,5];
  if(/fin(?:es)? de semana|findes?/.test(n))return [6,0];
  if((m=n.match(new RegExp('^'+DIAS_RX+'$'))))return [DM[m[0]]];
  return []}

/* ---------- horas ---------- */
const H='(\\d{1,2})(?::(\\d{2}))?(?: ?h(?:oras?)?)?';
const RX_TR=new RegExp('(?:de|desde|entre)(?: las)? '+H+' (?:a|y|hasta)(?: las)? '+H+'|'+H+' ?(?:a|-|–|hasta) ?'+H);
function trDe(m){const g=m.slice(1);const v=g[0]!=null?g.slice(0,4):g.slice(4,8);const a=+v[0]+(v[1]?+v[1]/60:0);let z=+v[2]+(v[3]?+v[3]/60:0);if(z===0)z=24;return [a,z]}
function ajustaTramos(tr){const r=[];tr.forEach(([a,z])=>{if(z<=a&&z<=12)z+=12;if(r.length&&a<r[r.length-1][1]&&a<12){a+=12;if(z<=a)z+=12;if(z<=a)return}if(z>24||a>=z||a<0)return;r.push([a,z])});return r}

/* ---------- fechas ---------- */
function fechaDe(t,hoy){const n=t.n;let m,y=+hoy.slice(0,4);
  const futuro=(mes,d,yy)=>{let anio=yy||y;let f=anio+'-'+p2(mes+1)+'-'+p2(d);if(!yy&&f<hoy)f=(anio+1)+'-'+p2(mes+1)+'-'+p2(d);return new Date(f+'T12:00').getMonth()===mes?f:null};
  if((m=n.match(new RegExp('(?:hasta|antes d[el]|valid[oa] hasta|termina|acaba)? ?(?:el )?(\\d{1,2}) de ('+MESES.join('|')+')(?: de (\\d{4}))?')))){const f=futuro(MESES.indexOf(m[2]),+m[1],m[3]&&+m[3]);if(f){wipe(t,new RegExp(m[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));return f}}
  if((m=n.match(/(?:hasta|antes d[el]|valid[oa] hasta)? ?(?:el )?(\d{1,2})[\/-](\d{1,2})(?:[\/-](\d{2,4}))?(?!\d)/))){const yy=m[3]?(+m[3]<100?2000+ +m[3]:+m[3]):null;const f=futuro(+m[2]-1,+m[1],yy);if(f){wipe(t,new RegExp(m[0].replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&')));return f}}
  if((m=n.match(new RegExp('(?:durante|todo|en|hasta fin de|hasta final de|hasta finales de|hasta) (?:el mes de )?('+MESES.join('|')+')\\b')))){const mes=MESES.indexOf(m[1]);let anio=y;if(finMes(anio,mes)<hoy)anio++;wipe(t,new RegExp(m[0]));return finMes(anio,mes)}
  if((m=n.match(/hasta (?:fin|final) de(?:l)? mes|a (?:fin|final) de mes|este mes/))){wipe(t,new RegExp(m[0]));const d=new Date(hoy+'T12:00');return finMes(d.getFullYear(),d.getMonth())}
  if((m=n.match(/hasta (?:fin|final) de(?:l)? ano|fin de ano/))){wipe(t,new RegExp(m[0]));return y+'-12-31'}
  if((m=n.match(/hasta navidad|hasta reyes/))){wipe(t,new RegExp(m[0]));const f=m[0].includes('reyes')?(y+'-01-06'):(y+'-12-25');return f<hoy?(m[0].includes('reyes')?(y+1)+'-01-06':(y+1)+'-12-25'):f}
  if((m=n.match(new RegExp('hasta el ('+DIAS_RX+')')))){wipe(t,new RegExp(m[0]));const d=new Date(hoy+'T12:00'),k=(DM[m[1]]-d.getDay()+7)%7;return addDias(hoy,k)}
  if((m=n.match(/esta semana|hasta el domingo/))){wipe(t,new RegExp(m[0]));const d=new Date(hoy+'T12:00');return addDias(hoy,(7-d.getDay())%7)}
  if((m=n.match(/(?:durante|por|los proximos|las proximas|proximos|proximas|unos|unas)? ?(\d+|un|una|dos|tres|cuatro|cinco|seis|siete|quince|veinte|diez) (dias?|semanas?|meses|mes)\b/))){const k=num(m[1]);if(k){wipe(t,new RegExp(m[0]));return addDias(hoy,k*(m[2][0]==='d'?1:m[2][0]==='s'?7:30))}}
  return null}

/* ---------- precio o descuento ---------- */
function precioDe(t){const n=t.n;let m,p=null;
  if((m=n.match(/\b(\d)\s?x\s?(\d)\b/))){p=m[1]+'x'+m[2]}
  else if((m=n.match(/\b(dos|tres) por (uno|dos)\b/))){p=num(m[1])+'x'+num(m[2])}
  else if((m=n.match(/\ba? ?mitad de precio\b|\bmitad de precio\b/))){p='-50 %'}
  else if((m=n.match(/(?:descuento|dto\.?|rebaja|menos|un|del|de|-) ?(\d{1,2}) ?(?:%|por ciento)(?: de (?:descuento|dto))?|(\d{1,2}) ?(?:%|por ciento)/))){p='-'+(m[1]||m[2])+' %'}
  else if((m=n.match(/(?:\b(?:a|por|desde|ahora|solo|oferta de)\s+)?(\d+(?:[.,]\d{1,2})?)\s?(?:€|euros?\b|eur\b)/))){p=m[1].replace('.',',')+' €'}
  else if((m=n.match(/\bgratis\b/))){p='Gratis'}
  if(m)wipe(t,new RegExp(m[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
  return p}

/* ---------- horas de validez de la última hora ---------- */
function validezDe(t,ctx,notas){const n=t.n;const ahora=new Date(ctx.ahora||Date.now()),ah=ahora.getHours()+ahora.getMinutes()/60;let m,horas=null;
  if((m=n.match(/hasta que cierr\w+|hasta el cierre|hasta cierre|antes de cerrar|hasta cerrar/))){wipe(t,new RegExp(m[0]));
    if(ctx.cierreHoy&&ctx.cierreHoy>ah)horas=ctx.cierreHoy-ah;else notas.push('No sé a qué hora cierras hoy, así que he puesto 2 horas. Cámbialo si quieres.')}
  else if((m=n.match(/hasta las? (\d{1,2})(?:[:.](\d{2}))?(?: ?h(?:oras)?\b)?(?: de la (tarde|noche|manana))?/))){wipe(t,new RegExp(m[0]));let h=+m[1]+(m[2]?+m[2]/60:0);
    if(m[3]!=='manana'&&h<12&&(m[3]||h<=ah))h+=12;horas=h-ah;
    if(horas<=0.17){notas.push('Esa hora ya ha pasado o falta menos de 10 minutos. He puesto 2 horas.');horas=null}}
  else if((m=n.match(/(?:durante|por|las proximas|unas|en)? ?(media hora|hora y media|(\d+|un|una|dos|tres|cuatro|cinco|seis|ocho|diez|doce) (horas?|h|minutos|min))\b/))){wipe(t,new RegExp(m[0]));
    horas=m[1]==='media hora'?0.5:m[1]==='hora y media'?1.5:(num(m[2])||2)*(m[3][0]==='m'?1/60:1)}
  if(horas!=null){if(horas>14){notas.push('El máximo es 14 horas. Lo he dejado en 14.');horas=14}if(horas<0.17)horas=0.17}
  return horas==null?2:Math.round(horas*4)/4}

/* ---------- clasificar una frase del comercio ---------- */
const RX_RETIRA=/\b(quita\w*|retira\w*|borra\w*|elimina\w*|saca\w*|cancela\w*|da de baja|dar de baja|desactiva\w*|ya no hay|se acabo)\b/;
const RX_HORARIO_KW=/\b(abrimos|abrir|abrira|horario|horarios|abierto|abierta|abre|abren|cerramos|cerrado|cerrada|cerrados|cierre|cierra|apertura|descans\w+|no abrimos)\b/;
const RX_FIDEL=/\b(sellos?|cumple|cumpleanos|fidelizacion|tarjeta de sellos)\b|\bal (?:quinto|sexto|septimo|octavo|noveno|decimo|duodecimo)\b|\bcada \d{1,2} (?:cafes?|compras?|visitas?|menus?|cortes?|bocadillos?|copas?)\b/;
const RX_OFERTA=/(\d\s?x\s?\d|\b(?:dos|tres) por (?:uno|dos)|\d\s?%|por ciento|mitad de precio|\boferta|promo|descuento|rebaja|gratis|menu|€|euros?\b|\bregalo)/;
const RX_FLASH_FUERTE=/\b(ultima hora|ultimas unidades|sobr\w+|me quedan|nos quedan|queda\b|quedan\b|hasta que cierr\w+|antes de cerrar|liquid\w+|ahora mismo)\b/;
const RX_FLASH_HOY=/\b(hoy|esta tarde|esta noche|solo hoy)\b/;
const RX_TIEMPO_LARGO=/(hasta el \d|hasta (?:fin|final) de|durante (?:el )?(?:mes|\w+ de|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)|esta semana|\d+ (?:dias|semanas|meses)|\d{1,2}[\/-]\d{1,2})/;
function clase(n,ctx){
  if(/^\s*(?:ayuda|que puedes hacer|que sabes hacer|ejemplos?|como funciona)\b/.test(n))return 'ayuda';
  if(ctx.tipo==='cine')return RX_RETIRA.test(n)?'retirar':'pelicula';
  if(RX_FIDEL.test(n))return 'fidel';
  if(RX_RETIRA.test(n))return 'retirar';
  const tr=RX_TR.test(n.replace(/(\d{1,2})[.,](\d{2})(?!\d)/g,'$1:$2')),dia=new RegExp('\\b(?:'+DIATOK+')\\b').test(n);
  if(RX_HORARIO_KW.test(n)&&(tr||dia||/\ba las\b/.test(n)))return 'horario';
  if(tr&&dia&&!RX_OFERTA.test(n))return 'horario';
  if(/\bultima hora\b/.test(n)||/\b(sobr\w+|me quedan|nos quedan|queda\b|quedan\b|hasta que cierr\w+|antes de cerrar|liquid\w+)/.test(n))return 'ultima_hora';
  if(RX_FLASH_HOY.test(n)&&RX_OFERTA.test(n)&&!/\boferta\b|promo/.test(n)&&!RX_TIEMPO_LARGO.test(n))return 'ultima_hora';
  if(RX_OFERTA.test(n))return 'oferta';
  return 'nada'}

/* ---------- acciones del comercio ---------- */
const RELLENO_FLASH=[/\b(?:cada (?:una|uno)|la unidad|por unidad|c\/u|la pieza|cada pieza)\b/,/\b(?:me|nos)?\s?(?:sobr\w+|quedan|queda|tengo|tenemos|hay)\b/,/\bhoy\b/,/\bultima hora\b|\bultimas unidades\b/,/\bsolo\b/,/\bahora mismo\b/,/\besta (?:tarde|noche|manana)\b/,/\boferta\w*:?/,/\bpromo\w*:?/,/\bliquid\w+\b/,/\bpublica\w*|\bpon\w*|\banade\w*|\bsube\w*/,/\bde\b(?= *$)/];
function aFlash(texto,ctx){const t=T(texto),notas=[];
  const horas=validezDe(t,ctx,notas),precio=precioDe(t);
  RELLENO_FLASH.forEach(r=>wipe(t,r));
  let tit=limpia(t.o);tit=mayus(corta(tit,50));
  if(tit.length<4){notas.push('Dime qué ofreces (por ejemplo: “Bollería del día”).');tit=''}
  if(!precio)notas.push('Falta el precio o el descuento. Escríbelo abajo (por ejemplo “-50 %” o “2 €”).');
  return {tipo:'ultima_hora',titulo:tit,precio:precio||'',horas,notas}}
function aOferta(texto,ctx){const t=T(texto),notas=[];
  let hasta=fechaDe(t,ctx.hoy);
  if(!hasta){hasta=addDias(ctx.hoy,14);notas.push('No me has dicho hasta cuándo vale. He puesto 14 días.')}
  const lim=addDias(ctx.hoy,180);if(hasta>lim){hasta=lim;notas.push('Una oferta puede durar como máximo seis meses. La he dejado en esa fecha.')}
  wipe(t,/\b(?:oferta|promocion|promo)\w*(?:\s+de)?\s*:?/);wipe(t,/\b(?:valid[oa]|vigente|solo|hasta)\b(?= *$)/);
  const partes=t.o.split(/[.;\n]+/).map(x=>limpia(x,1)).filter(Boolean);
  let tit=partes[0]||'',det=partes.slice(1);
  const cut=tit.search(/\s(?:de lunes|los (?:lunes|martes|miercoles|miércoles|jueves|viernes|sabados|sábados|domingos)|solo |sólo |hasta las|a partir de|de \d{1,2}(?::\d{2})? a \d)/i);
  if(cut>8){det.unshift(limpia(tit.slice(cut),1));tit=limpia(tit.slice(0,cut))}
  tit=mayus(corta(tit,80));const detalle=mayus(corta(det.join('. '),200));
  if(tit.length<4){notas.push('Dime cuál es la oferta (por ejemplo: “2x1 en desayunos”).');tit=''}
  return {tipo:'oferta',titulo:tit,detalle,hasta,notas}}

function aHorario(texto,ctx){const notas=[];
  const n=nrm(texto).replace(/(\d{1,2})[.,](\d{2})(?!\d)/g,'$1:$2').replace(/(\d{1,2}) ?h ?(\d{2})\b/g,'$1:$2');
  const rx=new RegExp('('+DIATOK+')|((?:'+RX_TR.source+'))|(?:abr\\w*|apertura)(?: a)?(?: las)? '+H+'|(?:cerr\\w*|cierre|cierra)(?: a)?(?: las)? '+H+'|(cerrad[oa]s?|cerramos(?! a)|descansamos|descanso|no abrimos|no abre|sin abrir)|(salvo|excepto|menos)','g');
  const grupos=[];let cur=null,last='',pend=[],cerrarSig=false,excep=false,ab=null,m;
  const nuevo=()=>{cur={dias:new Set(),excl:new Set(),tramos:[],cerrado:false};grupos.push(cur)};
  while((m=rx.exec(n))){
    if(m[1]!=null){const D=diasDe(m[1]);
      if(!cur||(last!=='dia'&&(cur.tramos.length||cur.cerrado||cur.dias.size&&last==='cierra')))nuevo();
      if(excep){D.forEach(d=>cur.excl.add(d));excep=false}else D.forEach(d=>cur.dias.add(d));
      if(cerrarSig){cur.cerrado=true;cerrarSig=false}
      if(pend.length){pend.forEach(x=>cur.tramos.push(x));pend=[]}
      last='dia'}
    else if(m[2]!=null){const g=m.slice(3,11);const tr=trDe([null,...g]);
      if(cur&&cur.dias.size&&!cur.cerrado)cur.tramos.push(tr);else pend.push(tr);last='tr'}
    else if(m[11]!=null&&m[11]!==undefined&&/^\d/.test(m[11])){ab=+m[11]+(m[12]?+m[12]/60:0);last='ab'}
    else if(m[13]!=null&&/^\d/.test(m[13])){const z=+m[13]+(m[14]?+m[14]/60:0);
      if(ab!=null){const tr=[ab,z===0?24:z];if(cur&&cur.dias.size)cur.tramos.push(tr);else pend.push(tr);ab=null}last='tr'}
    else if(m[15]!=null){if(cur&&cur.dias.size&&!cur.tramos.length&&!cur.cerrado&&last==='dia'){cur.cerrado=true}else cerrarSig=true;last='cierra'}
    else if(m[16]!=null){excep=true;last='excep'}}
  // Días abiertos
  let abiertos=new Set(),cerrados=new Set();
  grupos.forEach(g=>{let D=[...g.dias].filter(d=>!g.excl.has(d));g.excl.forEach(d=>cerrados.add(d));
    if(g.cerrado)D.forEach(d=>cerrados.add(d));else D.forEach(d=>abiertos.add(d))});
  cerrados.forEach(d=>abiertos.delete(d));
  let conHoras=grupos.filter(g=>!g.cerrado&&g.tramos.length);
  let tramos=null;
  if(conHoras.length){conHoras.sort((a,b)=>b.dias.size-a.dias.size);tramos=ajustaTramos(conHoras[0].tramos);
    const distintos=conHoras.slice(1).filter(g=>JSON.stringify(ajustaTramos(g.tramos))!==JSON.stringify(tramos));
    if(distintos.length){const nom=g=>nomDias(g.dias);
      notas.push('Tu ficha guarda un solo horario para todos los días que abres. He usado el horario de '+nom(conHoras[0])+'. Los otros días ('+distintos.map(nom).join(' y ')+') tienen otro y no caben.')}}
  else if(pend.length){tramos=ajustaTramos(pend)}
  if(!grupos.length||(!abiertos.size&&!cerrados.size)){
    if(ctx.dias&&ctx.dias.length){abiertos=new Set(ctx.dias);notas.push('No dices los días. He dejado los que ya tienes.')}else{abiertos=new Set([1,2,3,4,5,6]);notas.push('No dices los días. He marcado de lunes a sábado: revísalo.')}}
  else if(!abiertos.size&&cerrados.size&&ctx.dias&&ctx.dias.length){abiertos=new Set(ctx.dias.filter(d=>!cerrados.has(d)))}
  else if(!abiertos.size&&cerrados.size){abiertos=new Set([0,1,2,3,4,5,6].filter(d=>!cerrados.has(d)));notas.push('Has dicho qué días cierras; he marcado el resto como abierto. Revísalo.')}
  if(!tramos||!tramos.length){if(ctx.horas&&ctx.horas.length){tramos=ctx.horas.map(h=>[...h]);notas.push('No has dicho las horas. He dejado las que ya tienes.')}else{tramos=[];notas.push('Falta la hora de apertura y cierre. Escríbela abajo.')}}
  return {tipo:'horario',dias:ORDEN.filter(d=>abiertos.has(d)),tramos:tramos.slice(0,2),notas}}

function aFidel(texto,ctx){const notas=[];const t=T(texto);const sentencias=t.o.split(/[.;\n]+/).filter(s=>s.trim());let sellos,cumple;
  for(const s of sentencias){const n=nrm(s);
    if(/\bcumple/.test(n)){
      if(RX_RETIRA.test(n)){cumple=null;continue}
      const m=n.match(/cumple(?:anos)?\b[\s:,\-]*(.*)$/);let r=m?s.slice(s.length-m[1].length):'';
      r=r.replace(/^(?:regalo|le regalamos|les regalamos|te regalamos|regalamos|el regalo es|es|de regalo|:|-)\s*/i,'');r=limpia(r);
      if(r.length>=2){cumple=mayus(corta(r,60))}else notas.push('No he visto qué regalas por el cumpleaños. Escríbelo abajo.')}
    else if(/\bsellos?\b|\bcafe\b|\bcompra\b|\bvisita\b|\bdecimo\b|\bgratis\b/.test(n)||/^\s*(?:quita|sin)/.test(n)){
      if(RX_RETIRA.test(n)||/\bsin sellos\b/.test(n)){sellos=null;continue}
      let k=null,rest='',m;
      if((m=n.match(/\b(?:al|a los|a la|cada|tras|despues de|con|completar|completa)\s+(?:los\s+|las\s+)?(\d{1,2}|primero|segundo|tercero|cuarto|quinto|sexto|septimo|octavo|noveno|decimo|undecimo|duodecimo)(?:\.?[oa])?\b/)))
        {k=/^\d/.test(m[1])?+m[1]:ORD[m[1]];rest=s.slice(m.index+m[0].length)}
      else if((m=n.match(/\b(\d{1,2})\s+sellos?\b/))){k=+m[1];rest=s.slice(m.index+m[0].length)}
      if(k==null){notas.push('No he entendido cada cuántos sellos das el regalo. Dime, por ejemplo, “al décimo café, gratis”.');continue}
      const sg=nrm(rest).match(/^\s*(cafes?|compras?|visitas?|menus?|cortes?|bocadillos?|copas?)\b[\s,:-]*(?:y )?(?:el siguiente|el proximo|uno|una|1)?\s*(?:es |te |lo )?(?:gratis|de regalo)/);
      const SG={cafe:'Un café',compra:'Una compra',visita:'Una visita',menu:'Un menú',corte:'Un corte',bocadillo:'Un bocadillo',copa:'Una copa'};
      let pr=sg?SG[sg[1].replace(/s$/,'')]+' gratis':rest.replace(/^\s*(?:sellos?|compras?|visitas?|cafes?\b(?=.*gratis))\s*/i,m2=>/cafe/i.test(m2)?'café ':'');
      pr=pr.replace(/^[\s,:;\-–=>]*(?:de regalo|el|la|es|te|le|les|os|regalamos|regalo|premio|llevas|llevate|damos|dan|tienes)\b[\s:,\-]*/gi,'').replace(/^[\s,:;\-–=>]*(?:te |le )?(?:regalamos|regalo|premio|llevas|damos)\s*/i,'');
      pr=limpia(pr).replace(/,\s*gratis/i,' gratis');if(pr&&/gratis/i.test(rest)&&!/gratis/i.test(pr))pr+=' gratis';
      if(!pr&&/gratis/i.test(rest))pr='Gratis';
      if(!pr){notas.push('Falta el premio. Escríbelo abajo (por ejemplo “Un café gratis”).');}
      if(k<3||k>20){notas.push('Los sellos van de 3 a 20.')}
      sellos={n:k,premio:mayus(corta(pr,60))}}}
  if(sellos===undefined&&cumple===undefined)notas.push('No he visto ni los sellos ni el regalo de cumpleaños. Prueba con “al décimo café, gratis”.');
  return {tipo:'fidelizacion',sellos,cumple,notas}}

/* ---------- retirar ---------- */
const palabras=s=>nrm(s).split(/[^a-z0-9]+/).filter(w=>w.length>=3&&!/^(?:que|una|uno|las|los|del|con|por|para|pelicula|peli|oferta|ofertas|promo|promocion|ultima|hora|quita|quitar|retira|retirar|borra|borrar|elimina|eliminar|saca|sacar|cancela|cancelar|desactiva|desactivar|baja|dar|todas|todos|esta|este|ese|esa|mis|mi|tu|ya|no|hay|acabo|cartelera|favor)$/.test(w));
function mejor(lista,txt,f){const w=palabras(txt);if(!w.length)return [];
  const pts=lista.map(x=>{const nt=palabras(f(x));const k=w.filter(a=>nt.some(b=>a===b||(a.length>=4&&(b.startsWith(a)||a.startsWith(b)))));return [x,k.length]}).filter(p=>p[1]>0);
  const max=Math.max(0,...pts.map(p=>p[1]));return pts.filter(p=>p[1]===max).map(p=>p[0])}
function aRetirar(texto,ctx,notas){const n=nrm(texto);const todas=/\btodas?\b|\btodos\b/.test(n);const out=[];
  const tipoPref=/ultima hora|flash/.test(n)?'flash':/oferta|promo/.test(n)?'oferta':null;
  const grupos=ctx.tipo==='cine'?[['pelicula',ctx.films||[],x=>x.title]]:[['oferta',ctx.ofertas||[],x=>x.title],['flash',ctx.flash||[],x=>x.title]].filter(g=>!tipoPref||g[0]===tipoPref);
  let hallado=false;
  grupos.forEach(([que,lista,f])=>{let sel;
    if(todas&&(ctx.tipo==='cine'?/pelicula|cartelera|todas/.test(n):tipoPref===que))sel=lista;
    else{sel=mejor(lista,texto,f);if(!sel.length&&tipoPref===que&&lista.length===1&&!palabras(texto).length)sel=lista}
    if(sel.length>(todas?99:1)&&!todas){notas.push('Hay varias que se parecen: '+sel.map(x=>'“'+f(x)+'”').join(', ')+'. Dime cuál.');hallado=true;return}
    sel.forEach(x=>{hallado=true;out.push({tipo:'retirar',que,id:x.id,titulo:f(x),notas:[]})})});
  if(!hallado){const hay=grupos.flatMap(([q,l,f])=>l.map(f));
    notas.push(hay.length?'No encuentro lo que quieres quitar. Ahora tienes: '+hay.map(x=>'“'+x+'”').join(', ')+'.':ctx.tipo==='cine'?'No hay películas en la cartelera.':'No tienes ofertas ni última hora activas.')}
  return out}

/* ---------- cine ---------- */
const RX_HORA_CINE=/(?:a las )?(\d{1,2})[:.](\d{2})(?! ?(?:min|%|€|euros))|\b(\d{1,2}) ?h\b(?!ora)|a las (\d{1,2})(?: y (media|cuarto|\d{2}))?(?: de la (tarde|noche|manana))?/;
function horaCine(m){let h,mi=0,q=null;
  if(m[1]!=null){h=+m[1];mi=+m[2]}else if(m[3]!=null){h=+m[3]}else{h=+m[4];if(m[5])mi=m[5]==='media'?30:m[5]==='cuarto'?15:+m[5];q=m[6]}
  if(q==='manana'){}else if(q&&h<12)h+=12;else if(!q&&h<10)h+=12;
  if(h>23||mi>59)return null;return p2(h)+':'+p2(mi)}
function sesionesDe(t){
  const rx=new RegExp('('+DIATOK+')|((?:a las )?\\d{1,2}[:.]\\d{2}(?! ?(?:min|%|€|euros))|\\b\\d{1,2} ?h\\b(?!ora)|a las \\d{1,2}(?: y (?:media|cuarto|\\d{2}))?(?: de la (?:tarde|noche|manana))?)','g');
  const grupos=[];let cur=null,last='',pend=[],m;const n=t.n;const usado=[];
  while((m=rx.exec(n))){usado.push([m.index,m.index+m[0].length]);
    if(m[1]!=null){const D=diasDe(m[1]);if(!D.length)continue;
      if(!cur||(last!=='dia'&&cur.t.length))grupos.push(cur={d:new Set(),t:[]});
      D.forEach(d=>cur.d.add(d));if(pend.length){cur.t.push(...pend);pend=[]}last='dia'}
    else{const hm=m[2].match(RX_HORA_CINE);const h=hm&&horaCine(hm);if(!h)continue;
      if(cur&&cur.d.size)cur.t.push(h);else pend.push(h);last='hora'}}
  const o=t.o.split(''),nn=t.n.split('');usado.forEach(([a,b])=>{for(let i=a;i<b;i++){o[i]=' ';nn[i]=' '}});t.o=o.join('');t.n=nn.join('');
  const times={};grupos.forEach(g=>g.d.forEach(d=>{times[d]=[...new Set([...(times[d]||[]),...g.t])].sort()}));
  Object.keys(times).forEach(k=>{if(!times[k].length)delete times[k]});
  return {times,huerfanas:pend}}
function aPelicula(texto,ctx){const t=T(texto),notas=[];
  wipe(t,/^\s*(?:pelicula|peli|titulo|cine)\s*[:\-]?\s*/);
  let sinopsis='';const ms=t.n.match(/sinopsis:?\s*/);if(ms){sinopsis=t.o.slice(ms.index+ms[0].length).trim();t.o=t.o.slice(0,ms.index);t.n=t.n.slice(0,ms.index)}
  let min=null,m;
  const delim=t.n.search(/[,;|(]| - | – /),pm=t.n.search(/\b\d{2,3} ?(?:min|')|\+ ?\d{1,2}\b|\btp\b|\b[1-4] ?h\b/);
  const zonaGen=[delim,pm].filter(x=>x>0).sort((x,y)=>x-y)[0];
  if((m=t.n.match(/\b(\d{2,3}) ?(?:min(?:utos)?|')(?![a-z])/))){min=+m[1];wipe(t,new RegExp(m[0]))}
  else if((m=t.n.match(/\b([1-4]) ?(?:h|horas?) ?(?:y )?(\d{1,2})? ?(?:min\w*)?(?![a-z0-9:])/))&&!/\d ?h\b ?\d{2}:/.test(t.n)){min=+m[1]*60+(m[2]?+m[2]:0);wipe(t,new RegExp(m[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')))}
  else if((m=t.n.match(/\bdura(?:cion)?:? ?(\d{2,3})\b/))){min=+m[1];wipe(t,new RegExp(m[0]))}
  let edad='';
  if((m=t.n.match(/(?:^|\s)\+ ?(\d{1,2})\b|\bmayores de (\d{1,2})\b|\bedad:? ?(\d{1,2})\b|\ba partir de (\d{1,2}) anos\b/))){edad='+'+(m[1]||m[2]||m[3]||m[4]);wipe(t,new RegExp(m[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')))}
  else if((m=t.n.match(/\btp\b|todos los publicos|apta para todos/))){edad='TP';wipe(t,new RegExp(m[0]))}
  let genero='';
  for(const [rx,nom] of GENEROS){const mm=[...t.n.matchAll(new RegExp('\\b(?:genero:? ?)?(?:'+rx+')\\b','g'))].find(x=>/^genero/.test(x[0])||(zonaGen!=null&&x.index>=zonaGen));if(mm){genero=nom;const o=t.o.split(''),nn=t.n.split('');for(let i=mm.index;i<mm.index+mm[0].length;i++){o[i]=' ';nn[i]=' '}t.o=o.join('');t.n=nn.join('');break}}
  const {times,huerfanas}=sesionesDe(t);
  wipe(t,/\b(?:duracion|dura|sesiones?|horarios?|horas|pases?|genero|edad|clasificacion|minutos|min|esta semana|proxima semana|cada dia)\b/);
  const letras=(t.n.match(/[a-z]/g)||[]).length;
  const base={tipo:'pelicula',times,min,edad,genero,sinopsis:corta(sinopsis,300),notas};
  if(letras<3)return {cont:true,...base};
  let tit=t.o.split(/[,;|]| - | – |\(|\)/).map(x=>limpia(x,1)).filter(Boolean)[0]||'';
  tit=corta(titulo(tit),60);
  if(tit.length<2){notas.push('No he visto el título.');tit=''}
  if(huerfanas.length&&!Object.keys(times).length)notas.push('Veo horas pero no los días. Dime en qué días son (por ejemplo “viernes y sábado 18:00”).');
  return {...base,titulo:tit}}
const normT=s=>palabras(s).join(' ');
function empareja(films,tit){const a=normT(tit);if(!a)return null;
  let b=films.find(f=>normT(f.title)===a);if(b)return b;
  const w=palabras(tit);if(!w.length)return null;
  const c=films.map(f=>{const x=palabras(f.title);return [f,w.filter(y=>x.includes(y)).length/Math.max(w.length,x.length)]}).sort((p,q)=>q[1]-p[1])[0];
  return c&&c[1]>=0.8?c[0]:null}

/* ---------- entrada principal ---------- */
function parse(texto,ctx){ctx=Object.assign({tipo:'comercio',hoy:iso(new Date()),ahora:Date.now()},ctx||{});
  const acciones=[],dudas=[];texto=String(texto||'').trim().slice(0,3000);
  if(!texto)return {acciones,dudas,vacio:true};
  const bloques=texto.split(/\n+|;/).map(s=>s.trim()).filter(Boolean);
  if(/^\s*(?:ayuda|que puedes hacer|que sabes hacer|ejemplos?|como funciona)\b/.test(nrm(texto)))return {acciones,dudas,ayuda:true};
  if(ctx.tipo==='cine'){
    let prev=null;
    bloques.forEach(b=>{const nb=nrm(b);
      if(RX_RETIRA.test(nb)){aRetirar(b,ctx,dudas).forEach(a=>acciones.push(a));prev=null;return}
      const a=aPelicula(b,ctx);
      if(a.cont){if(prev){Object.keys(a.times).forEach(d=>{prev.times[d]=[...new Set([...(prev.times[d]||[]),...a.times[d]])].sort()});if(a.min&&!prev.min)prev.min=a.min;if(a.edad&&!prev.edad)prev.edad=a.edad;if(a.genero&&!prev.genero)prev.genero=a.genero}
        else dudas.push('No sé de qué película son: “'+corta(b,40)+'”. Empieza la línea con el título.');return}
      acciones.push(a);prev=a});
    acciones.filter(a=>a.tipo==='pelicula').forEach(a=>{
      const ex=empareja(ctx.films||[],a.titulo);
      if(ex){a.id=ex.id;a.existe=true;if(!a.min&&ex.min)a.min=ex.min;if(!a.edad&&ex.age)a.edad=ex.age;if(!a.genero&&ex.genre)a.genero=ex.genre;if(!a.sinopsis&&ex.about)a.sinopsis=ex.about;a.titulo=ex.title;
        if(!Object.keys(a.times).length){a.times=ex.times||{};a.notas.push('No has dicho las sesiones, así que mantengo las que ya tiene.')}}
      if(!a.min)a.notas.push('Falta la duración en minutos. Escríbela abajo.');
      if(!Object.keys(a.times).length)a.notas.push('Faltan las sesiones. Dime los días y las horas.')});
  }else{
    const grupos=[];
    bloques.forEach(b=>{b.split(/\.\s+(?=\S)/).forEach(s=>{const n=nrm(s),c=clase(n,ctx);
      const ultimo=grupos[grupos.length-1];
      if(c==='nada'){if(ultimo&&(ultimo.c==='oferta'||ultimo.c==='ultima_hora')&&b.indexOf(s)>0)ultimo.s.push(s);else dudas.push('No he entendido: “'+corta(s,60)+'”.');return}
      if(c==='ayuda')return;
      grupos.push({c,s:[s]})})});
    grupos.forEach(g=>{const tx=g.s.join('. ');
      if(g.c==='ultima_hora')acciones.push(aFlash(tx,ctx));
      else if(g.c==='oferta')acciones.push(aOferta(tx,ctx));
      else if(g.c==='horario'){const a=aHorario(tx,ctx);const prev=acciones.find(x=>x.tipo==='horario');if(prev){dudas.push('Has escrito dos veces el horario. Uso el primero.')}else acciones.push(a)}
      else if(g.c==='fidel'){const a=aFidel(tx,ctx);const prev=acciones.find(x=>x.tipo==='fidelizacion');if(prev){if(a.sellos!==undefined)prev.sellos=a.sellos;if(a.cumple!==undefined)prev.cumple=a.cumple;prev.notas.push(...a.notas)}else acciones.push(a)}
      else if(g.c==='retirar')aRetirar(tx,ctx,dudas).forEach(a=>acciones.push(a))});
    const nf=acciones.filter(a=>a.tipo==='fidelizacion');
    nf.forEach(a=>{if(a.sellos&&a.sellos.n&&ctx.sellos&&a.sellos.premio===''&&ctx.sellos.premio)a.sellos.premio=ctx.sellos.premio})}
  return {acciones,dudas}}

const EJEMPLOS={
  comercio:['Hoy me sobran 10 roscos, a 1 € hasta que cierre','2x1 en desayunos de lunes a viernes, hasta el 31 de enero','Abrimos de lunes a viernes de 9 a 14 y de 17 a 20:30, sábados de 9 a 14, domingo cerrado','Al décimo café, gratis. En tu cumpleaños, un café de regalo'],
  cine:['Dune 3, 135 min, +12, ciencia ficción. Viernes y sábado 18:00 y 21:00, domingo 17:30','Quita la película Dune 3']};

const COP={parse,EJEMPLOS,nrm,empareja,_:{aFlash,aOferta,aHorario,aFidel,aPelicula,fechaDe,precioDe,clase}};
if(typeof module!=='undefined'&&module.exports)module.exports=COP;else root.COP=COP;
})(typeof window!=='undefined'?window:globalThis);
