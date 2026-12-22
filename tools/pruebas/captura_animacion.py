import asyncio, sys, io
from playwright.async_api import async_playwright
from PIL import Image
ANIM=sys.argv[1]; NAME=sys.argv[2]; N=int(sys.argv[3]); STEP=int(sys.argv[4]); SC=sys.argv[5]; ENC=sys.argv[6] if len(sys.argv)>6 else 'lobo,lobo'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':900,'height':700}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8765/lab/eter/?test'); await pg.wait_for_timeout(500)
        E=lambda s: pg.evaluate(s)
        await E('EterTest.nueva()'); await pg.wait_for_timeout(900); await E('EterTest.mons(false)')
        await E('EterTest.encuentro(%s)'%str(ENC.split(','))); await pg.wait_for_timeout(1700)
        await E('EterTest.ui.length=0'); await E('EterTest.lab.escala(%s)'%SC)
        await E('EterTest.lab.accion("maren","%s","e0")'%ANIM)
        cv=await pg.query_selector('canvas'); fr=[]
        for i in range(N):
            await pg.wait_for_timeout(STEP); im=Image.open(io.BytesIO(await cv.screenshot())).crop((60,60,620,300)); fr.append(im.resize((420,180)))
        cols=3; rows=(N+cols-1)//cols; sh=Image.new('RGB',(420*cols,180*rows))
        for i,f in enumerate(fr): sh.paste(f,((i%cols)*420,(i//cols)*180))
        sh.save('cap/l/%s.png'%NAME); print(errs); await b.close()
asyncio.run(main())
