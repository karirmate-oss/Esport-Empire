"""Buka semua layar klub baru, periksa isi yang keluar kotak, dan simpan gambarnya."""
from playwright.sync_api import sync_playwright as P
import os,sys
U='file://'+os.path.abspath('game/index.html');K="esports-empire-1";OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp'
CK='''()=>[...document.querySelectorAll('#st section:not([hidden]) *')].filter(x=>{if(x.closest('svg,.sl,.wm,.stg,.tp i,.sc2,.rnd')||!x.offsetWidth||![...x.childNodes].some(t=>t.nodeType===3&&t.data.trim()))return 0;const r=x.getBoundingClientRect(),q=x.closest('.st,.bxx,button,.m,.ar,.nx,.kw')?.getBoundingClientRect();return r.bottom>421||r.right>807||(q&&(r.right>q.right+1.5||r.bottom>q.bottom+1.5))||(x.scrollWidth>x.clientWidth+1&&getComputedStyle(x).overflow==='hidden')}).map(x=>x.textContent.slice(0,26)).slice(0,6)'''
with P() as p:
    b=p.chromium.launch();e=[];g=b.new_page(viewport={'width':806,'height':420},device_scale_factor=2);g.on('pageerror',lambda x:e.append(x.stack[:300]));c=lambda q:g.click(q,timeout=5000);n=[0]
    def s(t):n[0]+=1;g.wait_for_timeout(150);g.screenshot(path=f'{OUT}/f{n[0]:02}.png');print(n[0],t,g.evaluate(CK))
    def ubah(js):g.evaluate(f'()=>{{const G=JSON.parse(localStorage["{K}"]);{js};localStorage["{K}"]=JSON.stringify(G)}}');g.reload(wait_until='domcontentloaded');c('[data-a=cont]')
    g.goto(U,wait_until='domcontentloaded')
    for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):c(q)
    ubah('G.uang=90;G.fans=4000;G.pl[0].kt=1;G.wk=2');s('home');c('[data-a=rn]')
    c('.rl [data-v=roster]');s('roster');c('[data-a=dt][data-v=s]');s('profil');c('[data-a=dt][data-v=r]');s('rapor kosong');c('[data-a=knt]');s('nego');c('[data-f="-1"]');c('[data-f="-1"]');c('[data-f="-1"]');c('[data-ok]');s('tawar balik')
    while g.locator('#mo').count():c('#mo .go');g.wait_for_timeout(60)
    s('sesudah nego')
    c('[data-a=sub][data-v=tr]');c('[data-a=dt][data-v=s]');s('bursa belum dipantau');c('[data-a=pnt]');s('bursa terpantau');c('[data-a=sub][data-v=co]');s('coach');c('[data-a=sub][data-v=sf]');c('[data-a=stf][data-v=ana]');s('staf')
    c('.rl [data-v=liga]');c('[data-a=lv][data-v=r]');s('peringkat');c('.rl [data-v=menu]');c('[data-a=sub][data-v=media]');c('[data-a=prd][data-v="1"]');s('media');c('[data-a=sub][data-v=klub]');s('klub')
    for k in g.evaluate('()=>0') or ['bgd','rib','jud','vir','izn','rvl','hpr','uji','foto','nob','kt']:
        ubah(f'G.free=1;G.pl.forEach(p=>{{p.age=18;p.kt=p.id%2+1}});G.kj={{i:"{k}",p:G.line[2],x:"Naga Pesisir"}}')
        if not g.locator('#mo').count():print('TIDAK MUNCUL',k)
        g.evaluate('()=>kembali()')
        assert g.locator('#mo').count(),k
        if k in('rvl','jud'):s('kejadian '+k)
        i=g.locator('#mo button');i.nth(0).click();g.wait_for_timeout(80)
        if k=='rvl':s('hasil kejadian')
        while g.locator('#mo').count():c('#mo .go');g.wait_for_timeout(80)
    # match BO3 di MICC: arahan, tonton, arahan antar game, rapor
    ubah('G.wk=7;G.reg.micc=1;delete G.kj;G.tier=0;G.free=1;G.lok=[];delete G.dn.micc');c('[data-a=mulai]');c('.rl [data-v=match]');s('persiapan');c('[data-a=arh][data-v=semangat]');s('arahan');c('[data-a=play]');c('#auto')
    while True:
        g.wait_for_selector('#start',timeout=90000);c('#start');g.wait_for_timeout(300);c('[data-x]');g.wait_for_selector('#nx',timeout=20000)
        t=g.inner_text('#nx')
        if 'draft' in t:
            s('jeda game');c('#tlk button');s('sesudah arahan');c('#nx')
            if g.locator('#auto[aria-pressed=false]').count():c('#auto')
        else:s('hasil akhir');c('#nx');break
    s('rapor match');c('#mo .go');c('.rl [data-v=roster]');c('[data-a=dt][data-v=r]');s('rapor isi')
    print('back:',g.evaluate('()=>[kembali(),kembali()]'),'error',e)
