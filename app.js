/* ================= LIFE QUEST · LÓGICA DEL JUEGO =================
   El contenido editable (misiones fijas, fondo, ideas del hogar...) está en data.js. */
const BG="img/fondo.png";
document.documentElement.style.setProperty("--scene","url('"+BG+"')");

/* ================= ESTADO ================= */
/* v2: versión nueva que empieza de cero. No lee los datos guardados por la versión anterior (lifequest.v1). */
const KEY="lifequest.v2";
const newP=()=>({hearts:3,xp:0,monthXP:0,quota:150,missed:0,res:{dinero:0,tiempo:0,conocimientos:0,habilidades:0,contactos:0,experiencia:0,relacion:0},fund:0,side:{phone:0,upg:0},salaryFrom:"",salary:0,spinAt:0,fz:[]});
let S=load(),tab="dash";
function ym(d=new Date()){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")}
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.p){s.tt=s.tt||{};s.cm=s.cm||{};s.ov=s.ov||{};s.sg=s.sg||{};s.tl=s.tl||{};s.pt=s.pt||{};s.punt=s.punt||0;s.hg=s.hg||{};s.hgs=s.hgs||Date.now();s.lg=s.lg||{};s.hb=s.hb||{};s.cd=s.cd||{};s.rt=s.rt||{};s.dy=s.dy||{};s.rc=s.rc||{};for(const k in s.p)s.p[k].res.relacion=s.p[k].res.relacion||0;return s}}catch(e){}
 return{role:null,p:{vero:newP(),diego:newP()},tasks:{},cm:{},ov:{},sg:{},tl:{},tt:{},pt:{},punt:0,hg:{},lg:{},hb:{},cd:{},rt:{},dy:{},rc:{},hgs:Date.now(),month:ym(),punish:{vero:"Cena preparada por quien falló + 1 semana de tareas del hogar.",diego:"Cena preparada por quien falló + 1 semana de tareas del hogar."},updated:0}}
function save(keys){const t=Date.now();S.updated=t;for(const k of(keys||(S.role?[S.role]:[])))S.pt[k]=t;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(dbu()){clearTimeout(syT);syT=setTimeout(()=>syncNow(),1500)}}
const $=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const lvl=p=>Math.floor(p.xp/250)+1;
const allTasks=()=>[...QUESTS.flatMap(q=>q.tasks.map(tkO).filter(Boolean)),...Object.values(S.cm).filter(m=>!m.del).flatMap(cmTasks)];
const fundTotal=s=>s.p.vero.fund+s.p.diego.fund;
const me=()=>S.role;

/* Cierre automático de mes: la cuota mensual es solo una meta, ya NO quita vidas.
   Al cambiar de mes solo se pone a 0 el XP del mes. */
function rollMonths(){if(S.month>=ym())return;
 for(const k of["vero","diego"])S.p[k].monthXP=0;
 S.month=ym();save(["vero","diego"])}

/* ===== Vidas =====
   loseLife: quita 1 vida (lo usará la carta semanal). Al llegar a 0 se aplica wipeOut. */
function loseLife(k){const p=S.p[k];p.hearts=Math.max(0,p.hearts-1);if(p.hearts<=0)wipeOut(k);save([k])}
/* Sin vidas: vuelve al nivel 1 con 0 XP y 3 vidas nuevas, y queda el castigo pendiente.
   Las misiones completadas y los recursos se conservan como historial. */
function wipeOut(k){const p=S.p[k];logChange(k,"reinicio",lvl(p),1);p.xp=0;p.monthXP=0;p.hearts=3;p.pen=Date.now()}

function toggle(id,xp,rk){const k=me();if(!k)return;
  if(rk=="dinero"&&moneyLocked(k)){toast("Misión de dinero bloqueada hasta tu mes de salario.",1);render();return}
  const cm0=S.cm[String(id).split("_")[0]];if(cm0&&cm0.proj&&!UNLOCKS[cm0.proj].cond()){toast("Este proyecto todavía está bloqueado.",1);render();return}
 const p=S.p[k];
 const on=!S.tasks[id];S.tasks[id]=on;S.tt[id]=Date.now();const sg=on?1:-1;
 p.xp=Math.max(0,p.xp+sg*xp);p.monthXP=Math.max(0,p.monthXP+sg*xp);
 if(rk)p.res[rk]=Math.max(0,p.res[rk]+sg);save();render()}

/* ================= VISTAS ================= */
/* ===== Sistema de desbloqueos reutilizable =====
   Cada elemento: nombre, icono, fecha (opcional), condición, descripción, razón, frase y progreso.
   Cuando cond() pasa a true el elemento se marca como desbloqueado solo, sin tocar código. */
const MESES=["ENERO","FEBRERO","MARZO","ABRIL","MAYO","JUNIO","JULIO","AGOSTO","SEPTIEMBRE","OCTUBRE","NOVIEMBRE","DICIEMBRE"];
const DIAS=["DOMINGO","LUNES","MARTES","MIÉRCOLES","JUEVES","VIERNES","SÁBADO"];
const mesTxt=v=>{const[y,m]=v.split("-").map(Number);return MESES[m-1]+" "+y};
const mStart=v=>{const[y,m]=v.split("-").map(Number);return new Date(y,m-1,1)};
const CAMP_START="2026-11";
const dateProg=to=>{const a=mStart(CAMP_START).getTime(),b=mStart(to).getTime();return Math.max(0,Math.min(99,(Date.now()-a)/(b-a)*100))};
const anySalary=()=>!moneyLocked("vero")||!moneyLocked("diego");
const UNLOCKS={
 /* La empresa de papá ya empezó: siempre activa. */
 fam:{icon:"🚛",name:"Empresa de transporte de papá",
  desc:"Misiones para documentar, entender y mejorar la empresa familiar antes de construir la nuestra.",
  quote:"Estoy construyendo conocimiento antes de construir la empresa.",
  cond:()=>true,prog:()=>100},
 pudo:{icon:"🚚",name:"Proyecto logístico PUDO",date:PUDO_FROM,
  desc:"Nuestro propio proyecto logístico. Todavía no está definido: empieza en 2029.",
  reason:"Primero aprendemos con la empresa de papá. El proyecto se definirá más adelante.",
  quote:"Este proyecto existe, pero todavía no es el momento de jugar esta misión.",
  cond:()=>ym()>=PUDO_FROM,prog:()=>dateProg(PUDO_FROM)},
 eco:{icon:"💰",name:"Economía",fem:true,condText:"Registrar el primer sueldo.",
  desc:"Se desbloquea cuando registres tu primer sueldo.",
  reason:"La economía todavía no comienza porque todavía no tenemos ingresos que gestionar.",
  quote:"Cuando empieces a generar ingresos, desbloquearás el sistema económico.",
  cond:anySalary,prog:()=>0}
};
const SEENK="lifequest.v2.seen";let JUST=[];
function readSeen(){try{return JSON.parse(localStorage.getItem(SEENK))}catch(e){return null}}
function checkUnlocks(){let seen=readSeen();const first=!seen;seen=seen||{};const nw=[];
 for(const id in UNLOCKS){if(UNLOCKS[id].cond()){if(!seen[id]){seen[id]=1;if(!first)nw.push(id)}}else delete seen[id]}
 try{localStorage.setItem(SEENK,JSON.stringify(seen))}catch(e){}return nw}
const pendingUnlock=()=>{const x=readSeen();return!!x&&Object.keys(UNLOCKS).some(id=>UNLOCKS[id].cond()&&!x[id])};
setInterval(()=>{if(pendingUnlock())render()},60000);
const TABS=[["dash","🏠 Centro de mando"],["hab","✅ Hábitos"],["camp","🎯 Misiones"],["sug","💗 Sugerencias"],["time","⏳ Timeline"],["hogar","🏠 Hogar"],["cfg","⚙️ Ajustes"],["fut","🚀 Proyectos futuros"],["eco","💰 Economía","eco"]];
function lockCard(id,extra){const u=UNLOCKS[id],open=u.cond(),pr=Math.round(u.prog());
 const st=open?"🔓 DESBLOQUEAD"+(u.fem?"A":"O"):"🔒 BLOQUEAD"+(u.fem?"A":"O");
 return `<div class="card lockc ${open?"open":""} ${JUST.includes(id)?"just":""}"><div class="ic">${open?"🔓":"🔒"}</div>
 <div class="kick2" style="margin:8px 0 6px">${u.icon} ${u.name.toUpperCase()}</div><div><span class="st ${open?"on":"off"}">${st}</span></div>
 <div class="lcrow">${u.desc}</div>
 ${open?"":`<div class="lcrow"><b>${u.date?"Se desbloquea:":"Condición:"}</b> ${u.date?mesTxt(u.date):u.condText}</div><div class="lcrow"><b>Razón:</b> ${u.reason}</div>
 ${u.date?`<div class="sm mut">Progreso hacia desbloqueo</div><div class="bar g"><i style="width:${pr}%"></i></div><b>${pr}%</b>`:""}`}
 <div class="quote">“${u.quote}”</div>${extra||""}</div>`}
function cover(img,title,sub,big,kick){return `<div class="hero2${big?" big":""}"><h1>${title}</h1>${sub?`<div class="sub">${sub}</div>`:""}${kick?`<div class="kick">${kick}</div>`:""}</div>`}
function taskRow(t,ro){const on=S.tasks[t[0]];const lock=ro||(t[2]=="V"&&me()!="vero")||(t[2]=="D"&&me()!="diego");const o=t[2]=="A"?"Ambos":t[2]=="V"?"Vero":"Diego";
 return `<label class="task ${on?"done":""}"><input type="checkbox" ${on?"checked":""} ${lock?`disabled title="${ro?"Bloqueada hasta tu mes de salario":"Misión de otra persona"}"`:""} onchange="toggle('${t[0]}',${t[3]},'${t[4]}')"><span>${t[1]} <span class="tag">${o}</span><span class="tag">+${t[3]} XP</span></span></label>`}
function hearts(p){const f=fzLive(p).length;return `<span class="hearts" aria-label="${p.hearts} vidas">${"♥".repeat(p.hearts)}<span class="x">${"♥".repeat(3-p.hearts)}</span></span>${f?` <span class="fzc" title="${f} congelador${f>1?"es":""} de corazón">❄️${f}</span>`:""}`}
/* ================= PERSONAJES (pixel art) ================= */
const NM={vero:"Vero",diego:"Diego"};
const SPR={
 vero:{pal:{a:"#5a321f",b:"#8a5333",c:"#37190f",d:"#f6c29b",e:"#dc9b72",f:"#ffffff",g:"#2a1a14",h:"#ee9a86",i:"#b8473f",j:"#5b7fcb",k:"#3a5aa0",l:"#2a4380"},
  rows:["......aaaa......", "....aaaaaaaa....", "...aabbbaaaaa...", "...aaaaabbaaa...", "..aaaaaaaaaaca..", "..aaaaaddddaca..", "..aaadddddedca..", "..aaadfddfedca..", "..aaadgddgedca..", "..aaaheddehaca..", "..aaaddiideaaa..", "..aaaaddddaaaa..", "..jjjkddddklll..", "..jjjkkddkklll..", "..jjjkkdkkklll..", "..jjjkkkkkklll.."]},
 diego:{pal:{a:"#80512d",b:"#b0804a",c:"#573318",d:"#dc9b72",e:"#f6c29b",f:"#ffffff",g:"#2a1a14",h:"#ee9a86",i:"#b8473f",j:"#c0cbda",k:"#eef3f9"},
  rows:["......aaaa......", "....abbbbaaa....", "...aabbbbaaaa...", "...abbaaaacca...", "...cbbaaaaccc...", "...cbbaaaaccc...", "...caccaacccc...", "...deefaafded...", "...deegeegded...", ".....hdeedh.....", ".....eeiied.....", "......eeee......", "..fffjeeeejjjj..", "..fffkkeekkjjj..", "..fffkkekkkjjj..", "..fffkkkkkkjjj.."]}};
function sprite(k){const {pal,rows}=SPR[k];let r="";rows.forEach((row,y)=>{let x=0;while(x<row.length){const c=row[x];if(c=="."){x++;continue}let n=1;while(row[x+n]==c)n++;r+=`<rect x="${x}" y="${y}" width="${n}" height="1" fill="${pal[c]}"/>`;x+=n}});return r}
function avatar(k){return `<svg viewBox="0 0 56 64" aria-hidden="true"><polygon class="hxo" points="28,2 54,17 54,47 28,62 2,47 2,17" fill="#101822" stroke-width="3.5"/><g clip-path="url(#hxc)"><svg x="10" y="18" width="36" height="36" viewBox="0 0 16 16" shape-rendering="crispEdges">${sprite(k)}</svg></g></svg>`}
const LOGO='<svg class="lg" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3 57 17.5v29L32 61 7 46.5v-29z" fill="#161e27" stroke="#f2b134" stroke-width="3"/><path d="M32 14c-8 0-13 6-13 12.5C19 36 32 50 32 50s13-14 13-23.5C45 20 40 14 32 14z" fill="#4aa3df"/><circle cx="32" cy="26" r="5.5" fill="#0d1218"/><path d="M16 52l9-6 7 4 9-7 7 3" fill="none" stroke="#f2b134" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function charsHTML(){return["vero","diego"].map(k=>`<button class="ch ${me()==k?"on":""}" onclick="setRole('${k}')" aria-pressed="${me()==k}" title="Jugar como ${NM[k]}">${avatar(k)}<span>${NM[k]}</span></button>`).join("")}
function roleHTML(){const sub={vero:"Operaciones y negocio",diego:"Software y plataforma"};
 return `<div class="hero2 big">${LOGO}<h1>Elige tu personaje</h1><div class="sub">¿Quién juega ahora?</div><div class="kick">Vero &amp; Diego</div><div style="margin-top:12px"><button class="b s" onclick="openTut()">❓ ¿Cómo se juega?</button></div></div>
 <div class="pick">${["vero","diego"].map(k=>{const p=S.p[k];return `<button class="pcard" onclick="setRole('${k}')">${avatar(k)}<h2>${NM[k].toUpperCase()}</h2><div class="mut">${sub[k]}</div><div style="margin:8px 0">${hearts(p)}</div><div class="sm">Nivel ${lvl(p)} · ${p.xp} XP</div><span class="b go">¡Jugar como ${NM[k]}!</span></button>`}).join("")}</div>`}
/* ===== Centro de mando (HUD) ===== */
function availTasks(k){const out=[],L=k=="vero"?"V":"D";
 QUESTS.forEach(q=>{if(q.id=="caracas"||q.id==k)q.tasks.map(tkO).filter(Boolean).forEach(t=>out.push(t))});
 Object.values(S.cm).filter(m=>!m.del&&m.steps).forEach(m=>{if(m.proj&&!UNLOCKS[m.proj].cond())return;cmTasks(m).forEach(t=>out.push(t))});
 return out.filter(t=>(t[2]=="A"||t[2]==L)&&!(t[4]=="dinero"&&moneyLocked(k)))}
const pendingFor=k=>availTasks(k).filter(t=>!S.tasks[t[0]]);
/* Misiones activas del perfil: cada misión cuenta una vez (no cada paso).
   g="camp": las de la pestaña Misiones · g="fam": las de la empresa de papá (se muestran aparte).
   Las de dinero no cuentan mientras estén bloqueadas por el sueldo. */
function activeMissions(k){const L=k=="vero"?"V":"D",lk=moneyLocked(k),out=[];
 QUESTS.forEach(q=>{if(q.id=="caracas"||q.id==k)q.tasks.map(tkO).filter(Boolean).forEach(t=>{if((t[2]=="A"||t[2]==L)&&!S.tasks[t[0]]&&!(t[4]=="dinero"&&lk))out.push({t:t[1],g:"camp",r:t[4],xp:t[3]})})});
 Object.values(S.cm).filter(m=>!m.del&&m.steps&&(m.owner==k||m.owner=="A")).sort((a,b)=>(a.c||0)-(b.c||0)).forEach(m=>{
  if(m.proj&&!UNLOCKS[m.proj].cond())return;if(m.res=="dinero"&&lk)return;if(cmTasks(m).every(t=>S.tasks[t[0]]))return;out.push({t:m.title,g:m.proj?"fam":"camp",r:RES[m.res]?m.res:"experiencia",xp:cmTasks(m).filter(t=>!S.tasks[t[0]]).reduce((a,t)=>a+t[3],0)})});
 return out}
function weekKey(d){const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-(x.getDay()+6)%7);return x.getTime()}
function streakWeeks(){const ws=new Set(allTasks().filter(t=>S.tasks[t[0]]&&S.tt[t[0]]).map(t=>weekKey(S.tt[t[0]])));
 const prev=w=>{const d=new Date(w);d.setDate(d.getDate()-7);return weekKey(d)};let w=weekKey(Date.now()),c=0;if(!ws.has(w))w=prev(w);while(ws.has(w)){c++;w=prev(w)}return c}
/* ===== Centro de mando = Oficina =====
   Etapas de la oficina: para ampliarla en el futuro, añade al final de OFFICES un objeto
   { min:<nivel mínimo>, name:"...", img:"<png>", hot:{vero:"<puntos svg>",diego:"<puntos svg>"} } (orden ascendente por nivel).
   La etapa mostrada sale del nivel del personaje activo (lvl), sin tocar el sistema de niveles. `hot` son las zonas clicables de cada computadora (viewBox 176x150). */
const OFFICES=[{min:1,name:"Oficina inicial",img:"img/oficina.png",hot:{vero:"55.0,56.5 45.0,61.5 45.0,55.0 55.0,50.0",diego:"121.0,56.5 131.0,61.5 131.0,55.0 121.0,50.0"}}];
function officeFor(k){const l=lvl(S.p[k]);let o=OFFICES[0];OFFICES.forEach(x=>{if(l>=x.min)o=x});return o}
function profileHud(k){const p=S.p[k],am=activeMissions(k),pct=Math.min(100,p.monthXP/p.quota*100),into=p.xp%250;
 return `<div class="card of-prof"><div class="kick2">👤 PERFIL</div>
 <div class="pbig">${avatar(k)}<div><h2>${NM[k].toUpperCase()}</h2>${hearts(p)}</div></div>
 <div class="of-lv"><span class="lvb">NV ${lvl(p)}</span><div class="of-lvbar"><div class="bar"><i style="width:${into/2.5}%"></i></div><div class="sm mut">${into}/250 XP al Nivel ${lvl(p)+1}</div></div></div>
 <div class="sec">⭐ XP del mes</div><div class="bar g"><i style="width:${pct}%"></i></div><div class="sm mut">${p.monthXP}/${p.quota} XP</div>
 <div class="sec">Recursos</div><div class="rgrid">${Object.entries(RES).map(([r,l])=>`<div class="rt" title="${esc(l)}"><i>${l.split(" ")[0]}</i><b>${r=="dinero"?"$"+p.res[r]:p.res[r]}</b></div>`).join("")}</div>
 <div class="sec">⚔️ Misiones activas · ${am.length}</div>${am.length?`<div class="sm mut">Puedes ganar ${am.reduce((a,x)=>a+x.xp,0)} XP</div>`:'<div class="sm mut">Sin misiones pendientes.</div>'}
 ${Object.entries(RES).map(([r,l])=>{const g=am.filter(x=>x.r==r);return g.length?`<div class="sm" style="display:flex;justify-content:space-between;gap:8px;margin-top:8px"><b>${l}</b><b style="white-space:nowrap">${g.reduce((a,x)=>a+x.xp,0)} XP</b></div>${g.map(x=>`<div class="sm ml" style="display:flex;justify-content:space-between;gap:8px"><span>▸ ${x.g=="fam"?"🚛 ":""}${esc(x.t)}</span><span class="mut" style="white-space:nowrap">+${x.xp} XP</span></div>`).join("")}`:""}).join("")}</div>`}
function dateHud(){const d=new Date();return `<div class="card of-date" aria-live="polite"><div class="hdm" id="hdMes">${MESES[d.getMonth()]} ${d.getFullYear()}</div><div class="hdd" id="hdDia">DÍA ${d.getDate()}</div><i class="hdw" id="hdDow">${DIAS[d.getDay()]}</i></div>`}
function hotTip(e,c){const t=document.getElementById("hotTip");if(!t||c!==me())return;t.textContent="💻 Trabajo de "+NM[c];t.style.display="block";t.style.left=(e.clientX+16)+"px";t.style.top=(e.clientY-36)+"px"}
function hotOff(){const t=document.getElementById("hotTip");if(t)t.style.display="none"}
function vDash(){const k=me()||"vero",o=officeFor(k);
 const hs=["vero","diego"].map(c=>c==k?`<polygon class="hs own" points="${o.hot[c]}" tabindex="0" role="button" aria-label="Abrir la computadora de ${NM[c]}" onclick="openPC('${c}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openPC('${c}')}" onmousemove="hotTip(event,'${c}')" onmouseleave="hotOff()" onblur="hotOff()"/>`:`<polygon class="hs" points="${o.hot[c]}"/>`).join("");
 return `<div class="of"><div class="of-l">${profileHud(k)}${dayPanel(k)}${songFor(k)?songCard(songFor(k)):""}${cdPanel(k)}${rtPanel(k)}${hgPanel(k)}</div><div class="of-stage" data-office="${OFFICES.indexOf(o)}">${dateHud()}<div class="of-tag"><b>🏢 ${esc(o.name).toUpperCase()}</b><span class="sm mut">Crecerá al subir de nivel</span></div><div class="of-scene"><img class="of-img" src="${o.img}" alt="Oficina de Vero y Diego trabajando juntos"><svg class="of-hot" viewBox="0 0 176 150">${hs}</svg>${hgScene(k,HG_OFF)}</div><div class="cta"><button class="b" onclick="tab='camp';render()">¡A por mis misiones!</button></div><div id="hotTip"></div></div></div>`}
/* ventana de computadora: Current Quest / Next Milestone */
let pcK=null,pcT=0;
/* Tarjeta "Current Level": nivel del personaje (sube cada 250 XP). */
function lvlCard(p){const into=p.xp%250;return `<div class="pcc"><div class="pck">🗺️ CURRENT LEVEL</div><div class="pcn">NIVEL ${lvl(p)}</div><div class="bar"><i style="width:${into/2.5}%"></i></div><div class="sm mut">${into}/250 XP al Nivel ${lvl(p)+1}</div></div>`}
function pcBody(k,t){const p=S.p[k];
 if(t==0){const all=availTasks(k),pend=all.filter(x=>!S.tasks[x[0]]),q=pend[0],dn=all.length-pend.length;
  return `<div class="pcq"><div class="pck">⚔️ CURRENT QUEST</div><h2>${q?esc(q[1]):"¡Todo al día! 🎉"}</h2><div class="sm mut">${q?"Tu próxima misión pendiente · +"+q[3]+" XP":"No tienes misiones pendientes. Crea una nueva en Misiones."}</div><div class="bar"><i style="width:${all.length?dn/all.length*100:0}%"></i></div><div class="sm mut">${dn}/${all.length} misiones completadas</div></div>
  <div class="pcgrid">${lvlCard(p)}
  <div class="pcc"><div class="pck">✨ MONTHLY XP</div><div class="pcn">${p.monthXP}<small>/${p.quota}</small></div><div class="bar g"><i style="width:${Math.min(100,p.monthXP/p.quota*100)}%"></i></div></div></div>
  <div class="pck" style="margin-top:16px">PRÓXIMAS MISIONES · TUYAS Y COMPARTIDAS</div>${pend.slice(0,6).map(x=>`<div class="pct">▸ ${esc(x[1])}</div>`).join("")||'<div class="sm mut">Sin misiones pendientes.</div>'}`}
 const now=ym(),up=tlItems(k).filter(x=>!x.dn&&x.d>=now),nm=up[0],tx=x=>esc((x.e||"")+" "+x.x);
 return `<div class="pcq"><div class="pck">🏁 NEXT MILESTONE</div><h2>${nm?tx(nm):"—"}</h2><div class="sm mut">${nm?mesTxt(nm.d):"Añade hitos en la pestaña Timeline"}</div></div>
 <div class="pcgrid"><div class="pcc"><div class="pck">⏳ DAYS UNTIL</div><div class="pcn">${nm?msDays(nm.d):"—"}</div><div class="sm mut">días para el siguiente hito</div></div>
 ${lvlCard(p)}</div>
 <div class="pck" style="margin-top:16px">PRÓXIMOS HITOS</div>${up.slice(0,5).map(x=>`<div class="pcm2"><span>${tx(x)}</span><span class="mut sm">${mesTxt(x.d)} · ${msDays(x.d)} d</span></div>`).join("")||'<div class="sm mut">Sin hitos pendientes.</div>'}`}
function renderPC(){const k=pcK,T=["⚔️ Current Quest","🏁 Next Milestone"];
 document.getElementById("pctabs").innerHTML=T.map((n,i)=>`<button class="${pcT==i?"on":""}" onclick="pcT=${i};renderPC()">${n}</button>`).join("");
 document.getElementById("pcurl").textContent="🔒 lifequest://"+k+"/trabajo/"+(pcT?"next-milestone":"current-quest");
 document.getElementById("pcbody").innerHTML=pcBody(k,pcT)}
function openPC(k){if(k!==me())return;pcK=k;pcT=0;hotOff();renderPC();document.getElementById("pc").classList.add("on");const x=document.getElementById("pcx");x&&x.focus()}
function closePC(){const e=document.getElementById("pc");e&&e.classList.remove("on")}
document.addEventListener("keydown",e=>{if(e.key==="Escape")closePC()});
setInterval(()=>{const m=document.getElementById("hdMes");if(!m)return;const d=new Date();m.textContent=MESES[d.getMonth()]+" "+d.getFullYear();document.getElementById("hdDia").textContent="DÍA "+d.getDate();document.getElementById("hdDow").textContent=DIAS[d.getDay()]},30000);
function cmTasks(m){const o=m.owner=="vero"?"V":m.owner=="diego"?"D":"A";return m.steps.map((x,i)=>[m.id+"_"+i,x,o,Math.max(5,Math.round(m.xp/m.steps.length)),m.res])}
const myMissions=o=>Object.values(S.cm).filter(m=>!m.del&&!m.proj&&m.owner==o&&m.steps).sort((a,b)=>(a.c||0)-(b.c||0));
function cmCard(m,ro){const ts=cmTasks(m),d=ts.filter(t=>S.tasks[t[0]]).length;
  return `<div class="mis"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(m.title)}${m.sug?` <span class="tag" style="color:#ff8fc2;border-color:#ff8fc2">💗 Sugerencia de ${NM[m.sugBy]}</span>`:""}</h3><span class="st ${d==ts.length?"fin":"on"}">${d==ts.length?"✔ Completada":d+"/"+ts.length}</span></div>
  <div class="mut sm">${esc(m.why||"")}</div><div class="sm mut">${m.due?"Para "+esc(m.due)+" · ":""}${m.xp} XP${m.proj?" · "+(m.owner=="A"?"Ambos":NM[m.owner]):m.owner=="A"?" · de los dos":""}</div>
  <div class="bar"><i style="width:${d/ts.length*100}%"></i></div>${ts.map(t=>taskRow(t,ro)).join("")}
  <div class="row" style="margin-top:8px"><button class="b s" onclick="openMission('${m.id}')">✏️ Editar misión</button><button class="b s" onclick="delMission('${m.id}')">🗑️ Eliminar misión</button></div></div>`}
let editId=null,editProj=null;
function openMission(id,proj){const m=$("mm"),e=id?S.cm[id]:null;editId=e?id:null;editProj=e?e.proj||null:(proj||null);
  const dn=!!e&&cmTasks(e).some(t=>S.tasks[t[0]]),xv=e?e.xp:120,fo=[[60,"Fácil · 60 XP"],[120,"Media · 120 XP"],[240,"Difícil · 240 XP"]];
  if(!fo.some(o=>o[0]==xv))fo.push([xv,"Personalizada · "+xv+" XP"]);
  m.firstElementChild.innerHTML=`<div class="row" style="justify-content:space-between"><h2 style="margin:0">${e?"Editar misión":"Nueva misión"}${editProj?" · Empresa de papá":""}</h2><button class="b s" onclick="closeMission()" aria-label="Cerrar">✕</button></div>
  <div class="sm mut">${e?"Cambia lo que necesites y guarda.":"Responde estas preguntas y la misión aparece en tus misiones."}</div>
  ${dn?'<div class="sm mut" style="margin-top:6px">Esta misión ya tiene pasos completados: no se puede cambiar su dificultad, categoría ni la cantidad de pasos.</div>':""}
  <label>1. ¿Cómo se llama la misión?</label><input type="text" id="nm_t" maxlength="80" value="${esc(e?e.title:"")}">
  <label>2. ¿Qué quieres lograr y por qué importa?</label><textarea id="nm_w">${esc(e?e.why||"":"")}</textarea>
  ${editProj?`<label>3. ¿Quién trabaja en esta misión?</label><select id="nm_o" ${dn?"disabled":""}>${[["vero","Vero"],["diego","Diego"],["A","Ambos"]].map(o=>`<option value="${o[0]}" ${(e?e.owner:"A")==o[0]?"selected":""}>${o[1]}</option>`).join("")}</select>`:`<label>3. ¿Es solo tuya o de los dos?</label><select id="nm_o" ${e?"disabled":""}><option value="me">Solo mía</option><option value="A" ${e&&e.owner=="A"?"selected":""}>De los dos</option></select>`}
  <label>4. ¿Para qué mes quieres terminarla?</label><input type="month" id="nm_d" value="${esc(e?e.due||"":"")}">
  <label>5. ¿Qué tan difícil es?</label><select id="nm_f" ${dn||(e&&e.sug)?"disabled":""}>${fo.map(o=>`<option value="${o[0]}" ${o[0]==xv?"selected":""}>${o[1]}</option>`).join("")}</select>
  <label>6. ¿Qué recurso te hace crecer? (categoría)</label><select id="nm_r" ${dn?"disabled":""}>${Object.entries(RES).map(([r,l])=>`<option value="${r}" ${e&&e.res==r?"selected":""}>${l}</option>`).join("")}</select>
  <label>7. ¿Cuáles son los pasos? (uno por línea, máximo 12)</label><textarea id="nm_s">${esc(e?e.steps.join("\n"):"")}</textarea>
  <div class="row" style="margin-top:14px;justify-content:flex-end"><button class="b s" onclick="closeMission()">Cancelar</button><button class="b" onclick="addMission()">${e?"Guardar cambios":"Crear misión"}</button></div>`;
  m.style.display="flex";setTimeout(()=>{const t=$("nm_t");t&&t.focus()},50)}
function closeMission(){$("mm").style.display="none";editId=null;editProj=null}
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMission()});
function addMission(){const g=i=>$(i).value.trim();const title=g("nm_t"),steps=g("nm_s").split("\n").map(x=>x.trim()).filter(Boolean).slice(0,12);
  if(!title||!steps.length){toast("Falta el nombre o al menos un paso.",1);return}
  if(editId&&S.cm[editId]){const m=S.cm[editId],dn=cmTasks(m).some(t=>S.tasks[t[0]]);
    if(dn&&steps.length!=m.steps.length){toast("Con pasos completados no puedes cambiar la cantidad de pasos.",1);return}
    m.title=title;m.why=g("nm_w");m.due=g("nm_d");m.steps=steps;if(!dn){if(!m.sug)m.xp=parseInt(g("nm_f"))||m.xp;m.res=g("nm_r");if(m.proj)m.owner=g("nm_o")}m.t=Date.now();
    closeMission();save();render();toast("Misión actualizada ✔");return}
  const k=me()||"vero",n=Date.now(),id="m"+n.toString(36)+Math.random().toString(36).slice(2,5);
  const pj=editProj;S.cm[id]={id,owner:pj?g("nm_o"):(g("nm_o")=="A"?"A":k),title,why:g("nm_w"),due:g("nm_d"),xp:parseInt(g("nm_f"))||120,res:g("nm_r"),steps,c:n,t:n};if(pj)S.cm[id].proj=pj;
  closeMission();save();tab=pj?"fut":"camp";render();toast("Misión creada ✔")}
function delMission(id){if(!confirm("¿Eliminar esta misión?"))return;const m=S.cm[id];m.del=true;m.t=Date.now();save();render()}
/* misiones de la campaña (fijas): se pueden editar o quitar mediante "ov" */
function tkO(t){const o=S.ov&&S.ov[t[0]];if(!o)return t;if(o.del)return null;return[t[0],o.text!=null?o.text:t[1],t[2],o.xp!=null?o.xp:t[3],o.res!=null?o.res:t[4]]}
const baseQ=id=>QUESTS.flatMap(q=>q.tasks).find(t=>t[0]==id);
function openQ(id){const t=tkO(baseQ(id)),dn=!!S.tasks[id],m=$("mm");editId=null;
  m.firstElementChild.innerHTML=`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Editar misión</h2><button class="b s" onclick="closeMission()" aria-label="Cerrar">✕</button></div>
  ${dn?'<div class="sm mut" style="margin-top:6px">Ya está completada: solo se puede cambiar el nombre. Desmárcala para cambiar XP o categoría.</div>':""}
  <label>Nombre de la misión</label><input type="text" id="nq_t" maxlength="120" value="${esc(t[1])}">
  <label>XP</label><input type="number" id="nq_x" min="1" value="${t[3]}" ${dn?"disabled":""}>
  <label>Categoría</label><select id="nq_r" ${dn?"disabled":""}>${Object.entries(RES).map(([r,l])=>`<option value="${r}" ${r==t[4]?"selected":""}>${l}</option>`).join("")}</select>
  <div class="row" style="margin-top:14px;justify-content:flex-end"><button class="b s" onclick="closeMission()">Cancelar</button><button class="b" onclick="saveQ('${id}')">Guardar cambios</button></div>`;
  m.style.display="flex";setTimeout(()=>{const x=$("nq_t");x&&x.focus()},50)}
function saveQ(id){const t=$("nq_t").value.trim();if(!t){toast("Escribe un nombre para la misión.",1);return}
  const o=Object.assign({},S.ov[id],{text:t,t:Date.now()});
  if(!S.tasks[id]){o.xp=Math.max(1,parseInt($("nq_x").value)||1);o.res=$("nq_r").value}
  S.ov[id]=o;closeMission();save();render();toast("Misión actualizada ✔")}
function delQ(id){if(S.tasks[id]){toast("Desmarca la misión antes de eliminarla.",1);return}
  if(!confirm("¿Eliminar esta misión?"))return;S.ov[id]=Object.assign({},S.ov[id],{del:true,t:Date.now()});save();render()}
function qRow(t,lk){return `<div class="trow">${taskRow(t,lk)}<div class="tb"><button class="b s" onclick="openQ('${t[0]}')">✏️ Editar misión</button><button class="b s" onclick="delQ('${t[0]}')">🗑️ Eliminar misión</button></div></div>`}
/* bloqueo de misiones de dinero hasta el mes de salario de cada perfil */
const moneyLocked=k=>{const p=S.p[k];return!(p&&p.salaryFrom&&ym()>=p.salaryFrom)};
function salaryNote(k){const f=S.p[k].salaryFrom;return f?`Se desbloquea en ${f}, el mes en que ${NM[k]} registra salario.`:`Se desbloquea cuando ${NM[k]} registre salario: define ese mes en Ajustes.`}
function catBox(c,html,lk,k){return `<div class="card box"><div class="row" style="justify-content:space-between"><h3>${RES[c]}</h3>${lk?'<span class="st off">🔒 Bloqueada</span>':""}</div>${lk?`<div class="sm mut" style="margin-bottom:6px">${salaryNote(k)}</div>`:""}${html}</div>`}
function sideHTML(lk){return SIDE.map(x=>{const v=S.p.vero.side[x.id];return `<div class="mis"><h3 style="margin:0">${x.t}</h3><div class="sm mut">Meta $${x.goal} antes de ${x.by}</div><div class="bar g"><i style="width:${Math.min(100,v/x.goal*100)}%"></i></div><div class="row"><b>$${v}</b><input type="number" id="sd_${x.id}" placeholder="Monto" style="width:110px" ${lk?"disabled":""}><button class="b s" ${lk?"disabled":""} onclick="addSide('${x.id}')">Sumar</button></div></div>`}).join("")}
function campSection(quest,owner,k,side,locked){const lk=moneyLocked(k),by={};Object.keys(RES).forEach(c=>by[c]="");
  quest.tasks.map(tkO).filter(Boolean).forEach(t=>{by[t[4]]+=qRow(t,lk&&t[4]=="dinero")});
  if(side)by.dinero=sideHTML(lk)+by.dinero;
  myMissions(owner).forEach(m=>{const c=by[m.res]!==undefined?m.res:"experiencia";by[c]+=cmCard(m,lk&&c=="dinero")});
  return `<div class="card" style="margin-bottom:14px"><h3>${quest.t}</h3><div class="mut sm">${quest.d}</div></div><div class="grid" style="margin-bottom:14px;align-items:start">${Object.keys(RES).filter(c=>by[c]).map(c=>{if(!(lk&&c=="dinero"))return catBox(c,by[c],false,k);locked.push(`<div><div class="sm mut">${quest.t}</div>${catBox(c,by[c],true,k)}</div>`);return""}).join("")}</div>`}
function vCamp(){const k=me()||"vero",q=id=>QUESTS.find(x=>x.id==id),locked=[];
 return cover("car","Misiones de "+NM[k],"Tus misiones personales y la campaña compartida")+
 `<div class="row" style="justify-content:space-between;margin-bottom:10px"><h2 style="margin:0">Mis misiones · ${NM[k]}</h2><button class="b" onclick="openMission()">➕ Nueva misión</button></div>`+
 campSection(q(k),k,k,k=="vero",locked)+`<h2>Misión compartida</h2>`+campSection(q("caracas"),"A",k,false,locked)+(locked.length?`<h2>🔒 Bloqueadas</h2><div class="grid" style="align-items:start">${locked.join("")}</div>`:"")}
function addSide(id){if(moneyLocked("vero")){toast("Bloqueada hasta tu mes de salario.",1);return}const v=parseFloat($("sd_"+id).value);if(!v)return;S.p.vero.side[id]=Math.max(0,S.p.vero.side[id]+v);save(["vero"]);render()}
const famMissions=()=>Object.values(S.cm).filter(m=>!m.del&&m.proj=="fam"&&m.steps).sort((a,b)=>(a.c||0)-(b.c||0));
const hz=(c,t,sub)=>`<div class="hz ${c}"><h2>${t}</h2><div class="sm">${sub}</div></div>`;
function seedProj(){S.cm=S.cm||{};FAM_SEED.forEach((x,i)=>{if(!S.cm[x.id])S.cm[x.id]={id:x.id,owner:x.o,title:x.t,why:"",due:"",xp:x.xp,res:x.r,steps:x.s,c:i+1,t:1,proj:"fam"}})}
function vFut(){const fm=famMissions(),ts=fm.flatMap(cmTasks),dn=ts.filter(t=>S.tasks[t[0]]).length;
 const fam=`<div class="card" style="margin-bottom:14px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">🚛 Empresa de transporte de papá</h3><span class="st on">🔓 Activo</span></div>
  <div class="quote" style="margin:6px 0">“${UNLOCKS.fam.quote}”</div><div class="bar"><i style="width:${ts.length?dn/ts.length*100:0}%"></i></div>
  <div class="sm mut">${dn}/${ts.length} pasos completados · cada misión puede ser de Vero, Diego o Ambos</div>${fm.map(m=>cmCard(m)).join("")}
  <div class="row" style="margin-top:10px"><button class="b" onclick="openMission(null,'fam')">➕ Nueva misión del proyecto</button></div></div>`;
 return cover("","🚀 Proyectos futuros","¿Qué estoy construyendo para mi futuro?")+
 hz("g","🟢 Proyecto actual","La empresa de papá: lo que ya estamos trabajando")+fam+
 hz("r","🔴 Proyecto futuro","El proyecto logístico PUDO: empieza en 2029 y todavía no está definido")+lockCard("pudo")}
const salaryForm=k=>`<div class="row" style="margin-top:8px;justify-content:center"><input type="number" id="sa_${k}" placeholder="Sueldo mensual ($)" min="1" style="width:200px" value="${S.p[k].salary||""}"><input type="month" id="sm_${k}" value="${esc(S.p[k].salaryFrom||ym())}" style="width:160px"><button class="b" onclick="regSalary('${k}')">Registrar sueldo</button></div>`;
function regSalary(k){const m=$("sm_"+k).value,a=parseFloat($("sa_"+k).value);if(!m){toast("Elige el mes del sueldo.",1);return}if(!(a>0)){toast("Escribe el monto del sueldo.",1);return}
 const p=S.p[k];p.salaryFrom=m;p.salary=a;save([k]);render();if(!JUST.length)toast(m<=ym()?"Sueldo registrado ✔":"Sueldo programado para "+m)}
function vEco(){
 if(!UNLOCKS.eco.cond()){const k=me()||"vero";
  return cover("","💰 Economía","¿Con qué recursos cuento?")+lockCard("eco",`<div class="sep"></div><div class="sm mut">Registra el primer sueldo de ${NM[k]}${S.p[k].salaryFrom?" (programado para "+S.p[k].salaryFrom+")":""}:</div>${salaryForm(k)}<div class="sm mut" style="margin-top:8px">Si el sueldo empieza en un mes futuro, Economía se desbloqueará cuando llegue ese mes.</div>`)}
 const t=fundTotal(S),late=ym()>="2028-04"&&t<FUND_TOTAL,t0=new Date();t0.setHours(0,0,0,0);const dd=Math.ceil((mStart("2028-04")-t0)/864e5);
 const salCard=k=>{const p=S.p[k],on=!moneyLocked(k);return `<div class="card"><h3>${k=="vero"?"👩‍💻 Vero":"👨‍💻 Diego"}</h3>${on?`<div class="tn">$${p.salary||0}<small>/mes</small></div><div class="sm mut">Sueldo registrado desde ${p.salaryFrom}</div>`:`<div class="mut sm">${p.salaryFrom?"Sueldo programado para "+p.salaryFrom:"Sin sueldo registrado todavía"} · sus misiones de dinero siguen bloqueadas.</div>`}<div class="sep"></div>${salaryForm(k)}</div>`};
 return cover("","💰 Economía","¿Con qué recursos cuento?")+
 (JUST.includes("eco")?`<div class="card lockc open just"><div class="ic">🔓</div><div class="kick2" style="margin-top:8px">¡ECONOMÍA DESBLOQUEADA!</div><div class="quote">“Empezaste a generar ingresos: ahora tienes recursos que gestionar.”</div></div>`:"")+
 `<h2>💵 Ingresos</h2><div class="grid" style="margin-bottom:14px">${["vero","diego"].map(salCard).join("")}</div>
 <h2>🏠 Fondo Caracas</h2>`+
 (late?`<div class="alert"><b>EXTENDED FUNDING ARC activado.</b> Llegó el checkpoint de abril 2028 y faltan $${FUND_TOTAL-t}. No es Game Over: seguimos ahorrando con un nuevo plan mensual hasta completar el fondo.</div>`:"")+`<div class="card sm" style="margin-bottom:14px"><b>Regla de flexibilidad:</b> en el checkpoint de abril 2028, si no se alcanzan los $18.000, se activa el <b>Extended Funding Arc</b> (no hay Game Over).</div>`+
 `<div class="grid"><div class="card"><h3>Desglose</h3>${FUND.map(f=>`<div class="row" style="justify-content:space-between"><span>${f[0]}</span><b>$${f[1].toLocaleString("es")}</b></div>`).join("")}<hr style="border-color:var(--line)"><div class="row" style="justify-content:space-between"><span>Total</span><b>$${FUND_TOTAL.toLocaleString("es")}</b></div></div>
 ${["vero","diego"].map(k=>`<div class="card"><h3>${k=="vero"?"👩‍💻 Vero":"👨‍💻 Diego"}</h3><div class="mut sm">Aportado: $${S.p[k].fund}</div><div class="bar g"><i style="width:${Math.min(100,S.p[k].fund/(FUND_TOTAL/2)*100)}%"></i></div><div class="sm mut">Meta individual sugerida: $${FUND_TOTAL/2}</div>
 <div class="row"><input type="number" id="fd_${k}" placeholder="Monto (+/-)" style="width:130px"><button class="b" onclick="addFund('${k}')">Registrar</button></div></div>`).join("")}</div>
 <h2 style="margin-top:20px">🎯 Metas individuales</h2><div class="grid"><div class="card"><h3>Vero</h3>${SIDE.map(x=>{const v=S.p.vero.side[x.id];return `<div class="sm">${x.t} · $${v} / $${x.goal}</div><div class="bar g"><i style="width:${Math.min(100,v/x.goal*100)}%"></i></div>`}).join("")}</div>
 <div class="card"><h3>Diego</h3><div class="sm">Aporte al Fondo Caracas · $${S.p.diego.fund} / $${FUND_TOTAL/2}</div><div class="bar g"><i style="width:${Math.min(100,S.p.diego.fund/(FUND_TOTAL/2)*100)}%"></i></div></div></div>
 <h2 style="margin-top:20px">🧭 Progreso hacia la mudanza</h2><div class="card"><div class="row" style="justify-content:space-between"><b>Total ahorrado: $${t}</b><span class="mut sm">Checkpoint abril 2028 · ${dd>0?"faltan "+dd+" días":"alcanzado"}</span></div><div class="bar g"><i style="width:${Math.min(100,t/FUND_TOTAL*100)}%"></i></div><div class="sm mut">${Math.round(Math.min(100,t/FUND_TOTAL*100))}% del Fondo Caracas</div></div>`}
function addFund(k){const v=parseFloat($("fd_"+k).value);if(!v)return;const p=S.p[k];p.fund=Math.max(0,p.fund+v);p.res.dinero=p.fund;save([k]);render()}
/* ===== Timeline personal: cada jugador organiza el suyo; el del otro se ve en solo lectura ===== */
let tlView=null;
const TL_ICONS=[["🎯","Meta"],["🏁","Hito"],["🎓","Estudio"],["💼","Trabajo"],["🏠","Casa"],["✈️","Viaje"],["💰","Dinero"],["❤️","Personal"]];
const tlItems=k=>Object.values(S.tl).filter(x=>!x.del&&x.o==(k||me()||"vero")).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.c||0)-(b.c||0));
function msDays(d){const t0=new Date();t0.setHours(0,0,0,0);const a=mStart(d);if(a>t0)return Math.ceil((a-t0)/864e5);return Math.max(0,Math.ceil((new Date(a.getFullYear(),a.getMonth()+1,1)-t0)/864e5))}
function nextMilestone(k){const it=tlItems(k).find(x=>!x.dn&&x.d>=ym());return it?{d:it.d,t:(it.e||"")+" "+it.x,days:msDays(it.d)}:null}
function vTime(){const m=me()||"vero",k=tlView||m,mine=k==m,po=other(m),now=ym(),it=tlItems(k);
 const tabs=`<div class="row" style="margin:0 0 12px"><button class="b ${mine?"":"s"}" onclick="tlView=null;render()">⏳ Mi timeline</button><button class="b ${mine?"s":""}" onclick="tlView='${po}';render()">👀 Timeline de ${NM[po]}</button></div>`;
 const add=mine?`<div class="card tlf" style="margin-bottom:14px"><div class="kick2">➕ NUEVO HITO</div><div class="row"><input type="month" id="tl_d" value="${now}" style="width:170px"><select id="tl_e" style="width:150px">${TL_ICONS.map(o=>`<option value="${o[0]}">${o[0]} ${o[1]}</option>`).join("")}</select><input type="text" id="tl_x" maxlength="120" placeholder="¿Qué quieres lograr?" style="flex:1;min-width:200px" onkeydown="if(event.key==='Enter')tlAdd()"><button class="b" onclick="tlAdd()">Añadir</button></div></div>`:"";
 const list=it.length?`<div class="tl">${it.map(x=>`<div class="${x.dn?"done":x.d<now?"late":x.d==now?"now":""}"><div class="row" style="justify-content:space-between;align-items:flex-start;flex-wrap:nowrap"><div><b>${mesTxt(x.d)}</b><div style="${x.dn?"text-decoration:line-through;opacity:.65":""}">${esc(x.e||"")} ${esc(x.x)}</div></div>${mine?`<div class="row" style="gap:6px;flex-wrap:nowrap"><button class="b s" title="${x.dn?"Reabrir":"Marcar como cumplido"}" onclick="tlDone('${x.id}')">${x.dn?"↩":"✔"}</button><button class="b s" title="Editar" onclick="openTl('${x.id}')">✏️</button><button class="b s" title="Eliminar" onclick="tlDel('${x.id}')">🗑️</button></div>`:""}</div></div>`).join("")}</div>`
  :`<div class="card"><div class="mut">${mine?"Tu timeline está vacía. Añade tu primer hito arriba y colócalo en el mes que quieras.":NM[k]+" todavía no ha añadido hitos a su timeline."}</div></div>`;
 return cover("",`⏳ Timeline de ${NM[k]}`,mine?"Tu línea de tiempo personal: organízala como quieras":"Solo lectura: así está planeando "+NM[k])+tabs+add+list}
function tlAdd(){const k=me();if(!k)return;const d=$("tl_d").value,x=$("tl_x").value.trim();if(!d||!x){toast("Elige un mes y escribe el hito.",1);return}
 const n=Date.now(),id="t"+n.toString(36)+Math.random().toString(36).slice(2,5);S.tl[id]={id,o:k,d,x,e:$("tl_e").value,dn:0,c:n,t:n};save();render();toast("Hito añadido ✔")}
function tlDone(id){const x=S.tl[id];if(!x||x.o!=me())return;x.dn=x.dn?0:1;x.t=Date.now();save();render()}
function tlDel(id){const x=S.tl[id];if(!x||x.o!=me()||!confirm("¿Eliminar este hito?"))return;x.del=1;x.t=Date.now();save();render()}
function openTl(id){const x=S.tl[id];if(!x||x.o!=me())return;const m=$("mm");
 m.firstElementChild.innerHTML=`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Editar hito</h2><button class="b s" onclick="closeMission()" aria-label="Cerrar">✕</button></div>
 <label>Mes</label><input type="month" id="te_d" value="${esc(x.d)}"><label>Tipo</label><select id="te_e">${TL_ICONS.map(o=>`<option value="${o[0]}" ${o[0]==x.e?"selected":""}>${o[0]} ${o[1]}</option>`).join("")}</select>
 <label>Hito</label><input type="text" id="te_x" maxlength="120" value="${esc(x.x)}">
 <div class="row" style="margin-top:14px;justify-content:flex-end"><button class="b s" onclick="closeMission()">Cancelar</button><button class="b" onclick="tlSave('${id}')">Guardar cambios</button></div>`;
 m.style.display="flex"}
function tlSave(id){const x=S.tl[id];if(!x||x.o!=me())return;const d=$("te_d").value,t=$("te_x").value.trim();if(!d||!t){toast("Falta el mes o el texto.",1);return}
 x.d=d;x.x=t;x.e=$("te_e").value;x.t=Date.now();closeMission();save();render();toast("Hito actualizado ✔")}
/* ===== Ajustes =====
   Cada jugador solo edita sus propios valores. Antes de guardar se pide confirmación,
   y cada cambio queda en el historial (S.lg), que ven los dos. */
const CFG_F=[["xp","XP total","n"],["mx","XP del mes","n"],["q","Cuota mensual de XP","n"],["h","Vidas","n"],["sal","Mes de salario","t"],["sal2","Sueldo mensual ($)","n"],["pu","Castigo acordado","t"]];
const cfgNow=k=>{const p=S.p[k];return{xp:p.xp,mx:p.monthXP,q:p.quota,h:p.hearts,sal:p.salaryFrom||"",sal2:p.salary||0,pu:S.punish[k]||""}};
const CFG_LBL=Object.fromEntries([...CFG_F.map(f=>[f[0],f[1]]),["reinicio","Nivel (sin vidas)"]]);
function logChange(k,f,a,b){const t=Date.now(),id="lg"+t.toString(36)+Math.random().toString(36).slice(2,5);S.lg[id]={id,k,f,a,b,t}}
function lgTxt(x){const v=s=>s===""?"vacío":esc(String(s));return x.f=="pu"?`${NM[x.k]} cambió su castigo acordado`:x.f=="reinicio"?`${NM[x.k]} se quedó sin vidas y pasó del Nivel ${x.a} al Nivel 1`:`${NM[x.k]} cambió ${CFG_LBL[x.f]||x.f} de ${v(x.a)} a ${v(x.b)}`}
const fecha=t=>{const d=new Date(t);return d.getDate()+" "+MESES[d.getMonth()].slice(0,3).toLowerCase()+" "+d.getFullYear()+" · "+d.getHours()+":"+String(d.getMinutes()).padStart(2,"0")};
function cfgCard(k){const p=S.p[k],mine=k==me(),v=cfgNow(k),dis=mine?"":"disabled";
 return `<div class="card ${mine?"me":""}"><h3>${NM[k]}${mine?" (tú)":" · solo lectura"}</h3>
 <label>XP total</label><input type="number" id="${k}_xp" min="0" value="${v.xp}" ${dis}>
 <label>XP del mes</label><input type="number" id="${k}_mx" min="0" value="${v.mx}" ${dis}>
 <label>Cuota mensual de XP (solo es una meta, no quita vidas)</label><input type="number" id="${k}_q" min="1" value="${v.q}" ${dis}>
 <label>Vidas (0–3). Con 0 vuelves al Nivel 1 y toca el castigo.</label><input type="number" id="${k}_h" min="0" max="3" value="${v.h}" ${dis}>
 <label>💰 Mes en que registra salario (desbloquea Economía y sus misiones de dinero)</label><input type="month" id="${k}_sal" value="${esc(v.sal)}" ${dis}>
 <label>💵 Sueldo mensual ($)</label><input type="number" id="${k}_sal2" min="0" value="${v.sal2}" ${dis}>
 <label>Castigo acordado</label><textarea id="${k}_pu" ${dis}>${esc(v.pu)}</textarea></div>`}
function vCfg(){const lg=Object.values(S.lg).sort((a,b)=>b.t-a.t);
 return cover("home","Panel de configuración","Corrige tus valores. Tu pareja ve cada cambio en el historial")+
 `<div class="grid">${["vero","diego"].map(cfgCard).join("")}</div>
 <div class="row" style="margin-top:14px"><button class="b" onclick="saveCfg()">Guardar mis ajustes</button></div><div id="msg" class="sm mut" style="margin-top:8px"></div>
 <div class="card" style="margin-top:14px"><h3>📜 Historial de cambios manuales</h3>${lg.length?lg.slice(0,30).map(x=>`<div class="pcm2"><span>${lgTxt(x)}</span><span class="mut sm">${fecha(x.t)}</span></div>`).join(""):'<div class="sm mut">Todavía no hay cambios manuales.</div>'}</div>`}
function saveCfg(){const k=me();if(!k)return;const old=cfgNow(k),nw={};
 for(const[f,,ty]of CFG_F){const e=$(k+"_"+f);nw[f]=ty=="n"?Math.max(0,f=="sal2"?parseFloat(e.value)||0:parseInt(e.value)||0):e.value.trim()}
 nw.h=Math.min(3,nw.h);nw.q=Math.max(1,nw.q);
 const ch=CFG_F.map(f=>f[0]).filter(f=>String(nw[f])!==String(old[f]));
 if(!ch.length){toast("No hay cambios que guardar.");return}
 const lines=ch.map(f=>f=="pu"?"· Castigo acordado":`· ${CFG_LBL[f]}: ${old[f]===""?"vacío":old[f]} → ${nw[f]===""?"vacío":nw[f]}`).join("\n");
 if(!confirm("¿Seguro que quieres hacer estos cambios?\n\n"+lines+"\n\n"+NM[other(k)]+" los verá en el historial."))return;
 const p=S.p[k];ch.forEach(f=>logChange(k,f,old[f],nw[f]));
 p.xp=nw.xp;p.monthXP=nw.mx;p.quota=nw.q;p.hearts=nw.h;p.salaryFrom=nw.sal;p.salary=nw.sal2;
 if(ch.includes("pu")){S.punish[k]=nw.pu;S.punt=Date.now()}
 if(p.hearts<=0)wipeOut(k);
 save([k]);render();toast("Ajustes guardados ✔")}

/* ===== Sugerencias entre Vero y Diego =====
   Solicitada -> En revisión / equivalencia -> Aprobada (se convierten en misiones normales de S.cm) */
const SG_MAX=10,other=k=>k=="vero"?"diego":"vero";
const nextYm=()=>{const d=new Date();return ym(new Date(d.getFullYear(),d.getMonth()+1,1))};
const sgDoer=s=>s.who=="me"?s.by:s.to, sgOwes=s=>s.who=="me"?s.to:s.by;
function sgWait(s){if(s.status=="req")return s.to;if(s.status=="rev")return s.eq?other(s.eq.by||sgOwes(s)):s.to;return null}
const sgLive=()=>Object.values(S.sg).filter(s=>!s.del);
const sgCount=(k,m)=>sgLive().filter(s=>s.by==k&&s.month==m).length;
const sgPending=k=>sgLive().filter(s=>!s.hide&&sgWait(s)==k).length;
const sugApproved=k=>Object.values(S.cm).filter(m=>!m.del&&m.sug&&m.owner==k&&m.steps&&!cmTasks(m).some(t=>S.tasks[t[0]])).sort((a,b)=>(a.c||0)-(b.c||0));
function sugHome(k){const ap=sugApproved(k),pe=sgPending(k);
 return `<div class="card" style="margin-top:14px"><div class="kick2">💗 SUGERENCIAS APROBADAS</div>${ap.length?ap.slice(0,4).map(m=>`<div class="sm ml">▸ <b>${esc(m.title)}</b> <span class="mut">· de ${NM[m.sugBy]} · ${mesTxt(m.due)} · +${m.xp} XP</span></div>`).join("")+(ap.length>4?`<div class="sm mut">y ${ap.length-4} más…</div>`:""):'<div class="sm mut">Aún no hay sugerencias aprobadas pendientes de iniciar.</div>'}
 <div class="row" style="margin-top:10px"><button class="b s" onclick="tab='camp';render()">Ver en Misiones</button><button class="b s" onclick="tab='sug';render()">💗 Sugerencias${pe?" · "+pe+" por responder":""}</button></div></div>`}
function sgPanel(k){return `<div class="grid" style="margin-bottom:14px">${[ym(),nextYm()].map(m=>`<div class="card"><div class="kick2">📅 ${mesTxt(m)}</div><div class="tn">${SG_MAX-sgCount(k,m)}/${SG_MAX}<small> sugerencias disponibles</small></div>
 ${["vero","diego"].map(p=>{const c=sgCount(p,m);return `<div class="pr"><span>${NM[p]}${p==k?" (tú)":""}</span><b>${c} enviadas · quedan ${SG_MAX-c}</b></div><div class="bar g"><i style="width:${c/SG_MAX*100}%"></i></div>`}).join("")}</div>`).join("")}</div>`}
function sgCard(s,k){const dr=sgDoer(s),ow=sgOwes(s),w=sgWait(s),mine=w==k,rej=s.status=="rej",st=s.status=="req"?0:1;
 const pill=rej?'<span class="st off">⚪ RECHAZADA</span>':s.status=="req"?'<span class="st o">🟠 SOLICITADA</span>':'<span class="st y">🟡 EN REVISIÓN / EQUIVALENCIA</span>';
 let ins="",btn="";
 if(s.status=="req"&&mine){if(s.who=="me"){ins=`${NM[s.by]} quiere hacer esta tarea. Propón una tarea equivalente para ti.`;btn=`<button class="b" onclick="openEq('${s.id}')">↔ Proponer equivalencia</button><button class="b s" onclick="sgReject('${s.id}')">Rechazar</button>`}
  else{ins=`${NM[s.by]} quiere que tú hagas esta tarea. ¿La aceptas?`;btn=`<button class="b" onclick="sgAccept('${s.id}')">✅ Aceptar</button><button class="b s" onclick="sgReject('${s.id}')">Rechazar</button>`}}
 else if(s.status=="rev"&&!s.eq&&mine){ins=`Propón la tarea equivalente que hará ${ow==k?"tu persona":NM[ow]}.`;btn=`<button class="b" onclick="openEq('${s.id}')">↔ Proponer equivalencia</button>`}
 else if(s.status=="rev"&&s.eq&&mine){ins=`Revisa la equivalencia propuesta por ${NM[s.eq.by||ow]}.`;btn=`<button class="b" onclick="sgApprove('${s.id}')">✅ Aprobar equivalencia</button><button class="b s" onclick="sgBack('${s.id}')">↩ Pedir otra</button>`}
 else if(!rej)ins=`⏳ Esperando a ${NM[w]}…`;
 if(s.status=="req"&&s.by==k)btn+=`<button class="b s" onclick="sgCancel('${s.id}')">Cancelar sugerencia</button>`;
 if(rej&&s.by==k)btn=`<button class="b s" onclick="sgHide('${s.id}')">Entendido</button>`;
 const lo=s.eq?s.eq.xp-s.xp:0;
 return `<div class="card sg ${mine?"me":""}"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(s.task)}</h3>${pill}</div>
 <div class="sm mut">Para ${mesTxt(s.month)} · propone ${NM[s.by]} · 👤 ${NM[dr]} la haría · ${s.xp} XP · ${RES[s.res]}</div>
 ${rej?"":`<div class="flow">${["🟠 Solicitada","🟡 Equivalencia","🟢 Aprobada"].map((x,i)=>`<span class="${i<st?"d":i==st?"n":""}">${x}</span>`).join("")}</div>`}
 ${s.eq?`<div class="mis"><div class="sm mut">↔ Equivalencia para ${NM[ow]}</div><b>${esc(s.eq.task)}</b><div class="sm mut">${s.eq.xp} XP · ${RES[s.eq.res]} · ${lo==0?"mismo XP":(lo>0?"+":"")+lo+" XP de diferencia"}</div></div>`:""}
 ${s.note?`<div class="sm" style="color:var(--amb);margin-top:6px">${esc(s.note)}</div>`:""}
 ${ins?`<div class="sm" style="margin-top:8px">${mine?"👉 ":""}${ins}</div>`:""}${btn?`<div class="row" style="margin-top:10px">${btn}</div>`:""}</div>`}
function vSug(){const k=me()||"vero",all=sgLive().filter(s=>!s.hide).sort((a,b)=>(b.c||0)-(a.c||0)),act=all.filter(s=>s.status=="req"||s.status=="rev"),
 toMe=act.filter(s=>sgWait(s)==k),rest=act.filter(s=>sgWait(s)!=k),rej=all.filter(s=>s.status=="rej"&&s.by==k),ok=all.filter(s=>s.status=="ok").length;
 return cover("","💗 Sugerencias","Proponeos tareas con XP equilibrado",0,"Solicitada → Equivalencia → Aprobada")+sgPanel(k)+
 `<div class="row" style="justify-content:space-between;margin-bottom:10px"><h2 style="margin:0">Sugerencias · ${NM[k]}</h2><button class="b" onclick="openSug()">➕ Nueva sugerencia</button></div>`+
 (toMe.length?`<h3 class="sgh">📥 Esperan tu respuesta · ${toMe.length}</h3>${toMe.map(s=>sgCard(s,k)).join("")}`:"")+
 (rest.length?`<h3 class="sgh">⏳ En curso</h3>${rest.map(s=>sgCard(s,k)).join("")}`:"")+
 (rej.length?`<h3 class="sgh">⚪ Rechazadas</h3>${rej.map(s=>sgCard(s,k)).join("")}`:"")+
 (!act.length&&!rej.length?'<div class="card"><div class="mut">Aún no hay sugerencias en curso. Envía la primera: puedes proponerte una tarea a ti o al otro, siempre con una equivalencia de XP.</div></div>':"")+
 (ok?`<div class="card" style="margin-top:6px"><span class="mut sm">🟢 ${ok} sugerencia${ok>1?"s aprobadas ya son":" aprobada ya es"} misión${ok>1?"es oficiales":" oficial"}: míralas en Misiones, marcadas con 💗.</span></div>`:"")}
function openSug(){const k=me()||"vero",o=other(k),m=$("mm");
 m.firstElementChild.innerHTML=`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Nueva sugerencia</h2><button class="b s" onclick="closeMission()" aria-label="Cerrar">✕</button></div>
 <div class="sm mut">Te quedan ${SG_MAX-sgCount(k,ym())} este mes y ${SG_MAX-sgCount(k,nextYm())} el próximo.</div>
 <label>1. ¿Qué tarea propones?</label><input type="text" id="sg_t" maxlength="120">
 <label>2. ¿Para qué mes?</label><select id="sg_m"><option value="${ym()}">📅 Este mes · ${mesTxt(ym())}</option><option value="${nextYm()}">📅 Próximo mes · ${mesTxt(nextYm())}</option></select>
 <label>3. ¿Quién debería hacerla?</label><select id="sg_w"><option value="me">👤 Quiero hacerla yo</option><option value="other">👤 Quiero que la haga ${NM[o]}</option></select>
 <label>4. ¿Cuánto esfuerzo supone? (define el XP que hay que equilibrar)</label><select id="sg_x"><option value="60">Fácil · 60 XP</option><option value="120" selected>Media · 120 XP</option><option value="240">Difícil · 240 XP</option></select>
 <label>5. Categoría</label><select id="sg_r">${Object.entries(RES).map(([r,l])=>`<option value="${r}" ${r=="experiencia"?"selected":""}>${l}</option>`).join("")}</select>
 <div class="row" style="margin-top:14px;justify-content:flex-end"><button class="b s" onclick="closeMission()">Cancelar</button><button class="b" onclick="createSug()">Enviar sugerencia</button></div>`;
 m.style.display="flex";setTimeout(()=>{const t=$("sg_t");t&&t.focus()},50)}
function createSug(){const k=me()||"vero",g=i=>$(i).value.trim(),task=g("sg_t"),month=g("sg_m");
 if(!task){toast("Escribe la tarea que propones.",1);return}
 if(sgCount(k,month)>=SG_MAX){toast("Ya enviaste "+SG_MAX+" sugerencias para "+mesTxt(month)+".",1);return}
 const n=Date.now(),id="s"+n.toString(36)+Math.random().toString(36).slice(2,5);
 S.sg[id]={id,by:k,to:other(k),task,month,who:g("sg_w")=="other"?"other":"me",xp:parseInt(g("sg_x"))||120,res:g("sg_r"),status:"req",eq:null,c:n,t:n};
 closeMission();save();tab="sug";render();toast("Sugerencia enviada 💗")}
function sgMine(id,st){const s=S.sg[id],k=me();if(!s||!k||sgWait(s)!=k||(st&&s.status!=st)){toast("Esta sugerencia ya no está a la espera de tu respuesta.",1);render();return null}return s}
function sgSet(s,o){Object.assign(s,o,{t:Date.now()});save();render()}
function sgReject(id){const s=sgMine(id);if(!s)return;if(!confirm("¿Rechazar esta sugerencia?"))return;sgSet(s,{status:"rej"})}
function sgAccept(id){const s=sgMine(id,"req");if(!s)return;sgSet(s,{status:"rev",note:""});toast("Aceptada: ahora propón la equivalencia")}
function openEq(id){const s=sgMine(id);if(!s||s.eq)return;const lo=Math.round(s.xp*.75),hi=Math.round(s.xp*1.25),m=$("mm");
 m.firstElementChild.innerHTML=`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Proponer equivalencia</h2><button class="b s" onclick="closeMission()" aria-label="Cerrar">✕</button></div>
 <div class="sm mut">Tarea propuesta: <b>${esc(s.task)}</b> · ${s.xp} XP. La hará ${NM[sgOwes(s)]}; puede ser de otro tema, pero con un esfuerzo similar.</div>
 <label>${sgOwes(s)==me()?"¿Qué tarea equivalente harás?":"¿Qué tarea equivalente hará "+NM[sgOwes(s)]+"?"}</label><input type="text" id="eq_t" maxlength="120">
 <label>XP (entre ${lo} y ${hi} para mantener el equilibrio)</label><input type="number" id="eq_x" min="${lo}" max="${hi}" value="${s.xp}">
 <label>Categoría</label><select id="eq_r">${Object.entries(RES).map(([r,l])=>`<option value="${r}" ${r=="experiencia"?"selected":""}>${l}</option>`).join("")}</select>
 <div class="row" style="margin-top:14px;justify-content:flex-end"><button class="b s" onclick="closeMission()">Cancelar</button><button class="b" onclick="saveEq('${id}')">Enviar equivalencia</button></div>`;
 m.style.display="flex";setTimeout(()=>{const t=$("eq_t");t&&t.focus()},50)}
function saveEq(id){const s=sgMine(id);if(!s||s.eq)return;const task=$("eq_t").value.trim(),xp=parseInt($("eq_x").value),lo=Math.round(s.xp*.75),hi=Math.round(s.xp*1.25);
 if(!task){toast("Escribe la tarea equivalente.",1);return}
 if(!(xp>=lo&&xp<=hi)){toast("Para equilibrar, el XP debe estar entre "+lo+" y "+hi+".",1);return}
 closeMission();sgSet(s,{eq:{task,xp,res:$("eq_r").value,by:me()},status:"rev",note:""});toast("Equivalencia enviada ✔")}
function sgBack(id){const s=sgMine(id,"rev");if(!s||!s.eq)return;sgSet(s,{eq:null,status:s.who=="me"?"req":"rev",note:"La equivalencia anterior no convenció: propón otra."})}
function sgApprove(id){const s=sgMine(id,"rev");if(!s||!s.eq)return;const n=Date.now(),a=sgDoer(s),b=sgOwes(s);
 const mk=(sfx,o,title,xp,res,pair,pt)=>{const mid="sg"+id+sfx;S.cm[mid]={id:mid,owner:o,title,why:"Equivale a «"+pair+"» ("+NM[pt]+")",due:s.month,xp,res,steps:[title],c:n,t:n,sug:id,sugBy:s.by}};
 mk("a",a,s.task,s.xp,s.res,s.eq.task,b);mk("b",b,s.eq.task,s.eq.xp,s.eq.res,s.task,a);
 sgSet(s,{status:"ok",note:""});toast("🟢 Aprobada: ya son misiones oficiales de "+NM[a]+" y "+NM[b])}
function sgCancel(id){const s=S.sg[id];if(!s||s.by!=me()||s.status!="req")return;if(!confirm("¿Cancelar esta sugerencia?"))return;sgSet(s,{del:true})}
function sgHide(id){const s=S.sg[id];if(s)sgSet(s,{hide:true})}

/* ================= HÁBITOS: CARTA SEMANAL =================
   Hábitos (S.hb): se repiten cada semana. Cada uno es de Vero, de Diego o de los dos ("A").
   Carta (S.cd): una por jugador y semana. Id = "AAAA-MM-DD_jugador" (lunes de esa semana).
   - Se abre el domingo y se puede enviar hasta el lunes a las 23:59. Después no se puede corregir.
   - ✅ Sí = XP completo · 🟡 Más o menos = mitad del XP · ❌ No = 0 XP.
   - Se pierde 1 vida si hay al menos un ❌ o tres 🟡 (máximo 1 vida por semana).
   - Si no se envía a tiempo, todos los hábitos cuentan como ❌.
   - "Lo que hice bien" y "Qué puedo mejorar" solo los ve quien los escribió.
   - La canción la ve la otra persona durante toda la semana siguiente. */
const HB_ICONS=["📚","🏃","🧘","💧","🥗","😴","✍️","💻","🎸","🧹","💰","❤️","🙏","🚶","🦷","📵"];
const HB_XP=[[5,"Fácil · 5 XP"],[10,"Media · 10 XP"],[20,"Difícil · 20 XP"]];
const ANS={yes:["✅","Sí"],half:["🟡","Más o menos"],no:["❌","No"]};
const pad2=n=>String(n).padStart(2,"0");
const wkId=w=>{const d=new Date(w);return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate())};
const wkFromId=id=>{const[y,m,d]=id.split("-").map(Number);return new Date(y,m-1,d).getTime()};
const dTxt=t=>{const d=new Date(t);return d.getDate()+" "+MESES[d.getMonth()].slice(0,3).toLowerCase()};
const wkTxt=w=>dTxt(w)+" – "+dTxt(hgDay(w,6));
const cdId=(w,k)=>wkId(w)+"_"+k;
const cardOf=(w,k)=>S.cd[cdId(w,k)];
/* Semana cuya carta está abierta: el domingo, la de esta semana; el lunes, la de la semana pasada. Otro día: ninguna. */
function openWeek(now=Date.now()){const d=new Date(now).getDay(),w=weekKey(now);return d==0?w:d==1?hgDay(w,-7):null}
const hbLive=()=>Object.values(S.hb).filter(h=>!h.del);
const hbMine=k=>hbLive().filter(h=>!h.archived&&(h.owner==k||h.owner=="A")).sort((a,b)=>a.created-b.created);
/* Hábitos que entran en la carta de la semana w: creados antes de que termine y no archivados antes de que termine. */
const hbForWeek=(k,w)=>{const end=hgDay(w,7);return hbLive().filter(h=>(h.owner==k||h.owner=="A")&&h.created<end&&(!h.archived||(h.archivedAt||0)>=end)).sort((a,b)=>a.created-b.created)};
const cdPending=k=>{const w=openWeek();return w!=null&&!cardOf(w,k)&&hbForWeek(k,w).length>0};
const ansXP=(a,xp)=>a=="yes"?xp:a=="half"?Math.ceil(xp/2):0;
const losesLife=ans=>{const v=Object.values(ans);return v.includes("no")||v.filter(x=>x=="half").length>=3};
/* Limpieza de la casa de la semana w (solo informa: no da XP ni quita vidas). */
function hgWeek(w){const end=hgDay(w,7),inW=t=>t>=w&&t<end;let pts=0;const done=[];
 Object.values(HG()).forEach(x=>{if(x.del)return;if(!x.rf&&inW(x.a))pts+=HG_ADD.cp;if(x.r&&inW(x.rt||x.a)){pts+=HG_DONE.cp;done.push(x.x||x.t||"")}});
 return{pts,done,ok:pts>=HG_GOAL}}
function hgLine(w){const c=hgWeek(w),n=c.done.filter(Boolean);return `<div class="mis"><b>🧹 Limpieza de la casa: ${c.ok?"✅ Cumplida":"❌ No cumplida"}</b><div class="sm mut">${c.pts}/${HG_GOAL} puntos entre los dos${n.length?" · "+n.map(esc).join(", "):""}</div></div>`}
/* Guarda la carta, suma XP y recursos, y aplica la pérdida de vida si corresponde. */
function applyCard(k,w,answers,extra){const hs=hbForWeek(k,w),p=S.p[k],ans={};let xp=0;
 hs.forEach(h=>{const a=ANS[answers[h.id]]?answers[h.id]:"no";ans[h.id]=a;xp+=ansXP(a,h.xp);if(a!="no"&&p.res[h.res]!=null)p.res[h.res]++});
 p.xp+=xp;p.monthXP+=xp;
 const t=Date.now(),c={id:cdId(w,k),w:wkId(w),k,answers:ans,xp,lifeLost:false,freezeUsed:false,good:"",improve:"",sent:t,t};
 for(const f in extra||{})if(extra[f]!=null)c[f]=extra[f];
 S.cd[c.id]=c;
 /* Para cartas no enviadas, el congelador cuenta si estaba vigente al cerrar el plazo (lunes 23:59). */
 if(losesLife(ans))Object.assign(c,weeklyPenalty(k,extra&&extra.missed?hgDay(w,8):t));
 return c}
/* Racha: semanas seguidas con ✅ en ese hábito, contando desde la última carta. */
function hbStreak(h,k){const cs=Object.values(S.cd).filter(c=>c.k==k).sort((a,b)=>a.w<b.w?1:-1);let n=0,prev=null;
 for(const c of cs){if(prev!==null&&wkId(hgDay(prev,-7))!=c.w)break;if(c.answers[h.id]!="yes")break;n++;prev=wkFromId(c.w)}return n}
/* Cartas que no se enviaron a tiempo: se crean solas con todo ❌. Solo se procesa al jugador de este dispositivo. */
function closeWeeks(k){if(!k)return 0;const hs=hbLive().filter(h=>h.owner==k||h.owner=="A");if(!hs.length)return 0;
 let w=weekKey(Math.min(...hs.map(h=>h.created))),n=0,g=0;const now=Date.now();
 while(hgDay(w,8)<=now&&g++<260){if(!cardOf(w,k)&&hbForWeek(k,w).length){applyCard(k,w,{},{missed:true});n++}w=hgDay(w,7)}
 if(n)save([k]);return n}
let syncedOnce=false;
/* Con sala conectada, espera a la primera sincronización para no marcar como no enviada una carta mandada desde otro dispositivo. */
function runWeeks(){const k=me();if(!k||(dbu()&&!syncedOnce))return;if(rtTick(k))render();const n=closeWeeks(k);
 if(n){render();toast("⌛ "+(n>1?n+" cartas no se enviaron":"La carta no se envió")+" a tiempo: los hábitos contaron como ❌.",1)}}
setInterval(runWeeks,60000);

/* ----- Canción de la semana (Spotify) ----- */
const spOK=u=>/^https:\/\/open\.spotify\.com\//.test(u);
/* Convierte un enlace de Spotify en el del reproductor oficial. Si no se puede, solo se muestra el botón. */
function spEmbed(u){try{const x=new URL(u);if(x.hostname!="open.spotify.com")return null;const s=x.pathname.split("/").filter(Boolean);if(s[0]&&/^intl-/.test(s[0]))s.shift();
 if(!/^(track|album|playlist|episode|show)$/.test(s[0]||"")||!/^[A-Za-z0-9]+$/.test(s[1]||""))return null;return"https://open.spotify.com/embed/"+s[0]+"/"+s[1]}catch(e){return null}}
/* La canción de la carta de la semana pasada del otro jugador se ve durante toda esta semana. */
function songFor(k){const o=other(k),c=cardOf(hgDay(weekKey(Date.now()),-7),o);return c&&c.song&&c.song.url?{c,from:o}:null}
function songCard(s){const sg=s.c.song,em=spEmbed(sg.url);
 return `<div class="card song"><div class="kick2">🎵 ${NM[s.from].toUpperCase()} PENSÓ EN TI CON ESTA CANCIÓN</div>${sg.title?`<div class="tv">${esc(sg.title)}</div>`:""}${sg.why?`<div class="quote" style="margin:4px 0 8px">“${esc(sg.why)}”</div>`:""}
 ${em?`<iframe class="sp" src="${esc(em)}" width="100%" height="152" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title="Reproductor de Spotify"></iframe>`:""}
 <a class="b" href="${esc(sg.url)}" target="_blank" rel="noopener noreferrer">▶ Escuchar en Spotify</a></div>`}

/* ----- Borrador de la carta: se guarda en el dispositivo mientras se escribe ----- */
const DRK=k=>"lifequest.v2.draft."+k;
let DR=null;
function draft(k,w){const id=wkId(w);if(!DR||DR.k!=k||DR.w!=id){try{DR=JSON.parse(localStorage.getItem(DRK(k)))}catch(e){DR=null}if(!DR||DR.w!=id)DR={k,w:id,answers:{},good:"",improve:"",su:"",st:"",sw:""}}return DR}
function drSave(){if(DR)try{localStorage.setItem(DRK(DR.k),JSON.stringify(DR))}catch(e){}}
function cdSet(hid,a){if(!DR||!ANS[a])return;DR.answers[hid]=a;drSave();document.querySelectorAll('[data-h="'+hid+'"] .opt').forEach(b=>b.classList.toggle("on",b.dataset.a==a))}
function cdTx(f,el){if(!DR)return;DR[f]=el.value;drSave()}
function cdSend(){const k=me(),w=openWeek();if(!k||w==null){toast("La carta ya no está abierta.",1);render();return}
 if(cardOf(w,k)){toast("Ya enviaste la carta de esta semana.",1);render();return}
 const d=draft(k,w),hs=hbForWeek(k,w),miss=hs.filter(h=>!d.answers[h.id]);
 if(miss.length){toast("Responde todos los hábitos. Falta: "+miss[0].name,1);return}
 const su=d.su.trim();if(su&&!spOK(su)){toast("El enlace de la canción debe empezar por https://open.spotify.com/",1);return}
 const ans={};hs.forEach(h=>ans[h.id]=d.answers[h.id]);
 const lose=losesLife(ans)?(fzLive(S.p[k]).length?"\n\nCon estas respuestas perderías 1 vida, pero se gastará un congelador ❄️ y la conservas.":"\n\nCon estas respuestas pierdes 1 vida."):"";
 if(!confirm("¿Enviar la carta? Después no se puede corregir."+lose))return;
 const c=applyCard(k,w,ans,{good:d.good.trim(),improve:d.improve.trim(),song:su?{url:su,title:d.st.trim(),why:d.sw.trim()}:null});
 try{localStorage.removeItem(DRK(k))}catch(e){}DR=null;save([k]);render();
 toast("✉️ Carta enviada · +"+c.xp+" XP"+(c.lifeLost?" · −1 ❤️":"")+(c.freezeUsed?" · ❄️ congelador usado":""))}

/* ----- Crear, editar y archivar hábitos ----- */
let hbEdit=null;
const hbCanEdit=(h,k)=>h&&(h.owner=="A"||h.owner==k);
function openHabit(id){const h=id?S.hb[id]:null,k=me();if(id&&!hbCanEdit(h,k))return;hbEdit=h?id:null;const m=$("mm");
 m.firstElementChild.innerHTML=`<div class="row" style="justify-content:space-between"><h2 style="margin:0">${h?"Editar hábito":"Nuevo hábito"}</h2><button class="b s" onclick="closeMission()" aria-label="Cerrar">✕</button></div>
 <div class="sm mut">Un hábito se repite cada semana. El domingo lo revisas en tu carta.</div>
 <label>¿Qué hábito quieres mantener?</label><input type="text" id="hb_n" maxlength="60" value="${esc(h?h.name:"")}" placeholder="ej. Leer 20 minutos">
 <label>Icono</label><div class="hb-ic">${HB_ICONS.map(i=>`<button type="button" class="${(h?h.icon:HB_ICONS[0])==i?"on":""}" onclick="hbIc(this)">${i}</button>`).join("")}</div>
 <label>¿Es solo tuyo o de los dos?</label><select id="hb_o" ${h?"disabled":""}><option value="me">Solo mío</option><option value="A" ${h&&h.owner=="A"?"selected":""}>De los dos (cada uno responde por sí mismo)</option></select>
 <label>¿Qué tan difícil es? (XP si lo cumples)</label><select id="hb_x">${HB_XP.map(o=>`<option value="${o[0]}" ${(h?h.xp:10)==o[0]?"selected":""}>${o[1]}</option>`).join("")}</select>
 <label>¿Qué recurso te hace crecer?</label><select id="hb_r">${Object.entries(RES).map(([r,l])=>`<option value="${r}" ${h&&h.res==r?"selected":""}>${l}</option>`).join("")}</select>
 <div class="row" style="margin-top:14px;justify-content:flex-end"><button class="b s" onclick="closeMission()">Cancelar</button><button class="b" onclick="saveHabit()">${h?"Guardar cambios":"Crear hábito"}</button></div>`;
 m.style.display="flex";setTimeout(()=>{const x=$("hb_n");x&&x.focus()},50)}
function hbIc(b){b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x==b))}
function saveHabit(){const k=me();if(!k)return;const n=$("hb_n").value.trim();if(!n){toast("Escribe el nombre del hábito.",1);return}
 const ic=(document.querySelector(".hb-ic .on")||{}).textContent||"✅",xp=HB_XP.some(o=>o[0]==$("hb_x").value)?parseInt($("hb_x").value):10,res=RES[$("hb_r").value]?$("hb_r").value:"experiencia",t=Date.now(),ed=!!(hbEdit&&S.hb[hbEdit]);
 if(ed)Object.assign(S.hb[hbEdit],{name:n,icon:ic,xp,res,updated:t});
 else{const id="h"+t.toString(36)+Math.random().toString(36).slice(2,5);S.hb[id]={id,owner:$("hb_o").value=="A"?"A":k,name:n,icon:ic,xp,res,archived:false,by:k,created:t,updated:t}}
 hbEdit=null;closeMission();save();render();toast(ed?"Hábito actualizado ✔":"Hábito creado ✔")}
function archHabit(id){const h=S.hb[id],k=me();if(!hbCanEdit(h,k))return;if(!confirm("¿Archivar «"+h.name+"»? Deja de salir en las cartas nuevas, pero sigue en las anteriores."))return;
 h.archived=true;h.archivedAt=Date.now();h.updated=h.archivedAt;save();render()}

/* ----- Avance diario: días en que se hizo cada hábito. No da XP ni quita vidas; ayuda a llenar la carta. ----- */
const DL=["L","M","X","J","V","S","D"];
/* El lunes, mientras falte enviar la carta, se sigue mostrando la semana pasada. */
const trackWeek=k=>cdPending(k)?openWeek():weekKey(Date.now());
const daysOf=(w,k,hid)=>{const r=S.dy[cdId(w,k)],s=(r&&r.d&&r.d[hid])||"";return DL.map((_,i)=>s[i]=="1")};
const daysCount=(w,k,hid)=>daysOf(w,k,hid).filter(Boolean).length;
const daysTxt=n=>n+(n==1?" día":" días");
function dayToggle(hid,i){const k=me();if(!k)return;const w=trackWeek(k);
 if(cardOf(w,k)||hgDay(w,i)>Date.now()||!hbForWeek(k,w).some(h=>h.id==hid)){render();return}
 const days=daysOf(w,k,hid);days[i]=!days[i];
 const id=cdId(w,k),r=S.dy[id]||{id,w:wkId(w),k,d:{}};r.d=r.d||{};r.d[hid]=days.map(x=>x?"1":"0").join("");r.t=Date.now();S.dy[id]=r;save([]);
 const row=document.querySelector('[data-dh="'+hid+'"]');if(!row){render();return}
 const b=row.querySelectorAll(".dy")[i];b.classList.toggle("on",days[i]);b.setAttribute("aria-pressed",days[i]);
 row.querySelector(".dy-n").textContent=daysTxt(days.filter(Boolean).length)}
function dayPanel(k){const w=trackWeek(k),hs=hbForWeek(k,w),sent=cardOf(w,k),now=Date.now();
 const head=`<div class="kick2">✅ MIS HÁBITOS · ${wkTxt(w)}</div>`;
 if(!hs.length)return `<div class="card">${head}<div class="sm mut">Crea tu primer hábito para marcar los días.</div><button class="b" style="margin-top:8px" onclick="tab='hab';render()">Ir a Hábitos</button></div>`;
 const rows=hs.map(h=>{const days=daysOf(w,k,h.id);return `<div class="cd-h" data-dh="${h.id}"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div class="cd-n">${h.icon} ${esc(h.name)}</div><span class="dy-n sm mut">${daysTxt(days.filter(Boolean).length)}</span></div><div class="dys">${DL.map((l,i)=>`<button type="button" class="dy ${days[i]?"on":""}" aria-pressed="${days[i]}" aria-label="${DIAS[(i+1)%7].toLowerCase()} ${dTxt(hgDay(w,i))}" ${sent||hgDay(w,i)>now?"disabled":""} onclick="dayToggle('${h.id}',${i})">${l}</button>`).join("")}</div>${h.res=="tiempo"?tmRow(h,k):""}</div>`}).join("");
 let notes="";
 if(!sent){const d=draft(k,w);notes=`<details class="dy-notes" ${d.good||d.improve?"open":""}><summary>Adelantar mi carta</summary><label>Lo que hice bien 🙏</label><textarea maxlength="600" oninput="cdTx('good',this)">${esc(d.good)}</textarea><label>Qué puedo mejorar</label><textarea maxlength="600" oninput="cdTx('improve',this)">${esc(d.improve)}</textarea><div class="sm mut">Se guarda en este móvil y aparece en tu carta.</div></details>`}
 return `<div class="card">${head}<div class="sm mut">${sent?"Carta enviada: esta semana ya no se puede cambiar.":"Toca los días en que lo hiciste."}</div>${rows}${hgLine(w)}${notes}</div>`}

/* ----- Temporizador para hábitos de ⏳ Tiempo ----- */
const TMK="lifequest.v2.timer";
let TM=null,tmAC=null,tmBeep=0;
try{TM=JSON.parse(localStorage.getItem(TMK))}catch(e){}
const tmSave=()=>{try{TM?localStorage.setItem(TMK,JSON.stringify(TM)):localStorage.removeItem(TMK)}catch(e){}};
const mmss=ms=>{const s=Math.floor(ms/1000);return Math.floor(s/60)+":"+pad2(s%60)};
const tmMin=h=>h.min||parseInt((h.name.match(/(\d+)\s*min/i)||[])[1])||10;
const tmTxt=()=>mmss(Math.min(Date.now()-TM.start,TM.dur))+" de "+mmss(TM.dur);
function tmRow(h,k){const on=TM&&TM.hid==h.id&&TM.k==k;
 return `<div class="row tm">${on?`<b id="tmT">⏱️ ${tmTxt()}</b><button type="button" class="b s" onclick="tmStop()">Detener</button>`:`<input type="number" id="tm_${h.id}" min="1" max="600" value="${tmMin(h)}" aria-label="Minutos"><span class="sm mut">min</span><button type="button" class="b s" onclick="tmStart('${h.id}')">▶ Iniciar temporizador</button>`}</div>`}
function tmStart(hid){const k=me(),h=S.hb[hid];if(!k||!h)return;if(TM){toast("Ya hay un temporizador en marcha.",1);return}
 const m=Math.max(1,Math.min(600,parseInt($("tm_"+hid).value)||10));h.min=m;h.updated=Date.now();save([]);
 try{tmAC=tmAC||new(window.AudioContext||window.webkitAudioContext)();tmAC.resume()}catch(e){}
 TM={hid,k,start:Date.now(),dur:m*6e4,name:h.name};tmSave();render()}
function tmStop(){TM=null;tmSave();render()}
function beep(){try{if(navigator.vibrate)navigator.vibrate([300,100,300]);for(let i=0;i<3;i++){const o=tmAC.createOscillator(),t=tmAC.currentTime+i*.3;o.frequency.value=880;o.connect(tmAC.destination);o.start(t);o.stop(t+.18)}}catch(e){}}
function tmEnd(){const{hid,k,name,dur,rc}=TM,now=Date.now(),w=weekKey(now),i=(new Date(now).getDay()+6)%7;TM=null;tmSave();
 if(rc)rcMark(rc,k);else if(!cardOf(w,k)){const id=cdId(w,k),r=S.dy[id]||{id,w:wkId(w),k,d:{}},d=daysOf(w,k,hid);d[i]=true;r.d=r.d||{};r.d[hid]=d.map(x=>x?"1":"0").join("");r.t=now;S.dy[id]=r;save([])}
 render();const a=document.createElement("div");a.id="tmAl";a.setAttribute("role","alertdialog");
 a.innerHTML=`<div class="card"><h2>⏰ ¡Tiempo cumplido!</h2><p>${esc(name)} · ${mmss(dur)}</p><button type="button" class="b">Parar alarma</button></div>`;
 document.body.appendChild(a);beep();let n=0;tmBeep=setInterval(()=>{if(++n<40)beep()},1500);
 a.querySelector("button").onclick=()=>{clearInterval(tmBeep);a.remove()}}
setInterval(()=>{if(!TM)return;if(Date.now()-TM.start>=TM.dur){tmEnd();return}const e=$("tmT");if(e)e.textContent="⏱️ "+tmTxt()},500);

/* ----- Corcho de ÉXITOS: recomendaciones (categoría ⏳ Tiempo) ----- */
const RC_UP=10,RC_DO=20,RC_WEEK=3,RC_TYPES={leer:"📖 Leer",ver:"▶️ Ver",escuchar:"🎧 Escuchar",hacer:"💪 Hacer"};
const rcLive=()=>Object.values(S.rc).filter(x=>!x.del).sort((a,b)=>b.c-a.c);
const rcTodo=k=>rcLive().filter(x=>!(x.done||{})[k]);
function rcCard(x,k){const done=(x.done||{})[k],on=TM&&TM.rc==x.id&&TM.k==k;
 return `<div class="nota"><b>${esc(x.title)}</b><div class="sm">${RC_TYPES[x.type]||""} · ${x.min} min · ⏳ Tiempo · de ${NM[x.by]}</div><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Abrir enlace</a>
 <div class="row tm">${done?"<b>✔ Ya la hiciste</b>":`${on?`<b id="tmT">⏱️ ${tmTxt()}</b><button type="button" class="b s" onclick="tmStop()">Detener</button>`:`<button type="button" class="b s" onclick="rcStart('${x.id}')">▶ Iniciar</button>`}<button type="button" class="b s" onclick="rcDone('${x.id}')">✔ La hice · +${RC_DO} XP</button>`}${x.by==k?`<button type="button" class="b s" onclick="rcDel('${x.id}')" aria-label="Quitar">🗑️</button>`:""}</div></div>`}
function rcBoard(k){const l=rcLive();return `<div class="corcho"><div class="row" style="justify-content:space-between"><h2 style="margin:0">📌 ÉXITOS</h2><button class="b" onclick="openRc()">➕ Subir recomendación</button></div>
 <div class="sm">Subir da +${RC_UP} XP (hasta ${RC_WEEK} por semana). Hacer una da +${RC_DO} XP.</div><div class="notas">${l.map(x=>rcCard(x,k)).join("")||"<div>Todavía no hay recomendaciones. Sube la primera.</div>"}</div></div>`}
function openRc(){if(!me())return;const m=$("mm");editId=null;
 m.firstElementChild.innerHTML=`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Nueva recomendación</h2><button class="b s" onclick="closeMission()" aria-label="Cerrar">✕</button></div>
 <label>Título</label><input type="text" id="rc_n" maxlength="80">
 <label>Tipo de actividad</label><select id="rc_y">${Object.entries(RC_TYPES).map(([v,l])=>`<option value="${v}">${l}</option>`).join("")}</select>
 <label>¿Cuánto tiempo toma? (minutos)</label><input type="number" id="rc_m" min="1" max="600">
 <label>Enlace de Substack, YouTube o PDF</label><input type="url" id="rc_u" maxlength="500" placeholder="https://...">
 <div class="row" style="margin-top:14px;justify-content:flex-end"><button class="b s" onclick="closeMission()">Cancelar</button><button class="b" onclick="rcSave()">Subir</button></div>`;
 m.style.display="flex"}
function rcSave(){const k=me(),title=$("rc_n").value.trim(),min=parseInt($("rc_m").value),url=$("rc_u").value.trim();if(!k)return;
 if(!title){toast("Escribe un título.",1);return}if(!(min>=1&&min<=600)){toast("Pon el tiempo en minutos (1 a 600).",1);return}
 if(!/^https:\/\/\S+$/i.test(url)){toast("El enlace debe empezar por https://",1);return}
 const t=Date.now(),id="rc"+t.toString(36)+Math.random().toString(36).slice(2,5),gana=Object.values(S.rc).filter(x=>x.by==k&&weekKey(x.c)==weekKey(t)).length<RC_WEEK;
 S.rc[id]={id,by:k,title,type:$("rc_y").value,min,url,done:{},c:t,t};if(gana){S.p[k].xp+=RC_UP;S.p[k].monthXP+=RC_UP}
 closeMission();save(gana?[k]:[]);render();toast("📌 Subida"+(gana?" · +"+RC_UP+" XP":""))}
function rcMark(id,k){const x=S.rc[id];if(!x||x.del||(x.done||{})[k])return false;x.done=x.done||{};x.done[k]=x.t=Date.now();const p=S.p[k];p.xp+=RC_DO;p.monthXP+=RC_DO;p.res.tiempo++;save([k]);return true}
function rcDone(id){const k=me();if(!k||!confirm("¿Ya hiciste esta actividad?"))return;if(rcMark(id,k)){if(TM&&TM.rc==id&&TM.k==k)tmStop();render();toast("✔ +"+RC_DO+" XP · +1 ⏳ Tiempo")}}
function rcDel(id){const x=S.rc[id];if(!x||x.by!=me()||!confirm("¿Quitar esta recomendación?"))return;x.del=1;x.t=Date.now();save([]);render()}
function rcStart(id){const k=me(),x=S.rc[id];if(!k||!x)return;if(TM){toast("Ya hay un temporizador en marcha.",1);return}
 try{tmAC=tmAC||new(window.AudioContext||window.webkitAudioContext)();tmAC.resume()}catch(e){}
 TM={rc:id,k,start:Date.now(),dur:x.min*6e4,name:x.title};tmSave();render()}

/* ----- Vistas ----- */
let cdView=null;
function hbRow(h,k){const st=hbStreak(h,k);
 return `<div class="hb-row"><span class="hb-i">${h.icon}</span><div class="hb-t"><b>${esc(h.name)}</b><div class="sm mut">+${h.xp} XP · ${RES[h.res]}${h.owner=="A"?" · de los dos":""}${st?" · 🔥 "+st+" sem.":""}</div></div>${hbCanEdit(h,k)?`<button class="b s" onclick="openHabit('${h.id}')" title="Editar">✏️</button><button class="b s" onclick="archHabit('${h.id}')" title="Archivar">🗄️</button>`:""}</div>`}
function cardForm(k,w){const d=draft(k,w),hs=hbForWeek(k,w),prev=cardOf(hgDay(w,-7),k),o=NM[other(k)];
 return `<div class="card carta me"><div class="kick2">✉️ CARTA DE LA SEMANA · ${wkTxt(w)}</div><div class="sm mut">Puedes enviarla hasta el lunes ${dTxt(hgDay(w,7))} a las 23:59. Después no se puede corregir.</div>
 ${prev&&prev.improve?`<div class="mis"><div class="sm mut">📌 La semana pasada te propusiste mejorar:</div><b>${esc(prev.improve)}</b></div>`:""}
 <h3 style="margin-top:14px">1. ¿Cumpliste tus hábitos?</h3>
 ${hs.map(h=>`<div class="cd-h" data-h="${h.id}"><div class="cd-n">${h.icon} ${esc(h.name)} <span class="tag">+${h.xp} XP</span></div><div class="sm mut" style="margin-bottom:6px">Marcaste ${daysTxt(daysCount(w,k,h.id))} esta semana</div><div class="cd-o">${Object.entries(ANS).map(([a,[e,l]])=>`<button type="button" class="opt ${a} ${d.answers[h.id]==a?"on":""}" data-a="${a}" onclick="cdSet('${h.id}','${a}')">${e} ${l}</button>`).join("")}</div></div>`).join("")}
 <div class="sm mut">✅ Sí: XP completo · 🟡 Más o menos: mitad del XP · ❌ No: 0 XP. Un ❌ o tres 🟡 quitan 1 vida.</div>
 ${hgLine(w)}
 <h3 style="margin-top:14px">2. Lo que hice bien 🙏</h3><div class="sm mut">Agradécete algo de esta semana. Solo lo ves tú.</div><textarea id="cd_g" maxlength="600" oninput="cdTx('good',this)">${esc(d.good)}</textarea>
 <h3 style="margin-top:14px">3. Qué puedo mejorar la próxima semana</h3><div class="sm mut">Te lo recordaremos en la próxima carta. Solo lo ves tú.</div><textarea id="cd_i" maxlength="600" oninput="cdTx('improve',this)">${esc(d.improve)}</textarea>
 <h3 style="margin-top:14px">4. 🎵 Canción que me recordó a ${o} <span class="mut sm">(opcional)</span></h3><div class="sm mut">En Spotify: Compartir → Copiar enlace. ${o} la verá durante toda la semana que viene.</div>
 <label>Enlace de Spotify</label><input type="url" id="cd_su" maxlength="300" placeholder="https://open.spotify.com/track/..." value="${esc(d.su)}" oninput="cdTx('su',this)">
 <label>Canción y artista</label><input type="text" id="cd_st" maxlength="100" value="${esc(d.st)}" oninput="cdTx('st',this)">
 <label>¿Por qué te recordó a ${o}?</label><input type="text" id="cd_sw" maxlength="140" value="${esc(d.sw)}" oninput="cdTx('sw',this)">
 <div class="row" style="margin-top:14px;justify-content:flex-end"><button class="b" onclick="cdSend()">✉️ Enviar carta</button></div></div>`}
/* Carta enviada. Lo privado (agradecimiento y mejora) solo se muestra a quien la escribió. */
function cardView(c){const mine=c.k==me(),hs=Object.keys(c.answers||{}).map(id=>S.hb[id]).filter(Boolean);
 return `<div class="card carta ${c.missed?"late":""}"><div class="row" style="justify-content:space-between"><div class="kick2" style="margin:0">✉️ ${wkTxt(wkFromId(c.w))}</div><span class="sm">${c.missed?"⌛ No se envió a tiempo · ":""}+${c.xp} XP${c.lifeLost?" · −1 ❤️":""}${c.freezeUsed?" · ❄️ congelador usado":""}</span></div>
 ${hs.map(h=>{const a=ANS[c.answers[h.id]]||ANS.no;return `<div class="pcm2"><span>${h.icon} ${esc(h.name)}</span><span>${a[0]} ${a[1]}</span></div>`}).join("")}
 ${hgLine(wkFromId(c.w))}
 ${mine&&c.good?`<div class="sec">🙏 Lo que hice bien</div><div>${esc(c.good)}</div>`:""}
 ${mine&&c.improve?`<div class="sec">📈 Qué puedo mejorar</div><div>${esc(c.improve)}</div>`:""}
 ${c.song&&c.song.url?`<div class="sec">🎵 Canción para ${NM[other(c.k)]}</div><div>${esc(c.song.title||"Canción")} · <a href="${esc(c.song.url)}" target="_blank" rel="noopener noreferrer">Escuchar en Spotify</a></div>`:""}</div>`}
function vHab(){const k=me()||"vero",o=other(k),hs=hbMine(k),w=openWeek(),c=w!=null?cardOf(w,k):null,sg=songFor(k),vk=cdView||k,nextSun=hgDay(weekKey(Date.now()),6);
 let carta;
 if(cdPending(k))carta=cardForm(k,w);
 else if(c)carta=`<div class="sm mut" style="margin:0 0 6px">✔ Ya enviaste la carta de esta semana.</div>`+cardView(c);
 else if(!hs.length)carta=`<div class="card"><div class="kick2">✉️ CARTA SEMANAL</div><div class="mut">Crea tu primer hábito para empezar. Cada domingo revisas en tu carta cómo te fue.</div></div>`;
 else carta=`<div class="card"><div class="kick2">✉️ CARTA SEMANAL</div><div class="tv">Tu próxima carta se abre el domingo ${dTxt(nextSun)}</div><div class="sm mut">Faltan ${Math.max(0,Math.ceil((nextSun-Date.now())/864e5))} días. La puedes enviar hasta el lunes a las 23:59.</div></div>`;
 const cur=w!=null?wkId(w):"",hist=Object.values(S.cd).filter(x=>x.k==vk&&!(vk==k&&x.w==cur&&c)).sort((a,b)=>a.w<b.w?1:-1);
 return cover("","✅ Hábitos","Tu carta semanal: cómo te fue, qué agradeces y qué quieres mejorar")+(sg?songCard(sg):"")+
 `<div class="grid" style="align-items:start"><div class="card"><div class="row" style="justify-content:space-between"><div class="kick2" style="margin:0">🔁 MIS HÁBITOS · ${hs.length}</div><button class="b" onclick="openHabit()">➕ Nuevo hábito</button></div>${hs.map(h=>hbRow(h,k)).join("")||'<div class="sm mut" style="margin-top:8px">Todavía no tienes hábitos.</div>'}</div><div>${carta}${rtPanel(k)}</div></div>
 ${rcBoard(k)}
 <h2 style="margin-top:20px">📚 Cartas anteriores</h2><div class="row" style="margin-bottom:10px"><button class="b ${vk==k?"":"s"}" onclick="cdView=null;render()">Mis cartas</button><button class="b ${vk==k?"s":""}" onclick="cdView='${o}';render()">Cartas de ${NM[o]}</button></div>
 ${vk!=k?'<div class="sm mut" style="margin-bottom:8px">Ves sus hábitos y su canción. Lo que agradece y lo que quiere mejorar es privado.</div>':""}
 ${hist.map(cardView).join("")||`<div class="card"><div class="sm mut">${vk==k?"Todavía no has enviado cartas.":NM[o]+" todavía no ha enviado cartas."}</div></div>`}`}
/* Tarjeta del Centro de mando. */
function cdPanel(k){const w=openWeek(),c=w!=null?cardOf(w,k):null,pend=cdPending(k),n=hbMine(k).length;
 return `<div class="card ${pend?"me":""}"><div class="kick2">✉️ CARTA SEMANAL</div>${pend?'<div class="tv">¡Tu carta está abierta!</div><div class="sm mut">Envíala antes del lunes a las 23:59 o tus hábitos contarán como ❌.</div>':c?`<div class="tv">✔ Carta enviada</div><div class="sm mut">+${c.xp} XP esta semana</div>`:n?`<div class="tv">Se abre el domingo</div><div class="sm mut">${n} hábito${n>1?"s":""} activo${n>1?"s":""}</div>`:'<div class="sm mut">Aún no tienes hábitos.</div>'}
 <div style="margin-top:8px"><button class="b ${pend?"":"s"}" onclick="tab='hab';render()">${pend?"Llenar mi carta":"Ir a Hábitos"}</button></div></div>`}

/* ================= CONGELADORES, RULETA Y RETO SEMANAL =================
   Congelador de corazón (S.p[k].fz): te salva de perder 1 vida en la carta semanal.
   - Se gana en la ruleta, que se gira cada 48 h. Máximo 3 guardados.
   - Cada uno vence 21 días después de recibirlo. Se gasta primero el que vence antes.
   Probabilidad: 5% + 2% por nivel, con tope de 85%. */
const FZ_MAX=3,FZ_DAYS=21,SPIN_H=48;
const fzLive=(p,at=Date.now())=>(p.fz||[]).filter(f=>f.exp>at&&(f.t||0)<=at).sort((a,b)=>a.exp-b.exp);
const fzProb=p=>Math.min(85,5+2*lvl(p));
const spinLeft=p=>Math.max(0,(p.spinAt||0)+SPIN_H*36e5-Date.now());
const canSpin=p=>spinLeft(p)==0&&fzLive(p).length<FZ_MAX;
const daysLeft=t=>Math.max(0,Math.ceil((t-Date.now())/864e5));
const hLeft=ms=>{const h=Math.ceil(ms/36e5);return h>=1?h+" h":Math.ceil(ms/6e4)+" min"};
/* Castigo semanal: si hay congelador vigente en ese momento (at), se gasta y no se pierde la vida. */
function weeklyPenalty(k,at=Date.now()){const p=S.p[k],f=fzLive(p,at)[0];
 if(f){p.fz=p.fz.filter(x=>x.id!=f.id);return{lifeLost:false,freezeUsed:true}}
 loseLife(k);return{lifeLost:true,freezeUsed:false}}

/* ----- Ruleta ----- */
let wheelBusy=false;
function wheelHTML(k){const p=S.p[k],pr=fzProb(p),fz=fzLive(p),ok=canSpin(p),left=spinLeft(p);
 const why=fz.length>=FZ_MAX?"Ya tienes "+FZ_MAX+" congeladores. Gasta uno para volver a girar.":left?"Próximo giro en "+hLeft(left)+".":"";
 return `<div class="row" style="justify-content:space-between"><h2 style="margin:0">🎁 Ruleta del regalo</h2><button class="b s" onclick="closeMission()" aria-label="Cerrar">✕</button></div>
 <div class="sm mut">Gira cada 48 horas. Si sale ❄️ ganas un <b>congelador de corazón</b>: si una semana tu carta te quita una vida, se gasta el congelador y conservas la vida.</div>
 <div class="whl-w"><div class="whl-p" aria-hidden="true">▼</div><div class="whl" id="whl" style="--pr:${pr}%"><span class="whl-i" style="--a:${pr*1.8}deg">❄️</span></div></div>
 <div class="tv" style="text-align:center">Probabilidad en tu Nivel ${lvl(p)}: <b>${pr}%</b></div><div class="sm mut" style="text-align:center">Sube 2% por cada nivel, hasta 85%.</div>
 <div id="whlRes" class="whl-r" aria-live="polite"></div>
 <div class="row" style="justify-content:center;margin-top:8px"><button class="b" id="whlBtn" onclick="spin()" ${ok?"":"disabled"}>🎡 Girar</button></div>${why?`<div class="sm mut" style="text-align:center;margin-top:6px">${why}</div>`:""}
 <div class="sec">❄️ Mis congeladores · ${fz.length}/${FZ_MAX}</div>${fz.map(f=>{const d=daysLeft(f.exp);return `<div class="pcm2"><span>❄️ Congelador de corazón</span><span class="${d<=3?"st o":"mut sm"}">vence en ${d} día${d==1?"":"s"}</span></div>`}).join("")||'<div class="sm mut">Todavía no tienes congeladores.</div>'}`}
function openWheel(){const k=me();if(!k||wheelBusy)return;const m=$("mm");m.firstElementChild.innerHTML=wheelHTML(k);m.style.display="flex"}
function spin(){const k=me();if(!k||wheelBusy)return;const p=S.p[k];if(!canSpin(p)){openWheel();return}
 const pr=fzProb(p),win=Math.random()*100<pr,t=Date.now();
 /* El resultado se guarda antes de la animación: recargar la página no da otro giro. */
 p.spinAt=t;p.fz=fzLive(p);if(win)p.fz.push({id:"fz"+t.toString(36),t,exp:t+FZ_DAYS*864e5});save([k]);
 const seg=pr*3.6,a=win?seg*(.15+Math.random()*.7):seg+(360-seg)*(.1+Math.random()*.8),rot=360*6-a;
 if($("mm").style.display!="flex"||!$("whl"))openWheel();
 const w=$("whl"),btn=$("whlBtn"),red=matchMedia("(prefers-reduced-motion: reduce)").matches;
 btn.disabled=true;wheelBusy=true;w.style.transform="rotate("+rot+"deg)";
 setTimeout(()=>{wheelBusy=false;$("mm").firstElementChild.innerHTML=wheelHTML(k);
  $("whl").style.transition="none";$("whl").style.transform="rotate("+rot+"deg)";
  $("whlRes").innerHTML=win?'<div class="whl-win">❄️ ¡Ganaste un congelador de corazón! Vence en 21 días.</div>':'<div class="mut">Esta vez no salió. Vuelve a girar en 48 horas.</div>';
  updateGift();renderKeep()},red?50:3300)}
/* Vuelve a pintar la página sin mover el scroll (para no saltar al principio con la ruleta abierta). */
function renderKeep(){const y=scrollY;render();scrollTo(0,y)}

/* ----- Burbuja 🎁: flota sobre todas las pestañas y se puede arrastrar ----- */
const GK="lifequest.v2.gift";
let gDrag=null,gMoved=false;
function giftPos(){try{return JSON.parse(localStorage.getItem(GK))}catch(e){return null}}
/* Zona donde puede estar la burbuja: toda la pantalla menos un margen de 8 px y, en el móvil, la barra de abajo. */
function gBox(g){const b=$("bnav"),bh=b&&b.offsetHeight?b.offsetHeight:0,M=8;return{x0:M,y0:M,x1:Math.max(M,innerWidth-g.offsetWidth-M),y1:Math.max(M,innerHeight-g.offsetHeight-bh-M)}}
function gClamp(g,x,y){const z=gBox(g);g.style.left=Math.max(z.x0,Math.min(z.x1,x))+"px";g.style.top=Math.max(z.y0,Math.min(z.y1,y))+"px"}
/* Por defecto: a la derecha, abajo (encima de la barra en el móvil). */
function placeGift(){const g=$("gift");if(!g||g.hidden)return;const p=giftPos()||{x:1,y:1},z=gBox(g);gClamp(g,z.x0+p.x*(z.x1-z.x0),z.y0+p.y*(z.y1-z.y0))}
function updateGift(){const g=$("gift");if(!g)return;const k=me();g.hidden=!k;if(!k)return;const p=S.p[k],ok=canSpin(p),full=fzLive(p).length>=FZ_MAX;
 g.classList.toggle("ready",ok);$("giftT").textContent=ok?"¡Gira!":full?"❄️ "+FZ_MAX:hLeft(spinLeft(p));
 g.setAttribute("aria-label",ok?"Ruleta del regalo: giro disponible":"Ruleta del regalo");placeGift()}
function initGift(){const g=$("gift");if(!g)return;
 g.addEventListener("pointerdown",e=>{gDrag={sx:e.clientX,sy:e.clientY,ox:g.offsetLeft,oy:g.offsetTop};gMoved=false;g.setPointerCapture(e.pointerId)});
 g.addEventListener("pointermove",e=>{if(!gDrag)return;const dx=e.clientX-gDrag.sx,dy=e.clientY-gDrag.sy;if(Math.abs(dx)+Math.abs(dy)>6)gMoved=true;if(!gMoved)return;
  gClamp(g,gDrag.ox+dx,gDrag.oy+dy)});
 const end=()=>{if(!gDrag)return;gDrag=null;if(gMoved){const z=gBox(g);try{localStorage.setItem(GK,JSON.stringify({x:(g.offsetLeft-z.x0)/Math.max(1,z.x1-z.x0),y:(g.offsetTop-z.y0)/Math.max(1,z.y1-z.y0)}))}catch(e){}}};
 g.addEventListener("pointerup",end);g.addEventListener("pointercancel",end);
 g.addEventListener("click",e=>{if(gMoved){gMoved=false;e.preventDefault();return}openWheel()});
 addEventListener("resize",placeGift);updateGift()}
setInterval(updateGift,30000);

/* ----- Reto semanal (S.rt) -----
   Con menos de 3 vidas puedes pedir un reto. La app lo elige sola: refuerza un hábito que marcaste ❌ o 🟡
   en tu última carta, con una plantilla de RETOS (data.js). Se puede cambiar una vez.
   Dura 7 días desde que lo aceptas. Lo confirma tu pareja y entonces recuperas 1 vida (máximo 3).
   Estados: prop (propuesto) → active (aceptado) → claim (esperando confirmación) → done / fail. */
const RT_DAYS=7;
const rtOf=k=>Object.values(S.rt).filter(r=>r.k==k&&!r.del).sort((a,b)=>(b.c||0)-(a.c||0));
const rtCur=k=>rtOf(k).find(r=>r.status=="prop"||r.status=="active"||r.status=="claim");
/* Un reto por semana: el siguiente se puede pedir cuando termina el plazo del anterior. */
const rtNextAt=k=>{const l=rtOf(k).find(r=>r.end);return l?l.end:0};
const rtCanAsk=k=>S.p[k].hearts<3&&!rtCur(k)&&Date.now()>=rtNextAt(k);
const rtToConfirm=k=>rtOf(other(k)).filter(r=>r.status=="claim");
/* El reto sale del corcho de Éxitos: primero las de tu pareja que aún no has hecho. */
function rtPick(k,avoid){let l=rcTodo(k);const de=l.filter(x=>x.by!=k);if(de.length)l=de;if(avoid&&rcTodo(k).length>1){l=l.filter(x=>x.id!=avoid);if(!l.length)l=rcTodo(k).filter(x=>x.id!=avoid)}
 const x=l[Math.floor(Math.random()*l.length)];if(!x)return null;
 return{hid:"rc",ti:x.id,url:x.url,text:(RC_TYPES[x.type]||"")+" «"+x.title+"» ("+x.min+" min) y cuéntaselo a "+NM[other(k)]}}
function rtSet(r,o){Object.assign(r,o,{t:Date.now()});save();render()}
function rtAsk(){const k=me();if(!k||!rtCanAsk(k))return;const x=rtPick(k);if(!x){toast("Sube una recomendación a Éxitos para recibir un reto.",1);return}
 const t=Date.now(),id="rt"+t.toString(36)+Math.random().toString(36).slice(2,5);S.rt[id]=Object.assign({id,k,status:"prop",swapped:false,c:t,t},x);save();render()}
function rtSwap(id){const r=S.rt[id];if(!r||r.k!=me()||r.status!="prop"||r.swapped)return;const x=rtPick(r.k,r.ti);if(x)rtSet(r,Object.assign(x,{swapped:true}))}
function rtAccept(id){const r=S.rt[id];if(!r||r.k!=me()||r.status!="prop")return;const t=Date.now();rtSet(r,{status:"active",start:t,end:t+RT_DAYS*864e5});toast("🎯 Reto aceptado: tienes 7 días")}
function rtClaim(id){const r=S.rt[id];if(!r||r.k!=me()||r.status!="active")return;rtSet(r,{status:"claim",claimAt:Date.now()});toast("Le pedimos a "+NM[other(r.k)]+" que lo confirme")}
function rtConfirm(id,ok){const r=S.rt[id];if(!r||r.k==me()||r.status!="claim")return;
 if(ok){rtSet(r,{status:"done",by:me()});toast("✅ Confirmaste el reto de "+NM[r.k])}
 else{rtSet(r,{status:Date.now()>r.end?"fail":"active"});toast("Le avisamos a "+NM[r.k]+" que todavía no está")}}
/* Lo aplica el dispositivo del dueño del reto: da la vida al confirmarse y cierra los retos vencidos. */
function rtTick(k){if(!k)return;let ch=false;const now=Date.now();
 rtOf(k).forEach(r=>{if(r.status=="active"&&r.end&&now>r.end){r.status="fail";r.t=now;ch=true}
  if(r.status=="done"&&!r.applied){const p=S.p[k];p.hearts=Math.min(3,p.hearts+1);r.applied=1;r.t=now;ch=true;toast("❤️ "+NM[r.by||other(k)]+" confirmó tu reto: +1 vida")}});
 if(ch){save([k]);return true}return false}
function rtPanel(k){const r=rtCur(k),o=other(k),cf=rtToConfirm(k),p=S.p[k],last=rtOf(k)[0];let h="";
 if(r&&r.status=="prop")h=`<div class="tv">${esc(r.text)}</div><div class="sm mut">Si lo completas en 7 días y ${NM[o]} lo confirma, recuperas 1 vida.</div><div class="row" style="margin-top:8px"><button class="b" onclick="rtAccept('${r.id}')">Aceptar reto</button>${r.swapped?"":`<button class="b s" onclick="rtSwap('${r.id}')">🔄 Otro reto</button>`}</div>`;
 else if(r&&r.status=="active")h=`<div class="tv">${esc(r.text)}</div><div class="sm mut">Quedan ${daysLeft(r.end)} día${daysLeft(r.end)==1?"":"s"}.</div><div class="row" style="margin-top:8px"><button class="b" onclick="rtClaim('${r.id}')">✅ Lo hice: pedir confirmación a ${NM[o]}</button></div>`;
 else if(r&&r.status=="claim")h=`<div class="tv">${esc(r.text)}</div><div class="sm mut">⏳ Esperando que ${NM[o]} confirme que lo hiciste.</div>`;
 else if(last&&last.status=="done"&&Date.now()<last.end)h=`<div class="tv">🎉 Reto completado: +1 vida</div><div class="sm mut">${esc(last.text)}</div>${p.hearts<3?`<div class="sm mut" style="margin-top:4px">Podrás pedir otro reto el ${dTxt(last.end)}.</div>`:""}`;
 else if(p.hearts>=3)h=`<div class="sm mut">Tienes tus 3 vidas. Si pierdes una, aquí podrás pedir un reto para recuperarla.</div>`;
 else if(!rcTodo(k).length)h=`<div class="sm mut">Para recibir un reto hace falta una recomendación sin hacer en 📌 Éxitos (Hábitos).</div>`;
 else if(rtCanAsk(k))h=`<div class="sm mut">Te falta${3-p.hearts>1?"n":""} ${3-p.hearts} vida${3-p.hearts>1?"s":""}. Pide un reto del corcho de Éxitos.</div><div class="row" style="margin-top:8px"><button class="b" onclick="rtAsk()">🎯 Pedir reto</button></div>`;
 else h=`<div class="sm mut">${last&&last.status=="fail"?"El último reto no se completó a tiempo. ":""}Podrás pedir otro reto el ${dTxt(rtNextAt(k))}.</div>`;
 if(r&&r.url)h+=`<div class="sm"><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Abrir la recomendación</a></div>`;
 const c2=cf.map(x=>`<div class="mis"><div class="sm mut">${NM[x.k]} dice que completó su reto:</div><b>${esc(x.text)}</b><div class="row" style="margin-top:8px"><button class="b" onclick="rtConfirm('${x.id}',true)">✅ Confirmar</button><button class="b s" onclick="rtConfirm('${x.id}',false)">Todavía no</button></div></div>`).join("");
 return `<div class="card ${cf.length||(r&&r.status!="claim")?"me":""}"><div class="kick2">🎯 RETO SEMANAL</div>${h}${c2}</div>`}

/* ================= TUTORIAL =================
   Botón "❓ Tutorial" en la cabecera y en la pantalla de personajes.
   Se abre solo la primera vez en cada dispositivo. El texto está en data.js (TUTORIAL). */
const TUTK="lifequest.v2.tut";
let tutI=0;
function renderTut(){const n=TUTORIAL.length,s=TUTORIAL[tutI],last=tutI==n-1;
 $("tut").firstElementChild.innerHTML=`<div class="row" style="justify-content:space-between"><span class="kick2" style="margin:0">❓ TUTORIAL · ${tutI+1} DE ${n}</span><button class="b s" onclick="closeTut()" aria-label="Cerrar tutorial">✕</button></div>
 <div class="tut-i" aria-hidden="true">${s.i}</div><h2 id="tutT">${s.t}</h2><div class="tut-x">${s.x}</div>
 <div class="tut-d" aria-hidden="true">${TUTORIAL.map((_,i)=>`<i class="${i==tutI?"on":i<tutI?"dn":""}"></i>`).join("")}</div>
 <div class="row" style="justify-content:space-between;margin-top:14px"><button class="b s" onclick="closeTut()">Saltar</button><div class="row"><button class="b s" onclick="tutGo(-1)" ${tutI?"":"disabled"}>← Anterior</button><button class="b" id="tutN" onclick="${last?"closeTut()":"tutGo(1)"}">${last?"¡A jugar! 🎮":"Siguiente →"}</button></div></div>`;
 const b=$("tutN");b&&b.focus()}
function openTut(i){tutI=Math.max(0,Math.min(TUTORIAL.length-1,i||0));closeSync();$("tut").style.display="flex";renderTut()}
function tutGo(d){tutI=Math.max(0,Math.min(TUTORIAL.length-1,tutI+d));renderTut()}
function closeTut(){$("tut").style.display="none";try{localStorage.setItem(TUTK,"1")}catch(e){}}
const tutOpen=()=>$("tut")&&$("tut").style.display=="flex";
document.addEventListener("keydown",e=>{if(!tutOpen())return;if(e.key=="Escape")closeTut();else if(e.key=="ArrowRight")tutGo(1);else if(e.key=="ArrowLeft")tutGo(-1)});
function autoTut(){let seen=null;try{seen=localStorage.getItem(TUTK)}catch(e){}if(!seen&&$("tut"))openTut(0)}

/* ================= RENDER ================= */
function render(){
 $("role").style.display=me()?"none":"flex";if(!me())$("role").innerHTML=roleHTML();
 $("chars").innerHTML=charsHTML();
 JUST=checkUnlocks();
 $("nav").innerHTML=TABS.map(([k,l,u],i)=>{const lk=u&&!UNLOCKS[u].cond(),fr=u&&JUST.includes(u);return `<button class="${tab==k?"on ":""}${lk?"locked ":""}${k=="fut"?"gap ":""}${fr?"just":""}" onclick="tab='${k}';render()" ${lk?'title="Bloqueado"':""}>${l}${k=="sug"&&me()&&sgPending(me())?' <span class="bdg">'+sgPending(me())+"</span>":""}${k=="hab"&&me()&&(cdPending(me())||rtToConfirm(me()).length)?' <span class="bdg">'+((cdPending(me())?1:0)+rtToConfirm(me()).length)+"</span>":""}${u?(lk?' <span class="lk">🔒</span>':fr?' <span class="lk">🔓</span>':""):""}</button>`}).join("");
 const V={dash:vDash,hab:vHab,camp:vCamp,sug:vSug,fut:vFut,eco:vEco,time:vTime,cfg:vCfg,hogar:vHogar};
 $("app").innerHTML=V[tab]();
 const dead=["vero","diego"].find(k=>S.p[k].pen);
 const o=$("over");
 if(dead){o.style.display="flex";o.firstElementChild.innerHTML=`<h1 style="color:var(--bad)">Pantalla de castigo</h1><p>${NM[dead]} se quedó sin vidas. Vuelve al <b>Nivel 1</b> con 0 XP y 3 vidas nuevas.</p><div class="card"><b>Castigo acordado</b><p>${esc(S.punish[dead])}</p></div><p class="mut sm">Las misiones completadas y los recursos se conservan. Cuando se cumpla el castigo, pulsa el botón para seguir jugando.</p><button class="b" onclick="clearPunish('${dead}')">Castigo cumplido</button>`}else o.style.display="none";
 renderBNav();updateGift();
 if(JUST.length)toast("🔓 ¡Desbloqueado: "+JUST.map(id=>UNLOCKS[id].name).join(", ")+"!");
 /* Solo se vuelve arriba al cambiar de pestaña: marcar algo no hace saltar la página. */
 if(tab!==lastTab){window.scrollTo(0,0);lastTab=tab}}
let lastTab=null;

/* ================= BARRA DE ABAJO (MÓVIL) =================
   En pantallas pequeñas las pestañas principales van abajo, como en una app.
   El resto (Sugerencias, Timeline, Proyectos, Economía, Ajustes, Tutorial) está en "☰ Más". */
const BNAV=[["dash","🏠","Inicio"],["hab","✅","Hábitos"],["camp","🎯","Misiones"],["hogar","🧹","Hogar"]];
const MORE=["sug","time","fut","eco","cfg"];
const habBadge=k=>k?(cdPending(k)?1:0)+rtToConfirm(k).length:0;
function renderBNav(){const b=$("bnav");if(!b)return;const k=me(),more=!BNAV.some(x=>x[0]==tab),hb=habBadge(k),sg=k?sgPending(k):0;
 b.innerHTML=BNAV.map(([t,i,l])=>`<button class="${tab==t?"on":""}" onclick="tab='${t}';render()" aria-current="${tab==t?"page":"false"}"><i aria-hidden="true">${i}</i><span>${l}</span>${t=="hab"&&hb?`<b class="bdg">${hb}</b>`:""}</button>`).join("")+
 `<button class="${more?"on":""}" onclick="openMore()" aria-haspopup="dialog"><i aria-hidden="true">☰</i><span>Más</span>${sg?`<b class="bdg">${sg}</b>`:""}</button>`}
function openMore(){const k=me(),m=$("mm");
 const it=MORE.map(t=>{const x=TABS.find(y=>y[0]==t),u=x[2],lk=u&&!UNLOCKS[u].cond(),n=t=="sug"&&k?sgPending(k):0;
  return `<button class="more-i ${tab==t?"on":""}" onclick="closeMission();tab='${t}';render()">${x[1]}${n?` <b class="bdg">${n}</b>`:""}${lk?' <span class="lk">🔒</span>':""}</button>`}).join("");
 m.firstElementChild.innerHTML=`<div class="row" style="justify-content:space-between"><h2 style="margin:0">☰ Más</h2><button class="b s" onclick="closeMission()" aria-label="Cerrar">✕</button></div>
 <div class="more-l">${it}<button class="more-i" onclick="closeMission();openTut()">❓ Tutorial</button><button class="more-i" onclick="closeMission();saveSend()">💾 Guardar ahora</button></div>`;
 m.style.display="flex"}

/* ================= HOGAR ================= */
const HG_ADD={cp:2,xp:0},HG_DONE={cp:3,xp:5},HG_GOAL=10,HG_KIT="img/cocina.png";
// posiciones (viewBox 176x150): bote, bolsas y campana en cada escenario
const HG_OFF={bin:[140,118],bags:[120,138],bell:[151,106]},HG_KIT_P={bin:[140,118],bags:[120,138],bell:[151,106]};
let hgWho="A";
const HG=()=>S.hg||(S.hg={});
const hgList=()=>Object.values(HG()).filter(x=>!x.del).sort((a,b)=>a.a-b.a);
const hgLt=k=>k=="vero"?"V":"D";
const hgFor=k=>hgList().filter(x=>!x.dn&&(x.w=="A"||x.w==hgLt(k)));
const hgWk=ts=>{const x=new Date(ts);x.setHours(0,0,0,0);x.setDate(x.getDate()-(x.getDay()+6)%7);return x.getTime()};
const hgDay=(w,n)=>{const x=new Date(w);x.setDate(x.getDate()+n);return x.getTime()};
/* Los puntos se DERIVAN del registro de tareas (a=alta, rt=primera finalización): nunca se cuentan dos veces ni se pierden al sincronizar.
   Cada viernes sin cumplir (pts < 10·semanas pendientes) aparece una bolsa; al llegar al objetivo acumulado se quitan todas. */
function hgCalc(){
 if(!S.hgs)S.hgs=Date.now();
 const ev=[];Object.values(HG()).forEach(x=>{if(x.del)return;if(!x.rf)ev.push([x.a,HG_ADD.cp]);if(x.r)ev.push([x.rt||x.a,HG_DONE.cp])});
 ev.sort((a,b)=>a[0]-b[0]);
 const s0=S.hgs,now=Date.now();let w=hgWk(s0),pts=0,bags=0,st=false,fr=false,i=0,g=0,tot=0;
 const chk=()=>{const n=bags+(!fr&&!st?1:0);if(n>0&&pts>=n*HG_GOAL){pts-=n*HG_GOAL;bags=0;st=true}};
 const fri=f=>{if(!st)bags++;fr=true};
 while(w<=now&&g++<500){const f=hgDay(w,4),nx=hgDay(w,7);fr=false;st=f<s0;chk();
  while(i<ev.length&&ev[i][0]<nx){if(!fr&&ev[i][0]>=f)fri(f);pts+=ev[i][1];tot+=ev[i][1];i++;chk()}
  if(!fr&&now>=f)fri(f);
  if(nx>now)break;w=nx}
 const goal=HG_GOAL*Math.max(1,bags+(!fr&&!st?1:0));
 return{pts,bags,goal,miss:Math.max(0,goal-pts),clean:st&&bags==0,tot}}
const hgXP=(k,n)=>{const p=S.p[k];p.xp=Math.max(0,p.xp+n);p.monthXP=Math.max(0,p.monthXP+n);p.hxp=Math.max(0,(p.hxp||0)+n)};
function hgAdd(x,ic){const k=me();if(!k)return;x=String(x||"").trim();if(!x){toast("Escribe la tarea.",1);return}
 const id="hg"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),t=Date.now();
 HG()[id]={id,x,ic:ic||"🧹",w:hgWho,by:k,a:t,dn:0,r:0,ax:HG_ADD.xp,t};save([k]);
 toast("🏠 Tarea añadida · +"+HG_ADD.cp+" 🧹");render()}
const hgIdea=i=>hgAdd(HG_IDEAS[i][1],HG_IDEAS[i][0]);
function hgAddTx(){const e=$("hgTx");hgAdd(e&&e.value)}
function hgDone(id){const k=me(),x=HG()[id];if(!k||!x)return;const t=Date.now();let first=false;
 if(!x.dn){x.dn=1;if(!x.r){x.r=1;x.rt=t;x.rb=k;first=true;hgXP(k,HG_DONE.xp)}}else x.dn=0;
 x.t=t;save([k]);if(first)toast("✅ +"+HG_DONE.cp+" 🧹 · +"+HG_DONE.xp+" ⭐ XP Hogar");render()}
/* Eliminar una tarea del hogar equivale a "no completada": se descuenta el XP que dio (alta y finalización) y,
   como los puntos de limpieza se derivan del registro (hgCalc ignora las eliminadas), el contador compartido se recalcula solo. */
function hgRefund(x){const ks=[],ok=k=>k&&S.p[k];
 if(!x.rf){x.rf=1;if(ok(x.by)){hgXP(x.by,-hgAx(x));ks.push(x.by)}}
 if(x.r&&!x.rr){x.rr=1;const k=x.rb||x.by;if(ok(k)){hgXP(k,-HG_DONE.xp);ks.push(k)}}
 return ks}
function hgFixDeleted(){const ks=[];Object.values(HG()).forEach(x=>{if(x.del)ks.push(...hgRefund(x))});return[...new Set(ks)]}
/* Devuelve el XP de limpieza que falte según el registro de tareas (p. ej. si otro dispositivo lo pisó al sincronizar). */
function hgRestore(k){if(!k)return false;let n=0;Object.values(HG()).forEach(x=>{if(x.del)return;if(!x.rf&&x.by==k)n+=hgAx(x);if(x.r&&!x.rr&&(x.rb||x.by)==k)n+=HG_DONE.xp});
 const dif=n-(S.p[k].hxp||0);if(dif<=0)return false;hgXP(k,dif);S.pt[k]=Date.now();return true}
/* XP que dio una tarea al añadirla: las anteriores a este cambio dieron 5; las nuevas, 0. */
function hgAx(x){return x.ax!=null?x.ax:5}
function hgEdit(id){const x=HG()[id];if(!x||!me())return;const m=$("mm");editId=null;
 m.firstElementChild.innerHTML=`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Editar tarea del hogar</h2><button class="b s" onclick="closeMission()" aria-label="Cerrar">✕</button></div>
 <label>Tarea</label><input type="text" id="hg_e" maxlength="80" value="${esc(x.x)}">
 <label>¿Quién?</label><select id="hg_w">${[["A","Ambos"],["V","Vero"],["D","Diego"]].map(([v,l])=>`<option value="${v}" ${x.w==v?"selected":""}>${l}</option>`).join("")}</select>
 <div class="row" style="margin-top:14px;justify-content:flex-end"><button class="b s" onclick="closeMission()">Cancelar</button><button class="b" onclick="hgSaveEdit('${id}')">Guardar cambios</button></div>`;
 m.style.display="flex"}
function hgSaveEdit(id){const x=HG()[id],v=$("hg_e").value.trim();if(!x||x.del)return;if(!v){toast("Escribe la tarea.",1);return}
 x.x=v;x.w=$("hg_w").value;x.t=Date.now();closeMission();save([]);render();toast("Tarea actualizada ✔")}
function hgDel(id){const x=HG()[id];if(!x||!confirm("¿Eliminar esta tarea?"))return;
 const cp=(x.rf?0:HG_ADD.cp)+(x.r?HG_DONE.cp:0),xp=(x.rf?0:hgAx(x))+(x.r&&!x.rr?HG_DONE.xp:0),ks=hgRefund(x);
 x.del=1;x.t=Date.now();save(ks.length?ks:undefined);
 toast("🗑️ Tarea eliminada"+(cp||xp?" · −"+cp+" 🧹 · −"+xp+" ⭐ XP":""));render()}
function hgSetWho(w){hgWho=w;document.querySelectorAll(".hg-who button").forEach(b=>b.classList.toggle("on",b.dataset.w==w))}
function hgBin(x,y){return `<g shape-rendering="crispEdges"><rect x="${x}" y="${y}" width="22" height="13" fill="#2f9e44"/><rect x="${x}" y="${y}" width="22" height="2" fill="#5fd075"/><rect x="${x}" y="${y+11}" width="22" height="2" fill="#1d6a2e"/><path d="M${x-1} ${y} L${x+2} ${y-8} L${x+23} ${y-8} L${x+23} ${y} Z" fill="#23803a"/><rect x="${x+2}" y="${y+13}" width="3" height="3" fill="#222"/><rect x="${x+17}" y="${y+13}" width="3" height="3" fill="#222"/></g>`}
function hgBags(x,y,n){let o="";for(let i=0;i<Math.min(n,8);i++){const cx=x+(i%4)*7+(Math.floor(i/4)?3:0),cy=y-Math.floor(i/4)*6;o+=`<g shape-rendering="crispEdges"><rect x="${cx-3}" y="${cy-5}" width="7" height="6" fill="#15181d"/><rect x="${cx-2}" y="${cy-6}" width="5" height="1" fill="#2a2f38"/><rect x="${cx-1}" y="${cy-8}" width="3" height="2" fill="#15181d"/><rect x="${cx-2}" y="${cy-4}" width="1" height="2" fill="#5b6472"/></g>`}
 return o+(n>8?`<text x="${x+30}" y="${y}" font-size="6" fill="#fff" font-family="monospace">+${n-8}</text>`:"")}
function hgScene(k,P){const c=hgCalc(),n=hgFor(k).length;
 return `<svg class="hg-ov" viewBox="0 0 176 150" aria-hidden="true">${hgBin(P.bin[0],P.bin[1])}${hgBags(P.bags[0],P.bags[1],c.bags)}</svg>${n?`<button class="hg-bell" style="left:${P.bell[0]/1.76}%;top:${P.bell[1]/1.5}%" onclick="tab='hogar';render()" title="Tareas del hogar disponibles" aria-label="${n} tareas del hogar disponibles">🔔 ${n}</button>`:""}`}
function hgBar(c){const on=Math.min(10,Math.floor(c.pts/c.goal*10));return `<div class="hg-seg">${Array.from({length:10},(_,i)=>`<i class="${i<on?"on":""}"></i>`).join("")}</div>`}
function hgMsg(c){return c.clean?"¡Semana limpia! ✨ Los puntos extra cuentan para la siguiente.":c.bags?`¡Solo faltan ${c.miss} puntos para eliminar la basura! 🗑️`:`Faltan ${c.miss} puntos para que el viernes no aparezca la bolsa 🗑️`}
function hgPanel(k){const c=hgCalc(),pe=hgList().filter(x=>!x.dn),av=hgFor(k);
 return `<div class="card hg-red"><div class="kick2">🏠 TAREAS DEL HOGAR</div><div class="sm">🧹 LIMPIEZA SEMANAL${c.bags?" · 🗑️ ×"+c.bags:""}</div><div class="hg-pts">${c.pts} / ${c.goal} puntos</div>${hgBar(c)}<div class="hg-msg">${hgMsg(c)}</div>
 <div class="sm">📋 Pendientes: <b>${pe.length}</b> · Disponibles para ti: <b>${av.length}</b></div>${av.slice(0,3).map(x=>`<div class="sm ml">▸ ${x.ic} ${esc(x.x)}</div>`).join("")}
 <div style="margin-top:8px"><button class="b s" onclick="tab='hogar';render()">Ir a Hogar</button></div></div>`}
function hgTask(x){const w=x.w=="A"?"Ambos":x.w=="V"?"Vero":"Diego";
 return `<div class="hg-task ${x.dn?"done":""}"><input type="checkbox" ${x.dn?"checked":""} onchange="hgDone('${x.id}')" aria-label="Completar"><span>${x.ic} ${esc(x.x)}<br><small class="mut">👤 ${w} · ${x.dn?"✔ Completada":"⏳ Pendiente"}</small></span><button class="b s" onclick="hgEdit('${x.id}')" title="Editar" aria-label="Editar">✏️</button><button class="b s" onclick="hgDel('${x.id}')" title="Eliminar">🗑️</button></div>`}
function vHogar(){const k=me()||"vero",p=S.p[k],c=hgCalc(),ls=hgList(),pe=ls.filter(x=>!x.dn);
 const who=[["A","Ambos"],["V","Vero"],["D","Diego"]];
 return `<div class="hg"><div>
 <div class="card"><div class="kick2">📋 TAREAS DEL HOGAR · ${pe.length} pendientes</div><div class="sm mut">¿Quién?</div><div class="hg-who">${who.map(([a,l])=>`<button data-w="${a}" class="${hgWho==a?"on":""}" onclick="hgSetWho('${a}')">${l}</button>`).join("")}</div>
 <div class="hg-row"><input type="text" id="hgTx" placeholder="Nueva tarea de hogar…" maxlength="80" onkeydown="if(event.key==='Enter')hgAddTx()"><button class="b s" onclick="hgAddTx()">Agregar ➕</button></div>
 <div style="margin-top:8px">${ls.length?ls.slice().sort((a,b)=>a.dn-b.dn||a.a-b.a).map(hgTask).join(""):'<div class="sm mut">Aún no hay tareas. ¡Elige una idea!</div>'}</div></div>
 <div class="card"><div class="kick2">RECOMPENSAS</div><div class="sm"><b>Por agregar una tarea:</b><br>+${HG_ADD.cp} 🧹 limpieza</div><div class="sm" style="margin-top:6px"><b>Por completarla:</b><br>+${HG_DONE.cp} 🧹 limpieza · +${HG_DONE.xp} ⭐ XP Hogar</div></div>
 <div class="card hg-ideas"><div class="kick2">💡 IDEAS DE TAREAS DE HOGAR</div><div class="sm mut">Toca una idea para convertirla en tarea (se asigna según «¿Quién?»).</div>${HG_IDEAS.map((x,i)=>`<button class="hg-idea" onclick="hgIdea(${i})"><span>${x[0]} ${x[1]}</span><b>➕</b></button>`).join("")}</div>
 </div><div class="hg-stage">${dateHud()}<div class="hg-scene"><img class="hg-img" src="${HG_KIT}" alt="Cocina pixel art con ventana a las montañas de Caracas">${hgScene(k,HG_KIT_P)}</div></div>
 <div><div class="card hg-red"><div class="kick2">🧹 LIMPIEZA SEMANAL${c.bags?" · 🗑️ ×"+c.bags:""}</div><div class="hg-pts">${c.pts} / ${c.goal} puntos</div>${hgBar(c)}<div class="hg-msg">${hgMsg(c)}</div></div></div></div>`}
function clearPunish(k){S.p[k].pen=0;save([k]);render()}
function toast(m,bad){const t=$("toast");t.textContent=m;t.style.borderColor=bad?"var(--bad)":"var(--ok)";t.style.display="block";clearTimeout(window._tt);window._tt=setTimeout(()=>t.style.display="none",4500)}
/* Botón "💾 Guardar": guarda en el dispositivo y, si hay sala conectada, sincroniza. */
async function saveSend(){save();if(!dbu()){toast("Guardado en este dispositivo. Para compartirlo con tu pareja, conecta la sala en ☁️ Sincronización.");return}
 await syncNow();toast("Guardado y sincronizado ✔")}
/* Sincronización con Firebase Realtime Database.
   La URL y la sala NO van en el código: cada jugador las pega una vez en ☁️ y se guardan solo en su dispositivo. */
const SYK="lifequest.v2.sync";
const DEF={url:"",room:""};
function sy(){try{return JSON.parse(localStorage.getItem(SYK))||DEF}catch(e){return DEF}}
function dbu(){const c=sy();return c.url&&c.room?c.url+"/rooms/"+c.room+".json":null}
const newRoom=()=>{const a=new Uint8Array(9);crypto.getRandomValues(a);return"vd-"+Array.from(a,b=>"abcdefghijkmnpqrstuvwxyz23456789"[b%32]).join("")};
/* Botón de sincronización: en el móvil solo se ve ☁️ con un punto de color (verde = sincronizado, rojo = error, gris = sin conectar). */
function status(t,bad){const e=$("sync");if(!e)return;const x=String(t).replace(/^☁️\s*/,""),st=bad?"bad":/^sincronizado/.test(x)?"ok":/sincronizando/.test(x)?"busy":"off";
 e.innerHTML=`<span aria-hidden="true">☁️</span><i class="sy-dot ${st}" aria-hidden="true"></i><span class="sy-t">${esc(x)} ▾</span>`;e.title="Sincronización: "+x;e.setAttribute("aria-label","Sincronización: "+x);e.style.color=bad?"var(--bad)":""}
function openSync(){const p=$("syp");
 p.innerHTML=`<h3 style="margin:0 0 4px">☁️ Sincronización automática</h3><div class="sm mut">Vero y Diego ven el mismo progreso casi en tiempo real. Se guarda solo.</div>
 <label>URL de Firebase Realtime Database</label><input type="text" id="sy_u" value="${esc(sy().url||"")}" placeholder="https://tu-proyecto-default-rtdb.firebaseio.com">
 <label>Código de sala (el mismo para los dos; funciona como contraseña)</label><div class="row" style="flex-wrap:nowrap"><input type="text" id="sy_r" value="${esc(sy().room||"")}" placeholder="ej. vd-k82hs71p9x4m" autocomplete="off"><button class="b s" type="button" onclick="$('sy_r').value=newRoom()" title="Crear un código nuevo">🎲</button></div>
 <div class="sm mut" style="margin-top:4px">Quien conecta primero crea el código con 🎲 y se lo pasa al otro por mensaje privado. No lo publiques.</div>
 <div class="row" style="margin-top:10px"><button class="b" onclick="saveSy()">Conectar y sincronizar</button></div>`;p.style.display="block"}
function closeSync(){const p=$("syp");if(p)p.style.display="none"}
function toggleSync(){const p=$("syp");p.style.display=="block"?closeSync():openSync()}
document.addEventListener("click",e=>{const p=$("syp");if(p&&p.style.display=="block"&&!p.contains(e.target)&&!$("sync").contains(e.target))closeSync()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeSync()});
function saveSy(){let u=$("sy_u").value.trim();const r=$("sy_r").value.trim().replace(/[^A-Za-z0-9_-]/g,"");
 if(!u){toast("Pega la URL de tu base de datos de Firebase.",1);return}
 if(r.length<12){toast("El código de sala debe tener al menos 12 letras o números. Pulsa 🎲 para crear uno.",1);return}
 if(!/^https?:\/\//i.test(u))u="https://"+u;
 try{u=new URL(u).origin}catch(e){toast("Esa URL no es válida. Debe verse como https://algo-default-rtdb.firebaseio.com",1);return}
 if(!/(firebaseio\.com|firebasedatabase\.app)$/.test(new URL(u).hostname)){toast("Esa no es la URL de la base de datos. Debe terminar en firebaseio.com o firebasedatabase.app (pestaña Datos de Realtime Database).",1);return}
 $("sy_u").value=u;$("sy_r").value=r;
 try{localStorage.setItem(SYK,JSON.stringify({url:u,room:r}))}catch(e){}toast("Conectando…");syncNow(true)}
function syErr(e){const m=String(e&&e.message||"");
 if(/HTTP (401|403)/.test(m))return"Firebase rechazó el acceso: en Realtime Database → Reglas pega {\"rules\":{\".read\":false,\".write\":false,\"rooms\":{\"$room\":{\".read\":true,\".write\":true}}}} y pulsa Publicar.";
 if(/HTTP 404/.test(m))return"No se encontró esa base de datos: revisa que la URL sea la de Realtime Database (no Firestore).";
 if(/HTTP/.test(m))return"Firebase respondió con un error ("+m+").";
 return"No hay conexión con esa URL: revisa que esté bien escrita y que tengas internet."}
let syBusy=false,syT;
function mergeRemote(r){let ch=false;if(!r||typeof r!="object")return false;const d=newP();
 for(const k of["vero","diego"]){const rt=(r.pt||{})[k]||0;if(r.p&&r.p[k]&&rt>(S.pt[k]||0)){const x=r.p[k];S.p[k]=Object.assign(newP(),x,{res:Object.assign({},d.res,x.res),side:Object.assign({},d.side,x.side)});S.pt[k]=rt;ch=true}}
 const rk=r.tasks||{},rt2=r.tt||{};for(const id in rt2){if(rt2[id]>(S.tt[id]||0)){S.tasks[id]=!!rk[id];S.tt[id]=rt2[id];ch=true}}
 if((r.punt||0)>S.punt&&r.punish){S.punish=Object.assign(S.punish,r.punish);S.punt=r.punt;ch=true}
 const rc=r.cm||{};for(const id in rc){const a=rc[id];if(a&&(!S.cm[id]||(a.t||0)>(S.cm[id].t||0))){S.cm[id]=a;ch=true}}
 const rlg=r.lg||{};for(const id in rlg){if(rlg[id]&&!S.lg[id]){S.lg[id]=rlg[id];ch=true}}
 const rhb=r.hb||{};for(const id in rhb){const a=rhb[id];if(a&&(!S.hb[id]||(a.updated||0)>(S.hb[id].updated||0))){S.hb[id]=a;ch=true}}
 /* Cartas: una carta enviada de verdad siempre gana a una marcada como "no se envió a tiempo". */
 const rdy=r.dy||{};for(const id in rdy){const a=rdy[id];if(a&&(!S.dy[id]||(a.t||0)>(S.dy[id].t||0))){S.dy[id]=a;ch=true}}
 const rrc=r.rc||{};for(const id in rrc){const a=rrc[id];if(!a)continue;const l=S.rc[id],done=Object.assign({},a.done,l&&l.done);if(!l||(a.t||0)>(l.t||0)||Object.keys(done).length>Object.keys(l.done||{}).length){S.rc[id]=Object.assign({},l&&(l.t||0)>=(a.t||0)?l:a,{done});ch=true}}
 const rrt=r.rt||{};for(const id in rrt){const a=rrt[id];if(a&&(!S.rt[id]||(a.t||0)>(S.rt[id].t||0))){S.rt[id]=a;ch=true}}
 const rcd=r.cd||{};for(const id in rcd){const a=rcd[id],l=S.cd[id];if(a&&a.answers&&(!l||(l.missed&&!a.missed)||(!!l.missed==!!a.missed&&(a.t||0)>(l.t||0)))){S.cd[id]=a;ch=true}}
 const rtl=r.tl||{};for(const id in rtl){const a=rtl[id];if(a&&(!S.tl[id]||(a.t||0)>(S.tl[id].t||0))){S.tl[id]=a;ch=true}}
 const rsg=r.sg||{};for(const id in rsg){const a=rsg[id];if(a&&(!S.sg[id]||(a.t||0)>(S.sg[id].t||0))){S.sg[id]=a;ch=true}}
 const rh=r.hg||{};for(const id in rh){const a=rh[id];if(a&&(!HG()[id]||(a.t||0)>(HG()[id].t||0))){S.hg[id]=a;ch=true}}
 if(r.hgs&&r.hgs<(S.hgs||Infinity)){S.hgs=r.hgs;ch=true}
 const ro=r.ov||{};for(const id in ro){const a=ro[id];if(a&&(!S.ov[id]||(a.t||0)>(S.ov[id].t||0))){S.ov[id]=a;ch=true}}
  if(r.month&&r.month>S.month){S.month=r.month;ch=true}
 return ch}
async function syncNow(manual){const u=dbu();if(!u)return;if(syBusy){if(manual)setTimeout(()=>syncNow(true),700);return}syBusy=true;status("☁️ sincronizando…");
 try{const g=await fetch(u);if(!g.ok)throw new Error("HTTP "+g.status);const r=await g.json();if(r&&r.error)throw new Error("HTTP 401");
  let ch=mergeRemote(r);if(hgRestore(me()))ch=true;const b={};
  for(const k of["vero","diego"]){b["p/"+k]=S.p[k];b["pt/"+k]=S.pt[k]||0}
  for(const id in S.tt){b["tasks/"+id]=!!S.tasks[id];b["tt/"+id]=S.tt[id]}
  for(const id in S.cm)b["cm/"+id]=S.cm[id];
   for(const id in S.ov)b["ov/"+id]=S.ov[id];
   for(const id in S.sg)b["sg/"+id]=S.sg[id];
   for(const id in S.tl)b["tl/"+id]=S.tl[id];
   for(const id in S.lg)b["lg/"+id]=S.lg[id];
   for(const id in S.hb)b["hb/"+id]=S.hb[id];
   for(const id in S.cd)b["cd/"+id]=S.cd[id];
   for(const id in S.rt)b["rt/"+id]=S.rt[id];
   for(const id in S.rc)b["rc/"+id]=S.rc[id];
   for(const id in S.dy)b["dy/"+id]=S.dy[id];
  for(const id in HG())b["hg/"+id]=S.hg[id];b.hgs=S.hgs;
  b.punish=S.punish;b.punt=S.punt;b.month=S.month;
  const w=await fetch(u,{method:"PATCH",body:JSON.stringify(b)});if(!w.ok)throw new Error("HTTP "+w.status);
  try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
  syncedOnce=true;
  const d=new Date();status("☁️ sincronizado "+d.getHours()+":"+String(d.getMinutes()).padStart(2,"0"));
  if(ch&&rtTick(me()))ch=true;
  if(ch){const a=document.activeElement;if(!(a&&/INPUT|TEXTAREA/.test(a.tagName)))render()}
  if(manual){toast("Sincronización conectada ✔");closeSync()}
 }catch(e){const m=syErr(e);status("☁️ error: "+m.split(":")[0],1);toast(m,1)}
 syBusy=false}
setInterval(()=>syncNow(),20000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)syncNow()});
function setRole(r){S.role=r;save([]);render();runWeeks()}
seedProj();initGift();autoTut();
{const k=hgFixDeleted();if(k.length)save(k)}
(async()=>{render();if(!dbu())status("☁️ sin sincronizar");await syncNow();if(!dbu()&&hgRestore(me()))save([]);rollMonths();{const k=hgFixDeleted();if(k.length)save(k)}runWeeks();render();syncNow()})();
