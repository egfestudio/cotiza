"use strict";
const $ = id => document.getElementById(id), API = "https://api.github.com/repos/egfestudio/cotiza", DIAS = 15*864e5, MAX = 60, BASE = new URL("../", location.href).href;
const el = (t,c,x) => { const e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; };
let T = "", llave, L = [], tipo = "cliente", fotos = [], ocupado = false;
const guarda = v => { try{ v ? localStorage.setItem("egf-llave",v) : localStorage.removeItem("egf-llave"); }catch(e){} };
async function gh(p, o={}){
  const r = await fetch(API+p, {method:o.m||"GET", cache:"no-store", headers:{Authorization:"Bearer "+T, Accept:o.raw?"application/vnd.github.raw+json":"application/vnd.github+json", ...(o.b?{"Content-Type":"application/json"}:{})}, body:o.b?JSON.stringify(o.b):undefined});
  if(!r.ok){ const e = new Error(r.status===401?"Tu llave ya no sirve. Crea una nueva.":r.status===403||r.status===404?"Tu llave no tiene permiso. Revisa que marcaste cotiza.":"GitHub no respondió bien ("+r.status+"). Intenta otra vez."); e.s=r.status; throw e; }
  return o.raw ? r.arrayBuffer() : r.json();
}
const b64 = u => new Promise((ok,no)=>{ const f=new FileReader(); f.onload=()=>ok(f.result.split(",")[1]); f.onerror=no; f.readAsDataURL(new Blob([u])); });
const blob = async u => (await gh("/git/blobs",{m:"POST",b:{content:await b64(u),encoding:"base64"}})).sha;
const lee = async p => { try{ return await gh("/contents/galeria/g/"+p+"?ref=main&t="+Date.now(),{raw:true}); }catch(e){ if(e.s===404) return null; throw e; } };
async function estado(){ const v = await lee("vence.json"), l = await lee("lista.bin"); let li=[]; if(l) try{ li = dec(await abrir(llave,l)); }catch(e){} return {v: v?dec(v):{}, l: li}; }
// Un solo commit por cambio, siempre sobre lo último que haya en GitHub
async function cambia(fn, archivos, msg){
  for(let n=0;;n++){
    const head = (await gh("/git/ref/heads/main?t="+Date.now())).object.sha, tree = (await gh("/git/commits/"+head)).tree.sha, st = await estado(); fn(st);
    const viejas = Object.keys(st.v).filter(id=>st.v[id]<Date.now()); viejas.forEach(id=>delete st.v[id]); st.l = st.l.filter(g=>st.v[g.id]);
    const all = (await gh("/git/trees/"+tree+"?recursive=1")).tree, del = all.filter(x=>x.type==="blob" && /^galeria\/g\/[a-z0-9]{12}\//.test(x.path) && !st.v[x.path.split("/")[2]]);
    const f = (p,sha)=>({path:"galeria/g/"+p,mode:"100644",type:"blob",sha});
    const t = await gh("/git/trees",{m:"POST",b:{base_tree:tree,tree:[...archivos.map(([p,s])=>f(p,s)), f("vence.json",await blob(enc(st.v))), f("lista.bin",await blob(await cerrar(llave,enc(st.l)))), ...del.map(x=>({path:x.path,mode:"100644",type:"blob",sha:null}))]}});
    const c = await gh("/git/commits",{m:"POST",b:{message:msg,tree:t.sha,parents:[head]}});
    try{ await gh("/git/refs/heads/main",{m:"PATCH",b:{sha:c.sha}}); pinta(st); return; }catch(e){ if(e.s!==422 && e.s!==409 || n>=3) throw e; }
  }
}
async function achica(file){
  const u = URL.createObjectURL(file); try{ const i = new Image(); i.src=u; await i.decode(); const k=Math.min(1,2000/Math.max(i.naturalWidth,i.naturalHeight)), c=document.createElement("canvas"); c.width=Math.round(i.naturalWidth*k); c.height=Math.round(i.naturalHeight*k); c.getContext("2d").drawImage(i,0,0,c.width,c.height); const b=await new Promise(r=>c.toBlob(r,"image/jpeg",.85)); return {w:c.width,h:c.height,b:new Uint8Array(await b.arrayBuffer())}; }
  catch(e){ throw new Error("No pude abrir la foto "+file.name+". Quítala o conviértela a JPG."); } finally{ URL.revokeObjectURL(u); }
}
const link = g => BASE+"#"+g.slug+"."+g.id+"."+g.k;
function pinta(st){
  L = st.l.filter(g=>st.v[g.id]>Date.now()); const box=$("ls2"); box.replaceChildren(); if(!L.length) box.append(el("p","note","Todavía no tienes galerías."));
  for(const g of L){ const d=el("div","g"), r=el("div","row"), s=el("p","note"), dias=Math.ceil((st.v[g.id]-Date.now())/864e5);
    const b=(t,f)=>{ const x=el("button","btn",t); x.type="button"; x.onclick=()=>f(x); r.append(x); }; const a=el("a","btn","Ver"); a.href=link(g); a.target="_blank"; a.rel="noopener"; r.append(a);
    b("Copiar link", async()=>{ try{ await navigator.clipboard.writeText(link(g)); s.textContent="Link copiado."; }catch(e){ prompt("Copia el link:",link(g)); } });
    const hacer = async (x,t,fn)=>{ if(ocupado) return; ocupado=true; x.disabled=true; s.textContent=t; try{ await cambia(fn,[],"Actualiza galerías"); }catch(e){ s.textContent=e.message; x.disabled=false; } ocupado=false; };
    b("Dar 15 días más", x=>hacer(x,"Guardando…",z=>{ z.v[g.id]=Date.now()+DIAS; }));
    b("Borrar", x=>{ if(x.dataset.ok) return hacer(x,"Borrando…",z=>{ delete z.v[g.id]; }); x.dataset.ok=1; x.textContent="Sí, borrar"; });
    d.append(el("b","",g.nombre), el("span","note",g.n+" fotos · "+(dias<=1?"último día":"quedan "+dias+" días")+" · vence el "+fechaTxt(st.v[g.id])), r, s); box.append(d); }
}
async function entra(t){
  T=t.trim(); llave = await aes(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("galerias-egf:"+T))));
  const r = await gh(""); if(r.permissions && !r.permissions.push) throw new Error("Tu llave no tiene permiso de escribir. Créala otra vez con el link de arriba.");
  const st = await estado(); guarda(T); $("login").hidden=true; $("nueva").hidden=$("lista").hidden=false; pinta(st);
  if(Object.values(st.v).some(x=>x<Date.now())) cambia(()=>{},[],"Borra galerías vencidas").catch(()=>{});
}
$("lf").onsubmit = async e => { e.preventDefault(); $("ls").textContent="Entrando…"; try{ await entra($("tk").value); $("tk").value=""; }catch(x){ T=""; $("ls").textContent=x.message; } };
$("salir").onclick = () => { guarda(""); location.reload(); };
document.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{ tipo=b.dataset.t; document.querySelectorAll("[data-t]").forEach(x=>x.setAttribute("aria-pressed",x===b)); $("ln").hidden=tipo!=="cliente"; $("la").hidden=tipo!=="area"; });
function minis(){ $("th").replaceChildren(...fotos.map((f,i)=>{ const b=el("button"), im=el("img"); b.type="button"; im.src=f.u; im.alt=""; b.append(im); b.setAttribute("aria-label",i?"Quitar foto "+(i+1):"Quitar portada"); b.onclick=()=>{ if(ocupado) return; URL.revokeObjectURL(f.u); fotos.splice(i,1); minis(); }; return b; })); $("tn").textContent=fotos.length?fotos.length+" de "+MAX+" fotos. La primera es la portada. Toca una para quitarla.":"Hasta "+MAX+" fotos por galería."; }
$("pick").onclick=()=>$("fs").click();
$("fs").onchange = e => { const n=[...e.target.files], caben=MAX-fotos.length; $("s").textContent=n.length>caben?"Solo caben "+MAX+": dejé fuera "+(n.length-caben)+".":""; fotos.push(...n.slice(0,caben).map(f=>({f,u:URL.createObjectURL(f)}))); e.target.value=""; minis(); };
addEventListener("beforeunload",e=>{ if(ocupado) e.preventDefault(); });
$("crear").onclick = async () => {
  if(ocupado) return; const nombre = tipo==="area"?$("area").value:$("nom").value.trim(); if(!nombre){ $("s").textContent="Escribe el nombre del cliente."; return; } if(!fotos.length){ $("s").textContent="Elige al menos una foto."; return; }
  ocupado=true; $("crear").disabled=$("pick").disabled=true; $("pg").hidden=false; $("pg").value=0;
  try{
    const raw=crypto.getRandomValues(new Uint8Array(16)), key=await aes(raw), id=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>"abcdefghijklmnopqrstuvwxyz012345"[x%32]).join(""), arch=[], meta=[];
    for(let i=0;i<fotos.length;i++){ $("s").textContent="Subiendo foto "+(i+1)+" de "+fotos.length+". No cierres esta página."; const a=await achica(fotos[i].f); meta.push({w:a.w,h:a.h}); arch.push([id+"/"+i+".bin", await blob(await cerrar(key,a.b))]); $("pg").value=(i+1)/(fotos.length+1); }
    arch.push([id+"/m.bin", await blob(await cerrar(key,enc({nombre,tipo,mensaje:$("msj").value.trim(),fotos:meta})))]);
    const g={id,k:b64u(raw),nombre,tipo,n:fotos.length,slug:nombre.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"galeria"};
    await cambia(z=>{ z.v[id]=Date.now()+DIAS; z.l.unshift(g); }, arch, "Agrega una galería"); $("pg").value=1;
    fotos.forEach(f=>URL.revokeObjectURL(f.u)); fotos=[]; minis(); $("nom").value=$("msj").value=""; $("s").textContent="Ya se subió. Se está activando, tarda como un minuto…";
    let ok=false; for(let n=0;n<40&&!ok;n++){ await new Promise(r=>setTimeout(r,5000)); try{ ok=!!(await (await fetch(BASE+"g/vence.json?t="+Date.now(),{cache:"no-store"})).json())[id]; }catch(e){} }
    $("s").textContent = ok ? "¡Lista! Copia el link aquí abajo y mándaselo a "+(tipo==="area"?"quien quieras":nombre)+"." : "Está tardando más de lo normal. Prueba el link en unos minutos antes de mandarlo.";
  }catch(e){ $("s").textContent=e.message; }
  ocupado=false; $("crear").disabled=$("pick").disabled=false; $("pg").hidden=true;
};
let t0=""; try{ t0=localStorage.getItem("egf-llave")||""; }catch(e){}
if(t0) entra(t0).catch(e=>{ $("login").hidden=false; $("ls").textContent=e.message; if(e.s===401) guarda(""); }); else $("login").hidden=false;
