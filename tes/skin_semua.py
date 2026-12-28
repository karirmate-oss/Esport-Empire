"""Audit semua efek skin Rimba Neon di match asli: tiap hero tim sendiri harus mengeluarkan skill 1, 2, ultimate, recall, dan tiba di markas,
dan warnanya diukur dari foto layar. pakai: python3 tes/skin_semua.py <folder hasil> [detik] [nomor recall]"""
import sys,json,re,base64,cv2,numpy as np
O=sys.argv[1];DT=float(sys.argv[2]) if len(sys.argv)>2 else 80;RC=int(sys.argv[3]) if len(sys.argv)>3 else 0
src=open('tes/kill_layar.py').read();i=src.index('\nwith P() as p:');exec(src[:i])
import time
def buka2(b,w,h,simpan,dpr=2):
    g=b.new_page(viewport={'width':w,'height':h});g.goto(U)
    for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(q)
    d=g.evaluate(f'()=>{{const G=JSON.parse(localStorage["{K}"]);G.wk=7;G.reg.micc=1;delete G.kj;G.tier=0;G.free=1;G.lok=[];delete G.dn.micc;return JSON.stringify(G)}}');g.close()
    g=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]));g.set_default_timeout(20000)
    g.add_init_script(f"localStorage['{K}']=localStorage['{K}']||{json.dumps(d)};"+''.join(f"localStorage[{json.dumps(k)}]={json.dumps(json.dumps(v))};" for k,v in simpan.items()));g.goto(U);g.evaluate(PASANG);g.click('[data-a=cont]');g.click('[data-a=mulai]');g.click('.rl [data-v=match]');g.click('[data-a=play]');return g,e
JS='''()=>{window.KG={};window.LW=0;const A=(k,c,x,y,s)=>{if(KG[k])return;const m=c.getTransform(),n=document.createElement('canvas');n.width=240;n.height=240;s*=m.a;n.getContext('2d').drawImage(c.canvas,m.a*x+m.e-s,m.d*y+m.f-s,s*2,s*2,0,0,240,240);KG[k]=n};
const o=Ciri.tempel;Ciri.tempel=(c,f,q,gy,L,p)=>{const r=o(c,f,q,gy,L,p);if(!f.o.s&&!gy)LW++;if(f.o.s&&gy)LW++;if(p.atas&&!f.o.s&&q>.3&&q<.6)A(f.h+' '+(f.i+1),c,(f.x+f.X)/2,(f.y+f.Y)/2-12,85);return r};
const u=Ajian.recall;Ajian.recall=(c,h,v,x,y,R,p,...a)=>{const r=u(c,h,v,x,y,R,p,...a);if(p>.45&&a[1])A(h+' recall',c,x,y-R*2,R*4.4);return r};const t=Ajian.tiba;Ajian.tiba=(c,h,x,y,R,q,...a)=>{const r=t(c,h,x,y,R,q,...a);if(q>.12&&q<.55)A(h+' tiba',c,x,y-R*2,R*4.4);return r}}'''
with P() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']);g,e=buka2(b,915,411,{'ee_beli':{'moba':1,**{f'rc{i}':1 for i in range(1,7)}},'ee_pakai':{'rc':RC}});draft(g);g.evaluate(JS);tim=g.evaluate("()=>G_.H.filter(h=>!h.s).map(h=>h.hero)");g.click('[data-s="4"]');t0=time.time();perlu={f'{h} {k}' for h in tim for k in('1','2','3','recall','tiba')}
    while time.time()-t0<DT:
        if g.locator('#kpz:not([hidden]) button').count():
            try:g.locator('#kpz button').first.click(timeout=800)
            except Exception:pass
        g.wait_for_timeout(150);ada=set(g.evaluate('()=>Object.keys(KG)'))
        if perlu<=ada or g.evaluate('()=>G_.over>=0'):break
    D=g.evaluate("()=>Object.fromEntries(Object.entries(KG).map(([k,c])=>[k,c.toDataURL('image/jpeg',.92)]))");L=[];RD=[]
    print('tim',tim,'detik match',round(g.evaluate('()=>G_.t')),'galat',e,'efek di pihak yang salah',g.evaluate('()=>LW'));kur=0
    for h in tim:
        r=[]
        for k in('1','2','3','recall','tiba'):
            n=f'{h} {k}'
            if n not in D:kur+=1;I=np.zeros((240,240,3),np.uint8);u='BELUM KELUAR'
            else:
                I=cv2.imdecode(np.frombuffer(base64.b64decode(D[n].split(',')[1]),np.uint8),1);H=cv2.cvtColor(I,cv2.COLOR_BGR2HSV);m=(H[...,1]>85)&(H[...,2]>130);a=H[...,0][m];z=((a>118)&(a<172)).mean()*100 if len(a) else 0;u='ungu %d%%'%z;RD+=[n]*int(z<33)
            cv2.putText(I,n,(5,16),0,.5,(255,255,255),1);cv2.putText(I,u,(5,234),0,.45,(120,255,255),1);r.append(I)
        L.append(np.hstack(r))
    cv2.imwrite(f'{O}/skin_semua_{RC}.jpg',np.vstack(L));print('kotak kosong',kur,'dari 25','| kurang ungu',RD)
