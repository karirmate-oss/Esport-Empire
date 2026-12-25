from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
K='esports-empire-1'
with P() as p:
    b=p.chromium.launch()
    for W in(806,895):
        g=b.new_page(viewport={'width':W,'height':420});e=[];g.on('pageerror',lambda x:e.append(x.stack[:400]));g.goto('file://'+__import__('os').path.abspath('game/index.html')+'');g.wait_for_timeout(200)
        for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(q)
        def ubah(js):
            g.evaluate('([k,js])=>{const G=JSON.parse(localStorage[k]);new Function("G",js)(G);window.name="x";localStorage[k]=JSON.stringify(G)}',[K,js]);g.reload();g.wait_for_timeout(150);g.click('[data-a=cont]');g.wait_for_timeout(150)
        ubah('G.ow.tg={k:"lok",t:"x",h:1,u:1,d:1,m:1,ok:0};delete G.kj;G.tier=1;G.uang=300;G.lok=[];')
        s=lambda n:(g.wait_for_timeout(80),g.screenshot(path=f'/tmp/pp_{n}_{W}.png'))
        g.click('.rl [data-v=roster]');g.click('[data-a=sub][data-v=sf]');s('staf')
        g.click('.rl [data-v=home]');g.click('.li[data-a=ply] >> nth=0');s('own');g.click('#mo .go')
        g.click('.rl [data-v=liga]');g.click('[data-a=lv][data-v=d]');g.click('tr[data-a=klb] >> nth=0');g.click('[data-lihat] >> nth=1');s('lawan')
        g.click('#mo [data-incar]');print(g.inner_text('#mo [data-incar]'));g.click('[data-balik]');s('klub');print(g.locator('#mo [data-incar][disabled]').count());g.click('#mo .go')
        ubah('G.tier=0;G.lok=[{n:"Piala RT 05",s:"Piala RT",N:4,fee:.05,p1:.5,p2:.1,lo:30,hi:38,ic:"rumah",xt:"mi"}];G.main=0')
        g.click('.rl [data-v=home]');g.click('[data-a=lokal]');g.click('#mo .go')
        while g.locator('#mo').count():g.click('#mo .go')
        g.click('.rl [data-v=match]');s('pre')
        if g.locator('.l').count():g.click('.l span[data-a=ply] >> nth=1');s('prelawan');g.click('#mo .go')
        print(e)
