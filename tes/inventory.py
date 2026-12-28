"""Uji halaman Inventory: semua barang muncul, saringan, pasang, lepas, servis, jual, skin, recall. pakai: python3 tes/inventory.py <folder>"""
from playwright.sync_api import sync_playwright as P
import os,sys,json
sys.path.insert(0,os.path.abspath('tes'));import alur
O=sys.argv[1];U='file://'+os.path.abspath('game/index.html');K='esports-empire-1'
with P() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']);E=[]
    for W,H in((915,412),(740,340)):
        g=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1.5);g.on('pageerror',lambda x:E.append(str(x)[:300]));g.set_default_timeout(9000);g.goto(U);SV=lambda:g.evaluate(f'()=>JSON.parse(localStorage["{K}"])')
        def ubah(js):g.evaluate(f'()=>{{const G=JSON.parse(localStorage["{K}"]);{js};localStorage["{K}"]=JSON.stringify(G)}}');g.reload();g.click('[data-a=cont]')
        def buka():
            g.click('.rl [data-v=klub]') if g.locator('.rl [data-v=klub]').count() else 0;g.click('.tabs [data-a=sub][data-v=inv]');g.wait_for_timeout(900)
        for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(q)
        g.evaluate('()=>{for(const k of["ee_beli","ee_pakai"])localStorage.removeItem(k)}');g.reload();g.click('[data-a=cont]');buka();kosong=g.locator('.ivg button').count();g.screenshot(path=f'{O}/i{W}_kosong.png')
        g.evaluate('()=>{localStorage.ee_beli=JSON.stringify({moba:1,royale:1,rc1:1,rc4:1,rc6:1,sorot:1,kustom:1,iklan:1})}')
        ubah('delete G.kj;G.uang=500;G.net=0;let u=1;const P=G.pl;G.inv=[[1,100,P[0].id],[5,60,P[1].id],[9,0,0],[14,88,0],[18,100,0],[22,35,P[2].id],[27,100,0],[31,72,0],[36,100,0],[40,95,P[3].id],[45,100,0],[50,100,0],[55,100,0],[60,64,0]].map(([n,c,p])=>({u:u++,n,c,p}))');buka()
        T=SV();n=g.locator('.ivg button').count();print(W,'kosong',kosong,'kotak',n,'kategori',[x.inner_text().replace('\n',' ') for x in g.locator('.ivk button').all()]);g.screenshot(path=f'{O}/i{W}_semua.png')
        g.click('[data-a=ivs][data-v=g4]');g.screenshot(path=f'{O}/i{W}_detail.png');g.click('[data-a=ivg]');g.screenshot(path=f'{O}/i{W}_pasang.png');g.locator('.ivm button').nth(4).click();o=[x for x in SV()['inv'] if x['u']==4][0];print('  pasang',bool(o['p']));g.click('[data-a=ivs][data-v=g4]');g.click('.ivd [data-a=lepasg]');print('  lepas',not [x for x in SV()['inv'] if x['u']==4][0]['p'])
        g.click('[data-a=ivs][data-v=g3]');g.click('.ivd [data-a=serv]');print('  servis',[x for x in SV()['inv'] if x['u']==3][0]['c']);g.click('[data-a=ivs][data-v=g5]');k=SV()['uang'];g.click('.ivd [data-a=jualg]');g.locator('#mo .go').click();print('  jual',len(SV()['inv']),SV()['uang']>k)
        g.click('[data-a=ivk][data-v=rc]');g.wait_for_timeout(700);g.click('[data-a=ivs][data-v=r4]');g.click('.ivd .go');g.wait_for_timeout(500);print('  recall dipakai',g.evaluate('()=>localStorage.ee_pakai'));g.screenshot(path=f'{O}/i{W}_recall.png');g.click('[data-a=ivk][data-v=skin]');g.click('[data-a=ivs][data-v=smoba]');g.click('.ivd button');print('  skin dilepas',g.evaluate('()=>localStorage.ee_pakai'));g.screenshot(path=f'{O}/i{W}_skin.png')
        print('  teks kepotong',g.evaluate('()=>[...document.querySelectorAll(".ivk button,.ivd h3,.ivd button")].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent)'));g.close()
    print('galat',E)
