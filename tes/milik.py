"""Uji klub sendiri: peran, target tiga tingkat, investor, bagi hasil, beli balik, bangkrut, jual klub, dan ambil alih sebagai manajer. pakai: python3 tes/milik.py <folder>"""
from playwright.sync_api import sync_playwright as P
import os,sys
sys.path.insert(0,os.path.abspath('tes'));import alur
O=sys.argv[1];os.makedirs(O,exist_ok=True);U='file://'+os.path.abspath('game/index.html');K='esports-empire-1'
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':915,'height':412},device_scale_factor=1.5);e=[];g.on('pageerror',lambda x:e.append(x.stack[:300]));g.set_default_timeout(9000);g.goto(U)
    SV=lambda:g.evaluate(f'()=>JSON.parse(localStorage["{K}"])');f=lambda n:(g.wait_for_timeout(250),g.screenshot(path=f'{O}/m_{n}.png'));J=lambda t:g.inner_text('#mo h2') if g.locator('#mo').count() else None
    def ubah(js):g.evaluate(f'()=>{{const G=JSON.parse(localStorage["{K}"]);{js};localStorage["{K}"]=JSON.stringify(G)}}');g.reload();g.click('[data-a=cont]')
    def bersih():
        for _ in range(8):
            if not g.locator('#mo').count():break
            g.locator('#mo button').last.click();g.wait_for_timeout(60)
    def klub():
        if g.locator('.rl [data-v=pusat]').count():g.click('.rl [data-v=pusat]')
        g.click('[data-a=sub2][data-v=pemilik]')
    pekan=lambda:(g.click('.rl [data-v=pusat]') if g.locator('.rl [data-v=pusat]').count() else 0,g.click('[data-a=pekan]'))
    for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(q)
    pekan();print('1 target:',J(0),[x.inner_text() for x in g.locator('#mo button').all()]);f('target');g.locator('#mo button',has_text='Berani').click();bersih();print('  dipilih',SV()['ow']['tg'],'peran pemilik',SV()['pm'])
    ubah('delete G.kj;G.uang=50');klub();f('klub');g.click('[data-a=vcr]');f('tawaran');g.locator('[data-a=vtr]').first.click();f('terima');g.locator('#mo button',has_text='Terima').click();s=SV();print('2 investor',s['vst'],'kas',s['uang'])
    ubah('delete G.kj;G.wk=3;G.vm=0;G.kx=99');u=SV()['uang'];pekan();s=SV();print('3 bagi hasil',s['vst'],[k for k in s['kas'][:14] if 'nvestor' in k[0] or 'Iuran' in k[0] or 'Merch' in k[0]]);bersih()
    klub();f('klub2');g.click('[data-a=vbl]');f('balik');g.locator('#mo button').last.click();print('4 beli balik',SV()['vst'])
    # bangkrut
    ubah('delete G.kj;G.nung=6;G.uang=0;G.wk=5;G.tier=1;G.ow.tg??={k:"po",t:"x",h:1,u:1,d:1,m:1,ok:0};G.free=1;G.cup=null');pekan();n=0
    while J(0) and 'bangkrut' not in J(0) and n<5:bersih();pekan();n+=1
    print('5 bangkrut:',J(0),[x.inner_text() for x in g.locator('#mo button').all()],SV().get('kj'));f('bangkrut');g.locator('#mo button',has_text='Pinjam bank').click();s=SV();print('  sesudah pinjam kas',s['uang'],'utang',s.get('ut'),'nung',s['nung']);bersih()
    ubah('G.kj={i:"jual"};G.rep=30;G.uang=40');pekan() if not g.locator('#mo').count() else 0;print('6 jual:',J(0));f('jual');g.locator('#mo button',has_text='Jual klub').click();g.wait_for_timeout(200);print('  yakin',J(0));g.locator('#mo button').last.click();f('cari');g.locator('[data-a=ambil]').first.click();g.wait_for_timeout(200);s=SV();print('7 klub baru',s['name'],'pm',s['pm'],s['ow'],'kas',s['uang'],s['lalu']);bersih();klub();f('manajer');print('  halaman',g.inner_text('.of')[:90].replace('\n',' | '))
    # simpanan lama tanpa tanda peran
    ubah('delete G.pm;G.name="Tim Lama"');klub();print('8 simpanan lama jadi pemilik:',SV().get('pm'),'pendiri' in g.inner_text('.of'));print('galat',e)
