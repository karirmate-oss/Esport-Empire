"""Uji notifikasi kill di layar pertandingan. pakai: kill_layar.py folder. Pertandingan asli + situasi yang disusun lalu dijalankan engine asli."""
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
import os,sys
O=sys.argv[1];os.makedirs(O,exist_ok=True);U='file://'+os.path.abspath('game/index.html');K='esports-empire-1'
PASANG='''()=>{const a=Sim.create;Sim.create=(...x)=>(window.G_=a(...x));window.LOG=[];new MutationObserver(()=>{const n=document.getElementById('kn');if(n.className.startsWith('on')&&!n.classList.contains('off')&&Kill.kini&&Kill.kini!==window.Z_){window.Z_=Kill.kini;const e=Kill.kini,p=[...n.querySelectorAll('.knp')],g=G_,b=n.querySelector('.knb').getAttribute('src');
 const kiri=g.H[e.k].hero,kanan=e.obj||g.H[e.v].hero;LOG.push({kn:e.kn,s:e.s,ok:p[0].dataset.id===kiri&&p[1].dataset.id===kanan&&b===`k/${e.kn}.webp`&&p[0].style.backgroundImage.includes(kiri.toLowerCase()+'_ikon')&&(e.obj?p[1].style.backgroundImage.includes('k/p_'):p[1].style.backgroundImage.includes(kanan.toLowerCase()+'_ikon')),kiri,kanan})}}).observe(document.getElementById('kn'),{attributes:true})}'''
# susun posisi: hero "k" sendirian melawan n lawan yang sekarat; kill-nya tetap dihitung engine
SUSUN='''([s,i,n,st,vst])=>{const g=G_,_z=(g.mn=[1e9,1e9],g.mo=[null,null],g.dk=[null,null]),k=g.H[s*5+i];g.t=700;g.W=[];g.obj=null;g.nextObj=9999;g.wave=9999;g.H.forEach(h=>{h.dead=h===k?0:h.s===s?60:(h.i<n?0:60);h.mu=0;h.mt=-99;h.st=0;h.tk=0;h.by={};h.vx=null;if(!h.dead){h.x=50+(h===k?0:1+h.i*.4);h.y=50;h.hp=h===k?h.max:3;h.stun=h===k?0:9}});k.gold=9000;k.st=st;k.tk=st>=7?3:st>=5?2:st>=3?1:0;g.H[(1-s)*5].st=vst;g.kills=g.kills[0]+g.kills[1]?g.kills:[1,0]}'''
OBJ='''([s,lord])=>{const g=G_;g.mn=[1e9,1e9];g.mo=[null,null];g.dk=[null,null];g.t=700;g.W=[];g.wave=9999;g.H.forEach(h=>{h.dead=h.s===s&&h.i===1?0:60;if(!h.dead){h.x=34;h.y=34;h.hp=h.max;h.stun=0}});g.obj={x:34,y:34,lord:!!lord,hp:5,max:7000}}'''
BENTROK='''()=>{const w=[...document.querySelectorAll('.knp')].map(x=>x.getBoundingClientRect()),r=q=>document.querySelector(q).getBoundingClientRect(),k=r('#kn'),t=(a,b)=>a.right>b.left+.5&&a.left<b.right-.5&&a.bottom>b.top+.5&&a.top<b.bottom-.5,im=document.querySelector('.knb');return{header:document.querySelector('#h1').getBoundingClientRect().bottom-k.top,potret:(()=>{const a=document.querySelector('.knb').getBoundingClientRect(),z=a.width/824;return w.every((x,i)=>Math.abs((x.left+x.right)/2-a.left-[115.7,708.6][i]*z)<1.2&&Math.abs((x.top+x.bottom)/2-a.top-167.8*z)<1.2)})(),samping:t(k,r('#s0'))||t(k,r('#s1')),keluar:k.left<0||k.right>innerWidth,rasio:+(k.width/k.height).toFixed(3),bulat:w.every(x=>Math.abs(x.width-x.height)<.6),lebar:Math.round(k.width)}}'''
def buka(b,w,h):
    g=b.new_page(viewport={'width':w,'height':h},device_scale_factor=2);e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]));g.goto(U)
    for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(q)
    g.evaluate(f'()=>{{const G=JSON.parse(localStorage["{K}"]);G.wk=7;G.reg.micc=1;delete G.kj;G.tier=0;G.free=1;G.lok=[];delete G.dn.micc;localStorage["{K}"]=JSON.stringify(G)}}');g.reload();g.evaluate(PASANG);g.click('[data-a=cont]');g.click('[data-a=mulai]');g.click('.rl [data-v=match]');g.click('[data-a=play]');return g,e
def draft(g):
    if g.get_attribute('#auto','aria-pressed')=='false':g.click('#auto')
    g.wait_for_selector('#start',timeout=120000);g.click('#start')
    if g.locator('#pln').count():g.locator('#pln [data-pl]').first.click();g.click('#start')
    g.wait_for_selector('#live:not([hidden])')
with P() as p:
    b=p.chromium.launch();g,e=buka(b,806,420);draft(g);g.click('[data-s="4"]')
    H1=g.evaluate('()=>G_.H.map(h=>h.hero)');foto=0
    for _ in range(3000):
        if g.locator('#live[hidden]').count():break
        if foto<4 and g.evaluate("()=>document.getElementById('kn').className.startsWith('on')"):g.wait_for_timeout(260);g.screenshot(path=f'{O}/asli{foto}.png');foto+=1;g.wait_for_timeout(1500)
        g.wait_for_timeout(100)
    L=g.evaluate('()=>LOG');ev=g.evaluate('()=>G_.ev.filter(e=>e.kn).map(e=>e.kn)')
    print('GAME 1 asli kecepatan 4x: kejadian',len(ev),'tampil',len(L),'potret benar',sum(x['ok'] for x in L),[x['kn'] for x in L][:12],'| bukan Slain yang tidak tampil:',{k:ev.count(k)-sum(x['kn']==k for x in L) for k in set(ev) if k!='slain' and ev.count(k)!=sum(x['kn']==k for x in L)})
    g.wait_for_timeout(300);print('selesai game: HUD kosong',g.evaluate("()=>document.getElementById('kn').className===''&&!Kill.antre"))
    g.click('#nx');g.wait_for_selector('#draft:not([hidden])');g.evaluate('()=>{LOG.length=0}');draft(g)
    print('GAME 2: hero berganti',H1!=g.evaluate('()=>G_.H.map(h=>h.hero)'),'hitungan nol',g.evaluate('()=>G_.H.every(h=>!h.st&&!h.mu)&&G_.kills+""==="0,0"'))
    U_=[('FB biru',SUSUN,[0,3,1,0,0],'first'),('kill',SUSUN,[0,2,1,0,0],'slain'),('double',SUSUN,[1,1,2,0,0],'double'),('triple',SUSUN,[0,3,3,0,0],'triple'),('maniac',SUSUN,[1,3,4,0,0],'maniac'),('savage biru',SUSUN,[0,1,5,0,0],'savage'),('savage merah',SUSUN,[1,2,5,0,0],'savage'),('spree',SUSUN,[1,0,1,2,0],'spree'),('mega',SUSUN,[0,0,1,4,0],'mega'),('unstoppable',SUSUN,[1,3,1,6,0],'unstoppable'),('shutdown',SUSUN,[0,4,1,0,4],'shutdown'),('turtle biru',OBJ,[0,0],'turtle'),('turtle merah',OBJ,[1,0],'turtle'),('lord biru',OBJ,[0,1],'lord'),('lord merah',OBJ,[1,1],'lord'),('FB merah',SUSUN,[1,1,1,0,0],'first')]
    for i,(n,js,a,mau) in enumerate(U_):
        g.evaluate('()=>{LOG.length=0;Kill.reset()}')
        if mau=='first':g.evaluate('()=>{window.F_=1}')
        g.evaluate(js,a)
        if mau=='first':g.evaluate('()=>{G_.kills=[0,0]}')
        for _ in range(60):
            g.wait_for_timeout(100);l=g.evaluate('()=>LOG')
            if l and l[-1]['kn']==mau:break
        g.wait_for_timeout(300);g.screenshot(path=f'{O}/{i:02}_{mau}.png');z=l[-1] if l else {}
        print('OK ' if z.get('kn')==mau and z['ok'] and z['s']==a[0] else 'GAGAL',n,[x['kn'] for x in l],z.get('kiri'),'->',z.get('kanan'),g.evaluate(BENTROK) if i in(0,5) else '')
        for _ in range(60):
            if not g.evaluate('()=>!!Kill.kini'):break
            g.wait_for_timeout(100)
    # jeda: banner berhenti
    g.evaluate('()=>{LOG.length=0}');g.evaluate(SUSUN,[0,3,1,0,0]);g.wait_for_timeout(500);g.click('[data-p]');g.wait_for_timeout(3000);print('dijeda 3 detik banner tetap:',g.evaluate('()=>!!Kill.kini'));print('error',e)
    for w,h in((640,360),(780,360),(915,412),(1024,768),(1280,800),(568,320)):
        g.set_viewport_size({'width':w,'height':h});g.wait_for_timeout(150);print(w,h,g.evaluate(BENTROK));g.screenshot(path=f'{O}/uk_{w}x{h}.png')
    b.close()
