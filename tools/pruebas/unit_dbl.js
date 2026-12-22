var assert=require('assert');var D=require(__dirname+'/../../lab/eter/datos.js');global.Eter={Datos:D};var M=require(__dirname+'/../../lab/eter/motor.js');M.semilla(5);
var m=M.nuevoPJ('maren',5); m.eq.arma='pistola_gemela'; m.balas=8; var st=M.nuevoCombate([m],['lobo'],{}); st.e[0].hp=st.e[0].maxHp=900;
var ev=M.ejecutarSolo(st,st.a[0],{t:'atacar'}); var acc=ev.filter(e=>e.t==='acc')[0]; assert.equal(acc.anim,'disparo2'); assert(ev.filter(e=>e.t==='dmg'||e.t==='fallo').length===2);
console.log('doble OK', D.EQ.pistola_gemela.nombre);
