var assert=require('assert');var D=require(__dirname+'/../../lab/eter/datos.js');global.Eter={Datos:D};var M=require(__dirname+'/../../lab/eter/motor.js');M.semilla(9);
var m=M.nuevoPJ('maren',5); var s0=M.stats(m);
function con(t){ m.eq.tomo=t; return M.stats(m); }
assert.equal(con('tomo_eter').ep,s0.ep+14); assert.equal(con('tomo_vida').hp,s0.hp+30); assert.equal(con('tomo_poder').atk,s0.atk+4); assert.equal(con('tomo_cargador').cap,s0.cap+3);
M.setMej({tomo_cargador:2,tomo_eter:3}); assert.equal(con('tomo_cargador').cap,s0.cap+3+1); assert.equal(con('tomo_eter').ep,s0.ep+14+9); M.setMej({});
assert(M.habilidades(m).indexOf('metralleta')>=0); con('tomo_vampiro'); assert(M.habilidades(m).indexOf('disparo_vampiro')>=0); con('tomo_transmuta'); assert(M.habilidades(m).indexOf('transmutar')>=0);
con(null); assert(M.habilidades(m).indexOf('disparo_vampiro')<0&&M.habilidades(m).indexOf('transmutar')<0,'solo con el tomo');
assert(!D.MAESTRIA.magia,'sin maestría magia'); assert(!D.HAB.bola_fuego&&!D.EQ.tomo_brasas);
// vampiro
m.eq.tomo='tomo_vampiro'; var st=M.nuevoCombate([m],['lobo'],{}); var a=st.a[0]; a.st=M.stats(m); a.pj.ep=20; a.pj.hp=20; st.e[0].hp=st.e[0].maxHp=500;
var ev; for(var q=0;q<30;q++){ a.pj.ep=20;a.pj.balas=6;a.pj.hp=20; ev=M.ejecutarSolo(st,a,{hab:'disparo_vampiro',obj:'e0'}); if(ev.some(e=>e.t==='dmg'))break; } var dmg=ev.filter(e=>e.t==='dmg')[0], cu=ev.filter(e=>e.t==='cura')[0]; assert(dmg&&cu,'daño y cura'); assert(cu.id==='maren'&&cu.n===Math.round(dmg.n*.5),'cura '+cu.n+' de '+dmg.n);
// transmutar
m.eq.tomo='tomo_transmuta'; st=M.nuevoCombate([m],['lobo'],{}); a=st.a[0]; a.st=M.stats(m); a.pj.hp=a.st.hp; a.pj.ep=0; var hp0=a.pj.hp;
assert(M.puedeUsar(st,a,'transmutar')); ev=M.ejecutarSolo(st,a,{hab:'transmutar'}); assert.equal(a.pj.hp,hp0-Math.round(a.st.hp*.25)); assert.equal(a.pj.ep,Math.round(a.st.ep*.5));
a.pj.hp=3; assert(!M.puedeUsar(st,a,'transmutar'),'no se mata');
console.log('tomos OK', s0.hp,s0.ep,s0.atk,s0.cap);
