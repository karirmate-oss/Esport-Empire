# simulasi karier cepat tanpa menggambar layar. pakai: python3 tes/karier_cepat.py <karier> <musim> <mulai 0|1|2> [pasif|aktif|main] [ovr awal]
# pasif: semua diserahkan ke coach, tanpa gear. aktif: gear, staf, coach, sponsor, rekrut. main: seperti aktif, draft dan arahan dipegang pemain
from playwright.sync_api import sync_playwright as P
import sys,os,shutil,json,collections,tempfile
N,MS,T0=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]);MODE=sys.argv[4]if len(sys.argv)>4 else'aktif';OV=sys.argv[5]if len(sys.argv)>5 else'0'
d=tempfile.mkdtemp();shutil.copytree('game',d+'/g')
s=open(d+'/g/app.js').read()
for a,b in(('let galat=0;const draw=()=>{','let galat=0,draw=()=>{'),('const serah=()=>','let serah=()=>'),('const save=','let save=')):
    if a in s:s=s.replace(a,b,1)
i=s.rindex('\n}');s=s[:i]+'\nwindow.__E=x=>eval(x);'+s[i:];open(d+'/g/app.js','w').write(s)
JS=r'''(mode,MS,T0,OV)=>{draw=()=>{};save=()=>{};const main=mode==="main",akt=mode!=="pasif";if(main)serah=()=>-.02;const log2=[],M=[];
const ok=()=>{for(let i=0;i<9;i++){const m=document.getElementById("mo");if(!m)return;const b=[...m.querySelectorAll("button")];(m.querySelector(".go")||b.at(-1)).click();document.getElementById("mo")===m&&m.remove()}};
// kirim formulir tawaran yang terbuka, naikkan sampai peluangnya besar
const kirimF=()=>{for(let i=0;i<40;i++){const q=document.querySelector(".nfr .pil");if(!q||/besar/.test(q.textContent))break;document.querySelector('.nfr [data-y^="f,0"]').click()}const b=document.querySelector(".nfr [data-ok]:not([disabled])");(b||document.querySelector(".nfr [data-batal]"))?.click();const m=document.getElementById("mo");if(m)m.remove()},nego1=()=>{if(document.querySelector(".nfr"))kirimF();else ok()};
const urus=()=>{for(const n of[...G.tf]){if(!["kj","m","pj","ok"].includes(n.st))continue;X.ngj({v:n.p.id});if(document.querySelector(".nfr"))kirimF()}document.querySelectorAll("#mo").forEach(m=>m.remove())};
document.querySelectorAll("#mo").forEach(m=>m.remove());
X.new&&X.new({});X.rec?.({});X.fill?.({});X.begin({});ok();
if(T0){G.tier=T0;G.mus=T0===2?2:1;const o=+OV||[0,60,74][T0];G.pl.forEach(p=>{for(const a of["mek","mak","lan","tf"])p[a]=cl(o+ri(-3,3));p.pot=Math.min(95,o+ri(8,18));p.age=ri(18,22)});G.uang=[0,50,230][T0]+(T0?UK.naik[T0]:0)*.3;G.rep=[1,22,60][T0];G.fans=[120,5000,60000][T0];Object.assign(G.co,mkc(...[[0,0],[42,50],[60,68]][T0]));bursaS();fresh()}
G.rn="gilir";const A0=()=>avg(inti());let nb=0,lm=G.mus,rek=0,rw=-1,sp=-1;const row={};log2.push(["awal",G.mus,G.tier,A0(),Math.round(G.uang)]);
for(let it=0;it<9000;it++){ok();namaiLiga();pasMeta();if(G.line)isi();if(G.ow?.pc){log2.push(["dipecat",G.mus]);break}
 if(G.kj)delete G.kj;
 if(G.mus!==lm){const f=G.finL?.k||{},v=Object.values(f);log2.push(["musim",G.mus,G.tier,A0(),Math.round(G.uang),Math.round(v.filter(x=>x>0).reduce((a,b)=>a+b,0)),Math.round(-v.filter(x=>x<0).reduce((a,b)=>a+b,0)),G.rep]);lm=G.mus;rek=0;if(lm>=MS+(T0===2?2:1))break}
 if(live()){if(G.ses&&akt)autoLatih();const o=opp(),L=inti();if(L.length<5){X.sim&&0}const r={id:G.cup.ev?"lok":G.cup.id,a:avg(L),b:avg(o.pl),p:pre(L,o,serah()).p,t:G.tier,s:G.mus};let q;try{q=quick()}catch(e){log2.push(["galat",String(e).slice(0,90)]);break}r.w=q[0]?1:0;M.push(r);const id=G.cup.id,ev=G.cup.ev,st=G.cup.st;done(...q);ok();if(G.cup.end&&!ev)log2.push(["cup",G.mus,id,G.cup.end.me,G.cup.st,G.tier,A0(),(G.tb?.[id]||[]).indexOf(G.name)+1]);continue}
 if(!G.free){X.season();continue}
 const w=absw();
 if(!penuh()){const c=G.pl.find(p=>!G.line.includes(p.id));const k=kos()[0];const b=G.mk.filter(p=>p.role===k&&p.age>17&&hrg(p)<=G.uang&&!tolk(p)).sort((a,b)=>ovr(b)-ovr(a))[0];if(c&&c.role===k){S.sel=c.id;X.line()}else if(b&&tot()<8){S.sel=b.id;X.buy();nego1();const p=G.pl.find(x=>x.id===b.id);if(p&&!G.line.includes(p.id)){S.sel=p.id;X.line();ok()}}if(!penuh()&&!G.drt){X.drt();ok()}}
 if(w!==rw){rw=w;urus();
  // pemain baru yang sudah datang langsung menggantikan yang lebih lemah
  for(const q of[...G.pl])if(!G.line.includes(q.id)){const y=G.pl.find(p=>p.id===G.line[q.role]);if(y&&ovr(q)>ovr(y)+3){S.sel=q.id;X.line();ok();rek++;if(!y.pj&&tot()>6&&G.pl.includes(y)){S.sel=y.id;X.sell();ok()}}}
  for(const p of G.pl)if(p.kt===1&&!p.pj&&wk()>=10&&!(p.nb>w)){S.sel=p.id;X.knt();nego1()}
  if(!G.pl.some(p=>p.fo)||w%6===0)G.pl.forEach(p=>p.fo=bhP(p)<70?"bhs":["mek","mak","lan","tf"].sort((a,b)=>p[a]-p[b])[0]);
  if(w%3===0){for(let t=1;t<6;t++){S.st1=t;X.sponA()}for(const o of[...G.twr].sort((a,b)=>nilS(SD[b.id],b.k)-nilS(SD[a.id],a.k))){X.twt({v:o.id});const b=[...document.querySelectorAll("#mo button")].find(x=>/Terima/.test(x.textContent));if(b)b.click();ok()}}
  const cad=rutN()*7+(G.tier===0&&!G.reg.micc?6:0);
  if(rek<(akt?3:2)&&G.uang>[15,40,200][G.tier]){const c=asal().filter(x=>x.age>17&&hrg(x)*1.3<G.uang-cad&&!tolk(x)&&!blk(x)&&tot()<8).map(x=>[x,G.pl.find(p=>p.id===G.line[x.role])]).filter(([x,y])=>y&&ovr(x)>ovr(y)+4).sort((a,b)=>(ovr(b[0])-ovr(b[1]))-(ovr(a[0])-ovr(a[1])))[0];if(c){S.sel=c[0].id;if(!G.tf.some(n=>n.j==="b")){X.buy();nego1();if(tfO(c[0].id))nb++}}}
  if(akt){for(const k in STF)if(!G.sf[k]&&!G.tf.some(n=>n.j==="s"&&n.p.k===k)){const c=G.sc.filter(c=>c.k===k&&c.val<G.uang-cad).sort((a,b)=>b.lv-a.lv)[0];if(c&&["fis","ana","psi"].includes(k)){X.stf({v:c.id});document.querySelector('#mo .go')?.click();document.querySelectorAll('#mo').forEach(m=>m.remove())}}
   const c=G.cm.filter(c=>c.val<(G.uang-cad)*.5&&covr(c)>covr(G.co)+7&&!G.tf.some(n=>n.j==="c")).sort((a,b)=>covr(b)-covr(a))[0];if(c){X.hire({v:c.id});document.querySelector('#mo .go')?.click();document.querySelectorAll('#mo').forEach(m=>m.remove())}
   if(G.rl<5&&rlB()<(G.uang-cad)*.4){X.fac?.({});ok()}
   for(const p of inti())for(const s of["hp","hs","cl","kr","mj"]){const n=brg(p,s),v=x=>Array.isArray(GI[x].v)?GI[x].v[0]:GI[x].v,b=Object.values(GI).filter(x=>x.s===s&&!kurR(x)&&hgG(x)<(G.uang-cad)*.06&&(!n||n.c<25||v(x.n)>v(n.n)*1.3)).sort((a,b)=>v(b.n)-v(a.n))[0];if(b){S.gp=p.id;X.beli({v:b.n})}}}
 }
 if(G.tier===0&&!G.reg.micc&&!G.dn.micc&&G.uang>=FEE.micc&&wk()<=SCH[G.mus%2].micc){X.daftar({v:"micc"});ok()}
 if(G.tf.length>9)log2.push(["galat","nego menumpuk"]);const du=due();if(du&&penuh()){X.mulai({v:du.id});ok();if(live())continue}
 if(G.tier===0&&!G.main&&G.lok.length&&penuh()&&inti().every(p=>p.sta>45)){const i=G.lok.map((e,i)=>[e,i]).filter(([e])=>e.fee<=G.uang&&e.hi<=A0()+9).sort((a,b)=>b[0].p1-a[0].p1)[0];if(i){X.lokal({v:i[1]});ok();if(live())continue}}
 const wm=G.wk,mm=G.mus;X.pekan({});ok();if(G.wk===wm&&G.mus===mm){log2.push(["macet",G.mus,G.wk,due()?.id,penuh()]);G.wk++}
}
return{L:log2,M,rk:[1,2,3].map(t=>{const A=G.rk.filter(x=>x.ng==="ID"&&x.t===t).map(x=>x.o).sort((a,b)=>b-a);return A})}}'''
out=[];C=collections.defaultdict(lambda:collections.Counter());MM=[]
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':915,'height':411});e=[];g.on('pageerror',lambda x:e.append(str(x)[:160]));V=os.environ.get('LIHAT')
    eko=collections.defaultdict(list);nk=collections.Counter()
    for r in range(N):
        g.goto('file://'+d+'/g/index.html');g.evaluate('localStorage.clear()');g.reload()
        o=g.evaluate('([f,...a])=>window.__E("("+f+")")(...a)',[JS,MODE,MS,T0,OV]);MM+=o['M'];t=T0
        if V or any(x[0]in('galat','macet')for x in o['L']):print(r,*o['L'],sep='\n  ')
        for x in o['L']:
            if x[0]=='cup':
                po=x[4]>0;C[x[2]]['ikut']+=1;C[x[2]]['juara']+=x[3]=='juara';C[x[2]]['final']+=x[3]=='final';C[x[2]]['posisi']+=x[7]
            if x[0]=='musim':
                if x[2]!=t:nk[f'{t}->{x[2]}']+=1
                eko[t].append((x[5],x[6],x[3]));t=x[2]
        nk['akhir '+str(t)]+=1
    if r==0 or 1:print('kekuatan dunia ID akhir: MPL',o['rk'][0],'| MDL',o['rk'][1],'| amatir',o['rk'][2])
    print('mode',MODE,'kasta awal',T0,'karier',N)
    for k,c in C.items():
        A=[m for m in MM if m['id']==k];print(f"  {k:4} ikut {c['ikut']:3} juara {c['juara']/c['ikut']:.0%} final {c['final']/c['ikut']:.0%} peringkat akhir rata2 {c['posisi']/c['ikut']:.1f} | menang match {sum(m['w']for m in A)/max(1,len(A)):.0%}, OVR {sum(m['a']for m in A)/max(1,len(A)):.0f} lawan {sum(m['b']for m in A)/max(1,len(A)):.0f}")
    A=[m for m in MM if m['id']=='lok'];print('  lokal menang',f"{sum(m['w']for m in A)/max(1,len(A)):.0%} dari {len(A)}")
    print('  pindah kasta',dict(nk))
    for t in sorted(eko):A=eko[t];print(f'  kasta {t}: {len(A)} musim, masuk {sum(a[0]for a in A)/len(A):.0f}, keluar {sum(a[1]for a in A)/len(A):.0f}, OVR akhir {sum(a[2]for a in A)/len(A):.0f}')
    for lo,hi in((-99,-8),(-8,-3),(-3,3),(3,8),(8,99)):
        A=[m for m in MM if lo<=m['a']-m['b']<hi]
        if A:print(f'  selisih OVR {lo}..{hi}: {len(A)} match, menang {sum(m["w"]for m in A)/len(A):.0%}, perkiraan per game {sum(m["p"]for m in A)/len(A):.0%}')
    if e:print('error',e[:3])
shutil.rmtree(d)
