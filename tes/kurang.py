"""Uji batas peringkat turnamen dan kekurangan pemain. python3 tes/kurang.py <folder gambar>"""
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
import sys,os
O=sys.argv[1];U='file://'+os.path.abspath('game/index.html');K='esports-empire-1'
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':806,'height':420});e=[];g.on('pageerror',lambda x:e.append(x.stack[:400]))
    g.goto(U);g.wait_for_timeout(200)
    for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(q)
    awal=g.evaluate(f'localStorage["{K}"]')
    G=lambda:g.evaluate(f'JSON.parse(localStorage["{K}"])')
    def ok():
        for _ in range(12):
            if not g.locator('#mo').count():break
            q=g.locator('#mo .go:not([disabled])')
            if q.count():q.first.click()
            else:print('dialog',g.inner_text('#mo')[:80].replace('\n',' | '));g.locator('#mo button:not([disabled])').first.click()
            g.wait_for_timeout(20)
    def muat(js,seed=awal):
        g.evaluate('([k,s,js])=>{const G=JSON.parse(s);new Function("G",js)(G);const t=JSON.stringify(G);localStorage[k]=t;window.name=t}',[K,seed,js]);g.reload();g.wait_for_timeout(150)
        (g.click('[data-a=cont]'),alur.ke_divisi(g));g.wait_for_timeout(80)
    KJ='G.ow.tg={k:"lok",t:"x",h:1,u:1,d:1,m:G.mus,ok:0};delete G.kj;'
    def pekan(n):
        for _ in range(n):
            ok();g.wait_for_timeout(120);ok();g.click('.rl [data-v=home]')
            alur.ke_pusat(g);q=g.locator('[data-a=pekan]')
            if not q.count():break
            q.first.click()
        ok()
    # 1. klub amatir bebas ikut semua kelas walau kuat; klub MDL hanya kelas kampus saat peringkatnya jatuh; klub MPL tidak ada
    B={"Warkop","Piala RT","Pos Ronda","Konter","Pasar Malam","Warnet","Kafe Senja","Karang Taruna","Sablon","17-an","Ngabuburit"}
    for nm,js in(('amatir',''),('amatir kuat','G.pl.forEach(p=>["mek","mak","lan","tf","kon"].forEach(k=>p[k]+=16));'),('MDL jatuh','G.tier=1;G.poin=0;'),('MDL atas','G.tier=1;G.poin=900;'),('MPL','G.tier=2;G.poin=0;')):
        ada=set()
        for ul in range(5):
            muat(KJ+js+f'G.uang=500;G.lok=[];G.rmr=[];G.dn={{micc:1,mdl:1,mpl:1}};G.wk={1+ul*4}')
            for _ in range(3):
                pekan(1);ok();ok();ada|={t['s'] for t in G()['lok']}
        kecil=ada&B;salah=(not kecil) if nm[0]=='a' else bool(kecil) if nm=='MDL jatuh' else bool(ada)
        print(nm,'muncul',sorted(ada),'SALAH' if salah else 'sesuai')
    muat(KJ+'G.poin=300;');assert G().get('poin')==0;g.click('.rl [data-v=liga]');g.click('[data-a=lv][data-v=r]');g.wait_for_timeout(100);g.screenshot(path=f'{O}/peringkat.png')
    # 2. pemain dilepas ke klub lain, tanpa cadangan
    L='const p=G.pl.find(p=>p.id===G.line[3]);p.val=9;G.kj={i:"rvl",p:p.id,x:"Klub Uji"};G.lok=[{n:"Piala RT 05",s:"Piala RT",N:4,fee:0,p1:.5,p2:.1,lo:30,hi:38,ic:"rumah",xt:"mi"}];G.uang=5;G.main=0;'
    muat(KJ+L);g.wait_for_timeout(150);g.screenshot(path=f'{O}/tawar.png');g.click('#mo button:has-text("Lepas")');g.wait_for_timeout(120);print('sesudah lepas:',g.inner_text('#mo p')[:140]);ok()
    x=G();assert x['line'][3] is None and len(x['pl'])==4
    g.wait_for_timeout(80);g.screenshot(path=f'{O}/kosong.png')
    g.click('[data-a=lokal]');print('ikut lokal:',g.inner_text('#mo p'));g.screenshot(path=f'{O}/tolak.png');g.click('#mo .go');g.wait_for_timeout(80);g.screenshot(path=f'{O}/cari.png')
    lubang=G()
    s0=__import__('json').dumps(lubang)
    # semua layar tetap terbuka dengan 4 pemain, juga dengan 0 pemain
    for nm,js in(('4 pemain',''),('0 pemain','G.pl=[];G.line=[null,null,null,null,null];G.lok=[];')):
        muat(KJ+js,s0)
        for t in('home','roster','liga','menu'):
            g.click(f'.rl [data-v={t}]')
            for i in range(g.locator('.tabs.seg [data-a=sub]').count()):g.locator('.tabs.seg [data-a=sub]').nth(i).click();ok()
        g.click('.rl [data-v=home]')
        for t in('ist','mek','retri'):
            q=g.locator(f'.tr [data-a=train][data-v={t}]:not([disabled])' if t!='retri' else '[data-a=retri]')
            if q.count():
                q.click();
                if t=='retri' and g.locator('#mo').count():g.reload();(g.click('[data-a=cont]'),alur.ke_divisi(g))
        print(nm,'semua layar terbuka, error',e[:1])
    # 3. pemain darurat datang pekan depan
    muat(KJ,s0);g.click('[data-a=drt]');ok();assert G()['line'][3] is None;pekan(1);x=G();n=next(y for y in x['pl'] if y['id']==x['line'][3]);print('darurat:',n['n'],'role',n['role'],'mek',n['mek']);assert n['role']==3
    # 4. cadangan beda role
    muat(KJ+'const c=JSON.parse(JSON.stringify(G.pl[0]));c.id=777;c.n="Cadangan Uji";c.role=1;G.pl.push(c)',s0)
    g.click('.rl [data-v=roster]');g.click('[data-a=sel][data-v="777"]');g.screenshot(path=f'{O}/isi.png');g.click('[data-a=isik]');assert G()['line'][3]==777;g.screenshot(path=f'{O}/luar.png')
    # tim dengan pemain luar role bisa bertanding sampai selesai
    g.click('.rl [data-v=home]');g.click('[data-a=lokal]');ok();n=0
    while G().get('cup') and not G()['cup'].get('end') and n<6:g.click('.rl [data-v=match]');g.click('[data-a=sim]');ok();n+=1
    print('lokal dengan pemain luar role: match',n,'error',e[:1])
    # beli pengganti: posisi terisi sendiri
    muat(KJ+'G.uang=50;const c=JSON.parse(JSON.stringify(G.pl[0]));c.id=778;c.n="Ganti";c.role=3;c.kb="";c.age=20;c.nb=0;G.mk.unshift(c)',s0)
    g.click('[data-a=cari]');g.click('[data-a=sel][data-v="778"]');g.click('[data-a=buy]')
    for _ in range(6):
        if g.locator('.nfr [data-ok]:not([disabled])').count():g.click('.nfr [data-ok]')
    x=G();print('nego dikirim:',[(n['p']['id'],n['st']) for n in x['tf']]);ok();assert x['tf'] and not any(y['id']==778 for y in x['pl'])
    muat('delete G.kj;const n=G.tf[0];n.st="d";n.d=2;n.g=n.p.gaji;n.w=(G.mus-1)*24+Math.floor(G.wk)+1;',__import__("json").dumps(x));pekan(1);x=G();print('terisi setelah tanggal bergabung:',x['line'][3]==778);assert x['line'][3]==778
    # 5. kompetisi resmi dengan lubang: diskualifikasi
    muat(KJ+'G.reg.micc=1;G.lok=[];G.wk=7;G.rep=20;G.fans=1000;',s0);a=G();g.wait_for_timeout(80)
    q=g.locator('.rs1 [data-a=mulai]');print('tombol mulai',q.count(),'pekan',a['wk'])
    if q.count():
        q.click();g.wait_for_timeout(60);g.screenshot(path=f'{O}/resmi.png');g.click('#mo button:has-text("Mundur")');ok();x=G();print('mundur: rep',a['rep'],x['rep'],'fans',a['fans'],x['fans'],'percaya',a['ow']['py'],x['ow']['py'],'cup',x.get('cup') and x['cup'].get('id'),'|',x['news'][0]);assert x['dn'].get('micc');pekan(2)
    # 6. slot pengganti
    muat(KJ+'G.kj={i:"sub",x:"ni"};G.wk=G.mus%2?3:12;');g.wait_for_timeout(150);g.screenshot(path=f'{O}/slot.png');g.click('#mo button:has-text("Terima")');ok();print('tiket ni',G()['tix'])
    # 7. akhir musim: semua kontrak habis
    muat(KJ+'G.wk=24;G.dn={micc:1};G.pl.forEach(p=>p.kt=1);G.lok=[];');g.click('[data-a=pekan]');g.wait_for_timeout(150);g.screenshot(path=f'{O}/musim.png');print('musim baru:',g.inner_text('#mo p')[:200] if g.locator('#mo p').count() else '-');ok();ok();x=G();print('line',x['line'],'pemain',len(x['pl']));g.click('.rl [data-v=home]');ok();g.screenshot(path=f'{O}/habis.png')
    if g.locator('[data-a=drt]').count():g.locator('[data-a=drt]').first.click();ok();pekan(1);print('sesudah darurat',len(G()['pl']),None not in G()['line'])
    print('error',e)
