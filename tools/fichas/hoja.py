# Dibuja las escenas junto a su texto, 20 por hoja, para revisarlas. Con un servidor en el puerto 8766 desde la raíz del repo:
# hoja de escenas: python3 hoj.py textos.json salida [ids...]
import json,sys
from playwright.sync_api import sync_playwright as sp
T=json.load(open(sys.argv[1])); out=sys.argv[2]; ids=sys.argv[3:] or list(T)
L=[]
for i in ids:
    v=list(T.get(i,{}).values()) if isinstance(T.get(i),dict) else T.get(i) or []
    for x in v[:1]: L.append(dict(id=i,t=x['t'],x=x['x'],s=x.get('s','')))
with sp() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':1720,'height':1230}); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:300]))
    g.goto('http://localhost:8766/lab/quinto-reino/?test'); g.wait_for_timeout(1200)
    g.evaluate("()=>{QR.nuevo(52,'panadera');for(let i=0;i<700;i++){QR.tick();QR.S.pend=[]}}")
    for n in range(0,len(L),20):
        r=g.evaluate("""([l,n])=>{const S=QR.S,P=S.P;let D=document.getElementById('HH');if(D)D.remove();D=document.createElement('div');D.id='HH';D.style='position:fixed;inset:0;z-index:999;background:#222;display:grid;grid-template-columns:repeat(4,1fr);gap:5px;font:12px sans-serif;color:#fff;overflow:hidden;align-content:start';document.body.append(D);const vv=S.pueblos.filter(s=>!s.ruina),mal=[];
        l.forEach((e,i)=>{S.dia=(S.dia/120|0)*120+[10,40,70,100][(i+n)%4];S.clima='despejado';const s=vv[(i*3+n)%vv.length],cam=/#camino/.test(String(QES.FI[e.id.split('#')[0]]||''));if(cam){const o=vv[(i+1)%vv.length];P.r=[[1,1]];P.en=null;P.x=(s.x+o.x)/2|0;P.y=(s.y+o.y)/2|0}else{P.r=null;P.en=s.id;P.x=s.x;P.y=s.y}
         const c=document.createElement('canvas');c.width=184;c.height=78;QES.TX.mal=0;try{const o=QLM.analiza(e,(k=>{const u=k.match(/^(lu_\\w+)\\.(\\d)(?::(\\d+))?$/);if(u)return{id:u[1],c:{pt:+u[2],q:[...(u[3]||'')].map(Number)}};const m=k.match(/^(p[a-z]+|lg[a-z]+|gu[a-z]+|t[a-z]+|m[a-z]+):([0-2]+)$/);return m?{id:m[1],c:{q:[...m[2]].map(Number)}}:{id:k,c:{tp:e.id.split('#')[1]}}})(e.id.split('#')[0]),e.s);QLM.prueba(c,o);if(!o.fi)mal.push(e.id+' sin ficha')}catch(x){mal.push(e.id+': '+x.stack.slice(0,200))}if(QES.TX.mal)mal.push(e.id+' '+QES.TX.mal);const d=document.createElement('div');c.style='width:100%;image-rendering:pixelated;display:block';d.append(c);const q=document.createElement('div');q.style='height:44px;overflow:hidden';q.innerHTML='<b>'+e.id+'</b> '+e.t+': '+e.x.slice(0,170);d.append(q);D.append(d)});P.r=null;return mal}""",[L[n:n+20],n])
        if r: print(r)
        g.wait_for_timeout(200)
        g.screenshot(path=f'{out}{n//20}.png')
    print('errores',er[:3],'hojas',-(-len(L)//20))
