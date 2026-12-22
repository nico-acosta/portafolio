var path=__dirname+'/../../lab/eter/';
require(path+'arte.js'); var Mp=require(path+'mapas.js'); var T=Eter.Arte.TILES; var M=Mp.M;
var id=process.argv[2],x0=+process.argv[3],y0=+process.argv[4],w=+process.argv[5],h=+process.argv[6]; var m=M[id];
for(var y=y0;y<y0+h;y++){var r=('  '+y).slice(-3)+' ';for(var x=x0;x<x0+w;x++){var n=m.npcs.filter(n=>n.x===x&&n.y===y)[0],t=m.t[y]&&m.t[y][x]; var c=n?'N':!t?'?':(T[t]&&T[t].sol)?'#':'.'; if(m.portales.some(p=>p.x===x&&p.y===y))c='P'; r+=c;} console.log(r);}
console.log('    '+Array.from({length:w},(_,i)=>(x0+i)%10).join(''));
