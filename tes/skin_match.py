"""Gilir semua hero ke match asli dan paksa skill 1, 2, ultimate, dan recall keluar, lalu catat efek mana yang benar-benar digambar di tiap pihak.
skin 1: tim sendiri harus versi skin, musuh harus standar. skin 0: semua harus standar dan recall polos.
pakai: python3 tes/skin_match.py <folder> <detik> <skin 0|1|id skin> [berkas paket tambahan atau -] [nomor recall]"""
import sys,json,re,base64,cv2,numpy as np
O=sys.argv[1];DT=float(sys.argv[2]) if len(sys.argv)>2 else 80;ID={'0':'','1':'moba'}.get(sys.argv[3],sys.argv[3]);SKN=int(ID!='');PK=open(sys.argv[4]).read() if len(sys.argv)>4 and sys.argv[4]!='-' else '';RC=int(sys.argv[5]) if len(sys.argv)>5 else None
src=open('tes/kill_layar.py').read();i=src.index('\nwith P() as p:');exec(src[:i])
import time
def buka2(b,w,h,simpan,dpr=2):
    g=b.new_page(viewport={'width':w,'height':h});g.goto(U)
    for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(q)
    d=g.evaluate(f'()=>{{const G=JSON.parse(localStorage["{K}"]);G.wk=7;G.reg.micc=1;delete G.kj;G.tier=0;G.free=1;G.lok=[];delete G.dn.micc;return JSON.stringify(G)}}');g.close()
    g=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]));g.set_default_timeout(20000)
    g.add_init_script(f"localStorage['{K}']=localStorage['{K}']||{json.dumps(d)};"+''.join(f"localStorage[{json.dumps(k)}]={json.dumps(json.dumps(v))};" for k,v in simpan.items()));g.goto(U);g.evaluate(PASANG);g.click('[data-a=cont]');g.click('[data-a=mulai]');g.click('.rl [data-v=match]');g.click('[data-a=play]');return g,e
JS="""()=>{window.CT={};window.RV=new Set;window.RCL={};const o=Ciri.lukis;Ciri.lukis=(c,f,q,gy,...a)=>{const k=f.h+' '+(f.i+1)+' '+(f.o.s?'musuh':'sendiri')+' '+(gy||'standar');CT[k]=(CT[k]||0)+1;return o(c,f,q,gy,...a)};
const u=Ajian.recall;Ajian.recall=(c,h,...a)=>{RCL[h]=(RCL[h]||0)+1;RV.add(a[0]+" "+a[8]);return u(c,h,...a)};window.TB=0;const t=Ajian.tiba;Ajian.tiba=(...a)=>{TB++;return t(...a)}}"""
GILIR="""([A,B])=>{const S=[A,B],n=[0,0];for(const h of G_.H){const k=S[h.s][n[h.s]++];if(k==null)continue;h.id=k;h.hero=Sys.HR[k];h.dead=0;h.hp=h.max}}"""
PAKSA="""()=>{for(const h of G_.H){h.dead=0;h.hp=h.max;if(h.vx==null)continue;h._b1=-1;h._b2=-1;h._c=-1;if(!(h.cast>0))h.cast=1}}"""
REC="""()=>{for(const h of G_.H){h.dead=0;h.hp=h.max;h.rec=Math.max(h.rec||0,REC_)}}"""
class Sisip:# paket tambahan ditempel ke katalog saat halaman dimuat, tanpa mengubah berkas game
    def __init__(s,b):s.b=b
    def new_page(s,**k):
        g=s.b.new_page(**k);g.route('**/katalog.js',lambda r:r.fulfill(content_type='text/javascript',body=open('game/katalog.js').read()+'\n'+PK));return g
with P() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']);g,e=buka2(Sisip(b) if PK else b,915,411,{'ee_beli':{'moba':1,(ID or 'moba'):1,**({f'rc{RC}':1} if RC else {})},'ee_pakai':{'mf':ID,**({'rc':RC} if RC is not None else {})} if SKN else {'mf':0,'mp':0}});draft(g);g.evaluate(JS)
    N=g.evaluate('()=>Sys.HR.length');g.click('[data-s="1"]');g.wait_for_timeout(7000);t0=time.time();A=list(range(N));n=0
    while n<N and time.time()-t0<DT:
        g.evaluate(GILIR,[A[n:n+5],[A[(k+61)%N] for k in range(n,min(n+5,N))]]);g.evaluate(PAKSA);g.wait_for_timeout(350)
        for _ in range(3):g.evaluate(REC.replace('REC_','1.5'));g.wait_for_timeout(110)
        g.evaluate(PAKSA);g.wait_for_timeout(300)
        if n in(0,40,80):g.screenshot(path=f'{O}/match_{ID or 0}_{n}.png')
        n+=5
    C,R,T,HR=g.evaluate('()=>[CT,RCL,TB,Sys.HR]');mau={0:ID if SKN else 'standar',1:'standar'}
    kur=[(h,i,s) for h in HR for i in(1,2,3) for s in(0,1) if f"{h} {i} {['sendiri','musuh'][s]} {mau[s]}" not in C];sal=[k for k in C if k.split()[-1]!=mau[k.split()[-2]=='musuh']]
    print('skin',ID or 'tidak ada','recall',g.evaluate('()=>[...RV]'),'hero digilir',min(n,N),'dari',N,'| galat',e[:3],'| efek salah versi',sal[:9],len(sal),'| belum terlihat',len(kur),'dari',N*6,kur[:8],'| hero dengan recall skin',len(R),'tiba',T)
