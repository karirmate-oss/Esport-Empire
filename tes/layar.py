from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
U='file://'+__import__("os").path.abspath("game/index.html")+'';K="esports-empire-1"
CK='''()=>[...document.querySelectorAll('#st section:not([hidden]) *')].filter(x=>{if(x.closest('svg,.sl,.wm,.stg,.tp i,.sc2,.rnd')||!x.offsetWidth||![...x.childNodes].some(t=>t.nodeType===3&&t.data.trim()))return 0;const r=x.getBoundingClientRect(),q=x.closest('.bxx,button,.m,.ar,.nx,.kw')?.getBoundingClientRect();return r.bottom>421||r.right>807||(q&&(r.right>q.right+1.5||r.bottom>q.bottom+1.5))||(x.scrollWidth>x.clientWidth+1&&getComputedStyle(x).overflow==='hidden')}).map(x=>x.textContent.slice(0,26)).slice(0,5)'''
with P() as p:
    b=p.chromium.launch();e=[];g=b.new_page(viewport={'width':806,'height':420},device_scale_factor=2);g.on('pageerror',lambda x:e.append(x.stack[:300]));c=lambda q:g.click(q,timeout=5000);n=[0]
    def s(t):n[0]+=1;g.wait_for_timeout(150);g.screenshot(path=f'/tmp/k{n[0]:02}.png');print(t,g.evaluate(CK))
    g.goto(U,wait_until='domcontentloaded');c('[data-a=new]');c('[data-a=rec]');c('[data-a=fill]');s('rekrut');c('[data-a=begin]')
    for _ in range(12):
        G=g.evaluate(f'()=>JSON.parse(localStorage["{K}"])')
        if len(G['lok'])>1 and G['rmr']:break
        c('[data-a=pekan]')
    s('agenda');
    for _ in range(9):
        if g.locator('[data-a=lokal]:not([disabled])').count():
            g.locator('[data-a=lokal]:not([disabled])').last.click();s('modal ikut') if _==0 else 0;c('#mo .go');g.wait_for_timeout(90)
            if not g.locator('#mo').count():break
            s('bubar');c('#mo .go')
        c('[data-a=pekan]')
    s('home lokal');c('.rl [data-v=liga]');s('bracket lokal');c('.rl [data-v=match]');s('prep')
    for _ in range(4):
        if not g.locator('[data-a=sim]').count():break
        c('[data-a=sim]');g.wait_for_timeout(50);c('#mo .go');c('.rl [data-v=match]')
    c('.rl [data-v=home]');s('hasil');c('[data-a=season]');s('sesudah');c('.rl [data-v=liga]');s('kalender')
    g.evaluate(f'()=>{{const G=JSON.parse(localStorage["{K}"]);G.uang=14;G.wk=6;localStorage["{K}"]=JSON.stringify(G)}}');g.reload(wait_until='domcontentloaded');c('[data-a=cont]');s('daftar');c('[data-a=daftar]');c('#mo .go');c('[data-a=pekan]');s('micc mulai');c('[data-a=mulai]');s('micc');c('.rl [data-v=menu]');c('[data-a=sub][data-v=sponsor]');s('sponsor');print(e)
