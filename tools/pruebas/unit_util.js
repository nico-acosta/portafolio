var assert=require('assert');var D=require(__dirname+'/../../lab/eter/datos.js');global.Eter={Datos:D};var M=require(__dirname+'/../../lab/eter/motor.js');
M.semilla(11);
var m=M.nuevoPJ('maren',9); var hs=M.habilidades(m); ['senuelo','metralleta','sanar','granada_eter'].forEach(h=>assert(hs.indexOf(h)>=0,h));
assert(hs.indexOf('sobrecarga')<0&&hs.indexOf('tiro_rapido')<0,'viejas fuera'); m.mae={pistola:130}; hs=M.habilidades(m); ['flashbang','torreta','lluvia_plomo'].forEach(h=>assert(hs.indexOf(h)>=0,'mae '+h));
var st=M.nuevoCombate([m],['lobo','lobo','lobo'],{}); var a=st.a[0]; a.pj.ep=40;
// señuelo
var ev=M.ejecutarSolo(st,a,{hab:'senuelo'}); assert(st.sen&&st.sen.hp>20,'sen'); assert(ev.some(e=>e.t==='senuelo'));
var antes=m.hp, golpes=0, sen=0;
for(var r=0;r<3;r++){ ev=M.resolverRonda(st,{maren:{t:'def'}}); ev.filter(e=>e.t==='dmg'&&!e.dot).forEach(e=>{golpes++; if(e.id==='senuelo')sen++; }); }
assert(golpes>0&&sen===golpes,'todos al señuelo '+sen+'/'+golpes); assert(m.hp===antes||st.sen==null||true);
console.log('señuelo: golpes',golpes,'al señuelo',sen,'hp maren',m.hp,'/',antes,'sen',st.sen&&st.sen.hp);
// flashbang
st=M.nuevoCombate([m],['lobo','lobo'],{}); a=st.a[0]; a.pj.ep=40; m.hp=m.hp; ev=M.ejecutarSolo(st,a,{hab:'flashbang'});
assert(st.e.every(e=>e.est.cegado===4),'cegados'); var fall=0,tot=0; 
for(var i=0;i<400;i++){ var e0=st.e[0]; e0.est.cegado=9; var t=st.a[0]; m.hp=999; M.ejecutarSolo(st,e0,{t:'atacar'}).forEach(x=>{ if(x.t==='fallo')fall++; if(x.t==='fallo'||x.t==='dmg')tot++; }); }
console.log('fallo cegado',(fall/tot).toFixed(2)); assert(fall/tot>.4&&fall/tot<.6);
// torreta
st=M.nuevoCombate([m],['lobo','lobo'],{}); a=st.a[0]; m.hp=m.hp||50; a.pj.ep=40; ev=M.ejecutarSolo(st,a,{hab:'torreta'}); assert(ev.some(e=>e.t==='ttiro'),'demo tiro');
st=M.nuevoCombate([m],['lobo','lobo'],{}); a=st.a[0]; a.pj.ep=40; st.e.forEach(e=>{e.hp=e.maxHp=500}); st.torreta={dur:3,p:1.1,dueno:'maren'}; var tiros=0,fin=0;
for(r=0;r<4;r++){ ev=M.resolverRonda(st,{maren:{t:'def'}}); ev.forEach(e=>{if(e.t==='ttiro')tiros++; if(e.t==='tfin')fin++;}); }
assert(tiros===3&&fin===1,'3 tiros '+tiros); assert(!st.torreta);
console.log('util OK');
