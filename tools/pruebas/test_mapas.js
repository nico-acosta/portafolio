var path=__dirname+'/../../lab/eter/';
require(path+'arte.js'); var Mp=require(path+'mapas.js'); var T=Eter.Arte.TILES; var M=Mp.M;
var abiertos={reja:1,reja_abierta:1,grieta:1,puerta_oxidada:1,roca_grande:1,arbusto_raro:1};
if(process.argv[2]==='cerrado')abiertos={reja_abierta:1,grieta:1,puerta_oxidada:1,roca_grande:1,arbusto_raro:1};
function sol(m,x,y){var t=m.t[y]&&m.t[y][x]; if(!t) return true; if(abiertos[t]) return false; return !!(T[t]&&T[t].sol);}
var bad=0;
Object.keys(M).forEach(function(id){
  var m=M[id],w=m.w,h=m.h; var s=m.spawn; var seen={}; var q=[[s.x,s.y]]; seen[s.x+','+s.y]=1;
  if(sol(m,s.x,s.y)){console.log(id,'SPAWN en sólido',s);bad++;}
  while(q.length){var c=q.shift();[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var x=c[0]+d[0],y=c[1]+d[1],k=x+','+y;if(x<0||y<0||x>=w||y>=h||seen[k])return;
    var npc=m.npcs.some(function(n){return n.x===x&&n.y===y&&!n.vaga&&!n.enemigo&&false}); if(sol(m,x,y))return; seen[k]=1;q.push([x,y]);});}
  var alc=function(x,y){return seen[x+','+y];};
  var adj=function(x,y){return [[1,0],[-1,0],[0,1],[0,-1]].some(function(d){return alc(x+d[0],y+d[1]);});};
  m.portales.forEach(function(p){ if(!(alc(p.x,p.y))){console.log(id,'portal inalcanzable',p.x,p.y,m.t[p.y][p.x]);bad++;} var dest=M[p.a]; if(!dest){console.log(id,'destino no existe',p.a);bad++;return;} if(sol(dest,p.ax,p.ay)){console.log(id,'destino sólido',p.a,p.ax,p.ay,dest.t[p.ay][p.ax]);bad++;} });
  var via=function(x,y){return [[1,0],[-1,0],[0,1],[0,-1]].some(function(d){var a=m.t[y+d[1]]&&m.t[y+d[1]][x+d[0]];return (a==='mesa'||a==='mostrador')&&alc(x+2*d[0],y+2*d[1]);});};
  m.npcs.forEach(function(n){ if(!adj(n.x,n.y)&&!alc(n.x,n.y)&&!via(n.x,n.y)){console.log(id,'npc inalcanzable',n.id,n.x,n.y);bad++;} });
  m.cofres.forEach(function(c){ if(m.t[c.y][c.x]!=='cofre'){console.log(id,'cofre sin tile',c.id);bad++;} if(!adj(c.x,c.y)){console.log(id,'cofre inalcanzable',c.id,c.x,c.y);bad++;} });
  m.inter.forEach(function(c){ if(!adj(c.x,c.y)&&!alc(c.x,c.y)){console.log(id,'inter inalcanzable',c.g,c.x,c.y);bad++;} });
  m.eventos.forEach(function(e){ var ok=false; for(var y=e.y;y<e.y+e.h;y++)for(var x=e.x;x<e.x+e.w;x++) if(alc(x,y))ok=true; if(!ok){console.log(id,'evento inalcanzable',e.g);bad++;} });
  var n=0,cam=0;Object.keys(seen).length; console.log(id,w+'x'+h,'tiles alcanzables',Object.keys(seen).length);
  m.zonas.forEach(function(z){var c=0;for(var y=z.y;y<z.y+z.h;y++)for(var x=z.x;x<z.x+z.w;x++)if(alc(x,y))c++; if(!c){console.log(id,'zona sin tiles',z.enc);bad++;}});
});
if(process.argv[2]==='cerrado'){var m=M.mina1;console.log('con reja cerrada: esc_abajo alcanzable?')}
console.log(bad?('PROBLEMAS: '+bad):'mapas OK');
