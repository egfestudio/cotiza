"use strict";
const $ = id => document.getElementById(id), WA = "https://wa.me/526143020525";
const el = (t,c,x) => { const e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; };
function aviso(t, p){ const s=el("section","glass aviso"), i=el("img"); i.src="../icono.png"; i.alt=""; const a=el("a","btn go","Escribirle a Efra"); a.href=WA; s.append(i, el("h2","",t), el("p","",p), a); $("m").replaceChildren(s); }
async function main(){
  const h = decodeURIComponent(location.hash.slice(1)).split("."), k64 = h.pop()||"", id = h.pop()||"";
  if(!/^[a-z0-9]{12}$/.test(id) || k64.length!==22) return aviso("Falta parte del link","Ábrelo completo, tal como te lo mandé por WhatsApp.");
  let vence, key, M;
  const traer = async u => { const r = await fetch(u); if(!r.ok) throw Object.assign(new Error("red"),{s:r.status}); return r; };
  try{ vence = (await (await traer("g/vence.json?t="+Date.now())).json())[id]; }catch(e){ return aviso("No se pudo abrir","Revisa tu internet y vuelve a intentar."); }
  if(!vence || Date.now() > vence) return aviso("Esta galería ya venció","Estuvo disponible por tiempo limitado. Si todavía la necesitas, escríbeme.");
  try{ key = await aes(unb64u(k64)); M = dec(await abrir(key, await (await traer("g/"+id+"/m.bin")).arrayBuffer())); }catch(e){ return aviso("No se pudo abrir","Revisa que el link esté completo y vuelve a intentar."); }
  document.title = M.nombre+" · Efraín González Fotografía";
  const urls = [], foto = i => urls[i] ||= traer("g/"+id+"/"+i+".bin").then(r=>r.arrayBuffer()).then(b=>abrir(key,b)).then(b=>URL.createObjectURL(new Blob([b],{type:"image/jpeg"}))).catch(e=>{ urls[i]=null; throw e; });
  const hero = el("section","hero"), bg = el("img","bg"), lg = el("img","logo"); bg.alt=""; lg.src="../logo.png"; lg.alt="Efraín González Fotografía";
  foto(0).then(u=>{ bg.onload=()=>bg.classList.add("on"); bg.src=u; }).catch(()=>{});
  const dias = Math.ceil((vence-Date.now())/864e5);
  hero.append(bg, lg, el("h1","",M.nombre)); if(M.mensaje) hero.append(el("p","msg",M.mensaje));
  hero.append(el("p","time",(dias<=1?"Último día para verla":"Te quedan "+dias+" días para verla")+" · hasta el "+fechaTxt(vence)));
  const box = el("section","fotos"), tiles = M.fotos.map((f,i)=>{ const b=el("button","f"), im=el("img"); b.style.aspectRatio=f.w+"/"+f.h; b.setAttribute("aria-label","Ver foto "+(i+1)); im.alt=""; b.append(im); b.onclick=()=>ver(i); b.dataset.i=i; return b; });
  let cols=0; const acomodar=()=>{ const n=innerWidth<640?2:innerWidth<1100?3:4; if(n===cols) return; cols=n; const cs=Array.from({length:n},()=>el("div","col")), al=cs.map(()=>0); tiles.forEach((t,i)=>{ const j=al.indexOf(Math.min(...al)); cs[j].append(t); al[j]+=M.fotos[i].h/M.fotos[i].w; }); box.replaceChildren(...cs); }; acomodar(); addEventListener("resize",acomodar);
  const io = new IntersectionObserver(es=>es.forEach(e=>{ if(!e.isIntersecting) return; io.unobserve(e.target); const im=e.target.firstChild; foto(+e.target.dataset.i).then(u=>{ im.onload=()=>im.classList.add("on"); im.src=u; }).catch(()=>setTimeout(()=>io.observe(e.target),3000)); }),{rootMargin:"600px"}); tiles.forEach(t=>io.observe(t));
  const end = el("section","end"), a = el("a","btn go");
  if(M.tipo==="area"){ end.append(el("h2","","¿Te gustaría verte así?")); a.textContent="Cotiza tu evento"; a.href="../"; } else { end.append(el("h2","","¿Qué te parecieron?")); a.textContent="Escribirle a Efra"; a.href=WA; }
  end.append(a); $("m").replaceChildren(hero, box, end);
  let cur=0; const ver = async i => { cur=(i+M.fotos.length)%M.fotos.length; const c=cur; $("c").textContent=(c+1)+" de "+M.fotos.length; if(!$("d").open) $("d").showModal(); try{ const u=await foto(c); if(c===cur) $("g").src=u; foto((c+1)%M.fotos.length).catch(()=>{}); }catch(e){ if(c===cur) $("c").textContent="No cargó esta foto. Revisa tu internet."; } };
  $("x").onclick=()=>$("d").close(); $("p").onclick=()=>ver(cur-1); $("n").onclick=()=>ver(cur+1); $("d").onclose=()=>$("g").removeAttribute("src");
  $("d").onkeydown=e=>{ if(e.key==="ArrowLeft") ver(cur-1); if(e.key==="ArrowRight") ver(cur+1); };
  let x0=null; $("d").addEventListener("touchstart",e=>{ x0=e.touches.length===1?e.touches[0].clientX:null; },{passive:true}); $("d").addEventListener("touchend",e=>{ if(x0===null) return; const d=e.changedTouches[0].clientX-x0; if(Math.abs(d)>50 && !(window.visualViewport?.scale>1.05)) ver(cur+(d<0?1:-1)); x0=null; });
}
main(); addEventListener("hashchange",()=>location.reload());
