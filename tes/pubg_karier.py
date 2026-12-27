"""Divisi Royale diserahkan ke coach selama beberapa musim: posisi, hadiah, OVR, dan biaya. pakai: python3 tes/pubg_karier.py <karier> <musim>"""
from playwright.sync_api import sync_playwright as P
import shutil,tempfile,sys
d=tempfile.mkdtemp();shutil.copytree('game',d+'/g')
s=open(d+'/g/app.js').read().replace('let galat=0;const draw=()=>{','let galat=0,draw=()=>{').replace('const save=()=>{','let save=()=>{');i=s.rindex('\n}');s=s[:i]+'\nwindow.__E=x=>eval(x);'+s[i:];open(d+'/g/app.js','w').write(s)
JS='''(M=>{draw=()=>{};save=()=>{};G.uang=60;G.rn="gilir";S.pbk=null;bukaB();[0,1,2,3].forEach(r=>S.pbp[r]=r*3+[0,1,2].sort((a,b)=>ovr(S.pbk[r*3+b])-ovr(S.pbk[r*3+a]))[0]);X.pbo();const o=[];let ps=[],hd=0,fee=0,gj=0,m=G.mus;const bs=()=>document.querySelectorAll("#mo").forEach(x=>x.remove());
for(let w=0;w<M*24;w++){bs();delete G.kj;G.uang=Math.max(G.uang,60);if(diB(penuh)&&G.pb.lok.length){const i=G.pb.lok.length-1,r=ratB(),e=G.pb.lok[i].lo>r+2?0:i;fee+=G.pb.lok[e].fee;X.pbd({v:e});simB();simB();simB();ps.push(G.pb.ev.ps);hd+=G.pb.ev.hd}
diB(()=>{for(const p of G.pl){p.fo=["mek","mak","lan","tf"].sort((a,b)=>p[a]-p[b])[0];if(p.kt<2&&!p.pj&&!tfO(p.id)&&!p.pn&&wk()>8){p.kt=3}}for(const r of kos()){const p=asal().filter(x=>x.role===r&&!tolk(x)&&x.age>17&&!x.kb)[0];if(p){const n=mlN("b",p);n.g=p.gaji;n.d=2;gabN(n)}}});gj+=gjiB()+opsB();
G.cup=null;G.free=1;G.wk=Math.floor(G.wk);maju();bs();if(G.mus!==m){o.push({musim:m,ovr:ratB(),ratarata:(ps.reduce((a,b)=>a+b,0)/Math.max(1,ps.length)).toFixed(1),ikut:ps.length,juara:ps.filter(x=>x===1).length,top3:ps.filter(x=>x<4).length,hadiah:+hd.toFixed(1),biaya:+(fee+gj).toFixed(1),pemain:G.pb.pl.length,rep:G.rep});m=G.mus;ps=[];hd=fee=gj=0}}return o})'''
with P() as p:
    b=p.chromium.launch();e=[]
    for k in range(int(sys.argv[1])):
        g=b.new_page();g.on('pageerror',lambda x:e.append(str(x)));g.goto('file://'+d+'/g/index.html')
        for a in('new','rec','fill','begin'):g.click(f'[data-a={a}]')
        for h in g.evaluate('([f,m])=>window.__E(f)(m)',[JS,int(sys.argv[2])]):print(h)
        print();g.close()
    print('error',e[:3])
