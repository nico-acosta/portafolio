var path='/home/claude/portafolio/lab/eter/';
require(path+'arte.js'); var Mp=require(path+'mapas.js'); var T=Eter.Arte.TILES; var M=Mp.M;
var abiertos={reja_abierta:1,grieta:1,puerta_oxidada:1,roca_grande:1,arbusto_raro:1};
var bad=0; var ok_conocidos={guardia_castillo1:1,guardia_castillo2:1}; /* el pasillo del castillo de Alba no lleva a ninguna parte */
Object.keys(M).forEach(function(id){ var m=M[id];
  var gate=m.npcs.filter(function(n){return n.si&&/^!f:/.test(n.si)&&!n.vaga&&/guardia/.test(n.id);});
  if(!gate.length) return; var D={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
  function sol(x,y){var t=m.t[y]&&m.t[y][x]; if(!t)return true; if(abiertos[t])return false; if(T[t]&&T[t].sol)return true; return gate.some(function(n){return n.x===x&&n.y===y;});}
  gate.forEach(function(n0){ var d=D[n0.d||n0.dir||n0.mira]||null; if(!d){console.log(id,'npc keys',Object.keys(n0));return;}
  var fx=n0.x-d[0],fy=n0.y-d[1],bx=n0.x+d[0]*2,by=n0.y+d[1]*2; // front side / back side
  var seen={},q=[[fx,fy]];seen[fx+','+fy]=1;
  while(q.length){var c=q.shift();[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(dd){var x=c[0]+dd[0],y=c[1]+dd[1],k=x+','+y;if(x<0||y<0||x>=m.w||y>=m.h||seen[k]||sol(x,y))return;seen[k]=1;q.push([x,y]);});}
  var leak=seen[bx+','+by]; console.log(id, n0.id, 'fuga:',!!leak); if(leak&&!ok_conocidos[n0.id])bad++; });
});
console.log(bad?'FUGAS '+bad:'guardias OK');
