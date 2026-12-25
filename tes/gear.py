"""Uji gear, ruangan, sponsor, dan simpanan lama. pakai: gear.py folder [html lama]"""
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
import os,sys
O=sys.argv[1];os.makedirs(O,exist_ok=True);U='file://'+os.path.abspath('game/index.html');K='esports-empire-1'
CK='''()=>[...document.querySelectorAll('#mg *')].filter(x=>{if(x.closest('svg,.sc2')||!x.offsetWidth||![...x.childNodes].some(t=>t.nodeType===3&&t.data.trim()))return 0;const r=x.getBoundingClientRect(),q=x.closest('button,.bxx,.sps1')?.getBoundingClientRect();return r.bottom>421||r.right>807||q&&(r.right>q.right+1||r.bottom>q.bottom+1||r.top<q.top-1)}).map(x=>x.textContent.slice(0,26)).slice(0,6)'''
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':806,'height':420},device_scale_factor=2);e=[];g.on('pageerror',lambda x:e.append(x.stack[:300]));g.goto(U);SV=lambda:g.evaluate(f'()=>JSON.parse(localStorage["{K}"])')
    def f(n):g.wait_for_timeout(200);g.screenshot(path=f'{O}/{n}.png');print(n,'lewat tepi:',g.evaluate(CK))
    def ubah(js):g.evaluate(f'()=>{{const G=JSON.parse(localStorage["{K}"]);{js};localStorage["{K}"]=JSON.stringify(G)}}');g.reload();g.click('[data-a=cont]')
    menu=lambda v:(g.click('.rl [data-v=menu]'),g.click(f'[data-a=sub][data-v={v}]'))
    for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(q)
    menu('gear');f('g1');ubah('G.uang=400;G.rep=35;G.fans=9000');menu('gear')
    g.click('[data-a=beli][data-v="3"]');g.click('[data-a=gs][data-v=hs]');g.click('[data-a=beli][data-v="44"]');G=SV();print('beli dan pakai',[(x['n'],x['p']==G['pl'][0]['id'] or x['p']) for x in G['inv']],'kas',G['uang'])
    print('kursi Rare terkunci di level 1',(g.click('[data-a=gs][data-v=kr]'),g.locator('[data-a=beli][data-v="63"]').is_disabled())[1]);f('g2')
    ubah('G.inv.forEach(x=>x.c=20)');menu('gear');f('g3');u=SV()['uang'];g.click('.gxh [data-a=serv]');print('servis',[x['c'] for x in SV()['inv']],'biaya',round(u-SV()['uang'],3))
    g.click('[data-a=lepasg]');g.click('[data-a=gv][data-v=g]');f('g4');g.click('[data-a=jualg]');g.click('#mo .go');print('sisa barang',len(SV()['inv']))
    # katalog: 79 item, gambar sesuai ID, tidak ada yang hilang atau kembar
    lihat=[]
    g.click('[data-a=gv][data-v=p]')
    for q in('hp','hs','cl','kr','mj'):
        g.click(f'[data-a=gs][data-v={q}]');g.evaluate('()=>document.querySelectorAll(".gxl img").forEach(i=>i.loading="eager")');g.wait_for_timeout(400);lihat+=g.evaluate('()=>[...document.querySelectorAll(".gxl .gxi")].map(x=>[x.querySelector("b").textContent,x.querySelector("img").getAttribute("src"),x.querySelector("img").naturalWidth])')
    g.click('[data-a=gv][data-v=t]');f('g5a');g.evaluate('()=>document.querySelectorAll(".gxl img").forEach(i=>i.loading="eager")');g.wait_for_timeout(400);lihat+=g.evaluate('()=>[...document.querySelectorAll(".gxl .gxi")].map(x=>[x.querySelector("b").textContent,x.querySelector("img").getAttribute("src"),x.querySelector("img").naturalWidth])')
    D=g.evaluate('()=>DB.gear.map(x=>[x[2],`aset/gear_${String(x[0]).padStart(3,"0")}.png`])')
    import hashlib;H={hashlib.md5(open('game/aset/'+a,'rb').read()).hexdigest() for a in os.listdir('game/aset')}
    print('KATALOG',len(lihat),'item tampil, cocok ID',[x[:2] for x in lihat]==D,'gambar termuat',all(x[2]>0 for x in lihat),'| berkas',len(os.listdir('game/aset')),'unik',len(H))
    g.click('[data-a=paket][data-v="74"]');f('g5')
    menu('fasilitas');f('ruang1');n=0
    while g.locator('[data-a=fac]:not([disabled])').count():g.click('[data-a=fac]');n+=1
    f('ruang5');print('RUANG upgrade',n,'kali, level',SV()['rl'],'kas',round(SV()['uang'],1),'tombol ruangan',g.locator('[data-a=fac]').count());menu('gear');g.click('[data-a=gv][data-v=p]');g.click('[data-a=gs][data-v=kr]');print('kursi Legendary terbuka',g.locator('[data-a=beli][data-v="65"]').is_enabled());g.click('[data-a=beli][data-v="65"]');f('g7');g.reload();g.click('[data-a=cont]');print('sesudah dimuat ulang: level',SV()['rl'],'kursi dipakai',any(x['n']==65 and x['p'] for x in SV()['inv']))
    menu('sponsor');f('s1');g.click('[data-a=spon]:not([disabled]) >> nth=0');g.click('[data-a=sponA]');f('s2');print('proposal terkirim',len(SV()['pro']))
    ubah('G.pro=[{id:"52",w:1,ren:1}];G.rep=130;G.wk=3;delete G.kj');g.click('[data-a=pekan]');f('s3');print(g.inner_text('#mo h2'));g.click('#mo .go');g.wait_for_timeout(200)
    while g.locator('#mo').count():g.click('#mo .go');g.wait_for_timeout(60)
    menu('sponsor');g.click('[data-a=st1][data-v="0"]');f('s3b');g.click('[data-a=twt] >> nth=0');g.click('#mo .go');print('sponsor aktif',[x['id'] for x in SV()['sps']])
    ubah('G.sps.push({id:"36",k:1,kt:2,sat:60},{id:"55",k:1,kt:2,sat:80},{id:"21",k:1,kt:1,sat:30},{id:"30",k:1,kt:2,sat:60})');menu('sponsor');f('s4');g.click('[data-a=spd]');f('s5');g.click('#mo .go');menu('klub');f('klub')
    G=SV();print('headset sponsor dipakai',sum(1 for x in G['inv'] if x['n']==48 and x['p'] in G['line'] and x['sp']))
    # peluang per reputasi
    ubah('G.sps=[];G.pro=[]');menu('sponsor');print('error',e)
    if len(sys.argv)>2:
        def pindah(html,js):
            h=b.new_page();h.goto('file://'+html)
            for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):h.click(q)
            d=h.evaluate(f'()=>{{const G=JSON.parse(localStorage["{K}"]);{js};return JSON.stringify(G)}}');u=__import__('json').loads(d);h.close();g.evaluate(f'd=>localStorage["{K}"]=d',d);g.reload();g.click('[data-a=cont]');menu('fasilitas');menu('gear');g.click('.rl [data-v=home]');G=SV();return u,G
        u,G=pindah(sys.argv[2],'G.uang=10;G.rm={lat:2,str:1,dor:1,fit:0,kon:2,man:0};G.inv=[{u:1,n:15,c:80,p:G.pl[0].id},{u:2,n:88,c:100,p:0},{u:3,n:84,c:50,p:0}]')
        print('SIMPANAN 0.1.16: level',G['rl'],'kas',u['uang'],'->',G['uang'],'(harusnya 10+25+20+150+0.7+8=213.7)','barang',[x['n'] for x in G['inv']],'pemain sama',[p['n'] for p in u['pl']]==[p['n'] for p in G['pl']],'rm' in G,'error',e)
        g.reload();g.click('[data-a=cont]');g.click('.rl [data-v=home]');print('tidak diganti dua kali',SV()['uang']==G['uang'])
        u,G=pindah(sys.argv[3],'G.uang=10;G.sp=1;G.fac={gh:3,lat:3,kon:1}');print('SIMPANAN 0.1.13: level',G['rl'],'kas',G['uang'],'(harusnya 70)','sponsor',G['sps'],'error',e)
    b.close()
