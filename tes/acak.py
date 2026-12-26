# menekan tombol acak dan memeriksa keadaan yang mustahil: python3 tes/acak.py <benih> <detik> [lebar tinggi] [js keadaan awal]
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
import sys,os,random,json,time,re,collections
U='file://'+os.path.abspath('game/index.html');K='esports-empire-1';b0=int(sys.argv[1]);D=float(sys.argv[2]);W,H=(int(sys.argv[3]),int(sys.argv[4]))if len(sys.argv)>4 else(915,411);JS=sys.argv[5]if len(sys.argv)>5 else''
R=random.Random(b0);T=collections.Counter();BUG={}
CEK='''k=>{const o=[],G=JSON.parse(localStorage[k]||"null"),t=document.body.innerText;for(const w of["undefined","NaN","[object","null","Infinity"])if(new RegExp("(^|[^a-z])"+w.replace("[","\\\\[")+"([^a-z]|$)").test(t))o.push("teks "+w+": "+(t.split("\\n").find(x=>x.includes(w))||"").slice(0,80));
if(G){const bad=(x,p,d)=>{if(d>5)return;if(typeof x==="number"&&!Number.isFinite(x))o.push("angka "+p);else if(x&&typeof x==="object")for(const i in x)bad(x[i],p+"."+(Array.isArray(x)?"n":i),d+1)};bad(G,"G",0);const s=JSON.stringify(G);if(G.uang<-.001)o.push("kas minus "+G.uang);if(G.pl){const id=G.pl.map(p=>p.id);if(new Set(id).size!==id.length)o.push("id pemain dobel");if(G.pl.length+(G.lo||[]).length>8)o.push("roster lebih 8: "+G.pl.length);const l=G.line.filter(x=>x!=null);if(new Set(l).size!==l.length)o.push("line dobel");if(l.some(i=>!id.includes(i)))o.push("line berisi pemain yang sudah pergi");for(const p of G.pl){for(const a of["mek","mak","lan","tf","sta","mor"])if(!(p[a]>=0&&p[a]<=100))o.push("atribut "+a+" "+p[a]);if(p.kt<=0&&!p.pj)o.push("kontrak "+p.kt)}const n=G.pl.map(p=>p.n);if(new Set(n).size!==n.length)o.push("nama pemain dobel")}if(G.rk){const n=G.rk.map(t=>t.n);if(new Set(n).size!==n.length)o.push("nama klub dobel "+n.filter((x,i)=>n.indexOf(x)!==i)[0]);if(n.includes(G.name))o.push("nama klub sama dengan AI");for(let r=0;r<1;r++);}if(s.length>400000)o.push("simpanan "+s.length)}
const m=document.getElementById("mo");if(m){const q=m.querySelector("[role=dialog]")||m,b=q.getBoundingClientRect();if(b.bottom>innerHeight+2||b.top<-2||b.right>innerWidth+2)o.push("popup keluar layar: "+(m.innerText||"").slice(0,40).replace(/\\n/g," "));if(!m.querySelector("button,.smq"))o.push("popup tanpa tombol: "+m.innerText.slice(0,40))}
return o}'''
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':W,'height':H});g.set_default_timeout(700);err=[];jejak=collections.deque(maxlen=8)
    g.on('pageerror',lambda x:err.append((x.stack or str(x))[:260]));g.on('console',lambda m:err.append('console '+m.text[:200])if m.type=='error'else 0);g.goto(U);t0=time.time();n=0;diam=0
    if JS:
        for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
        g.evaluate('([k,j])=>{const G=JSON.parse(localStorage[k]);new Function("G",j)(G);localStorage[k]=JSON.stringify(G)}',[K,JS]);g.reload();g.click('[data-a=cont]')
    while time.time()-t0<D:
        L=g.evaluate('''()=>[...document.querySelectorAll("button,[data-a],input")].map((e,i)=>{const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;if(r.width<4||e.disabled||x<0||y<0||x>innerWidth||y>innerHeight)return null;const h=document.elementFromPoint(x,y);if(!h||!(e===h||e.contains(h)))return null;return[x,y,(e.dataset.a||e.id||e.className||e.tagName)+"",e.dataset.v||"",(e.innerText||"").slice(0,22).replace(/\\n/g," ")]}).filter(Boolean)''')
        L=[x for x in L if x[2] not in('ugb','ugl','ugi')and'nggah'not in x[4]and'Ke menu utama'not in x[4]]
        if not L:
            diam+=1;g.wait_for_timeout(200)
            if diam>150:BUG.setdefault('layar tanpa tombol 30 detik',list(jejak));g.screenshot(path=f'/tmp/r/acak_{b0}_diam.png');break
            continue
        diam=0;w=[30 if x[2]in('pekan','mulai','sim','season','lompat')else 5 if x[2]=='lokal'else 2 if x[2]=='daftar'else .02 if x[2]=='play'else .1 if x[2]in('skrim','sell','lepas','keluar')else .25 if x[2]in('tab','sub','lv')else .15 if x[2]in('new','take')else 1/(1+T[x[2]]*.04) for x in L];x=R.choices(L,w)[0];T[x[2]]+=1;n+=1;jejak.append(f'{x[2]}:{x[3]}:{x[4]}')
        g.mouse.click(x[0],x[1]);g.wait_for_timeout(12)
        e=[re.sub(r'\d+(\.\d+)?','#',q) if 'atribut' in q else q for q in g.evaluate(CEK,K)]+err;err.clear()
        for q in e:
            k=re.sub(r'\d','',q)[:70]
            if k not in BUG:BUG[k]=(q,list(jejak)[-4:]);g.screenshot(path=f'/tmp/r/acak_{b0}_{len(BUG)}.png')
    G=json.loads(g.evaluate('k=>localStorage[k]||"null"',K))or{}
    print('benih',b0,'klik',n,'musim',G.get('mus'),'tier',G.get('tier'),'jenis tombol',len(T))
    for k,v in BUG.items():print(' BUG',v)
