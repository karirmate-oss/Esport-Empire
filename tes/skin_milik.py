"""Efek skin match hanya untuk pembelinya. Menghitung semua gambar skin yang benar-benar digambar di layar.
pakai: python3 tes/skin_milik.py [moba|royale]"""
import sys,os
src=open('tes/kill_layar.py').read().split('with P() as p:')[0].replace('O=sys.argv[1]','O="/tmp/skt"');exec(src)
HOOK='''(()=>{window.N={spr:0,peta:0,aj:{}};const d=CanvasRenderingContext2D.prototype.drawImage,cek=m=>m.__s??=/\\/(m|b)\\/fx\\d\\.webp/.test(m.src||'')?1:/arena_neon|_x\\//.test(m.src||'')?2:0;
CanvasRenderingContext2D.prototype.drawImage=function(m,...a){const k=cek(m);if(k===1||m.__sk)N.spr++;if(k===2)N.peta++;if(k===1&&this.canvas&&!this.canvas.isConnected)this.canvas.__sk=1;return d.call(this,m,...a)}})()'''
WR='''()=>{const o=Ciri.lukis;Ciri.lukis=(c,f,q,gy,...a)=>{if(gy){const k=f.o.s?'musuh':'kita';N.aj[k]=(N.aj[k]||0)+1}return o(c,f,q,gy,...a)}}'''
WRA='''()=>{const me=BrUI._g().W.findIndex(w=>w.me),h=w=>{if(w<0)return;const k=w===me?'kita':'musuh';N.aj[k]=(N.aj[k]||0)+1},a=ALN.tambah,b=ALN.asap,c=ALN.api;ALN.tambah=e=>{h(e.w);a(e)};ALN.asap=(...x)=>{h(x[8]);b(...x)};ALN.api=(...x)=>{h(x[8]);c(...x)}}'''
NOL='()=>{N.spr=0;N.peta=0;N.aj={}}'
KASUS=[('belum beli',{},{}),('beli Moba saja',{'moba':1},{}),('beli Royale saja',{'royale':1},{}),('beli dua, dilepas',{'moba':1,'royale':1},{'moba':0,'royale':0}),('Elite',{'moba':1,'royale':1,'elite':1},{}),('Premium',{'arsip':1,'kustom':1,'iklan':1,'premium':1},{})]
import json
with P() as p:
    b=p.chromium.launch();salah=0
    class B:
        def __init__(s,bl,pk):s.bl,s.pk=bl,pk
        def new_page(s,**k):
            c=b.new_context(**k);g=c.new_page();g.set_default_timeout(9000 if sys.argv[1]=='moba' else 30000);g.add_init_script(HOOK);g.add_init_script(f"localStorage.ee_beli={json.dumps(json.dumps(s.bl))};localStorage.ee_pakai={json.dumps(json.dumps(s.pk))}");return g
    def main(g,n):
        for _ in range(n):
            if g.locator('#kpz:not([hidden]) button').count():g.locator('#kpz button').first.click()
            g.wait_for_timeout(200)
    # browser tes kadang memuat ulang sebelum simpanan sempat ditulis, jadi dicoba lagi
    def buka_(bl,pk):
        for n in range(5):
            try:return buka(B(bl,pk),915,411)
            except Exception:
                if n==4:raise
    def lapor(n,ok,z):
        global salah;salah+=not ok;print('OK  ' if ok else 'SALAH',n,z,flush=True)
    M=sys.argv[1]
    for n,bl,pk in KASUS[int(os.environ.get("A","0")):int(os.environ.get("Z","9"))]:
        pakai=bl.get(M)==1 and pk.get(M,1)==1
        if M=='moba':
            g,e=buka_(bl,pk);draft(g);g.evaluate(WR);g.evaluate(NOL);g.click('[data-s="4"]');main(g,40)
            for _ in range(30):
                if not pakai or g.evaluate('()=>N.aj.kita>40'):break
                main(g,10)
            z=g.evaluate('()=>N')
            lapor(n,(z['spr']>0 and z['peta']>0 and not z['aj'].get('musuh') and z['aj'].get('kita',0)>0) if pakai else z['spr']==z['peta']==0 and not z['aj'],z)
            if pakai and n=='Elite':
                # semua pemain sendiri disingkirkan: kalau masih ada gambar skin, berarti milik musuh
                g.evaluate('()=>{window.IV=setInterval(()=>{G_.H.forEach(h=>{if(!h.s){h.dead=60;h.hp=0}})},5)}');g.wait_for_timeout(2600);g.evaluate(NOL);main(g,40);z=g.evaluate('()=>N');lapor('  tinggal musuh di lapangan',z['spr']==0 and not z['aj'],z)
            lapor('  tanpa error',not e,e)
        else:
            g=B(bl,pk).new_page(viewport={'width':915,'height':411});e=[];g.on('pageerror',lambda x:e.append(str(x)[:300]));g.goto(U)
            for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
            g.click('.pkl.cb');g.click('[data-a=pbc]');g.click('[data-a=bmu]');g.wait_for_timeout(500);g.evaluate('()=>{const G=BrUI._g();for(let i=0;i<900&&!(G.W[0].st==="darat"&&G.t>110);i++)BR.step(G,.25)}');g.evaluate(WRA);g.evaluate(NOL);g.click('[data-b=sp8]');g.click('#b_ls [data-t="'+str(g.evaluate('()=>BrUI._g().W.findIndex(w=>w.me)'))+'"]')
            for _ in range(70):
                g.wait_for_timeout(300)
                if g.evaluate('()=>(N.aj.kita||0)>30||!!BrUI._g().W.find(w=>w.me).pos') or not pakai and _>25:break
            z=g.evaluate('()=>({...N,regu:BrUI._g().W.map(w=>w.fx?1:0).join(""),kita:BrUI._g().W.findIndex(w=>w.me)})')
            lapor(n,(z['peta']>0 and z['aj'].get('kita',0)>0 and not z['aj'].get('musuh') and z['regu'].index('1')==z['kita'] and z['regu'].count('1')==1) if pakai else z['spr']==z['peta']==0 and not z['aj'] and '1' not in z['regu'],z)
            if pakai and n=='Elite':
                g.evaluate('()=>{const G=BrUI._g(),w=G.W.find(w=>w.me);w.P.forEach(p=>{p.st="d";p.hp=0;p.td=G.t-200});w.pos=16;w.th=G.t-200;G.ef=G.ef.filter(e=>e.w!==w.i);G.tm=[]}');g.wait_for_timeout(1500);r=0;tb=0
                for _ in range(24):
                    x=g.evaluate('()=>{const G=BrUI._g(),w=G.W.filter(w=>!w.pos&&w.st==="darat").sort((a,b)=>b.tb-a.tb)[0];document.querySelector(`#b_ls [data-t="${w.i}"]`)?.click();return G.tm.length+G.ef.length}');tb+=x;g.evaluate(NOL) if _==2 else 0;g.wait_for_timeout(500)
                z=g.evaluate('()=>N');lapor('  tinggal musuh, tembakan dan lemparan dilihat dekat',z['spr']==0 and not z['aj'] and tb>0,{**z,'kejadian musuh':tb})
            lapor('  tanpa error',not e,e)
        g.context.close()
    print('jumlah salah',salah)
