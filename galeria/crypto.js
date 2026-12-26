"use strict";
const b64u = u => btoa(String.fromCharCode(...u)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")), c=>c.charCodeAt(0));
const aes = raw => crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt","decrypt"]);
async function cerrar(key, bytes){ const iv = crypto.getRandomValues(new Uint8Array(12)); const c = new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv}, key, bytes)); const o = new Uint8Array(12+c.length); o.set(iv); o.set(c,12); return o; }
const abrir = async (key, bytes) => { const b = new Uint8Array(bytes); return new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(0,12)}, key, b.slice(12))); };
const enc = o => new TextEncoder().encode(JSON.stringify(o)), dec = b => JSON.parse(new TextDecoder().decode(b));
const fechaTxt = t => new Date(t).toLocaleDateString("es-MX",{day:"numeric",month:"long",year:"numeric"});
