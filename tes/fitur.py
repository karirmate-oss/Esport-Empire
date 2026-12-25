"""Buka semua layar klub baru, periksa isi yang keluar kotak, dan simpan gambarnya."""
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
import os,sys
U='file://'+os.path.abspath('game/index.html');K="esports-empire-1";OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp'
CK='''()=>[...document.querySelectorAll('#st section:not([hidden]) *')].filter(x=>{if(x.closest('svg,.sl,.wm,.stg,.tp i,.sc2,.rnd')||!x.offsetWidth||![...x.childNodes].some(t=>t.nodeType===3&&t.data.trim()))return 0;const r=x.getBoundingClientRect(),q=x.closest('.st,.bxx,button,.m,.ar,.nx,.kw')?.getBoundingClientRect();return r.bottom>421||r.right>807||(q&&(r.right>q.right+1.5||r.bottom>q.bottom+1.5))||(x.scrollWidth>x.clientWidth+1&&getComputedStyle(x).overflow==='hidden')}).map(x=>x.textContent.slice(0,26)).slice(0,6)'''
with P() as p:
    b=p.chromium.launch();e=[];g=b.new_page(viewport={'width':806,'height':420},device_scale_factor=2);g.on('pageerror',lambda x:e.append(x.stack[:300]));c=lambda q:g.click(q,timeout=5000);n=[0]
    def s(t):n[0]+=1;g.wait_for_timeout(150);g.screenshot(path=f'{OUT}/f{n[0]:02}.png');print(n[0],t,g.evaluate(CK))
    def ubah(js):g.evaluate(f'()=>{{const G=JSON.parse(localStorage["{K}"]);{js};localStorage["{K}"]=JSON.stringify(G)}}');g.reload(wait_until='domcontentloaded');c('[data-a=cont]')
    g.goto(U,wait_until='domcontentloaded')
    for q in('[data-a=new]','[data-a=rec]','[data-a=fill]'):c(q)
    s('rekrut');c('[data-a=begin]')
    ubah('G.uang=90;G.fans=4000;G.pl[0].kt=1;G.wk=2');s('home');c('[data-a=rn]')
    c('.rl [data-v=roster]');s('roster');c('[data-a=dt][data-v=s]');s('profil');c('[data-a=dt][data-v=r]');s('rapor kosong');c('[data-a=knt]');s('nego');c('[data-f="-1"]');c('[data-f="-1"]');c('[data-f="-1"]');c('[data-ok]');s('tawar balik')
    while g.locator('#mo').count():c('#mo .go');g.wait_for_timeout(60)
    s('sesudah nego')
    c('[data-a=sub][data-v=tr]');c('[data-a=dt][data-v=s]');s('bursa belum dipantau');c('[data-a=pnt]');s('bursa terpantau');c('[data-a=sub][data-v=co]');s('coach');c('[data-a=sub][data-v=sf]');c('[data-a=stf] >> nth=0');s('staf')
    c('[data-a=sub][data-v=ak]');s('tanpa akademi');c('[data-a=sub][data-v=tr]');c('[data-a=fl][data-v=t]');s('talenta tanpa akademi');c('[data-a=fl][data-v=b]');s('tanpa klub');c('[data-a=fl][data-v=k]');s('di klub')
    c('[data-a=sub][data-v=ak]');c('[data-a=akl]');c('#mo .go');s('akademi kosong');c('[data-a=talen]');c('[data-a=tampung]');c('#mo .go');s('akademi bina')
    ubah('G.ak[0].age=17;G.ak[0].pot=88');c('.rl [data-v=roster]');c('[data-a=sub][data-v=ak]');c('[data-a=promo]');s('promosi');c('#mo .go');c('[data-a=dt][data-v=b]');s('bina roster')
    c('.rl [data-v=liga]');c('[data-a=lv][data-v=r]');s('peringkat');c('[data-a=lv][data-v=d]');s('dunia');c('[data-a=lv][data-v=r]');c('[data-a=lgi][data-v="PH"]');s('dunia filipina');c('[data-a=lgi][data-v="TH"]');s('dunia lain');c('.rl [data-v=menu]');c('[data-a=sub][data-v=taktik]');s('taktik');c('[data-a=tq][data-v=turtle]');c('[data-a=gy][data-r="0"][data-j="1"]');c('[data-a=ltk]');c('[data-a=utk]');s('taktik turtle');c('[data-a=sub][data-v=media]');c('[data-a=prd][data-v="1"]');s('media');c('[data-a=sub][data-v=klub]');s('klub')
    for k in g.evaluate('()=>0') or ['und','bgd','rib','jud','vir','izn','rvl','hpr','uji','foto','nob','kt']:
        ubah(f'G.free=1;G.pl.forEach(p=>{{p.age=18;p.kt=p.id%2+1}});G.kj={{i:"{k}",p:G.line.find(x=>x),x:"{'ai' if k=='und' else 'Naga Pesisir'}"}}')
        if not g.locator('#mo').count():print('TIDAK MUNCUL',k)
        g.evaluate('()=>kembali()')
        assert g.locator('#mo').count(),k
        if k in('rvl','jud','und'):s('kejadian '+k)
        i=g.locator('#mo button');i.nth(0).click();g.wait_for_timeout(80)
        if k=='rvl':s('hasil kejadian')
        while g.locator('#mo').count():c('#mo .go');g.wait_for_timeout(80)
    # retri: selalu menekan tepat waktu, lalu selalu terlalu cepat
    c('.rl [data-v=home]');c('[data-a=retri]');s('retri awal')
    for w in(1,0):
        for i in range(5):
            c('[data-k]')
            if w:g.wait_for_function('()=>document.querySelector(".rtr.zn")',timeout=20000)
            if w and i==0:s('retri zona')
            g.evaluate('()=>document.querySelector("[data-k]").dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))');g.evaluate('()=>document.querySelector("#mo")._p=0')
        print('  retri',g.inner_text('.rtr p'));s('retri usai')
    c('[data-batal]')
    # pinjam dan pinjamkan
    ubah('delete G.kj;G.mk.forEach(p=>{if(p.kb)p.kb="Kos Putra 12"})')
    while g.locator('#mo').count():c('#mo .go');g.wait_for_timeout(60)
    c('.rl [data-v=roster]');c('[data-a=sub][data-v=tr]');c('[data-a=fl][data-v=k]');c('tr:has(.kb1):nth-child(3)');c('[data-a=pinjam]');s('pinjam');c('#mo .go');s('pinjaman di roster')
    c('[data-a=sub][data-v=tr]');g.evaluate(f'()=>{{const G=JSON.parse(localStorage["{K}"]);window._n=G.pl.length}}')
    c('[data-a=fl][data-v=b]');c('[data-a=buy]')
    for _ in range(4):
        if g.locator('.ng .go:not([disabled])').count():c('.ng .go')
    while g.locator('#mo').count():c('#mo .go');g.wait_for_timeout(60)
    c('.rl [data-v=roster]')
    if g.locator('tr:has(.pil:text("Cadangan"))').count()>1:
        g.locator('tr:has(.pil:text("Cadangan")):not(:has-text("Pinjaman"))').first.click();c('[data-a=dt][data-v=s]');g.evaluate('()=>{const t=document.querySelector(".trt");t.lastChild.data="Damage naik di awal, lebih mudah gugur"}');s('cadangan');c('[data-a=kirim]');c('#mo .go')
    s('sesudah meminjamkan')
    ubah('G.wk=24;G.free=1;delete G.kj;G.pl.forEach(p=>p.kt=p.pj?1:3)');c('[data-a=pekan]');g.wait_for_timeout(100);s('musim baru')
    while g.locator('#mo').count():c('#mo button:last-child');g.wait_for_timeout(60)
    Z=g.evaluate(f'()=>JSON.parse(localStorage["{K}"])');print('  musim baru',Z['mus'],'pinjaman tersisa',sum(1 for x in Z['pl'] if x.get('pj')),'dipinjamkan',len(Z['lo']),'roster',len(Z['pl']),'inti lengkap',all(any(y['id']==i for y in Z['pl']) for i in Z['line']))
    # match BO3 di MICC: arahan, tonton, arahan antar game, rapor
    ubah('G.wk=7;G.reg.micc=1;delete G.kj;G.tier=0;G.free=1;G.lok=[];delete G.dn.micc');c('[data-a=mulai]');c('.rl [data-v=match]');s('persiapan');c('[data-a=anl]');s('analisis lawan');c('#mo .go');c('[data-a=arh][data-v=semangat]');s('arahan');c('[data-a=play]');s('draft ban pertama');c('.hr.rec');s('ban ditandai dipilih')
    for i in range(70):
        if g.locator('.tnd:not(.b)').count():s('tanda pick');break
        if g.locator('.tnd.b').count():c('.hr.rec');c('#lock') if g.locator('#lock:not([disabled])').count() else 0
        g.wait_for_timeout(400)
    c('#auto')
    while True:
        g.wait_for_selector('#start',timeout=90000);s('draft selesai');c('#tkt');s('pilih rencana');c('[data-pl=split]');s('sesudah pilih');c('#start');g.wait_for_timeout(1500);s('live rencana');c('[data-x]');g.wait_for_selector('#nx',timeout=20000)
        t=g.inner_text('#nx')
        if 'draft' in t:
            s('jeda game');c('#tlk button');s('sesudah arahan');c('#nx')
            if g.locator('#auto[aria-pressed=false]').count():c('#auto')
        else:s('hasil akhir');c('#nx');break
    s('rapor match');c('#mo .go');c('.rl [data-v=roster]');c('[data-a=dt][data-v=r]');s('rapor isi')
    for i in range(3):
        c('.rl [data-v=menu]');c('[data-a=sub][data-v=klub]');c('[data-a=title]');c('[data-a=new]');c('#mo .go');c('[data-a=take]')
        if i==0:s('ambil alih')
        c(f'[data-a=ambil][data-v="{i}"]');s(f'klub {i}')
        for _ in range(3):
            c('[data-a=pekan]');g.wait_for_timeout(60)
            while g.locator('#mo').count():c('#mo .go');g.wait_for_timeout(60)
            c('.rl [data-v=home]')
        if i==0:c('.rl [data-v=menu]');c('[data-a=sub][data-v=kas]');s('utang')
    c('.rl [data-v=roster]')
    print('back:',g.evaluate('()=>[kembali(),kembali()]'),'error',e)
