"""Uji gear, ruangan, sponsor, dan simpanan lama. pakai: gear.py folder [html lama]"""
from playwright.sync_api import sync_playwright as P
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
    print('kursi Rare terkunci tanpa ruangan',(g.click('[data-a=gs][data-v=kr]'),g.locator('[data-a=beli][data-v="63"]').is_disabled())[1]);f('g2')
    ubah('G.inv.forEach(x=>x.c=20)');menu('gear');f('g3');u=SV()['uang'];g.click('.gxh [data-a=serv]');print('servis',[x['c'] for x in SV()['inv']],'biaya',round(u-SV()['uang'],3))
    g.click('[data-a=lepasg]');g.click('[data-a=gv][data-v=g]');f('g4');g.click('[data-a=jualg]');g.click('#mo .go');print('sisa barang',len(SV()['inv']))
    g.click('[data-a=gv][data-v=t]');g.click('[data-a=paket][data-v="74"]');f('g5');g.click('[data-a=gt][data-v=dm]');g.click('[data-a=beli][data-v="88"]');f('g6')
    menu('fasilitas');g.click('[data-a=fac][data-v=lat]');g.click('[data-a=fac][data-v=man]');f('ruang');print('ruangan',SV()['rm'])
    menu('sponsor');f('s1');g.click('[data-a=spon]:not([disabled])');f('s2');g.click('#mo .go');print('proposal',SV()['pro'])
    ubah('G.pro=[{id:"52",w:1,ren:1}];G.rep=130;G.wk=3;delete G.kj');g.click('[data-a=pekan]');f('s3');print(g.inner_text('#mo h2'));g.click('#mo .go');g.wait_for_timeout(200);print(g.inner_text('#mo p'));g.click('#mo .go')
    ubah('G.sps.push({id:"36",k:1,kt:2,sat:60},{id:"55",k:1,kt:2,sat:80},{id:"21",k:1,kt:1,sat:30},{id:"30",k:1,kt:2,sat:60})');menu('sponsor');f('s4');g.click('[data-a=spd]');f('s5');g.click('#mo .go');menu('klub');f('klub')
    G=SV();print('headset sponsor dipakai',sum(1 for x in G['inv'] if x['n']==48 and x['p'] in G['line'] and x['sp']))
    # peluang per reputasi
    ubah('G.sps=[];G.pro=[]');menu('sponsor');print('error',e)
    if len(sys.argv)>2:
        h=b.new_page();h.goto('file://'+sys.argv[2])
        for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):h.click(q)
        d=h.evaluate(f'()=>{{const G=JSON.parse(localStorage["{K}"]);G.sp=1;G.fac.lat=3;return JSON.stringify(G)}}');g.evaluate(f'd=>localStorage["{K}"]=d',d);g.reload();g.click('[data-a=cont]');menu('sponsor');g.click('.rl [data-v=home]');G=SV();print('simpanan lama',G['sps'],G['rm'],'error',e)
    b.close()
