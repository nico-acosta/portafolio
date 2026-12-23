/* Quinto Reino: guardado de partidas sin límite fijo. Usa la base de datos del navegador; el único tope es el espacio del dispositivo. */
(function (raiz) {
"use strict";
const VIEJA = "quinto-reino-1"; let bd = null, memoria = null;
const pide = r => new Promise((ok, mal) => { r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
const abre = () => bd || (bd = new Promise((ok, mal) => { if (!window.indexedDB) return mal(new Error("sin base de datos")); const r = indexedDB.open("quinto-reino", 1); r.onupgradeneeded = () => { r.result.createObjectStore("fichas", { keyPath: "id" }); r.result.createObjectStore("mundos"); }; r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); r.onblocked = () => mal(new Error("bloqueada")); }).catch(e => { memoria = memoria || { fichas: new Map(), mundos: new Map() }; throw e; }));
/* la ficha (nombre, fecha, resumen) va aparte del mundo, para que la lista abra rápido aunque haya cientos */
async function pon(f, texto) { try { const b = await abre(), t = b.transaction(["fichas", "mundos"], "readwrite"); t.objectStore("fichas").put(f); t.objectStore("mundos").put(texto, f.id); await new Promise((ok, mal) => { t.oncomplete = ok; t.onerror = t.onabort = () => mal(t.error); }); return true; } catch (e) { if (memoria) { memoria.fichas.set(f.id, f); memoria.mundos.set(f.id, texto); return "memoria"; } throw e; } }
async function lista() { let l; try { l = await pide((await abre()).transaction("fichas").objectStore("fichas").getAll()); } catch (e) { l = memoria ? [...memoria.fichas.values()] : []; } return l.sort((a, b) => b.fecha - a.fecha); }
async function trae(id) { try { return await pide((await abre()).transaction("mundos").objectStore("mundos").get(id)); } catch (e) { return memoria && memoria.mundos.get(id); } }
async function borra(id) { try { const t = (await abre()).transaction(["fichas", "mundos"], "readwrite"); t.objectStore("fichas").delete(id); t.objectStore("mundos").delete(id); await new Promise((ok, mal) => { t.oncomplete = ok; t.onerror = t.onabort = () => mal(t.error); }); } catch (e) { if (memoria) { memoria.fichas.delete(id); memoria.mundos.delete(id); } } }
/* la partida única de las versiones anteriores pasa a la lista nueva y recién entonces se borra de su lugar viejo */
async function migra(ficha) { let t; try { t = localStorage.getItem(VIEJA); } catch (e) { return; } if (!t) return; let o; try { o = JSON.parse(t); } catch (e) { return; } if (await pon(ficha(o, "auto-v1"), t) === true) localStorage.removeItem(VIEJA); }
raiz.QS = { pon, lista, trae, borra, migra };
})(window);
