# memeriksa semua halaman di beberapa ukuran HP: python3 tes/periksa_layar.py <folder keluaran>
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
import sys,os,collections
O=sys.argv[1];U='file://'+os.path.abspath('game/index.html');K='esports-empire-1'
CEK='''()=>{const o=[],vis=e=>{const r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.right<0||r.bottom<0||r.left>innerWidth||r.top>innerHeight)return null;for(let p=e.parentElement;p;p=p.parentElement){const s=getComputedStyle(p);if(s.overflow!=="visible"){const q=p.getBoundingClientRect();if(r.top+r.height/2<q.top||r.top+r.height/2>q.bottom||r.left+r.width/2<q.left||r.left+r.width/2>q.right)return null}if(s.visibility==="hidden"||+s.opacity<.1)return null}return r},T=e=>(e.innerText||e.textContent||"").trim().replace(/\\s+/g," ").slice(0,34);
const all=[...document.querySelectorAll("#mg *,#mo *")];
for(const e of all){if(e.closest("svg"))continue;const own=[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim());if(!own)continue;const r=vis(e);if(!r)continue;const s=getComputedStyle(e);
 if(s.overflow!=="visible"&&(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+3)&&!/auto|scroll/.test(s.overflowX+s.overflowY))o.push(["potong",T(e)]);
 if(parseFloat(s.fontSize)<9.5)o.push(["huruf "+s.fontSize,T(e)]);
 const g=document.createRange();g.selectNodeContents(e);const q=g.getBoundingClientRect();for(let p=e.parentElement;p&&p.id!=="mg"&&p.id!=="mo";p=p.parentElement){const s2=getComputedStyle(p);if(s2.overflow==="hidden"){const w=p.getBoundingClientRect();if(q.right>w.right+2||q.bottom>w.bottom+3||q.left<w.left-2){o.push(["terpotong wadah",T(e)]);break}}if(/auto|scroll/.test(s2.overflowX+s2.overflowY))break}
 if(q.right>innerWidth+1||q.left<-1)o.push(["keluar layar",T(e)])}
const B=all.filter(e=>e.tagName==="BUTTON"&&vis(e)).map(e=>[e,e.getBoundingClientRect()]);
for(const[e,r]of B){if(r.height<27||r.width<27)o.push(["tombol kecil "+Math.round(r.width)+"x"+Math.round(r.height),T(e)]);const c=e.closest(".sc2");}
for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const[a,x]=B[i],[b,y]=B[j];if(a.contains(b)||b.contains(a))continue;const w=Math.min(x.right,y.right)-Math.max(x.left,y.left),h=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top);if(w>4&&h>4){const p=a.closest(".sc2,.mnx"),q=b.closest(".sc2,.mnx");if(p===q)o.push(["tombol tumpuk",T(a)+" / "+T(b)])}}
for(const i of document.images)if(i.complete&&!i.naturalWidth&&vis(i))o.push(["gambar hilang",i.src.slice(-30)]);
return o}'''
AWAL={'amatir':'','mdl':'G.tier=1;G.wk=1;G.mus=2;G.uang=140;G.rep=26;G.fans=8200;G.st={ana:1,psi:0,fis:1,med:0,pan:1};G.sf={}','mpl':'G.tier=2;G.wk=1;G.mus=4;G.uang=1450.5;G.rep=88;G.fans=1234567;G.st={ana:3,psi:2,fis:3,med:2,pan:2};G.sf={};G.akl=2;G.rl=3;G.name="Naga Bandar Raya"'}
S=[('915x411',915,411),('640x360',640,360),('780x360',780,360),('1280x800',1280,800)];H=collections.OrderedDict()
with P() as p:
    b=p.chromium.launch()
    for nm,js in AWAL.items():
        for lb,W,Hh in S:
            g=b.new_page(viewport={'width':W,'height':Hh});g.set_default_timeout(1500);e=[];g.on('pageerror',lambda x:e.append(str(x)[:120]));g.goto(U)
            def f(n):
                g.wait_for_timeout(130)
                for j,t in g.evaluate(CEK):H.setdefault((j.split(' ')[0]if j.startswith('tombol kecil')else j,n,t),set()).add(lb+' '+nm)
                g.screenshot(path=f'{O}/{nm}_{lb}_{n}.png')
            def t(*q):
                for x in q:
                    for k in range(8):
                        try:
                            if not x.startswith('#mo')and g.locator('#mo').count():g.locator('#mo button').last.click();g.wait_for_timeout(60);continue
                            g.click(x,timeout=700);break
                        except Exception:
                            if k==7:raise
                    g.wait_for_timeout(25)
            if nm=='amatir':f('judul')
            g.click('[data-a=new]')
            if nm=='amatir':
                f('buat');g.click('[data-a=pilNg]');f('negara');g.locator('#mo button').last.click()
            g.click('[data-a=rec]');g.click('[data-a=fill]')
            if nm=='amatir':f('rekrut')
            g.click('[data-a=begin]')
            if js:g.evaluate('([k,j])=>{const G=JSON.parse(localStorage[k]);delete G.kj;new Function("G",j)(G);localStorage[k]=JSON.stringify(G)}',[K,js]);g.reload();g.click('[data-a=cont]')
            f('pusat');t('.rl [data-v=jadwal]');f('jadwal');t('.rl [data-v=pusat]');t('.rl [data-v=home]');f('home')
            for v in('pl','tr','co','sf','ak'):
                t('.rl [data-v=roster]')
                if v!='pl':t(f'[data-a=sub][data-v={v}]')
                f('roster_'+v)
                if v=='pl':
                    for d in g.evaluate('()=>[...document.querySelectorAll("[data-a=dt]")].map(x=>x.dataset.v)'):t(f'[data-a=dt][data-v="{d}"]');f('detail_'+d)
            t('.rl [data-v=liga]');f('liga_kal')
            for v in'trd':t(f'[data-a=lv][data-v={v}]');f('liga_'+v)
            t('[data-a=klb]');f('klub_popup')
            t('.rl [data-v=match]');f('match_kosong');t('.rl [data-v=menu]');f('menu')
            for v in'latihan meta hero taktik fasilitas gear siaran timnas kas sponsor pemilik panduan trofi riwayat klub'.split():
                t('.rl [data-v=menu]',f'.mg4 [data-a=sub][data-v={v}]');f('m_'+v)
            for v in('ind','scr'):t('.rl [data-v=menu]','.mg4 [data-a=sub][data-v=latihan]',f'[data-a=ltb][data-v={v}]');f('latihan_'+v)
            for v in'tg':t('.rl [data-v=menu]','.mg4 [data-a=sub][data-v=gear]',f'[data-a=gv][data-v={v}]');f('gear_'+v)
            if nm!='amatir':
                t('.rl [data-v=home]');
                for _ in range(8):
                    if g.locator('[data-a=mulai]').count():break
                    t('[data-a=pekan]','.rl [data-v=home]')
                if g.locator('[data-a=mulai]').count():
                    t('[data-a=mulai]');f('mulai');t('.rl [data-v=match]');f('match');t('[data-a=anl]');f('analisis');t('.rl [data-v=liga]');f('liga_c');t('.rl [data-v=match]','[data-a=sim]');g.wait_for_timeout(200);f('hasil');t('.rl [data-v=home]');f('home_liga')
            t('.rl [data-v=menu]','.mg4 [data-a=sub][data-v=klub]','[data-a=ttg]');f('tentang')
            if e:print('ERROR',nm,lb,e[:3])
            g.close()
for(j,n,t),w in H.items():print(f'{j:16} {n:14} {t:36} {len(w)}x {sorted(w)[0]}')
