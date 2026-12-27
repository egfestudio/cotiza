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
  try{ key = await aes(unb64u(k64)); M = dec(await abrir(key, await (await fetch("g/"+id+"/m.bin",{cache:"no-cache"})).arrayBuffer())); }catch(e){ return aviso("No se pudo abrir","Revisa que el link esté completo y vuelve a intentar."); }
  document.title = M.nombre+" · Efraín González Fotografía";
  const urls = [], foto = i => urls[i] ||= traer("g/"+id+"/"+i+".bin").then(r=>r.arrayBuffer()).then(b=>abrir(key,b)).then(b=>URL.createObjectURL(new Blob([b],{type:"image/jpeg"}))).catch(e=>{ urls[i]=null; throw e; });
  const hero = el("section","hero"), bg = el("img","bg"), lg = el("img","logo"); bg.alt=""; lg.src="../logo.png"; lg.alt="Efraín González Fotografía";
  const N = M.fotos.length, orden = M.orden || M.fotos.map((_,i)=>i), ar = p => M.fotos[orden[p]].w/M.fotos[orden[p]].h;
  foto(M.portada||0).then(u=>{ bg.onload=()=>bg.classList.add("on"); bg.src=u; }).catch(()=>{});
  const dias = Math.ceil((vence-Date.now())/864e5);
  hero.append(bg, lg, el("h1","",M.nombre)); if(M.mensaje) hero.append(el("p","msg",M.mensaje));
  hero.append(el("p","time",(dias<=1?"Último día para verla":"Te quedan "+dias+" días para verla")+" · hasta el "+fechaTxt(vence)));
  const box = el("section","fotos"), tiles = orden.map((f,p)=>{ const b=el("button","f"), im=el("img"); b.style.aspectRatio=M.fotos[f].w+"/"+M.fotos[f].h; b.setAttribute("aria-label","Ver foto "+(p+1)); im.alt=""; b.append(im); b.onclick=()=>ver(p); b.dataset.p=p; return b; });
  // Mosaico en orden y sin recortar: 1 = grande, 2 = par, 3 = una grande con dos apiladas
  const bloques = M.bloques || (()=>{ const o=[], ciclo=[1,2,3,1,3,2]; let p=0, k=0; while(p<N){ let n=ar(p)<1 && N-p>1 ? (N-p>2?3:2) : ciclo[k++%6]; n=Math.min(n,N-p); o.push(n); p+=n; } return o; })();
  let p=0, tres=0; for(const n of bloques){ const d=el("div","b"), t=tiles.slice(p,p+n), a=t.map((_,i)=>ar(p+i));
    if(n===3){ const c=el("div","col"); c.append(t[1],t[2]); t[0].style.flex=a[0]*(1/a[1]+1/a[2])+" 1 calc(var(--g) * "+a[0]+")"; c.style.flex="1 1 0"; d.append(t[0],c); if(tres++%2 && a[0]>1) d.classList.add("r"); }
    else t.forEach((x,i)=>{ x.style.flex=a[i]+" 1 0"; d.append(x); });
    box.append(d); p+=n; }
  const visto = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ visto.unobserve(e.target); e.target.classList.add("on"); } }),{threshold:.12});
  const io = new IntersectionObserver(es=>es.forEach(e=>{ if(!e.isIntersecting) return; const t=e.target, im=t.firstChild; io.unobserve(t); foto(orden[+t.dataset.p]).then(u=>{ im.onload=()=>visto.observe(t); im.src=u; }).catch(()=>setTimeout(()=>io.observe(t),3000)); }),{rootMargin:"700px"}); tiles.forEach(t=>io.observe(t));
  const end = el("section","end"), a = el("a","btn go");
  if(M.tipo==="area"){ end.append(el("h2","","¿Te gustaría verte así?")); a.textContent="Contratar"; a.href="../"; } else { end.append(el("h2","","¿Qué te parecieron?")); a.textContent="Escribirle a Efra"; a.href=WA; }
  end.append(a); $("m").replaceChildren(hero, box, end);
  // Al pasar de foto: la que se va sale hacia un lado y la nueva entra por el otro, siguiendo la dirección
  let cur=0; const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const ver = async (i,dir=0) => { cur=(i+N)%N; const c=cur, g=$("g"); $("c").textContent=(c+1)+" de "+N; if(!$("d").open) $("d").showModal();
    try{ const u=await foto(orden[c]); const pre=new Image(); pre.src=u; await pre.decode().catch(()=>{}); if(c!==cur || !$("d").open) return;
      $("d").querySelectorAll(".sale").forEach(x=>x.remove()); const op={duration:quieto?250:480,easing:"cubic-bezier(.25,.7,.25,1)",fill:"both"}, mv=dir&&!quieto?dir*Math.min(innerWidth*.6,520):0;
      if(g.getAttribute("src") && dir){ const s=g.cloneNode(); s.removeAttribute("id"); s.className="sale"; s.alt=""; g.before(s); s.animate([{opacity:1,transform:"none"},{opacity:0,transform:`translateX(${-mv}px) scale(.96)`}],op).onfinish=()=>s.remove(); }
      g.src=u; g.getAnimations().forEach(x=>x.cancel()); g.animate([{opacity:0,transform:dir?`translateX(${mv}px) scale(.96)`:quieto?"none":"scale(.9)"},{opacity:1,transform:"none"}],{...op,fill:"none"});
      foto(orden[(c+1)%N]).catch(()=>{}); foto(orden[(c-1+N)%N]).catch(()=>{});
    }catch(e){ if(c===cur) $("c").textContent="No cargó esta foto. Revisa tu internet."; } };
  $("x").onclick=()=>$("d").close(); $("p").onclick=()=>ver(cur-1,-1); $("n").onclick=()=>ver(cur+1,1); $("d").onclose=()=>$("g").removeAttribute("src");
  $("d").onkeydown=e=>{ if(e.key==="ArrowLeft") ver(cur-1,-1); if(e.key==="ArrowRight") ver(cur+1,1); };
  let x0=null; $("d").addEventListener("touchstart",e=>{ x0=e.touches.length===1?e.touches[0].clientX:null; },{passive:true}); $("d").addEventListener("touchend",e=>{ if(x0===null) return; const d=e.changedTouches[0].clientX-x0; if(Math.abs(d)>50 && !(window.visualViewport?.scale>1.05)) ver(cur+(d<0?1:-1),d<0?1:-1); x0=null; });
}
main(); addEventListener("hashchange",()=>location.reload());
