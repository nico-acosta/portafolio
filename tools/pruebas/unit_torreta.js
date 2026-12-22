/* Torreta de Maren: 6 niveles, sin límite de duración, una sola a la vez */
var assert=require('assert');var D=require(__dirname+'/../../lab/eter/datos.js');global.Eter={Datos:D};var M=require(__dirname+'/../../lab/eter/motor.js');
M.semilla(5);
function nuevo(enem){var p=M.nuevoPJ('maren',15);p.mae={pistola:130};p.ep=M.stats(p).ep;var st=M.nuevoCombate([p],enem||['automata','automata','automata'],{bala:99});st.e.forEach(e=>{e.hp=e.maxHp=99999;e.st.atk=1;});return {p:p,st:st,a:st.a[0]};}
var t=nuevo();
// habilidades: Mejorar Torreta viene junto a la Torreta
var hs=M.habilidades(t.p);assert(hs.indexOf('torreta')>=0&&hs.indexOf('mejorar_torreta')===hs.indexOf('torreta')+1,'mejorar va junto a torreta');
assert(M.puedeUsar(t.st,t.a,'torreta')&&!M.puedeUsar(t.st,t.a,'mejorar_torreta'),'sin torreta: solo se puede poner');
// poner la torreta: 8 PE, nivel 1
var ep0=t.p.ep;var ev=M.ejecutarSolo(t.st,t.a,{hab:'torreta'});assert(t.p.ep===ep0-8,'8 PE');assert(t.st.torreta.nivel===1,'nivel 1');
assert(ev.some(e=>e.t==='torreta'&&e.nv===1),'evento torreta');assert(ev.filter(e=>e.t==='ttiro').length===1,'1 tiro de demo');
assert(!M.puedeUsar(t.st,t.a,'torreta'),'una sola torreta a la vez');assert(M.puedeUsar(t.st,t.a,'mejorar_torreta'),'ahora se puede mejorar');
// costos de mejora 4,5,6,7,10 y niveles
var costos=[4,5,6,7,10];
for(var n=1;n<6;n++){assert(M.epHab(t.st,D.HAB.mejorar_torreta)===costos[n-1],'costo nv'+n);var e0=t.p.ep;ev=M.ejecutarSolo(t.st,t.a,{hab:'mejorar_torreta'});assert(t.p.ep===e0-costos[n-1],'gasta '+costos[n-1]);assert(t.st.torreta.nivel===n+1,'sube a '+(n+1));assert(ev.some(e=>e.t==='tmejora'&&e.nv===n+1),'evento mejora');}
assert(!M.puedeUsar(t.st,t.a,'mejorar_torreta'),'nivel 6 es el maximo');
// disparos por nivel en una ronda (la torreta dispara al final de la ronda y no se acaba)
function disparos(nivel,rondas){var q=nuevo();q.st.torreta={nivel:nivel,dueno:'maren'};var tir=0,dm=0,fin=0,dmgs=[];for(var r=0;r<rondas;r++){var e=M.resolverRonda(q.st,{maren:{t:'def'}});e.forEach(x=>{if(x.t==='ttiro'&&!x.impacto)tir++;if(x.t==='tfin')fin++;if(x.t==='dmg'&&x.id!=='maren')dmgs.push(x);});}return {tir:tir,fin:fin,dmgs:dmgs,st:q.st};}
var esperado={1:1,2:3,3:3,4:1,5:2,6:3};
[1,2,3,4,5,6].forEach(function(nv){var r=disparos(nv,10);assert(r.tir===esperado[nv]*10,'nv'+nv+' tiros por ronda '+r.tir);assert(r.fin===0&&r.st.torreta&&r.st.torreta.nivel===nv,'nv'+nv+' no se acaba nunca');});
// nivel 6: cada disparo daña a los 3 enemigos
var r6=disparos(6,1);assert(r6.dmgs.length>=9,'artilleria: 3 disparos x 3 enemigos = '+r6.dmgs.length);
var ev6=(function(){var q=nuevo();q.st.torreta={nivel:6,dueno:'maren'};return M.resolverRonda(q.st,{maren:{t:'def'}}).filter(x=>x.t==='ttiro');})();assert(ev6.length===6&&ev6.every(x=>x.todos&&x.todos.length===3),'salvas a todos');
assert(ev6.slice(0,3).every(x=>x.lanza)&&ev6.slice(3).every(x=>x.impacto),'3 salidas y luego 3 impactos');
(function(){var q=nuevo();q.st.torreta={nivel:6,dueno:'maren'};var ev=M.resolverRonda(q.st,{maren:{t:'def'}}),ix=ev.map(x=>x.t==='ttiro'?(x.lanza?'L':'I'):x.t==='dmg'&&x.id!=='maren'?'d':'.').join('');assert(/LLL(\.*)I/.test(ix)&&ix.indexOf('d')>ix.lastIndexOf('L'),'ningun daño antes de las 3 salidas');})();
// niveles 2 y 3: ráfaga al mismo enemigo
[2,3].forEach(function(nv){var q=nuevo(['automata','automata','automata']);q.st.torreta={nivel:nv,dueno:'maren'};q.st.e.forEach(c=>{c.hp=c.maxHp=99999;});for(var r=0;r<20;r++){var t=M.resolverRonda(q.st,{maren:{t:'def'}}).filter(x=>x.t==='ttiro');assert(t.length===3&&t.every(x=>x.a===t[0].a),'nv'+nv+' ráfaga al mismo enemigo');}});
// el daño crece con los niveles (por turno, contra un enemigo): nv1<nv2<nv3<nv4<nv5
function dpt(nv){var q=nuevo(['automata']);q.st.torreta={nivel:nv,dueno:'maren'};var tot=0,N=200;for(var r=0;r<N;r++){var h=q.st.e[0].hp;M.resolverRonda(q.st,{maren:{t:'def'}});tot+=h-q.st.e[0].hp;}return tot/N;}
var d=[null].concat([1,2,3,4,5,6].map(dpt));console.log('daño por turno vs 1 enemigo (nv1..nv6):',d.slice(1).map(x=>x.toFixed(1)).join(' '));
for(var i=1;i<5;i++)assert(d[i]<d[i+1],'nv'+i+' < nv'+(i+1));assert(d[6]>d[4],'la artilleria supera al cañon simple');
// se apaga solo si el dueño no esta
var q2=nuevo();q2.st.torreta={nivel:3,dueno:'nadie'};var ev2=M.resolverRonda(q2.st,{maren:{t:'def'}});assert(ev2.some(e=>e.t==='tfin')&&!q2.st.torreta,'sin dueño se apaga');
console.log('torreta OK');
