/* Junta los textos reales de las decisiones jugando varias partidas, para escribir sus fichas. Las peticiones de la gente (QPL.PET) van como p:clave y las burbujas (QPL.ESC) como e:clave. node textos.js ids.txt salida.json > lista.txt */
const d=__dirname+"/../../lab/quinto-reino/",fs=require("fs");
const L=fs.readFileSync(__dirname+"/../pruebas/toques_quinto.js","utf8").match(/of "([^"]+)"/)[1].split(" ");
const DE={},DEF={};for(const m of L){require(d+m+".js");if(m==="motor"){const Q=globalThis.QR,r=Q.registrar;Q.registrar=o=>{for(const k in o){if(!DE[k])DE[k]=globalThis.MOD;DEF[k]=o[k];}return r(o)};}}

Q=globalThis.QR,ids=fs.readFileSync(process.argv[2],"utf8").trim().split(/\s+/),R={};
const nz=t=>t.replace(/[A-ZÁÉÍÓÚÑ][a-zñáéíóú]+( [A-Z][a-zñáéíóú]+)?/g,"_").replace(/\d+/g,"#");
globalThis.QA=globalThis.QA||{suena(){}};globalThis.QM=globalThis.QM||{baja(){}};require("vm").runInThisContext("var window=globalThis;"+fs.readFileSync(d+"ambiente.js","utf8"));const A=globalThis.QAM;
const ORI=Object.keys(globalThis.QD.ORIGENES);
let n=0;for(const sem of [4,19,52,77,101,130,64,33]){Q.nuevo(sem,ORI[n++%7]);for(let i=0;i<2600;i++){const S=Q.S,P=S.P;P.oro=5000;P.cap=500;P.esc=3;P.carga={pan:40,madera:80,hierro:30,herramientas:10,vino:5,medicina:5,armas:5,telas:5};if(i===200)for(let q=0;q<Q.N&&!P.base;q++)if(!Q.puedeFundar(q))Q.fundar(q,"X");Q.tick();
const ve=(p)=>{const s0=S.pend;try{S.pend=[p];const e=Q.verEvento();if(e&&S.pend[0]===p){const k=nz(e.t+"|"+e.x);const r=R[p.id]=R[p.id]||{};if(!r[k]&&Object.keys(r).length<5)r[k]={t:e.t,x:e.x,s:A.deEvento(p,e),o:e.op.map(o=>o.t).join(" / ")}}}catch(x){}S.pend=s0};
for(const p of S.pend)if(ids.includes(p.id))ve(p);
if(i%9===0&&!P.r&&P.en>=0)for(const id of ids){if(!id.startsWith("p:")||R[id]&&Object.keys(R[id]).length>2)continue;const T=globalThis.QPL.PET[id.slice(2)],s=S.pueblos[P.en];for(const p of S.gente.filter(p=>p.en===s.id&&!p.muerto&&!p.r)){let x,e;try{x=T.si(p,s);if(!x)continue;e=T.ver(x,p,s)}catch(y){continue}if(!e)continue;const r=R[id]=R[id]||{};r[nz(e.t+"|"+e.x)]={t:e.t,x:e.x,s:(globalThis.QBU&&globalThis.QBU.SO[id])||"",o:e.op.map(o=>o.t).join(" / ")};break}}
if(i%9===0)for(const id of ids){if(R[id]&&Object.keys(R[id]).length>3)continue;const e=DEF[id];if(!e||!e.si)continue;let c;try{c=e.si(S,Q)}catch(x){continue}if(c)ve({id,c:c===true?{}:c})}
if(i%9===4)for(const id of ids){if(!id.startsWith("e:")||R[id]&&Object.keys(R[id]).length>2)continue;const T=globalThis.QPL.ESC[id.slice(2)];for(const s of S.pueblos.filter(s=>!s.ruina)){const g=S.gente.filter(p=>p.en===s.id&&!p.muerto&&!p.r);let e;try{if(T.si&&!T.si(s))continue;if(T.csi&&!T.csi(S))continue}catch(y){}try{e=T.ver(s,g,undefined,{id:i,p:g.map(p=>p.id),s:s.id,k:id.slice(2)})}catch(y){continue}if(!e)continue;const r=R[id]=R[id]||{};r[nz(e.t+"|"+e.x)]={t:e.t,x:e.x,s:T.so||T.i||"",o:e.op.map(o=>o.t).join(" / ")};break}}
S.pend.length>0&&(()=>{for(let z=0;S.pend.length&&z<14;z++){let e;try{e=Q.verEvento()}catch(x){S.pend=[];break}if(!e)break;const p=S.pend[0];if(ids.includes(p.id))ve(p);const l=e.op.map((o,i)=>i).filter(i=>!e.op[i].no);try{Q.resolver(Q.elige(l))}catch(x){S.pend=[]}}})();
if(!P.r){const l=S.pueblos.filter(o=>!o.ruina&&o.id!==P.en&&Q.dist(o,P)<30);if(l.length)Q.partir(Q.elige(l).id)}}}
fs.writeFileSync(process.argv[3],JSON.stringify(R));for(const id of ids){const r=Object.values(R[id]||{});console.log("#"+id+(r.length?"":" SIN TEXTO"));r.slice(0,3).forEach((v,i)=>console.log((i?"  ~ ":"  ["+v.s+"] ")+v.t+": "+(i?v.x.slice(0,170):v.x+" >> "+v.o.slice(0,130))))}
