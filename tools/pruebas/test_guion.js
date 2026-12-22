var assert=require('assert');var p=__dirname+'/../../lab/eter/';
var D=require(p+'datos.js');global.Eter={Datos:D};require(p+'arte.js');var Mp=require(p+'mapas.js');var G=require(p+'guion.js');var T=Eter.Arte.TILES;
var cmds={d:1,set:1,si:1,op:1,obj:1,dar:1,quitar:1,oro:1,xp:1,tp:1,tienda:1,curar:1,guardar:1,pelea:1,unir:1,salir:1,mejorar:1,musica:1,jingle:1,ocultar:1,tile:1,capitulo:1,titulo:1,ir:1};
var err=0;function bad(m){console.log('ERROR',m);err++;}
function recorre(l,ctx){(l||[]).forEach(function(c){
  if(!cmds[c.t])bad(ctx+': comando '+c.t);
  if(c.t==='si'){recorre(c.y,ctx);recorre(c.n,ctx);}
  if(c.t==='op')c.ops.forEach(function(o){recorre(o[1],ctx);});
  if(c.t==='pelea'){c.enem.forEach(function(e){if(!D.ENEMIGOS[e])bad(ctx+': enemigo '+e);});recorre(c.ganar,ctx);}
  if(c.t==='dar'||c.t==='quitar'){if(!(D.OBJ[c.i]||D.EQ[c.i]))bad(ctx+': objeto '+c.i);}
  if(c.t==='tile'&&!T[c.tile])bad(ctx+': tile '+c.tile);
  if(c.t==='tile'&&!Mp.M[c.m])bad(ctx+': mapa '+c.m);
  if(c.t==='tp'&&!Mp.M[c.m])bad(ctx+': mapa '+c.m);
  if(c.t==='tienda'&&!D.TIENDAS[c.id])bad(ctx+': tienda '+c.id);
  if(c.t==='unir'&&!D.PERSONAJES[c.pj])bad(ctx+': pj '+c.pj);
  if(c.t==='d'&&typeof c.s!=='string')bad(ctx+': texto');
});}
Object.keys(G).forEach(function(k){recorre(G[k],k);});
var usados={};
Object.keys(Mp.M).forEach(function(id){var m=Mp.M[id];
  m.npcs.forEach(function(n){usados[n.g]=1;if(!G[n.g])bad(id+': npc '+n.id+' sin guion '+n.g);});
  m.eventos.forEach(function(e){usados[e.g]=1;if(!G[e.g])bad(id+': evento sin guion '+e.g);});
  m.inter.forEach(function(e){usados[e.g]=1;if(!G[e.g])bad(id+': inter sin guion '+e.g);});
  m.cofres.forEach(function(c){Object.keys(c.loot).forEach(function(k){if(k!=='oro'&&!(D.OBJ[k]||D.EQ[k]))bad(id+': cofre '+c.id+' objeto '+k);});});
  for(var y=0;y<m.h;y++)for(var x=0;x<m.w;x++)if(!T[m.t[y][x]])bad(id+': tile '+m.t[y][x]+' '+x+','+y);
  m.zonas.forEach(function(z){if(!D.ENCUENTROS[z.enc])bad(id+': zona '+z.enc);});
});
Object.keys(G).forEach(function(k){if(!usados[k]&&k!=='intro'&&k!=='recolector_inicio')console.log('guion sin usar:',k);});
// ids de cofres únicos
var ids={};Object.keys(Mp.M).forEach(id=>Mp.M[id].cofres.forEach(c=>{if(ids[c.id])bad('cofre duplicado '+c.id);ids[c.id]=1;}));
// longitud de líneas razonable
Object.keys(G).forEach(function(k){(function w(l){(l||[]).forEach(function(c){if(c.t==='d'&&c.s.length>170)console.log('línea larga',k,c.s.length);if(c.t==='si'){w(c.y);w(c.n);}if(c.t==='op')c.ops.forEach(o=>w(o[1]));if(c.t==='pelea')w(c.ganar);});})(G[k]);});
console.log(err?'ERRORES '+err:'guion OK');
// Maren sola vs bandido herido (primer combate con Ysolde)
var M=require(p+'motor.js');
[2,3].forEach(function(lv){var w=0;for(var i=0;i<300;i++){var m=M.nuevoPJ('maren',lv);var st=M.nuevoCombate([m],['bandido_h'],{pocion:2,cartucho:3},{});var r=0;while(!st.fin&&r<60){var pl=m.hp<M.stats(m).hp*.35&&st.inv.pocion>0?{t:'obj',item:'pocion',obj:'maren'}:(m.balas===0&&M.puedeRecargar(st,st.a[0])?{t:'rec'}:{t:'atacar'});M.resolverRonda(st,{maren:pl});r++;}w+=st.fin==='victoria';}console.log('Maren lv'+lv+' vs bandido herido: victoria '+(w/3).toFixed(0)+'%');});
