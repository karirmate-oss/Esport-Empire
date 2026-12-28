"""Uji halaman akun dan karier yang ikut akun, memakai server lokal. pakai: python3 tes/akun.py <folder> [http://127.0.0.1:8799]"""
from playwright.sync_api import sync_playwright as P
import os,sys,random
sys.path.insert(0,os.path.abspath('tes'));import alur
O=sys.argv[1];SV=sys.argv[2] if len(sys.argv)>2 else 'http://127.0.0.1:8799';U='file://'+os.path.abspath('game/index.html')+'?server='+SV;K='esports-empire-1';N='Uji_%05d'%random.randint(0,99999);sl=0
def cek(n,ok,x=''):
    global sl;sl+=not ok;print('OK   ' if ok else 'SALAH',n,x,flush=True)
with P() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files','--no-proxy-server']);E=[]
    def hp(w=915,h=412):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1.5);g=c.new_page();g.on('pageerror',lambda x:E.append(str(x)[:300]));g.set_default_timeout(12000);g.goto(U);return g
    isi=lambda g,**k:[g.fill(f'[data-ak={a}]',v) for a,v in k.items()];gal=lambda g:g.locator('.mskg').first.inner_text();f=lambda g,n:g.screenshot(path=f'{O}/a_{n}.png')
    def kirim(g,t=2600,enter=0):(g.press('[data-ak=p]','Enter') if enter else g.click('[data-kirim]'));g.wait_for_timeout(t)
    A=lambda g:g.evaluate('()=>JSON.parse(localStorage.ee_akun||"null")');nm=lambda g:g.evaluate(f'()=>JSON.parse(localStorage["{K}"]||"null")?.name')
    g=hp();cek('wajib masuk dulu',g.locator('.mskb').count()==1 and not g.locator('[data-a=new]').count());f(g,'masuk')
    g.click('[data-a=akm][data-v=daftar]');isi(g,n='ab',p='rahasia12',p2='rahasia12');kirim(g,200);cek('username pendek',"4 sampai" in gal(g),gal(g))
    isi(g,n=N,p='pendek',p2='pendek');kirim(g,200);cek('password pendek','8' in gal(g));isi(g,p='rahasia-12',p2='rahasia-13');kirim(g,200);cek('password beda','belum sama' in gal(g));f(g,'daftar');isi(g,p2='rahasia-12');kirim(g)
    kode=g.inner_text('.mskk');cek('kode pemulihan tampil',len(kode)==19,kode[:4]+'...');f(g,'kode');g.locator('#mo button',has_text='Sudah').click();g.wait_for_timeout(1500);cek('masuk ke judul',g.locator('[data-a=new]').count()==1);f(g,'judul');cek('password tidak tersimpan di HP','rahasia' not in g.evaluate('()=>JSON.stringify({...localStorage})'))
    for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(q)
    g.evaluate('()=>{localStorage.ee_beli=JSON.stringify({moba:1,rc3:1})}');sk=lambda x:(x.evaluate('()=>Akun._uji.sinkron()'),x.wait_for_timeout(700));sk(g);cek('karier terkirim',A(g)['ver']>=2,A(g)['ver'])
    # HP kedua
    h=hp(740,340);isi(h,n=N.lower(),p='salah-besar');kirim(h,enter=1);cek('password salah ditolak','salah' in gal(h));f(h,'masuk_kecil');isi(h,p='rahasia-12');kirim(h,3500);cek('HP kedua dapat karier',nm(h)==nm(g),nm(h));cek('pembelian ikut',h.evaluate('()=>localStorage.ee_beli')=='{"moba":1,"rc3":1}');cek('tombol lanjutkan ada',h.locator('[data-a=cont]').count()==1)
    ub=lambda x,u:x.evaluate(f'()=>{{const G=JSON.parse(localStorage["{K}"]);{u};localStorage["{K}"]=JSON.stringify(G)}}')
    ub(h,'G.mus=5');sk(h);ub(g,'G.mus=2');g.evaluate('()=>{Akun._uji.sinkron(1)}');g.wait_for_timeout(900);cek('bentrok ditanya',g.locator('#mo h2').inner_text()=='Ada dua karier');f(g,'bentrok');g.locator('#mo button',has_text='akun').click();g.wait_for_timeout(2500);cek('pilih karier akun',g.evaluate(f'()=>JSON.parse(localStorage["{K}"]).mus')==5)
    # tanpa internet tetap main, lalu tersambung lagi
    g.context.set_offline(True);g.evaluate('()=>0');g.click('[data-a=cont]');cek('main tanpa internet',g.locator('.sh').count()==1);v=A(g)['ver'];ub(g,'G.mus=6');sk(g);cek('belum terkirim',A(g)['ver']==v);g.context.set_offline(False);g.wait_for_timeout(1500);sk(g);cek('terkirim saat online lagi',A(g)['ver']>v)
    # akun saya
    g.goto(U);g.wait_for_timeout(1200);g.click('.mski');f(g,'saya');g.click('[data-a=akgp]');[g.fill(f'#mo [data-f={a}]',v) for a,v in(('l','rahasia-12'),('p','baru-1234'),('q','baru-1234'))];f(g,'ganti');g.click('#mo [data-ok]');g.wait_for_timeout(3000);cek('ganti password',not g.locator('#mo').count(),g.locator('.mskg').inner_text())
    sk(h);cek('HP lain harus masuk lagi',A(h)['t']=='');h.goto(U);h.wait_for_timeout(600);cek('HP lain di halaman masuk, karier aman',h.locator('.mskb').count()==1 and nm(h) is not None);h.click('[data-a=akm][data-v=pulih]');isi(h,n=N,kode=kode.lower(),p='pulih-9999',p2='pulih-9999');f(h,'pulih');kirim(h);cek('pulih lewat kode',h.locator('.mskk').count()==1);h.locator('#mo button',has_text='Sudah').click();h.wait_for_timeout(2500);[h.locator('#mo button').last.click(),h.wait_for_timeout(1500)] if h.locator('#mo').count() else 0;cek('karier kembali',nm(h) is not None)
    # keluar lalu masuk lagi
    h.click('.mski');h.click('[data-a=akkl]');h.locator('#mo .go').click();h.wait_for_timeout(2500);cek('keluar membersihkan HP',nm(h) is None and A(h) is None);isi(h,n=N,p='pulih-9999');kirim(h,3500);cek('masuk lagi, karier ada',nm(h) is not None)
    h.click('.mski');h.click('[data-a=akhp]');h.fill('#mo [data-f=p]','salah');h.click('#mo [data-ok]');h.wait_for_timeout(1800);cek('hapus butuh password benar',h.locator('#mo .mskg').inner_text()=='Password salah.');h.fill('#mo [data-f=p]','pulih-9999');h.click('#mo [data-ok]');h.wait_for_timeout(3000);cek('akun terhapus',A(h) is None and h.locator('.mskb').count()==1);isi(h,n=N,p='pulih-9999');kirim(h);cek('tidak bisa masuk lagi','salah' in gal(h))
    # tanpa parameter server (layar uji biasa) tidak wajib masuk
    j=b.new_page();j.goto(U.split('?')[0]);cek('layar uji tidak terganggu',j.locator('[data-a=new]').count()==1);print('galat',E,'| jumlah salah',sl)
sys.exit(sl>0)
