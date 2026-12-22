import asyncio, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/lab/eter/?test'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await b.new_page(viewport={'width':1100,'height':800}); errs=[]
        pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e))); pg.on('console',lambda m: m.type=='error' and 'fonts' not in m.text and 'ERR_FAILED' not in m.text and errs.append('CONSOLE '+m.text))
        await pg.route("**/fonts.g*/**", lambda r: r.abort())
        await pg.goto(URL); await pg.wait_for_timeout(500)
        E=lambda s: pg.evaluate(s)
        await E('EterTest.mons(false)')
        async def k(key,w=120): await pg.keyboard.press(key); await pg.wait_for_timeout(w)
        async def shot(n): await (await pg.query_selector('#ec')).screenshot(path='cap/e_%s.png'%n)
        async def adv(maxn=400, opt=0):
            n=0; opt_done=False
            while n<maxn:
                m=await E('EterTest.modo'); ui=await E('EterTest.ui.length'); bl=await E('EterTest.bloqueo')
                if m=='mapa' and ui==0 and bl==0: await pg.wait_for_timeout(250); 
                if m=='mapa' and ui==0 and bl==0 and not await E('EterTest.bloqueo'): return n
                if m=='gameover': print('GAMEOVER'); return -1
                if m=='combate':
                    f=await E('EterTest.C&&EterTest.C.fase')
                    await E('(function(){var T=EterTest;T.S.party.forEach(function(p){var s=T.Mo.stats(p);p.balas=s.cap;});if(T.C&&T.C.st.jefe)T.C.st.e.forEach(function(e){if(e.hp>1)e.hp=1;});})()')
                    if f=='menu' and await E('EterTest.ui.length')==1:
                        await E('EterTest.S.inv.pocion=9')
                        info=await E('(function(){var T=EterTest;var r=T.S.party.map(function(p){return p.hp/T.Mo.stats(p).hp});var mi=0;r.forEach(function(x,i){if(x<r[mi])mi=i});return [mi,r[mi]]})()')
                        await k('ArrowUp',25); await k('ArrowLeft',25); await k('ArrowLeft',25)
                        if info[1]<0.5:
                            await k('ArrowRight',25); await k('ArrowRight',25); await k('Enter',60); await k('Enter',60)
                            for _ in range(info[0]): await k('ArrowRight',25)
                        await k('Enter',90); n+=1; continue
                await k('Enter',110 if m=='combate' else 160); n+=1
            print('adv agotado',await E('[EterTest.modo,EterTest.ui.length,EterTest.bloqueo]')); return n
        async def buff(lv=7):
            await E('(function(){var T=EterTest;T.S.party.forEach(function(p){T.Mo.ganarXp(p,100000);p.nivel=Math.min(p.nivel,%d);T.Mo.descanso(p);});})()'%lv)
        async def ir(m,x,y,d): await E('EterTest.ir("%s",%d,%d,"%s")'%(m,x,y,d)); await pg.wait_for_timeout(150)
        ok=lambda c,msg: print(('OK  ' if c else 'FALLA ')+msg)
        await E('EterTest.nueva()'); await pg.wait_for_timeout(1000); await adv()
        # 1 Orsen
        await ir('alcalde',5,4,'up'); await k('Enter'); await adv()
        ok(await E('!!EterTest.S.f.carta && EterTest.S.inv.carta_orsen===1'),'Orsen da la carta')
        # 2 guardia
        await ir('brasa',32,13,'right'); await k('Enter'); await adv()
        ok(await E('!!EterTest.S.f.puerta'),'guardias abren la barricada')
        await ir('brasa',33,13,'right'); await pg.keyboard.down('ArrowRight'); await pg.wait_for_timeout(500); await pg.keyboard.up('ArrowRight'); await pg.wait_for_timeout(900)
        ok(await E('EterTest.S.mapa==="bosque"'),'cruza al bosque: mapa='+await E('EterTest.S.mapa'))
        # 3 Ysolde
        await ir('bosque',12,14,'right'); await pg.keyboard.down('ArrowRight'); await pg.wait_for_timeout(500); await pg.keyboard.up('ArrowRight')
        await adv()
        ok(await E('EterTest.S.party.length===2 && !!EterTest.S.f.ysolde_unida'),'Ysolde se une, party='+str(await E('EterTest.S.party.map(p=>p.nombre+p.nivel)')))
        await shot('s_ysolde')
        # 4 campamento y bandidos
        await buff(5)
        await ir('bosque',27,8,'right'); await pg.keyboard.down('ArrowRight'); await pg.wait_for_timeout(450); await pg.keyboard.up('ArrowRight'); await adv()
        ok(await E('!!EterTest.S.f.camp_visto'),'evento del campamento')
        await ir('bosque',31,7,'right'); await k('Enter'); await adv(); 
        ok(await E('!!EterTest.S.f.oc_bandido_c1'),'bandido 1 derrotado y oculto')
        await buff(5)
        await ir('bosque',35,6,'up'); await k('Enter'); await adv(900)
        ok(await E('!!EterTest.S.f.garra_vencido && EterTest.S.inv.llave_mina===1'),'Garra Roja vencido, llave; entregado='+str(await E('!!EterTest.S.f.capitan_entregado')))
        ok(await E('EterTest.S.party.length===1 && !!EterTest.S.f.ysolde_fuera && !!EterTest.S.reserva.ysolde'),'Ysolde se va: party='+str(await E('EterTest.S.party.map(p=>p.nombre)')))
        # 5 cofre y gato
        await ir('bosque',9,7,'up'); await k('Enter'); await adv()
        ok(await E('!!EterTest.S.f.c_bosque_c1 && EterTest.S.inv.cartucho>=6'),'cofre del bosque')
        await ir('bosque',8,27,'down'); await k('Enter'); await adv()
        ok(await E('EterTest.S.inv.gato===1'),'Chispita encontrado')
        await ir('brasa',11,21,'down'); await k('Enter'); await adv()
        ok(await E('!!EterTest.S.f.gato_devuelto && EterTest.S.inv.gato===0'),'gato devuelto; tonicos='+str(await E('EterTest.S.inv.tonico')))
        # 6 mina: relés
        await ir('mina1',32,10,'right'); await k('Enter'); await adv()
        await ir('mina1',3,4,'up'); await k('Enter'); await adv()
        ok(await E('EterTest.mapa.g[8][21]==="reja"'),'reja sigue cerrada con 2 reles')
        await ir('mina1',30,24,'right'); await k('Enter'); await adv()
        ok(await E('EterTest.mapa.g[8][21]==="reja_abierta"&&EterTest.mapa.g[8][22]==="reja_abierta"'),'reja abierta con 3 reles')
        await E('EterTest.S.cambios.length')
        await ir('mina1',8,4,'up'); await k('Enter'); await adv()
        ok(await E('EterTest.S.inv.mineral===1'),'Mineral Neón en el cofre')
        # Brann
        await ir('forja',5,6,'up'); await k('Enter'); await adv(60)
        ok(await E('!!EterTest.S.f.brann_hecho && EterTest.S.inv.arcabuz_neon===1'),'Brann forja el arcabuz')
        # 7 jefe
        await buff(7)
        await ir('mina_jefe',10,12,'up'); await pg.keyboard.down('ArrowUp'); await pg.wait_for_timeout(450); await pg.keyboard.up('ArrowUp')
        await shot('s_jefe_pre'); r=await adv(1500)
        ok(await E('!!EterTest.S.f.recolector_vencido && EterTest.S.inv.sello_varek===1'),'Recolector-7 vencido, sello; mapa='+await E('EterTest.S.mapa'))
        # 8 final
        await ir('alcalde',5,4,'up'); await k('Enter'); 
        for i in range(30):
            await k('Enter',200)
            if await E('EterTest.ui.length')>0 and await E('!!EterTest.S.f.cap1_fin'): break
        await pg.wait_for_timeout(1600); await shot('s_fin'); await k('Enter'); await adv()
        ok(await E('!!EterTest.S.f.cap1_fin && EterTest.S.oro>=150'),'capítulo 1 completado; oro='+str(await E('EterTest.S.oro')))
        print('estado final',await E('JSON.stringify({m:EterTest.modo,party:EterTest.S.party.map(p=>[p.nombre,p.nivel]),t:Math.round(EterTest.S.tiempo)})'))
        print(errs or 'sin errores'); await b.close()
asyncio.run(main())
