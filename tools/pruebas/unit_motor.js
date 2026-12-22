var assert=require('assert');var D=require(__dirname+'/../../lab/eter/datos.js');global.Eter={Datos:D};var M=require(__dirname+'/../../lab/eter/motor.js');
M.semilla(7);
var m=M.nuevoPJ('maren',1); assert(m.hp>0&&m.balas===6,'balas iniciales');
var msgs=M.ganarXp(m,200); assert(m.nivel>=4,'sube de nivel '+m.nivel); assert(msgs[0].nivel===2);
assert(M.habilidades(m).indexOf('sanar')>=0,'aprende sanar');
m=M.nuevoPJ('maren',1); M.ganarXp(m,1e6); assert(m.nivel===D.NIVEL_MAX&&m.xp===0,'tope de nivel');
var p=M.nuevoPJ('maren',1),st=M.nuevoCombate([p],['limo'],{bala:6,pocion:1},{});
for(var i=0;i<3;i++){M.resolverRonda(st,{maren:{t:'atacar'}}); if(st.fin)break;}
assert(p.balas<6,'gasta balas');
p.balas=0; p.hp=p.hp||1; st.fin=null; st.e.forEach(e=>{e.hp=500;e.maxHp=500;}); p.hp=M.stats(p).hp;
assert(M.puedeRecargar(st,st.a[0]),'puede recargar');
M.resolverRonda(st,{maren:{t:'rec'}}); assert(p.balas===6&&st.inv.bala===0,'recarga consume balas');
assert(!M.puedeRecargar(st,st.a[0]),'sin balas');
p.balas=0; assert(!M.puedeUsar(st,st.a[0],'disparo_certero'),'sin balas no hay certero');
var y=M.nuevoPJ('ysolde',3),st2=M.nuevoCombate([y],['garra'],{},{jefe:true}); M.resolverRonda(st2,{ysolde:{t:'huir'}}); assert(st2.fin!=='huida','jefe no se huye');
var st3=M.nuevoCombate([M.nuevoPJ('ysolde',3)],['lobo'],{},{}); st3.a[0].est.aturdido=1; M.resolverRonda(st3,{ysolde:{t:'def'}}); assert(!st3.a[0].est.aturdido,'aturdido se consume');
var st4=M.nuevoCombate([M.nuevoPJ('maren',1)],['recolector'],{},{jefe:true}); var r=0; while(!st4.fin&&r<50){M.resolverRonda(st4,{maren:{t:'atacar'}});r++;} assert(st4.fin==='derrota','derrota ante jefe');
M.finCombate(st4,[st4.a[0].pj]); assert(st4.a[0].pj.hp===1,'revive con 1 PV');
var st5=M.nuevoCombate([M.nuevoPJ('ysolde',5)],['limo'],{},{}); st5.e[0].est.veneno=3; var h0=st5.e[0].hp; M.resolverRonda(st5,{ysolde:{t:'def'}}); assert(st5.e[0].hp<h0,'veneno daña');
var st6=M.nuevoCombate([M.nuevoPJ('ysolde',5)],['bandido','bandido'],{},{}); var rec=M.recompensa(st6); assert(rec.xp===22&&rec.oro===28,'recompensa suma');
// elegir encuentro de cada zona devuelve enemigos válidos
Object.keys(D.ENCUENTROS).forEach(z=>{for(var i=0;i<50;i++){M.elegirEncuentro(z).forEach(k=>assert(D.ENEMIGOS[k],'enemigo '+k));}});
Object.keys(D.ENEMIGOS).forEach(k=>{var e=D.ENEMIGOS[k];(e.patron||[]).forEach(h=>assert(D.HAB[h],'hab '+h));(e.acc||[]).forEach(a=>assert(!a[0]||D.HAB[a[0]],'hab '+a[0]));(e.drops||[]).forEach(d=>assert(D.OBJ[d[0]],'drop '+d[0]));});
Object.keys(D.TIENDAS).forEach(t=>D.TIENDAS[t].items.forEach(i=>assert(D.OBJ[i]||D.EQ[i],'tienda '+i)));
console.log('motor OK');
// recarga parcial: solo gasta las balas que faltan
(function(){var p=M.nuevoPJ('maren',1),st=M.nuevoCombate([p],['limo'],{bala:10},{});p.balas=4;
M.resolverRonda(st,{maren:{t:'rec'}}); assert(p.balas===6&&st.inv.bala===8,'recarga parcial gasta 2');
var p2=M.nuevoPJ('maren',1),st2=M.nuevoCombate([p2],['limo'],{bala:2},{});p2.balas=0;
M.resolverRonda(st2,{maren:{t:'rec'}}); assert(p2.balas===2&&st2.inv.bala===0,'recarga con pocas balas');console.log('recarga parcial OK');})();
