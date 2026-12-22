/* Armas de Maren: rifle automático, gatling, francotirador y el castigo de ráfaga larga */
var assert=require('assert');var D=require(__dirname+'/../../lab/eter/datos.js');global.Eter={Datos:D};var M=require(__dirname+'/../../lab/eter/motor.js');
M.semilla(11);
function maren(arma,nivel){var p=M.nuevoPJ('maren',nivel||8);p.eq.arma=arma;p.balas=M.stats(p).cap;p.ep=60;return p;}
function lucha(arma,enem,inv){var p=maren(arma);var st=M.nuevoCombate([p],enem||['automata'],inv||{bala:99});var a=st.a[0];a.st=M.stats(p);return {p:p,st:st,a:a};}
// castigo por arma: nunca baja del piso
assert(M.castigo([8,.5],7)===1,'sin castigo hasta el umbral');
assert(M.castigo([8,.5],8)<1&&M.castigo([8,.5],8)>.9,'empieza suave');
for(var k=0;k<200;k++){assert(M.castigo([15,.4],k)>=.4-1e-9,'piso gatling');assert(M.castigo([8,.5],k)>=.5-1e-9,'piso rifle');}
assert(M.castigo([15,.4],49)<.41,'la ultima bala de la gatling pega al piso, no a cero');
// estadisticas
var s=M.stats(maren('rifle_auto'));assert(s.cap===15&&s.rafaga.n===3&&s.sobre[0]===8,'rifle stats');
var g=M.stats(maren('gatling'));assert(g.cap===50&&g.perfora===1&&g.rafaga.n===10,'gatling stats');
var base=M.stats(maren('pistola_chispa'));assert(g.spd===base.spd-3,'gatling pesa -3 vel');
var f=M.stats(maren('rifle_franco'));assert(f.cap===1&&f.tiro.p===2.2,'franco stats');
// habilidades que da cada arma
assert(M.habilidades(maren('rifle_franco')).indexOf('tiro_recarga')>=0,'franco da tiro y recarga');
assert(M.habilidades(maren('rifle_franco')).indexOf('disparo_certero')<0,'franco no da certero');
assert(M.habilidades(maren('gatling')).indexOf('disparo_certero')>=0,'gatling da certero');
// rifle: ataque normal = 3 balas y 3 tiros
var r=lucha('rifle_auto');var ev=M.ejecutarSolo?null:null;
var res=M.resolverRonda(r.st,{maren:{t:'atacar'}});var acc=res.filter(e=>e.t==='acc')[0];
assert(acc.anim==='rafaga'&&acc.n===3,'rifle rafaga 3');assert(r.p.balas===12,'rifle gasta 3 balas '+r.p.balas);
assert(res.filter(e=>(e.t==='dmg'||e.t==='fallo')&&e.id!=='maren').length===3||r.st.e[0].hp<=0,'3 impactos');
// rifle con pocas balas dispara las que hay
var r2=lucha('rifle_auto');r2.p.balas=2;res=M.resolverRonda(r2.st,{maren:{t:'atacar'}});acc=res.filter(e=>e.t==='acc')[0];assert(acc.n===2&&r2.p.balas===0,'rifle con 2 balas dispara 2');
// gatling: ataque normal 10 balas
var gt=lucha('gatling');res=M.resolverRonda(gt.st,{maren:{t:'atacar'}});acc=res.filter(e=>e.t==='acc')[0];assert(acc.n===10&&gt.p.balas===40,'gatling 10 balas');
// gatling: metralleta dispara las 50, ninguna pega cero
var gm=lucha('gatling',['automata']);gm.st.e[0].hp=gm.st.e[0].maxHp=99999;
var ev2=M.ejecutarSolo(gm.st,gm.a,{hab:'metralleta',obj:gm.st.e[0].id});acc=ev2.filter(e=>e.t==='acc')[0];
assert(acc.n===50&&gm.p.balas===0,'metralleta gatling 50');var dm=ev2.filter(e=>e.t==='dmg').map(e=>e.n);assert(dm.length>=40,'casi todas impactan '+dm.length);assert(Math.min.apply(null,dm)>=1,'ninguna pega cero');
// el castigo se nota: los ultimos tiros pegan menos que los primeros (promedio)
var av=function(a){return a.reduce((x,y)=>x+y,0)/a.length;};assert(av(dm.slice(-8))<av(dm.slice(0,8)),'castigo visible');
// rifle: metralleta con 15 balas
var rm=lucha('rifle_auto',['automata']);rm.st.e[0].hp=rm.st.e[0].maxHp=99999;ev2=M.ejecutarSolo(rm.st,rm.a,{hab:'metralleta',obj:rm.st.e[0].id});assert(ev2.filter(e=>e.t==='acc')[0].n===15,'metralleta rifle 15');
// perforante: la gatling hace mas dano por bala contra defensa alta que una pistola con el mismo p
// francotirador: 1 bala, nunca falla, y Tiro y Recarga recarga al instante
var fr=lucha('rifle_franco',['automata'],{bala:5});fr.st.e[0].hp=fr.st.e[0].maxHp=99999;var fallos=0;
for(var i=0;i<150;i++){fr.p.balas=1;var rr=M.resolverRonda(fr.st,{maren:{t:'atacar'}});fallos+=rr.filter(e=>e.t==='fallo'&&e.id!=='maren').length;assert(fr.p.balas===0,'dispara su bala');if(fr.st.fin)break;}
assert(fallos===0,'el francotirador no falla');
var ft=lucha('rifle_franco',['automata'],{bala:5});ft.st.e[0].hp=ft.st.e[0].maxHp=99999;ft.p.ep=10;
ev2=M.ejecutarSolo(ft.st,ft.a,{hab:'tiro_recarga',obj:ft.st.e[0].id});
assert(ft.p.balas===1&&ft.st.inv.bala===4&&ft.p.ep===8,'tiro y recarga: bala recargada, reserva -1, 2 PE '+[ft.p.balas,ft.st.inv.bala,ft.p.ep]);
assert(ev2.some(e=>e.t==='balas'),'evento balas');
var fs=lucha('rifle_franco',['automata'],{bala:0});fs.st.e[0].hp=fs.st.e[0].maxHp=99999;ev2=M.ejecutarSolo(fs.st,fs.a,{hab:'tiro_recarga',obj:fs.st.e[0].id});assert(fs.p.balas===0,'sin reserva no recarga');
// el tiro del francotirador pega mas que el de la pistola de chispa
var dd=function(arma){var q=lucha(arma,['automata']);q.st.e[0].hp=q.st.e[0].maxHp=99999;var t=0,n=0;for(var i=0;i<60;i++){q.p.balas=q.p.balas||1;var h0=q.st.e[0].hp;M.resolverRonda(q.st,{maren:{t:'atacar'}});t+=h0-q.st.e[0].hp;n++;q.st.fin=null;}return t/n;};
var dp=dd('pistola_chispa'),df=dd('rifle_franco');assert(df>dp*2,'franco pega mas del doble que la pistola '+df+' vs '+dp);
// ráfaga contra un enemigo casi muerto: se muestran los 3 tiros y la muerte llega al final
(function(){var q=lucha('rifle_auto',['limo']);q.st.e[0].hp=1;q.p.mae={pistola:19};
 var ev=M.ejecutarSolo(q.st,q.a,{t:'atacar'});var tipos=ev.map(e=>e.t);
 var dm=ev.filter(e=>e.t==='dmg'||e.t==='fallo');assert(dm.length===3,'los 3 tiros se muestran aunque muera con el primero: '+tipos.join(','));
 var im=tipos.indexOf('muere'),ult=tipos.lastIndexOf('dmg')>tipos.lastIndexOf('fallo')?tipos.lastIndexOf('dmg'):tipos.lastIndexOf('fallo');
 assert(im>ult,'muere despues del ultimo tiro: '+tipos.join(','));
 var imae=tipos.indexOf('maestria');assert(imae>im&&imae===tipos.length-1,'la maestria sube al final: '+tipos.join(','));
 assert(tipos.filter(t=>t==='muere').length===1,'una sola muerte');
 var q2=lucha('gatling',['limo']);q2.st.e[0].hp=1;ev=M.ejecutarSolo(q2.st,q2.a,{t:'atacar'});assert(ev.filter(e=>e.t==='dmg'||e.t==='fallo').length===10,'gatling muestra los 10 tiros');
 var q3=lucha('gatling',['limo']);q3.st.e[0].hp=1;ev=M.ejecutarSolo(q3.st,q3.a,{hab:'metralleta',obj:q3.st.e[0].id});assert(ev.filter(e=>e.t==='dmg'||e.t==='fallo').length===50&&ev.filter(e=>e.t==='muere').length===1,'metralleta muestra los 50 tiros');
})();
// las tiendas ya no venden espadas ni bastones
Object.keys(D.TIENDAS).forEach(function(t){D.TIENDAS[t].items.forEach(function(i){assert(!(D.EQ[i]&&(D.EQ[i].clase==='espada'||D.EQ[i].clase==='baston')),'tienda '+t+' vende '+i);});});
assert(D.PERSONAJES.ysolde.eq.arma==='espada_guardia'&&D.PERSONAJES.kael.eq.arma==='baston_eter','armas iniciales de Ysolde y Kael intactas');
// tienda
assert(D.TIENDAS.forja.items.indexOf('gatling')>=0&&D.TIENDAS.forja.items.indexOf('rifle_franco')>=0&&D.TIENDAS.forja.items.indexOf('rifle_auto')>=0&&D.TIENDAS.forja.items.indexOf('pistola_hierro')<0,'forja');
assert(D.EQ.gatling.precio===500&&D.EQ.rifle_franco.precio===200&&D.EQ.rifle_auto.precio===190,'precios');
console.log('armas OK',dp.toFixed(1),df.toFixed(1));
