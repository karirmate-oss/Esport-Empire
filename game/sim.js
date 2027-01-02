// Simulasi pertandingan: peta 100x100, biru di kiri bawah, merah di kanan atas.
const Sim=(()=>{
const LANES=[[[9,91],[9,24],[24,9],[91,9]],[[9,91],[91,9]],[[9,91],[76,91],[91,76],[91,9]]];
const LEN=LANES.map(p=>p.slice(1).reduce((a,q,i)=>a+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0));
const ROLE=["EXP","Jungle","Mid","Gold","Roam"],BASE=[[9,91],[91,9]],PIT=[[34,34],[66,66]],MATA=[[2,98],[98,2]];// MATA: lingkaran di pojok, tempat hero muncul, recall, dan memulihkan darah
const CAMP=[[[24,62],[27,46],[40,74],[56,78]],[[76,38],[73,54],[60,26],[44,22]]];
// monster hutan: 0 buff biru (skill lebih cepat), 2 buff merah (serangan lebih sakit), 1 dan 3 monster kecil. darah, detik muncul lagi, gold, xp
const MONS=[[860,78,78,23],[540,56,52,12],[860,78,78,23],[540,56,52,12]],LBUF=75;
// semak dicerminkan terhadap diagonal supaya kedua sisi sama adilnya
const SMK=[[28,41],[41,28],[59,72],[72,59],[40,48],[48,40],[52,61],[61,52],[15,17],[17,15],[83,85],[85,83]],RS=4.6;
// Barang: nama, harga, damage, darah, tahan fisik, tahan sihir, potong cooldown, curi darah, anti pemulihan, tembus
const BRG={sepatu:["Sepatu Kilat",350,1.6,30,0,0,.02,0,0,0],golok:["Golok Rajawali",850,7.6,20,0,0,0,0,0,0],palu:["Palu Halilintar",850,7,45,0,0,0,0,0,0],busur:["Busur Angin",850,6,20,0,0,.05,0,0,0],taring:["Taring Haus",850,5.4,30,0,0,0,.07,0,0],bor:["Bor Zirah",850,5.4,20,0,0,0,0,0,.08],
tongkat:["Tongkat Bintang",850,7.6,20,0,0,0,0,0,0],bola:["Bola Petaka",850,7,45,0,0,0,0,0,0],kitab:["Kitab Arus",850,5.2,45,0,0,.08,0,0,0],kutuk:["Jarum Kutukan",850,5.4,30,0,0,0,0,.45,0],
zirah:["Zirah Beton",850,1.2,125,.07,0,0,0,0,0],jubah:["Jubah Kabut",850,1.2,125,0,.07,0,0,0,0],karang:["Perisai Karang",850,1.2,175,0,0,0,0,0,0],sabuk:["Sabuk Purba",850,1.6,135,0,0,.06,0,0,0],duri:["Jimat Duri",850,2,115,.02,.02,0,0,.35,0],lonceng:["Lonceng Penjaga",850,1.6,115,.02,.02,.06,0,0,0]};
const RAKIT={Tank:["sepatu","sabuk","karang","zirah","jubah","lonceng"],Fighter:["sepatu","palu","taring","sabuk","golok","karang"],Assassin:["sepatu","golok","bor","palu","taring","busur"],Marksman:["sepatu","busur","taring","golok","bor","palu"],Mage:["sepatu","kitab","tongkat","bola","kutuk","karang"],Support:["sepatu","lonceng","sabuk","kitab","karang","jubah"]};
const NAIK=600,XPL=Array.from({length:15},(_,i)=>i?48+29*Math.pow(i,1.5):0);
const hit=h=>{h.bd=42+h.lv*1.9;h.bh=920+h.lv*38;h.tf_=h.ts_=h.cr=h.ls=h.ah=h.pn=0;for(const[k,u]of h.brg){const b=BRG[k],m=u?1.4:1;h.bd+=b[2]*m;h.bh+=b[3]*m;h.tf_+=b[4]*m;h.ts_+=b[5]*m;h.cr+=b[6]*m;h.ls+=b[7]*m;h.ah=Math.max(h.ah,b[8]);h.pn+=b[9]*m}};
const naikL=(g,h)=>{while(h.lv<15&&h.xp>=XPL[h.lv]){h.lv++;hit(h)}};
// pemain dengan makro tinggi menyesuaikan barang dengan lawan, yang lain mengikuti rakitan biasa
const belanja=(g,h)=>{for(;;){const ds=h.gold-h.pakai;if(h.brg.length<6){let k=RAKIT[h.kls][h.brg.length];if(h.brg.length>1&&g.R()<h.mk/110){const E=g.H.filter(o=>o.s!==h.s),pul=E.filter(o=>o.kd.includes("sembuh")||["heal"].includes(o.ult)).length,sih=E.filter(o=>o.jd==="M").length,tb=["Tank","Support","Fighter"].includes(h.kls),pny=x=>h.brg.some(b=>b[0]===x),mau=pul>1&&!pny("duri")&&!pny("kutuk")?tb?"duri":h.jd==="M"?"kutuk":null:tb&&!pny(sih>2?"jubah":"zirah")?sih>2?"jubah":"zirah":null;if(mau)k=mau}
  if(h.brg.some(b=>b[0]===k))k=RAKIT[h.kls].find(x=>!h.brg.some(b=>b[0]===x))||k;if(ds<BRG[k][1])return;h.pakai+=BRG[k][1];h.brg.push([k,0]);hit(h)}
 else{const b=h.brg.find(b=>!b[1]&&b[0]!=="sepatu");if(!b||ds<NAIK)return;h.pakai+=NAIK;b[1]=1;hit(h)}}};
const pos=(l,t)=>{let d=Math.max(0,Math.min(1,t))*LEN[l],p=LANES[l];for(let i=1;i<p.length;i++){const s=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(d<=s||i===p.length-1){const k=Math.min(1,d/s);return[p[i-1][0]+(p[i][0]-p[i-1][0])*k,p[i-1][1]+(p[i][1]-p[i-1][1])*k]}d-=s}};
const D=(a,b,x,y)=>Math.hypot(a-x,b-y);
const rng=a=>{const R=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};R.state=()=>a|0;return R};

function create(teams,seed){
  const g={recallRules:2,t:0,over:-1,R:rng(seed),H:[],W:[],T:[],ev:[],kills:[0,0],turtle:[0,0],lord:[0,0],tac:[1,1],obj:null,nextObj:120,wave:10,push:[1,1],call:[1,1],think:0,mo:[null,null],dk:[null,null],mn:[0,0],hs:[[],[]],ak:[0,0]};
  teams.forEach((tm,s)=>{const hari=1+(g.R()-.5)*TL.hari;/* performa tim hari itu */tm.forEach((p,i)=>g.H.push({hm:1,dm:1,cv:0,lan:1,tf:1,far:1,vs:[],ult:null,kls:"Fighter",jd:"F",kd:["luka","luka"],mk:52,mek:52,ko:.5,cd:0,stun:0,sh:0,rage:0,weak:0,cast:-99,...p,sk:Math.pow(p.sk||1,TL.beda)*hari*(1+(g.R()-.5)*(p.tr==="tenang"?.05:.05+(100-(p.kon??60))/100*.14)),s,i,role:ROLE[i],x:MATA[s][0]+(s?-1:1)*[0,4,2,4,0][i],y:MATA[s][1]+(s?1:-1)*[4,4,2,0,0][i],gold:300,hp:1036,max:1036,dead:0,k:0,d:0,a:0,by:{},rec:0,camp:0,gx:0,gy:0,tg:null,dmg:0,gank:-1,lv:1,xp:0,brg:[],pakai:0,c1:0,c2:0,bm:-9,bb:-9,ic:0,or:null,b1:-99,b2:-99,buka:-9,gaib:-9,lh:true,lx:null,lt:-99,op:null,dc:0,ket:"",th:{},sm:-1,sg:0}))});
  g.J=[0,1].map(s=>CAMP[s].map((c,i)=>({s,i,x:c[0],y:c[1],hp:MONS[i][0],max:MONS[i][0],up:20})));g.mk=[];g.nc=g.nb=g.ni=g.nk=0;g.fm=[0,1].map(()=>({k:"pencar",u:0}));g.cl=[null,null];g.cu=[95,95];g.od=[null,null];g.oc=[60+g.R()*30,60+g.R()*30];g.H.forEach(hit);g.pit=PIT[0];/* Turtle pertama selalu di sisi lane EXP, seperti aslinya */g.cek=[{},{}];g.fk=[null,null];g.kum=[0,0];
  for(const s of[0,1]){for(let l=0;l<3;l++)[.13,.27,.4].forEach((f,k)=>{const t=s?1-f:f,[x,y]=pos(l,t);g.T.push({s,l,t,x,y,k,max:TL.thp[k],hp:TL.thp[k]})});g.T.push({s,l:-1,t:s,x:BASE[s][0],y:BASE[s][1],base:1,max:TL.base,hp:TL.base})}
  return g}

const say=(g,s,txt,big,x)=>g.ev.push({t:g.t,s,txt,big,...x});
// Hitungan kill per hero. Multi-kill: kill beruntun berjarak paling lama 10 detik. Streak: kill sejak mati terakhir, tingkat 3, 5, 7.
// Satu kill hanya menghasilkan satu nama: First Blood > Savage > Maniac > Triple > Shut Down > Double > streak > Slain.
const JEDA=10,TK=[[7,"unstoppable",3],[5,"mega",2],[3,"spree",1]];
const nama=(g,k,v)=>{k.mu=g.t-(k.mt??-99)<=JEDA?k.mu+1:1;if(k.mu===1)k.rt=(k.rt||0)+1;k.mt=g.t;k.st=(k.st||0)+1;const vs=v.st||0,m=[,,"double","triple","maniac","savage"][Math.min(5,k.mu)],tk=TK.find(x=>k.st>=x[0]);let n=g.kills[0]+g.kills[1]===1?"first":k.mu>2?m:vs>=3?"shutdown":k.mu===2?m:null;
  if(!n&&tk&&tk[2]>(k.tk||0)){n=tk[1];k.tk=tk[2]}return{kn:n||"slain",k:k.s*5+k.i,v:v.s*5+v.i,multi:k.mu,rantai:k.rt,streak:k.st,putus:vs}};
const gold=(g,s,n)=>g.H.forEach(h=>{if(h.s===s)h.gold+=n});
const outer=(g,s,l)=>g.T.filter(t=>t.s===s&&t.l===l&&t.hp>0).sort((a,b)=>b.k-a.k)[0]||g.T.find(t=>t.s===s&&t.base);
const front=(g,s,l)=>{const f=s?-1:1,w=g.W.filter(w=>w.s===s&&w.l===l).sort((a,b)=>(b.t-a.t)*f)[0],o=outer(g,s,l);let t=o.t+f*.015;if(w&&(w.t-t)*f>0)t=w.t-f*.02;return pos(l,t)};

// ---- penyeimbang: Lord bisa ditahan dan tim yang tertinggal punya jalan kembali ----
// lh darah Lord, ld serangan Lord ke turret, naik penguatan Lord berikutnya, jaga pengurang damage di dekat turret atau markas sendiri, kejar tambahan gold tim yang tertinggal, sg pertumbuhan serangan hero ke turret, beda pengaruh selisih kemampuan, hari naik turun performa tim, sendiri serangan Lord dan minion ke markas tanpa hero yang mengawal, sisa darah markas yang hanya bisa dihabisi hero, pukul serangan Lord ke hero lawan di dekatnya, berani keberanian hero yang bertarung di samping Lord, cepat batas bagian darah markas yang bisa hilang tiap detik, pulang jarak Lord saat tim bertahan mulai pulang ke markas yang sudah terbuka, recall lama recall, jalan kecepatan Lord (berangkat dari markas sendiri), kawal jarak Lord ke markas lawan saat tim mulai mengawal, tunggu kecepatan Lord yang belum dikawal
// thp darah turret (markas, tengah, luar), tdm serangan turret ke hero per detik, tdk serangan saat ada minion, tum kenaikan serangan tiap detik ke hero yang sama
const TL={thp:[4000,3200,2200],tdm:140,tdk:34,tum:.22,lh:5000,ld:100,naik:1.55,jaga:.12,kejar:1.1,dasar:.56,sg:1.2,tur:.35,base:3100,mati:3.1,beda:.3,hari:.13,sendiri:.15,sisa:.25,pukul:34,berani:1.8,cepat:.03,kawal:85,jalan:2.9,lama:500,recall:7,hati:1.12,skl:1.05,oh:4600,pulang:52,tunggu:.5};
const P=(g,s)=>g.pl?.[s],KG=[.12,.007];
// ---- momen keputusan ----
// Muncul dari keadaan nyata di peta. Tiap pilihan mengubah tujuan hero selama DUR detik; tepat tidaknya dibanding pilihan terbaik (f, -1 sampai 1) mengubah kekuatan sampai 6%.
const DUR=40,MOM={
 obj:["rebut","tukar","aman"],unggul:["push","objektif","farm"],kritis:["tahan","curi","lepas"],lordk:["ikut","pisah","sabar"],akhir:["war","pisah","sabar"]};
const kuat=(g,s)=>g.H.reduce((n,h)=>n+(h.s===s&&!h.dead&&h.dead<=0?Math.sqrt(Math.max(.05,h.hp/h.max))*DM(h)*h.sk*h.dm*(h.cd<=6?1.12:1)*(1-(h.tl||0)/600):0),0);
const nilai=(g,s,id)=>{const o=1-s,A=kuat(g,s),E=kuat(g,o),r=Math.max(-1.2,Math.min(1.2,Math.log((A+20)/(E+20)))),H=z=>g.H.filter(h=>h.s===z),mt=z=>H(z).filter(h=>h.dead>0).length,dn=mt(o)-mt(s),J=H(s)[1],jg=!J.dead&&J.hp>J.max*.45,cv=H(s).reduce((n,h)=>n+h.cv,0)/5-H(o).reduce((n,h)=>n+h.cv,0)/5,tb=[0,1].map(z=>g.T.filter(t=>t.s===z&&!t.base&&t.hp>0).length),L=g.obj?.lord,
 v={rebut:r*.8+(jg?.22:-.5),tukar:-Math.abs(r+.2)*.5+.2,aman:-r*.7-.15,push:dn*.28+r*.4-.15,objektif:g.obj?dn*.22+r*.6+(L?.25:.05)+(jg?0:-.5):-1,farm:-r*.7-dn*.15+.1,tahan:r*.8+.35-(tb[s]<4?0:.15),curi:g.obj&&jg?.05+(J.cd<=0?.25:-.1):-1,lepas:-r*.5+.1-(tb[s]<3?.5:0),ikut:r*.9+.35,pisah:.12-Math.abs(r)*.5+(H(s)[0].dead?-.7:.1),sabar:cv*1.1-r*.8,war:r*1.4-cv*.6};
 return MOM[id].filter(k=>v[k]>-1).map(k=>({k,f:Math.max(-1,Math.min(1,v[k]))}))};
const panggil=(g,s)=>{const z=1-KOM(g,s);g.H.forEach(h=>{if(h.s===s)h.dgr=g.t+g.R()*z*14})};
const foto=(g,s)=>{const q=z=>g.T.filter(t=>t.s!==z&&t.hp<=0).length;return(g.kills[s]-g.kills[1-s])+(q(s)-q(1-s))*1.6+(g.turtle[s]-g.turtle[1-s])*1.5+(g.lord[s]-g.lord[1-s])*3};
const managerTanya=(g,s)=>Array.isArray(g.tanyaSides)?!!g.tanyaSides[s]:!!(g.tanya&&!s);
const putus=(g,s,k)=>{const m=g.mo[s];if(!m)return;const o=m.o.find(x=>x.k===k)||m.o[0],mx=Math.max(...m.o.map(x=>x.f)),f=Math.max(-1,1-(mx-o.f)*2.2);g.mo[s]=null;panggil(g,s);g.dk[s]={k:o.k,f,id:m.id,t:g.t,u:g.t+DUR,q:foto(g,s),oleh:managerTanya(g,s)?"kamu":"coach"};if(o.k==="push"||o.k==="tukar"||o.k==="war"){const w=[0,1,2].map(l=>{const q=outer(g,1-s,l);return(q.base?3:q.k)*1+(1-q.hp/q.max)+Math.max(0,...g.W.filter(w=>w.s===s&&w.l===l).map(w=>s?1-w.t:w.t))});g.push[s]=w.indexOf(Math.max(...w))}};
// pilihan coach: makin tinggi taktiknya makin jarang salah baca
const coachP=(g,s)=>{const m=g.mo[s],z=(100-(g.ct?.[s]??50))/100;return[...m.o].map(o=>[o.f+(g.R()-.5)*1.5*z,o.k]).sort((a,b)=>b[0]-a[0])[0][1]};
function momen(g){for(const s of[0,1]){const d=g.dk[s];if(d&&g.t>=d.u){const q=foto(g,s)-d.q;(g.hs[s]).push({...d,h:q,ok:q>.4?1:q<-.4?-1:0});g.dk[s]=null}
  if(g.mo[s]){if(!managerTanya(g,s)||g.t-g.mo[s].t>12)putus(g,s,coachP(g,s));continue}
  if(g.dk[s]||g.t<110||g.t<g.mn[s])continue;const mt=z=>g.H.filter(h=>h.s===z&&h.dead>5).length,a=mt(1-s),b=mt(s);let id="";
  if(g.obj&&!g.obj.m?.[s]){(g.obj.m??=[0,0])[s]=1;if(g.obj.lord||g.t>200)id="obj"}else if(a>=2&&a>b)id="unggul";else if(b>=3&&b>a)id="kritis";else if(g.W.some(w=>w.s===s&&w.lord&&!w.m)){g.W.forEach(w=>{if(w.s===s&&w.lord)w.m=1});id="lordk"}else if(g.t>840&&!g.ak[s]){g.ak[s]=1;id="akhir"}
  if(!id)continue;const o=nilai(g,s,id);if(o.length<2)continue;g.mo[s]={id,o,t:g.t};g.mn[s]=g.t+75;if(!managerTanya(g,s))putus(g,s,coachP(g,s))}}
const GT={rebut:2,objektif:2,curi:2,push:1,tukar:1,ikut:1,war:1,tahan:1,aman:0,farm:0,lepas:0,sabar:0,pisah:0},DK=(g,s)=>g.dk[s]?g.dk[s].k:"",fok=(g,s)=>(g.dk[s]?1+g.dk[s].f*.06:1)*(g.od[s]?1+g.od[s].f*(g.od[s].oleh==="kamu"?.1:.07):1);
// ---- instruksi tim dan pemain ----
// Setiap instruksi mengubah tujuan para pemain selama lama detik. Hasilnya dinilai dari yang benar terjadi: kill, turret, objektif, gold.
const PRT={kumpul:36,pencar:45,culik:32,hutan:38,visi:32,tahan2:36,split:48,serbu:32},SRH={farm:60,aman:55,ikut:55,gank:45,split:60,visi:45,temani:60,hutan:45};
const hargaT=(g,s)=>foto(g,s)+(total(g,s)-total(g,1-s))/750,rekam=(g,s)=>({v:hargaT(g,s),k:g.kills[s],d:g.kills[1-s],t:g.T.filter(t=>t.s!==s&&t.hp<=0).length,l:g.T.filter(t=>t.s===s&&t.hp<=0).length,o:g.turtle[s]+g.lord[s],m:g.H.reduce((n,h)=>n+(h.s===s?h.mc||0:0),0),g:total(g,s)-total(g,1-s)});
const beda=(g,s,q)=>{const z=rekam(g,s);return{v:z.v-q.v,k:z.k-q.k,d:z.d-q.d,t:z.t-q.t,l:z.l-q.l,o:z.o-q.o,m:z.m-q.m,g:Math.round(z.g-q.g)}};
const tutupO=(g,s)=>{const d=g.od[s];if(!d)return;g.od[s]=null;const b=beda(g,s,d.q);if(g.t-d.t>9)g.hs[s].push({...d,h:b.v,b,ok:d.k==="tahan2"?b.l<1&&b.d<2?1:b.v<-1.5?-1:0:b.v>.35?1:b.v<-.35?-1:0,prt:1})};
const jauhL=(g,e,o)=>!g.H.some(a=>a.s===e.s&&a!==e&&!a.dead&&D(a.x,a.y,e.x,e.y)<17)&&(!g.T.some(t=>t.s===e.s&&t.hp>0&&D(t.x,t.y,e.x,e.y)<11)||e.hp<e.max*(o?.45:.3));
const mangsa=(g,s,o)=>g.H.filter(e=>e.s!==s&&!e.dead&&(e.lh||e.lx!=null&&g.t-e.lt<6)&&D(e.x,e.y,...BASE[1-s])>18&&jauhL(g,e,o));
// nilai tiap instruksi pada keadaan sekarang, -1 sampai 1. Dipakai coach, saran di layar, dan ketepatan instruksi
const ciri=(g,s)=>{const o=1-s,md=z=>g.H.filter(h=>h.s===z&&h.dead>4).length,H=g.H.filter(h=>h.s===s&&!h.dead),E=g.H.filter(h=>h.s===o&&!h.dead),hp=L=>L.reduce((n,h)=>n+h.hp/h.max,0),ob=g.obj?1:Math.max(0,1-(g.nextObj-g.t)/30),lo=g.obj?.lord||!g.obj&&g.nextObj>=475?1:0;
 return{r:Math.max(-1.2,Math.min(1.2,Math.log((kuat(g,s)+20)/(kuat(g,o)+20)))),dn:md(o)-md(s),ob,lo:ob*lo,t:Math.min(1.5,g.t/720),iso:mangsa(g,s,1).some(e=>H.filter(h=>h.hp>h.max*.5&&D(h.x,h.y,e.x,e.y)<34).length>1)?1:0,eg:E.filter(e=>e.lh&&g.T.some(q=>q.s===s&&q.hp>0&&D(q.x,q.y,e.x,e.y)<17)).length/3,js:g.J[o].filter(c=>c.hp>0&&c.up<=g.t).length/4,ej:g.H[o*5+1].dead>6?1:0,hp:(hp(H)-hp(E))/3,lw:g.W.some(w=>w.s===s&&w.lord)?1:0,ll:g.W.some(w=>w.s===o&&w.lord)?1:0,x:g.H[s*5].dead?1:0}};
const nilaiO=(g,s)=>{const x=ciri(g,s),c=v=>Math.max(-1,Math.min(1,v)),aw=x.t<.55;
 return{kumpul:c(-.05+x.dn*.22+x.r*.4+x.ob*.45+(aw?-.35:.1)+x.lw*.35),pencar:c(.35-x.ob*.8-Math.abs(x.dn)*.12+(aw?.2:-.05)-x.eg*.7-(x.ll+x.lw)*.4),culik:c((x.iso?.7:-.45)+x.r*.12-x.ob*.15),hutan:x.js?c(-.05+x.js*.15+x.r*.45+x.ej*.5-x.ob*.35-x.eg*.5):-1,visi:c(-.1+x.ob*.65-x.eg*.4-x.ll*.2),tahan2:c(-.2-x.r*.55-x.dn*.3+x.eg*.6+x.ll*.55-x.lw*.4),split:x.x?-1:c(-.05+(aw?-.25:.15)-x.ob*.15-x.eg*.4-x.ll*.3-Math.abs(x.r)*.15),serbu:c(-.35+x.r*.75+x.dn*.4+x.lw*.35+(aw?-.25:0)-x.ll*.3)}};
const saranO=(g,s,ct)=>{const N=nilaiO(g,s),z=(100-(ct??g.ct?.[s]??50))/100;return Object.entries(N).map(([k,f])=>[f+(g.R()-.5)*z*.9,k]).sort((a,b)=>b[0]-a[0])[0][1]};
const perintah=(g,s,k,oleh)=>{if(g.over>=0||!PRT[k])return 0;tutupO(g,s);const f=nilaiO(g,s)[k];g.od[s]={k,f,t:g.t,u:g.t+PRT[k],q:rekam(g,s),oleh:oleh||"kamu"};g.oc[s]=g.t+PRT[k]+18+g.R()*22;panggil(g,s);if(k==="kumpul"||k==="serbu"||k==="split"){const w=[0,1,2].map(l=>{const q=outer(g,1-s,l);return(q.base?3:q.k)+(1-q.hp/q.max)*1.4+Math.max(0,...g.W.filter(w=>w.s===s&&w.l===l).map(w=>s?1-w.t:w.t))});g.push[s]=w.indexOf(Math.max(...w));if(k==="split"&&g.push[s]===0)g.push[s]=w[1]>w[2]?1:2}if(k==="culik")g.cu[s]=0;if(g.t>330&&(k==="kumpul"||k==="serbu"||k==="pencar"))g.fm[s]={k:k==="pencar"?"pencar":"grup",u:g.t+PRT[k]};for(const h of g.H)if(h.s===s)h.dc=Math.min(h.dc,h.dgr||0);return 1};
const suruh=(g,i,k)=>{const h=g.H[i];if(!h||g.over>=0||!SRH[k])return 0;h.or={k,t:g.t,u:g.t+SRH[k]};h.op=null;h.dc=0;h.dgr=g.t;return h.dead?3:h.hp<h.max*.34&&k!=="aman"?2:1};
const OD=(g,s)=>g.od[s]?g.od[s].k:"",OR=(g,h)=>h.or&&h.or.u>g.t?h.or.k:"";
// Untung dan risiko tiap instruksi. sr serangan, tr serangan yang diterima, em gold, xp. Coach yang memilih sendiri hanya mendapat sebagian (.65)
const kk=(g,s,v)=>1+(v-1)*(g.od[s].oleh==="kamu"?1:.65),tmn=(g,h,r)=>g.H.filter(o=>o.s===h.s&&o!==h&&!o.dead&&D(o.x,o.y,h.x,h.y)<r).length;
const srO=(g,h,v)=>{const k=OD(g,h.s);if(!k)return 1;const c=g.cl[h.s],hd=z=>g.H.filter(q=>q.s===z&&!q.dead).length,x=k==="kumpul"?tmn(g,h,14)>2?g.obj?1.3:1.18:1:k==="pencar"?tmn(g,h,14)>1?.88:1:k==="culik"?v&&(c&&c.v===v||tmn(g,v,15)===0)?1.38:.97:k==="visi"?D(h.x,h.y,(g.obj||{x:g.pit[0]}).x,(g.obj||{y:g.pit[1]}).y)<19?1.13:1:k==="serbu"?hd(h.s)>hd(1-h.s)?1.5:1.16:k==="tahan2"?h.df?1.1:.92:1;return kk(g,h.s,x)};
const trO=(g,h)=>{const k=OD(g,h.s);if(!k)return 1;return kk(g,h.s,k==="serbu"?1.13:k==="tahan2"?h.df?.76:1:k==="split"?h.role==="EXP"?1.08:.88:1)};
const emO=(g,h)=>{const k=OD(g,h.s);return k?kk(g,h.s,{kumpul:.9,pencar:1.55,culik:.9,hutan:1.05,visi:.9,tahan2:1,split:1,serbu:.85}[k]):1};
const NY=h=>h.bh,DM=h=>h.bd;
// komunikasi tim 0-1: kekompakan dan kapten. Menentukan cepatnya perintah sampai, fokus ke satu target, dan apakah tim saling menunggu
const KOM=(g,s)=>g.H[s*5].ko;
// New matches use an interruptible, stationary recall. Old online checkpoints retain legacy rules.
function cancelRecall(g,h){if(g.recallRules!==2)return;h.recBlockedUntil=Math.max(h.recBlockedUntil||0,g.t+1.5);if(h.rec>0||h.rcl){h.rec=0;h.rcl=0;h.ket="Recall gagal"}}
function hurt(g,v,d,a){if(v.sh>0)d*=.5;if(a)d*=1-Math.max(0,(a.jd==="M"?v.ts_:v.tf_)-a.pn*.5)+a.pn*.5;if(D(v.x,v.y,...MATA[v.s])<6)d*=.12;if(v.df)d*=1-TL.jaga;if(a)d*=trO(g,v);if(v.tr==="agresif")d*=1.05;if(d>0)cancelRecall(g,v);v.hp-=d;if(a)v.by[a.i]=g.t,a.dmg+=d;
  if(v.hp>0||v.dead)return;v.hp=0;v.d++;v.dead=8+g.t/60*TL.mati;v.rec=0;if(g.recallRules===2)v.rcl=0;const o=1-v.s;
  let k=a;if(!k){const l=Object.entries(v.by).filter(e=>g.t-e[1]<12).sort((p,q)=>q[1]-p[1])[0];if(l)k=g.H.find(h=>h.s===o&&h.i==l[0])}
  if(k){k.k++;/* menjatuhkan lawan yang lebih kaya atau sedang streak dibayar lebih */k.xp+=26;k.gold+=260*Math.max(.55,Math.min(2,1+(v.gold-k.gold)/(k.gold+500)*1.6))+((v.st||0)>=3?160:0);g.kills[o]++;for(const b of["bm","bb"])if(v[b]>g.t+6){k[b]=Math.max(k[b],g.t+45);v[b]=-9}const q=g.cl[o];if(q&&q.v===v){q.ok=1;q.u=g.t;g.nk++}let n=0;for(const h of g.H)if(h.s===o&&h!==k&&g.t-(h.by2?.[v.i]??-99)<10){h.a++;h.xp+=14;h.gold+=110;n++}
    say(g,o,`${k.hero} mengalahkan ${v.hero}`,0,{...nama(g,k,v),...(g.cl[o]?.ok?{culik:1}:{})});
    if(g.H.filter(h=>h.s===v.s).every(h=>h.dead))say(g,o,"WIPE OUT",1)}else say(g,o,`${v.hero} gugur oleh turret`);
  v.st=0;v.tk=0;v.by={};v.op=null;v.lx=null}

// Jangkauan turret 8. Tanpa minion teman, hero berputar di luar jangkauan; hanya boleh masuk sebentar untuk menghabisi lawan sekarat bersama teman
const TJ=9.2,lindungT=(g,s,t)=>g.W.some(w=>w.s===s&&w.x!=null&&(w.lord||w.hp>150)&&D(w.x,w.y,t.x,t.y)<8.6),bahayaT=(g,h,x,y,r)=>g.T.find(t=>t.s!==h.s&&t.hp>0&&D(t.x,t.y,x,y)<(r||TJ)&&!lindungT(g,h.s,t)&&!(t.base&&g.H.filter(o=>o.s===h.s&&!o.dead&&D(o.x,o.y,t.x,t.y)<15).length>2));
const nekat=(g,h,v)=>v&&v.role&&v.hp<v.max*.2&&h.hp>h.max*.55&&g.H.filter(o=>o.s===h.s&&o!==h&&!o.dead&&D(o.x,o.y,v.x,v.y)<13).length>0;
// satu langkah ke tujuan dengan memutari turret berbahaya
const jalan=(g,h,q)=>{let dx=h.gx-h.x,dy=h.gy-h.y;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;const t=bahayaT(g,h,h.x+dx*Math.max(q,1.2),h.y+dy*Math.max(q,1.2));if(t&&!nekat(g,h,h.tg)){const rx=h.x-t.x,ry=h.y-t.y,r=Math.hypot(rx,ry)||1,ux=rx/r,uy=ry/r;if(r<TJ-.5){dx=ux;dy=uy}else{const k=(dx*-uy+dy*ux)>=0?1:-1,tx=-uy*k,ty=ux*k;if(D(t.x,t.y,h.gx,h.gy)<TJ&&dx*tx+dy*ty<.35)return;dx=tx+ux*.12;dy=ty+uy*.12;const z=Math.hypot(dx,dy);dx/=z;dy/=z}}h.x=Math.max(2,Math.min(98,h.x+dx*q));h.y=Math.max(2,Math.min(98,h.y+dy*q))};
// Penglihatan: lawan terlihat kalau ada hero, turret, atau minion sekutu di dekatnya. Di dalam semak hanya terlihat dari sangat dekat atau setelah semaknya diperiksa.
function lihat(g){for(const o of g.H){if(o.dead)continue;o.sm=SMK.findIndex(b=>D(b[0],b[1],o.x,o.y)<RS);const s=1-o.s,sm=o.sm>=0||o.gaib>g.t;let v=o.buka>g.t||o.sm>=0&&(g.cek[s][o.sm]||0)>g.t;
  if(!v)for(const e of g.H)if(e.s===s&&!e.dead&&D(e.x,e.y,o.x,o.y)<(sm?5:16)){v=true;break}
  if(!v&&!sm)v=g.T.some(t=>t.s===s&&t.hp>0&&D(t.x,t.y,o.x,o.y)<14)||g.W.some(w=>w.s===s&&w.x!=null&&D(w.x,w.y,o.x,o.y)<9);
  o.lh=v;if(v){o.lx=o.x;o.ly=o.y;o.lt=g.t}
  // ingatan posisi dibuang kalau tempatnya sudah terlihat kosong
  else if(o.lx!=null&&g.H.some(e=>e.s===s&&!e.dead&&D(e.x,e.y,o.lx,o.ly)<10))o.lx=null}}
const KETO={intai:"Cari gank",kawal:"Kawal buff",sapu:"Bantu lane",culik:"Culik",curi:"Curi hutan",temani:"Temani Gold",obj:"Ke ",jalur:"Farming",hutan:"Hutan",gank:"Gank",bantu:"Bantu teman",dorong:"Dorong",cek:"Cek semak",sergap:"Sembunyi",tunggu:"Tunggu tim"};
const catat=(g,h,k,txt)=>{if(g.t-(h.ct?.[k]??-99)<40)return;(h.ct??={})[k]=g.t;g.ev.push({t:g.t,s:h.s,txt,ai:1})};
// Tiap pemain menilai semua pilihan dari keadaan yang ia ketahui. Makro tinggi: penilaian lebih tepat, lebih cepat, dan ingat posisi lawan lebih lama.
function putuskan(g,h,C){const s=h.s,o=1-s,hp=h.hp/h.max,ul=h.lv>=4&&h.cd<=0,mk=h.mk/100,O=g.obj,P0=O||{x:g.pit[0],y:g.pit[1],lord:g.nextObj>=475},sisa=O?0:g.nextObj-g.t,L=[],K=C.K,ro=h.role,add=(k,u,x,y,l)=>L.push({k,u,x,y,l});
  const ln=ro==="EXP"?0:ro==="Mid"?1:ro==="Gold"?2:P(g,s)==="gold"?2:P(g,s)==="invade"&&g.t<300?1:Math.floor(g.t/35)%2?1:2,F=front(g,s,ln),tw=outer(g,s,ln);
  // lane yang sedang ditekan minion lawan membuat laner berat meninggalkannya
  const tekan=g.W.some(w=>w.s===o&&w.l===ln&&w.x!=null&&D(w.x,w.y,tw.x,tw.y)<13)?.2:0,awal=g.t<420,pc=g.fm[s].k==="pencar",od=OD(g,s),or=OR(g,h);
  const cs=(z,n)=>g.J[z].filter(c=>c.hp>0?c.up<=g.t+n:c.nx&&c.nx<=g.t+Math.min(n,D(c.x,c.y,h.x,h.y)/2.7+1.5)).map(c=>[D(c.x,c.y,h.x,h.y)-(c.i%2?0:14),c]).sort((a,b)=>a[0]-b[0])[0]?.[1],cr=ro==="Jungle"?cs(s,g.t<21?22:13):null;
  if(ro==="Jungle"){if(cr)add("hutan",(h.lv<4&&g.t<118?1.6:awal?1.24:1.06)-(g.t>540&&!pc?.12:0)-(h.lv>3&&cr.i%2?.08:0),cr.x,cr.y,[s,cr.i]);else{/* hutan kosong: mengintai lane yang lawannya paling maju, dari semak terdekat; atau mengambil monster lawan */const LL=[0,1,2].map(l=>{const q=front(g,s,l),e=C.E.filter(e=>D(e.lx,e.ly,q[0],q[1])<17),mj=e.reduce((m,e)=>Math.max(m,D(e.lx,e.ly,...BASE[o])),0);return[mj*.012+(e.length===1?.25:e.length?.08:-.2)+e.reduce((n,e)=>n+1-e.hp/e.max,0)*.3-D(q[0],q[1],h.x,h.y)*.006,q,l]}).sort((a,b)=>b[0]-a[0])[0],b=SMK.map((b,i)=>[D(b[0],b[1],...LL[1]),i]).sort((a,b)=>a[0]-b[0])[0];add("intai",.62+(h.lv>3?.12:0),b[0]<22?SMK[b[1]][0]:LL[1][0],b[0]<22?SMK[b[1]][1]:LL[1][1],LL[2]);const ej=g.H[o*5+1],c=cs(o,2);if(h.lv>3&&c&&(ej.dead>6||ej.lx!=null&&g.t-ej.lt<9&&D(ej.lx,ej.ly,c.x,c.y)>38)&&C.E.filter(e=>D(e.lx,e.ly,c.x,c.y)<18).length===0)add("curi",.86-D(c.x,c.y,h.x,h.y)*.004,c.x,c.y,[o,c.i])}}else add("jalur",({EXP:.55,Mid:.5,Gold:.66,Roam:.3})[ro]+tekan-(g.t>540?.16:0)+(pc?g.t>540?.34:.14:0)+(ro==="Gold"&&P(g,s)==="gold"?.08:0)+(["aman","farm","sabar","lepas"].includes(K)?.16:0),F[0],F[1],ln);
  // mengambil monster di hutan lawan: saat diperintah, rencana invade, atau jungler lawan sedang gugur
  if(ro==="Jungle"||ro==="Roam"||ro==="Mid"&&od==="hutan"){const c=cs(o,3),ps=od==="hutan"||or==="hutan",ej=g.H[o*5+1];if(c&&(ps||ro==="Jungle"&&h.lv>3&&(ej.dead>9||P(g,s)==="invade")))add("curi",(ps?1.12:.6)+(hp-.6)*.4-D(c.x,c.y,h.x,h.y)*.003,c.x,c.y,[o,c.i])}
  if(ro==="Roam"&&g.t<62){const J=g.H[s*5+1];if(!J.dead)add("kawal",g.t<52?1.1:.6,J.x,J.y)}
  if((ro==="Mid"||ro==="Roam")&&g.t>75&&!g.W.some(w=>w.s===o&&w.l===1&&w.x!=null&&D(w.x,w.y,...front(g,s,1))<15)){const L2=[0,2].map(l=>{const q=front(g,s,l),e=C.E.filter(e=>D(e.lx,e.ly,q[0],q[1])<16).length,a=C.A.filter(a=>D(a.x,a.y,q[0],q[1])<16&&a!==h).length;return[(e&&a?.2:0)+(a+1>e?.1:-.15)+(g.sp?.[s]===l?-.12:0)-D(q[0],q[1],h.x,h.y)*.004,q,l]}).sort((a,b)=>b[0]-a[0])[0];add("sapu",(ro==="Mid"?.6:.52)+L2[0]+(hp-.6)*.3,L2[1][0],L2[1][1],L2[2])}
  if(ro==="Roam"){const G=g.H[s*5+3];if(!G.dead)add("temani",(or==="temani"?1.3:awal&&g.t>25?.4:.22)+(tekan&&ln===2?.05:0),G.x,G.y)}
  if(O||sisa<27&&g.kr===g.nextObj&&(ro!=="Gold"||g.t>440)){const jr=D(P0.x,P0.y,h.x,h.y),A=C.A.filter(a=>D(a.x,a.y,P0.x,P0.y)<20).length,E=C.E.filter(e=>D(e.lx,e.ly,P0.x,P0.y)<20).length;
    let u=({EXP:.58,Jungle:.95,Mid:.8,Gold:.4,Roam:.86})[ro]+(P0.lord?.32:0)+(hp-.65)*.6+(ul?.1:-.07)-jr*.0032-(ro==="EXP"||ro==="Gold"?tekan:0)+Math.max(-.3,Math.min(.24,(A-E)*.07));
    if(ro==="Gold"&&!awal)u+=.18;if(g.call[s]&&(ro!=="Gold"||P0.lord)&&!(ro==="EXP"&&tekan&&P0.x>50))u+=.62;u+=K==="rebut"||K==="objektif"?.32:K==="curi"?(ro==="Jungle"||ro==="Roam"?.32:-.4):K?-.55:g.call[s]?.06:-.3;if(g.tac[s]===2)u+=.07;if(P(g,s)==="turtle"&&!P0.lord)u+=.12;if(!O&&!g.call[s])u-=.2;
    if(h.tr==="agresif")u+=.06;const f=s?-1:1,tg=A<2&&E>=3&&jr>9?9:2;add(tg>2?"tunggu":"obj",u,P0.x-f*tg,P0.y+f*tg)}
  // roamer (dan mid yang paham makro) membuka penglihatan sebelum dan selama objektif
  if((ro==="Roam"||ro==="Mid"&&(mk>.68||od==="visi")||or==="visi")&&(O||sisa<26||od==="visi"||or==="visi")){const vs=od==="visi"||or==="visi",px=O||sisa<34?P0:{x:front(g,s,1)[0],y:front(g,s,1)[1]};let bs=-1,bd=99;SMK.forEach((b,i)=>{if((g.cek[s][i]||0)<g.t+4&&D(b[0],b[1],px.x,px.y)<(vs?30:17)){const d=D(b[0],b[1],h.x,h.y);if(d<bd)bd=d,bs=i}});if(bs>=0)add("cek",(vs?1.2:ro==="Roam"?.98:.62)+(hp-.6)*.4-bd*.004,SMK[bs][0],SMK[bs][1],bs)}
  if(["push","tukar","war","ikut"].includes(K)||K==="pisah"&&ro==="EXP"&&g.t>300||!["aman","farm","sabar","lepas"].includes(K)&&(g.t>540||g.siege?.[s]>g.t)){const l=K==="pisah"&&ro==="EXP"?g.push[s]===0?2:0:ro==="EXP"&&P(g,s)==="split"&&g.push[s]!==0?0:g.push[s],q=front(g,s,l);add("dorong",(K&&K!=="pisah"?.98:g.t>540?.74:.7)+(pc&&!K?-.3:g.t>330?.12:0)-(ro==="Jungle"&&cr?.16:0)+(hp-.65)*.4+(g.tac[s]===1?.05:0)-(ro==="Gold"&&awal?.1:0),q[0],q[1],l)}
  if(ro==="Jungle"||ro==="Roam"||ro==="Mid"&&g.t>150){let bl=-1,bu=0;for(let l=0;l<3;l++){const q=front(g,s,l),E=C.E.filter(e=>D(e.lx,e.ly,q[0],q[1])<16),A=C.A.filter(a=>D(a.x,a.y,q[0],q[1])<16).length;if(!E.length)continue;const v=(ro==="Jungle"?h.lv<4?-.6:cr?-.22:.3:0)+(A+1-E.length)*.1+E.reduce((n,e)=>n+(1-e.hp/e.max),0)*.22-D(q[0],q[1],h.x,h.y)*.003;if(bl<0||v>bu)bu=v,bl=l}if(bl>=0){const q=front(g,s,bl);add("gank",({Jungle:.47,Roam:.42,Mid:.36})[ro]+bu+(ul?.09:0)+(P(g,s)==="invade"&&g.t<360?.12:0)+(h.tr==="agresif"?.05:0),q[0],q[1],bl)}}
  let bt=null,bv=0;for(const a of C.A){if(!a.tg?.role||a===h)continue;const d=D(a.x,a.y,h.x,h.y);if(d>(pc?ro==="Jungle"&&cr?18:27:42))continue;const n=C.E.filter(e=>D(e.lx,e.ly,a.x,a.y)<13).length-C.A.filter(x=>D(x.x,x.y,a.x,a.y)<13).length,v=.5+n*.07+C.kom*.16-d*.007-(pc?.06:0);if(v>bv)bv=v,bt=a}if(bt)add("bantu",bv+(hp-.6)*.3+(ul?.06:0)-(ro==="Gold"?.1:0),bt.x,bt.y);
  if((ro==="Roam"||h.kls==="Assassin")&&g.t>70&&!C.dekat){const b=SMK.map((b,i)=>[D(b[0],b[1],h.x,h.y)+D(b[0],b[1],50,50)*.4,i]).sort((x,y)=>x[0]-y[0])[0][1];if(h.sg<g.t)add("sergap",.44+(h.kls==="Assassin"?.07:0)+(P(g,s)==="invade"?.07:0),SMK[b][0],SMK[b][1],b)}
  // instruksi tim lalu instruksi khusus pemain ini menggeser pilihannya
  const W={kumpul:{dorong:.42,obj:.22,jalur:-.3,hutan:-.3,temani:-.2},pencar:{jalur:.34,hutan:.28,bantu:-.25,dorong:-.4,obj:-.2},hutan:{},visi:{sergap:-.1},tahan2:{dorong:-.7,gank:-.3,curi:-.5,jalur:.15,obj:-.25},split:ro==="EXP"?{dorong:.6,obj:-.4,bantu:-.4}:{dorong:.12,jalur:.1,bantu:-.1},serbu:{dorong:.46,bantu:.28,jalur:-.35,hutan:-.35},culik:{gank:.12,sergap:.1}}[od]||{},V={farm:{jalur:.7,hutan:.7,dorong:-.3,obj:-.35,bantu:-.5,gank:-.5},aman:{jalur:.4,hutan:.3,gank:-.6,bantu:-.3,curi:-.6,dorong:-.3},ikut:{bantu:.4,dorong:.4,obj:.35,jalur:-.35,hutan:-.35},gank:{gank:.55,sergap:.15,hutan:-.3,jalur:-.3},split:{dorong:.75,obj:-.5,bantu:-.5},visi:{},temani:{},hutan:{}}[or]||{};
  if(or==="split"||od==="split"&&ro==="EXP"){const l=ro==="Gold"?2:ro==="EXP"?0:ln,q=front(g,s,l),i=L.findIndex(x=>x.k==="dorong");if(i>=0)L.splice(i,1);add("dorong",.7,q[0],q[1],l)}
  else if((od==="kumpul"||od==="serbu"||or==="ikut")&&!L.some(x=>x.k==="dorong")){const q=front(g,s,g.push[s]);add("dorong",.7,q[0],q[1],g.push[s])}
  for(const x of L)x.u+=(W[x.k]||0)+(V[x.k]||0);
  const nz=(.05+(1-mk)*.42)*(h.tr==="tenang"?.75:1);for(const x of L){x.u+=(g.R()-.5)*2*nz+(h.op&&h.op.k===x.k&&h.op.l===x.l?.1:0)}
  L.sort((a,b)=>b.u-a.u);const q=L[0];if(q.k!==h.op?.k){if(q.k==="cek")catat(g,h,"cek",`${h.hero} cek semak`);else if(q.k==="obj"&&O&&(ro==="EXP"||ro==="Gold"))catat(g,h,"obj",`${h.hero} ikut rebutan ${O.lord?"Lord":"Turtle"}`);else if(q.k==="jalur"&&O&&ro!=="Gold")catat(g,h,"jalur",`${h.hero} memilih jaga lane`);else if(q.k==="sergap")h.sg=g.t+70}
  h.dc=g.t+(q.k==="sergap"?9:q.k==="hutan"||q.k==="curi"?4:2.5+(1-mk)*3);return q}
// berpencar atau berkumpul: tim farming terpisah lebih dulu, lalu berkumpul untuk objektif, dorongan, atau saat unggul jumlah
const irama=(g,s)=>{const F=g.fm[s],o=1-s,md=z=>g.H.filter(h=>h.s===z&&h.dead>5).length,dn=md(o)-md(s),k=DK(g,s),ganti=(k,u)=>{if(F.k!==k)F.t=g.t;F.k=k;F.u=g.t+u};if(OD(g,s)&&g.od[s].k!=="visi"&&g.t<F.u)return;
  if(g.t<330)return ganti("pencar",5);if(["push","objektif","ikut","war","rebut"].includes(k)||g.obj&&g.call[s]||dn>1||g.W.some(w=>w.s===s&&w.lord))return ganti("grup",12);if(dn<-1||["farm","aman","sabar","lepas"].includes(k))return ganti("pencar",12);
  if(g.t>=F.u)F.k==="grup"?ganti("pencar",(g.t>720?24:46)+g.R()*(g.t>720?12:24)+[8,-8,0][g.tac[s]]):ganti("grup",(g.t>720?42:24)+g.R()*14+[-4,6,0][g.tac[s]])};
// menculik: cari lawan yang sendirian, lalu Roamer dan satu atau dua teman terdekat datang bersama
const culik=g=>{for(const s of[0,1]){const c=g.cl[s];if(c&&(c.ok||c.v.dead||g.t>c.u||c.H.filter(i=>!g.H[i].dead).length<2||!jauhL(g,c.v,1)&&g.H.filter(a=>a.s!==s&&!a.dead&&D(a.x,a.y,c.v.x,c.v.y)<14).length>c.H.length)){if(!c.ok&&c.v.dead)c.ok=1;g.cl[s]=null;g.cu[s]=g.t+34+g.R()*22;for(const i of c.H)g.H[i].dc=g.t}
  if(g.cl[s]||g.t<g.cu[s]||g.t<95||DK(g,s)==="aman")continue;const ps=OD(g,s)==="culik"||g.H.some(h=>h.s===s&&["Roam","Jungle","Mid"].includes(h.role)&&OR(g,h)==="gank"),mk=g.H.reduce((n,h)=>n+(h.s===s?h.mk:0),0)/500;if(!ps&&g.R()>.14+mk*.22)continue;
  const A=g.H.filter(h=>h.s===s&&!h.dead&&h.hp>h.max*.52&&h.mode!=="bertahan"&&h.mode2!=="heal"&&!["farm","aman","split","temani"].includes(OR(g,h))),J=ps?48:36;let b=null,bv=.15;
  for(const e of mangsa(g,s,ps)){const L=A.filter(h=>h.role!=="Gold"&&(h.role!=="Jungle"||h.lv>3)).map(h=>[D(h.x,h.y,e.lx??e.x,e.ly??e.y)-(h.role==="Roam"?9:h.role==="Jungle"?5:0),h]).filter(x=>x[0]<J).sort((x,y)=>x[0]-y[0]).slice(0,ps?3:2);if(L.length<2)continue;const v=1.1-L[1][0]*.016+(1-e.hp/e.max)*.5+(["Marksman","Mage","Assassin"].includes(e.kls)?.15:0)-(g.obj&&!ps?.35:0);if(v>bv)bv=v,b={v:e,H:L.map(x=>x[1].s*5+x[1].i),u:g.t+19,t:g.t}}
  if(b){g.cl[s]=b;catat(g,g.H[b.H[0]],"culik",`${g.H[b.H[0]].hero} mengajak culik ${b.v.hero}`)}else g.cu[s]=g.t+(ps?2:5)}};
function plan(g){lihat(g);
  for(const s of[0,1]){if(g.od[s]&&g.t>=g.od[s].u)tutupO(g,s);if(!g.od[s]&&g.t>100&&g.t>g.oc[s]+(g.tanya&&!s?26:0))perintah(g,s,saranO(g,s),"coach");irama(g,s)}
  for(const h of g.H)if(h.or&&g.t>=h.or.u)h.or=null;culik(g);
  if(g.t>540&&Math.floor(g.t/50)!==g.pk){g.pk=Math.floor(g.t/50);for(const s of[0,1]){const alive=[0,1,2].map(l=>outer(g,1-s,l).k??-1);const lord=g.W.find(w=>w.s===s&&w.lord);g.push[s]=lord?lord.l:g.R()<.6?alive.indexOf(Math.min(...alive)):Math.floor(g.R()*3)}}
  for(const s of[0,1]){const dn=g.H.filter(h=>h.s!==s&&h.dead>4).length-g.H.filter(h=>h.s===s&&h.dead).length;if(g.t>150&&dn>=1&&g.t>(g.siege?.[s]||0)){(g.siege??=[0,0])[s]=g.t+45;const k=[0,1,2].map(l=>outer(g,1-s,l).k??-1),w=[0,1,2].map(l=>{const q=g.W.filter(w=>w.s===s&&w.l===l).map(w=>s?1-w.t:w.t);return Math.max(0,...q)});g.push[s]=w.indexOf(Math.max(...w))}}
  const LJ=[0,1].map(s=>{const w=g.W.find(w=>w.s!==s&&w.lord&&w.x!=null);if(!w)return null;const t=outer(g,s,w.l);return D(w.x,w.y,t.x,t.y)<(t.base?TL.pulang:t.k===0?32:26)?t:null}),
  // Lord sendiri yang sudah mendekati markas lawan: dikawal, supaya match ditutup oleh pemain
  KL=[0,1].map(s=>g.W.find(w=>w.s===s&&w.lord&&w.x!=null&&D(w.x,w.y,...BASE[1-s])<TL.kawal)||null),
  // menang war besar dan jalan ke markas sudah terbuka (atau turret terakhir tinggal satu): langsung menutup match
  TT=[0,1].map(s=>{const hd=g.H.filter(h=>h.s===s&&!h.dead).length,E=g.H.filter(h=>h.s!==s),lw=E.filter(h=>!h.dead||h.dead<8).length;if(g.t<540||lw>2||hd<lw+2)return null;const l=[0,1,2].map(l=>[outer(g,1-s,l),l]).filter(([t])=>t.base||t.k===0).sort((a,b)=>(b[0].base?1:0)-(a[0].base?1:0)||a[0].hp-b[0].hp)[0];return l?l[0]:null});
  // kesadaran peta: siapa yang harus pulang menjaga markas, lane mana yang ditekan tanpa penjaga, dan kapan tim harus bertahan dulu
  const JG=[0,1].map(s=>{const B=BASE[s],o=1-s,bs=g.T.find(t=>t.s===s&&t.base),bl=g.T.find(t=>t.s===o&&t.base),A=g.H.filter(h=>h.s===s&&!h.dead),E=g.H.filter(h=>h.s===o&&!h.dead),R=new Map,Q=[],sb=(x,y)=>x+(B[y]-x)*.1,
    adu=A.filter(h=>D(h.x,h.y,bl.x,bl.y)<15).length>1&&bl.hp/bl.max<bs.hp/bs.max,
    eb=E.filter(e=>(e.lh||D(e.x,e.y,...B)<16)&&D(e.x,e.y,...B)<25).length,wb=g.W.filter(w=>w.s===o&&w.x!=null&&D(w.x,w.y,...B)<21),lo=!!LJ[s]?.base;
    if(!adu&&(eb||wb.length||g.t-(bs.kena??-9)<3))Q.push({x:B[0]+(50-B[0])*.1,y:B[1]+(50-B[1])*.1,n:lo||eb>1?5:eb?3:1,ket:"Jaga base",b:1});
    for(const l of[1,0,2]){const t=outer(g,s,l);if(t.base)continue;const w=g.W.some(w=>w.s===o&&w.l===l&&w.x!=null&&D(w.x,w.y,t.x,t.y)<15),e=E.filter(e=>e.lh&&D(e.x,e.y,t.x,t.y)<15).length;if(!w&&!e)continue;const p={x:sb(t.x,0),y:sb(t.y,1),n:e>1?2:1,ket:"Jaga lane",b:t.k===0,l};p.n-=A.filter(h=>D(h.x,h.y,t.x,t.y)<15&&h.mode2!=="heal").length;if(p.n>0)Q.push(p)}
    const wkt=(h,p)=>Math.min(D(h.x,h.y,p.x,p.y)/2.7,D(...B,p.x,p.y)/2.7+8),bebas=A.filter(h=>!(h.hp<h.max*.3&&D(h.x,h.y,...B)>12));
    for(const p of Q){const L=bebas.filter(h=>!R.has(h)&&(p.n>4||p.b||!(h.role==="Jungle"&&(g.obj||g.t<480))&&!(g.obj?.lord&&g.call[s]&&h.role!=="EXP"&&h.role!=="Gold"))).map(h=>[wkt(h,p)-(h.jg===p.ket+(p.l??"")?6:0)-(["EXP","Mid","Gold"][p.l]===h.role?7:0),h]).sort((a,b)=>a[0]-b[0]);for(const[,h]of L.slice(0,p.n))R.set(h,p)}
    // kalah jumlah atau kalah jauh: jangan maju satu per satu, tunggu teman di turret sendiri
    const G=z=>g.H.reduce((n,h)=>n+(h.s===z?h.gold:0),0),d=(G(o)-G(s))/(G(o)+G(s)),kl=A.length<=E.length-2||d>.06&&A.length<E.length||d>.09&&g.t>480&&!E.some(e=>e.hp<e.max*.4)&&A.length<=E.length;
    let th=null;if(kl&&!adu&&g.t>150){const T=[1,0,2].map(l=>outer(g,s,l)).map(t=>[(t.base?-20:0)+Math.min(...E.map(e=>D(e.x,e.y,t.x,t.y)),60)+D(t.x,t.y,...B)*.35,t]).sort((a,b)=>a[0]-b[0])[0][1];th={x:sb(T.x,0),y:sb(T.y,1),ket:"Bertahan",b:T.base||T.k===0}}
    for(const h of g.H)if(h.s===s)h.jg=R.has(h)?R.get(h).ket+(R.get(h).l??""):"";return{R,th,mt:5-A.length}});
  // fokus tim: lawan terlihat yang paling banyak dijangkau sekutu dan paling lemah
  for(const s of[0,1]){let b=null,bv=0;for(const e of g.H){if(e.s===s||e.dead||!e.lh)continue;const n=g.H.filter(a=>a.s===s&&!a.dead&&D(a.x,a.y,e.x,e.y)<9).length;if(n<2)continue;const v=Math.sqrt(n)*(1.25-e.hp/e.max)*(e.stun>0?1.25:1)*(["Marksman","Mage","Assassin"].includes(e.kls)?1.2:1);if(v>bv)bv=v,b=e}g.fk[s]=b}
  const C=[0,1].map(s=>({kom:KOM(g,s),A:g.H.filter(h=>h.s===s&&!h.dead)}));
  for(const h of g.H){if(h.dead)continue;if(g.recallRules===2&&h.rec>0){h.gx=h.x;h.gy=h.y;h.ket="Recall";continue}h.df=g.T.some(t=>t.s===h.s&&t.hp>0&&D(t.x,t.y,h.x,h.y)<(t.base?16:9));const s=h.s,f=s?-1:1,B=BASE[s],mk=h.mk/100,ing=2+mk*7,E=g.H.filter(e=>{if(e.s===s||e.dead||e.lx==null)return false;/* tahu posisi lawan karena melihat sendiri atau diberi tahu teman */if(e.lh&&(D(e.x,e.y,h.x,h.y)<17||g.R()<.12+C[s].kom*.6))h.th[e.i]=g.t;return g.t-(h.th[e.i]??-99)<ing}),en=E.filter(e=>D(e.lx,e.ly,h.x,h.y)<14),al=C[s].A.filter(a=>D(a.x,a.y,h.x,h.y)<14);
    let go;const pw=a=>a.reduce((n,o)=>n+o.hp*DM(o)*o.sk*o.dm*(o.stun>0?.3:1)*(o.lv>=4&&o.cd<=0?1.1:1),0),dgr=(h.dgr||0)<=g.t,K=dgr?DK(g,s):"",tac=K?GT[K]:g.tac[s];
    // kerja sama di teamfight: makin kompak, makin rapat serangan yang datang bersamaan
    h.ks=1+(C[s].kom-.47)*.045*Math.min(3,al.length-1);
    h.fo=g.R()<.18+C[s].kom*.72;h.mode="";h.pj=null;
    // mundur di saat yang tepat adalah bagian dari makro
    const tkt=h.max*((tac===0?.33:.3)+(h.tr==="agresif"?-.04:h.tr==="tenang"?.02:0)+(OR(g,h)==="aman"?.13:0)+({tahan2:.05,serbu:-.06}[OD(g,s)]||0))*(.72+mk*.8);
    if(h.hp<tkt||(h.mode2==="heal"&&h.hp<h.max*.9)){h.mode2="heal";go=MATA[s];h.mode="mundur";h.ket="Mundur";h.op=null}
    else{h.mode2="";
      const threat=g.T.find(t=>t.s===s&&t.hp>0&&(t.base||t.k===0)&&E.filter(o=>D(o.lx,o.ly,t.x,t.y)<12).length>1);
      if(LJ[s])go=[LJ[s].x+(B[0]-LJ[s].x)*.08,LJ[s].y+(B[1]-LJ[s].y)*.08],h.mode="bertahan",h.ket="Tahan Lord",h.op=null,h.pj={x:go[0],y:go[1],b:LJ[s].base||LJ[s].k===0};
      else if(threat&&(h.role!=="EXP"||threat.base))go=[threat.x,threat.y],h.mode="bertahan",h.ket="Jaga turret",h.op=null;
      else if(JG[s].R.has(h)&&(JG[s].R.get(h).b||!TT[s])||JG[s].th&&!TT[s]&&!KL[s]&&!(h.op?.k==="obj"&&h.op.u>1.25)){const p=JG[s].R.get(h)||JG[s].th;go=[p.x,p.y];h.mode="bertahan";h.ket=p.ket;h.op=null;h.pj=p}
      else if(TT[s])go=[TT[s].x-f*2.5,TT[s].y+f*2.5],h.mode="push",h.ket="Ke base",h.op=null;
      else if(KL[s]&&!(DK(g,s)==="pisah"&&h.role==="EXP"))go=[KL[s].x-f*2,KL[s].y+f*2],h.mode="push",h.ket="Ikut Lord",h.op=null;
      else{const cl=g.cl[s];if(cl&&cl.H.includes(s*5+h.i))h.op={k:"culik",u:9,x:cl.v.lx??cl.v.x,y:cl.v.ly??cl.v.y},h.dc=g.t+1;else if(h.op?.k==="culik"||!h.op||g.t>=h.dc||h.op.k==="obj"&&!g.obj&&g.nextObj-g.t>27.5)h.op=putuskan(g,h,{K,kom:C[s].kom,A:C[s].A,E,dekat:en.length});const q=h.op;
        if(q.k==="jalur"||q.k==="dorong"||q.k==="gank"||q.k==="sapu")go=front(g,s,q.l);else if(q.k==="hutan"||q.k==="curi"){go=[q.x,q.y];h.cp=q.l;const c=g.J[q.l[0]][q.l[1]];if(c.hp<=0?!c.nx||c.nx>g.t+D(c.x,c.y,h.x,h.y)/2.7+3:c.up>g.t+24)h.dc=g.t}
        else if(q.k==="culik"){go=[q.x,q.y];/* menunggu teman supaya masuk bersamaan */const d=D(h.x,h.y,...go),L=cl.H.map(i=>g.H[i]).filter(a=>a!==h&&!a.dead),dk=Math.min(...L.map(a=>D(a.x,a.y,...go)));if(dk-d>11&&d<17)go=[h.x,h.y]}
        else if(q.k==="temani"||q.k==="kawal"){const G=g.H[s*5+(q.k==="kawal"?1:3)];go=[G.x-f*2,G.y+f*2]}else go=[q.x,q.y];
        if(q.k==="jalur"||q.k==="temani"){const w=g.W.some(w=>w.s!==s&&w.x!=null&&D(w.x,w.y,...go)<9),bx=B[0]-go[0],by=B[1]-go[1],bd=Math.hypot(bx,by)||1,z=Math.sin(g.t*.55+h.i*2+s)*(w?2.1:3.2),m=(w?0:3.5)+Math.sin(g.t*.31+h.i)*1.3;go=[go[0]+bx/bd*m-by/bd*z,go[1]+by/bd*m+bx/bd*z]}
        // main bertahan: berdiri lebih dekat ke turret sendiri
        if(q.k==="jalur"&&(OD(g,s)==="tahan2"||OR(g,h)==="aman"))go=[go[0]+(B[0]-go[0])*.13,go[1]+(B[1]-go[1])*.13];
        h.mode={jalur:"lane",intai:"sergap",hutan:"farm",curi:"farm",culik:"gank",sapu:"gank",kawal:"lane",temani:"lane",gank:"gank",dorong:"push",obj:"objektif",tunggu:"objektif",cek:"cek",sergap:"sergap",bantu:"gank"}[q.k];h.ket=q.k==="obj"?(g.obj?.lord||!g.obj&&g.nextObj>=475?"Ke Lord":"Ke Turtle"):KETO[q.k];
        if(q.k==="cek"&&D(h.x,h.y,q.x,q.y)<5.5){g.cek[s][q.l]=g.t+28;h.dc=g.t}}
      // menilai kekuatan lawan yang diketahui; pemain dengan makro rendah lebih sering salah hitung
      const slh=TL.hati*(1+(g.R()-.5)*(1-mk)*.55);
      if(en.length&&pw(al)*(KL[s]&&D(KL[s].x,KL[s].y,h.x,h.y)<14?TL.berani:1)<pw(en)*slh*(h.op?.k==="culik"?.72:1)*({serbu:.84,tahan2:1.1}[OD(g,s)]||1)*(OR(g,h)==="aman"?1.15:1)*(tac===1?.88:tac===0?.96:.9)*(h.tr==="agresif"?.92:1)&&h.mode!=="bertahan"){go=[h.x+(B[0]-h.x)*.4,h.y+(B[1]-h.y)*.4];h.mode="mundur";h.ket="Kabur";h.dc=Math.min(h.dc,g.t+1.5)}
      else if(en.length&&!(h.op?.k==="culik"&&!h.pj&&!en.some(e=>D(e.lx,e.ly,h.x,h.y)<9))&&h.mode!=="cek"&&!(h.pj&&D(h.x,h.y,h.pj.x,h.pj.y)>13)&&!(h.pj&&!h.df&&pw(al)<pw(en)*1.15)){const T=en.sort((a,b)=>D(a.lx,a.ly,h.x,h.y)-D(b.lx,b.ly,h.x,h.y))[0],tw=g.T.some(t=>t.s!==s&&t.hp>0&&D(t.x,t.y,T.lx,T.ly)<9);if((h.mode!=="sergap"||D(T.lx,T.ly,h.x,h.y)<9)&&(!tw||!bahayaT(g,h,T.lx,T.ly)||nekat(g,h,T)))go=[T.lx-f*4,T.ly+f*4],h.mode="duel",h.ket="War"}}
    // dipukul turret dengan darah menipis: keluar dari jangkauan dulu
    const kt=g.T.find(t=>t.s!==s&&t.hp>0&&t.hit===h);if(kt&&!kt.base&&h.hp<h.max*(.42+mk*.18)&&!(h.mode==="duel"&&en.some(e=>e.hp<e.max*.2))){const d=Math.max(1,D(B[0],B[1],kt.x,kt.y));go=[kt.x+(B[0]-kt.x)/d*14,kt.y+(B[1]-kt.y)/d*14];h.mode="mundur";h.ket="Mundur"}
    // turret kebal tanpa minion: hero menunggu gelombang minion di luar jangkauannya
    if(h.mode!=="duel"&&h.mode!=="mundur"){const q=g.T.find(t=>t.s!==s&&!t.base&&t.hp>0&&D(t.x,t.y,go[0],go[1])<11.5);if(q&&!g.W.some(w=>w.s===s&&w.x!=null&&D(w.x,w.y,q.x,q.y)<10)){const d=Math.max(1,D(B[0],B[1],q.x,q.y));go=[q.x+(B[0]-q.x)/d*12.5,q.y+(B[1]-q.y)/d*12.5];if(h.mode==="push")h.ket="Tunggu minion"}}
    // recall: kalau tujuan ada di dekat markas dan jalan kaki lebih lama, pulang lewat recall selama tidak ada lawan di dekatnya
    const pb=h.pj?.b&&h.mode==="bertahan"&&D(h.x,h.y,...B)>14&&D(h.x,h.y,h.pj.x,h.pj.y)/2.7>D(...B,h.pj.x,h.pj.y)/2.7+TL.recall+1.5;if(pb&&!en.some(e=>D(e.lx,e.ly,h.x,h.y)<13)&&(g.recallRules!==2||g.t>=(h.recBlockedUntil||0))){h.rcl=1;go=[h.x,h.y];h.ket="Recall"}else if(h.rcl){h.rcl=0;h.rec=0}
    // formasi merah dicerminkan supaya kedua sisi sama adilnya
    const a=h.i*1.256+(h.mode==="sergap"||h.mode==="mundur"?0:g.t*.16*(h.i%2?1:-1)),fr=h.mode==="mundur"||h.mode==="cek"||h.mode==="sergap"?1:2.6,fc=Math.cos(a)*fr,fs=Math.sin(a)*fr;
    // susunan war: Roamer dan EXP di depan, Mid dan Gold di belakang
    let mj=0;if(al.length>2&&["push","objektif","duel","gank"].includes(h.mode))mj={Roam:2.6,EXP:1.4,Jungle:0,Mid:-2.2,Gold:-3.2}[h.role];const dl=mj?Math.max(1,D(go[0],go[1],...B)):1;
    h.gx=go[0]+(s?fs:fc)+(mj?(go[0]-B[0])/dl*mj:0);h.gy=go[1]+(s?fc:fs)+(mj?(go[1]-B[1])/dl*mj:0)}
}

const rc=(g,h)=>{const k=P(g,h.s),t=g.t;return k==="invade"?t<300?1.05:t>660?.965:1:k==="late"?t<300?.965:t>600?1.035:1:k==="gold"?h.role==="Gold"?t>420?1.09:1:h.role==="EXP"?.95:1:k==="split"?h.role==="EXP"&&t>240?1.1:1:1};
const ph=(h,t)=>(1+h.cv*.13*Math.max(-1,Math.min(1,(t-480)/420)))*(t<300?h.lan:h.tf)*(h.tr==="agresif"&&t<360?1.08:1)*(h.tr==="clutch"&&t>600?1.06:1);
const near=(g,h,s,r)=>g.H.filter(o=>o.s===s&&!o.dead&&D(o.x,o.y,h.x,h.y)<r);
function cast(g,h,v,b){const E=near(g,h,1-h.s,11),A=near(g,h,h.s,12),low=A.some(o=>o.hp<o.max*.55),go={burst:1,dash:v.hp<v.max*.45,aoe:E.length>1||v.hp<v.max*.5,stun:E.length>1||v.hp<v.max*.6,heal:low,shield:low,rage:1,slow:E.length>1||low}[h.ult];if(!go)return;
  h.cd=52*(1-Math.min(.35,h.cr));h.cast=g.t;h.buka=g.t+3;const X={burst(){hurt(g,v,b*6.4,h)},dash(){if(!bahayaT(g,h,v.x,v.y)||nekat(g,h,v)){h.x+=(v.x-h.x)*.6;h.y+=(v.y-h.y)*.6}hurt(g,v,b*6.2,h)},aoe(){E.forEach(o=>hurt(g,o,b*2.9,h))},stun(){E.slice(0,3).forEach(o=>{cancelRecall(g,o);o.stun=2.6})},heal(){A.forEach(o=>pulih(g,o,o.max*.2))},shield(){A.forEach(o=>o.sh=5)},rage(){h.rage=9},slow(){E.forEach(o=>{cancelRecall(g,o);o.weak=6})}};X[h.ult]()}
// skill 1 dan 2: [cooldown, dampak]. Jenisnya mengikuti jurus hero (jurus.js)
const CDS=[7.5,11],SKL={
 luka(g,h,v,b){hurt(g,v,b*2.3,h)},sebar(g,h,v,b){for(const o of g.H)if(o.s!==h.s&&!o.dead&&D(o.x,o.y,v.x,v.y)<6)hurt(g,o,b*(o===v?1.7:.8),h)},
 tarik(g,h,v,b){v.x+=(h.x-v.x)*.55;v.y+=(h.y-v.y)*.55;v.stun=Math.max(v.stun,.5);hurt(g,v,b*1.4,h)},ikat(g,h,v,b){v.stun=Math.max(v.stun,.75);hurt(g,v,b*1.3,h)},
 perisai(g,h){h.sh=Math.max(h.sh,2.6)},sembuh(g,h,v,b){for(const o of g.H)if(o.s===h.s&&!o.dead&&D(o.x,o.y,h.x,h.y)<11)pulih(g,o,o.max*.045)},
 gerak(g,h,v,b){if(!bahayaT(g,h,v.x,v.y)||nekat(g,h,v)){h.x+=(v.x-h.x)*.6;h.y+=(v.y-h.y)*.6}hurt(g,v,b*1.9,h)},buff(g,h){h.rage=Math.max(h.rage,2.8)},hilang(g,h){h.gaib=g.t+2.4;h.sh=Math.max(h.sh,1)}};
const pulih=(g,o,n)=>{const ah=o.by?Math.max(0,...Object.entries(o.by).filter(e=>g.t-e[1]<4).map(e=>g.H.find(h=>h.s!==o.s&&h.i==e[0]).ah)):0;o.hp=Math.min(o.max,o.hp+n*(1-ah))};
// hero penyerang yang ada di sekitar markas
const NB=(g,s,t)=>g.H.filter(h=>h.s===s&&!h.dead&&D(h.x,h.y,t.x,t.y)<13).length;
const total=(g,s)=>g.H.reduce((n,h)=>n+(h.s===s?h.gold:0),0);
function step(g,dt){
  if(g.over>=0)return;g.t+=dt;const late=1+g.t/TL.lama,G0=total(g,0),G1=total(g,1),kj=[G1-G0,G0-G1].map(d=>1+Math.max(0,Math.min(.25,d*2/(G0+G1)))*TL.kejar);
  if(g.t>=g.wave){g.wave+=30;for(const s of[0,1])for(let l=0;l<3;l++)g.W.push({s,l,t:s,hp:420*late})}
  if(!g.obj&&g.t>=g.nextObj-27&&g.kr!==g.nextObj){g.kr=g.nextObj;for(const s of[0,1]){const r=kuat(g,s)/(kuat(g,1-s)+1);g.call[s]=g.R()<[.7,.8,.86][g.tac[s]]+(r<.62?-.4:r<.8?-.12:.06)+(P(g,s)==="turtle"?.06:0)?1:0}if(!g.call[0]&&!g.call[1])g.call[kuat(g,0)>kuat(g,1)?0:1]=1;for(const h of g.H)if(g.call[h.s]&&h.role!=="Gold")h.dc=Math.min(h.dc,g.t+g.R()*(1.6-h.mk/100)*4)}
  if(!g.obj&&g.t>=g.nextObj){const lord=g.t>=479,p=g.pit;g.obj={x:p[0],y:p[1],lord,hp:lord?TL.oh:2800,max:lord?TL.oh:2800};say(g,-1,lord?"LORD MUNCUL":"TURTLE MUNCUL",1)}
  const MK=g.T.filter(t=>t.base),m0=MK.map(t=>t.hp);
  if((g.think-=dt)<=0){g.think=1;momen(g);plan(g)}
  for(const w of g.W){const f=w.s?-1:1,[x,y]=pos(w.l,w.t);w.x=x;w.y=y;const dps=(w.lord?TL.ld*w.lord:26)*late;
    if(w.lord)for(const h of g.H)if(h.s!==w.s&&!h.dead&&D(h.x,h.y,x,y)<8)hurt(g,h,TL.pukul*Math.sqrt(w.lord)*late*dt);
    const e=g.W.find(o=>o.s!==w.s&&o.l===w.l&&(o.t-w.t)*f>-.01&&(o.t-w.t)*f*LEN[w.l]<4);
    const T=e?null:g.T.find(t=>t.s!==w.s&&t.hp>0&&(t.l===w.l||t.base)&&D(t.x,t.y,x,y)<4.5);
    if(e)e.hp-=dps*dt;else if(T){T.hp-=dps*(w.lord?1:1.8)*(!T.base?1:[T.hp>T.max*TL.sisa?TL.sendiri:0,T.hp>T.max*TL.sisa?1:.25,1][Math.min(2,NB(g,w.s,T))])*dt}else w.t+=f*(w.lord?TL.jalan:1.7)*(w.lord&&D(x,y,...BASE[1-w.s])<60&&!g.H.some(h=>h.s===w.s&&!h.dead&&D(h.x,h.y,x,y)<15)?TL.tunggu:1)*dt/LEN[w.l]}
  for(const t of g.flip?[...g.T].reverse():g.T){if(t.hp<=0)continue;const w=g.W.find(w=>w.s!==t.s&&D(w.x??0,w.y??0,t.x,t.y)<8);if(w)w.hp-=(w.lord?95:30)*late*dt;
    const L=g.H.filter(h=>h.s!==t.s&&!h.dead&&D(h.x,h.y,t.x,t.y)<8),ag=L.find(h=>h.tg?.role&&h.tg.s===t.s),h=ag||L.find(h=>h===t.hit)||L[0];
    if(h!==t.hit)t.tm=0;t.hit=h||null;if(h){t.tm=Math.min(5,(t.tm||0)+dt);const a0=h.hp;hurt(g,h,(w&&!ag?TL.tdk:TL.tdm*(w?.6:1)*(1+t.tm*TL.tum))*(1+(late-1)*TL.tur)*dt);t.dmg=(t.dmg||0)+Math.max(0,a0-h.hp);if(h.dead)t.bunuh=(t.bunuh||0)+1}}
  g.flip=!g.flip;for(const h of g.flip?[...g.H].reverse():g.H){const B=BASE[h.s];h.max=NY(h)*h.sk*h.hm;if(!h.dead&&g.t>22)h.xp+=(h.mode==="lane"||h.mode==="farm"||h.mode==="push"?1.55:1.15)*(OD(g,h.s)==="pencar"?kk(g,h.s,1.35):1)*dt;h.gold+=3.2*emO(g,h)*kj[h.s]*h.far*(P(g,h.s)==="late"&&g.t<600?1.06:P(g,h.s)==="turtle"?.95:1)*dt;h.tg=null;
    if(h.dead){h.dead-=dt;if(h.dead<=0){h.dead=0;h.op=null;h.rcl=0;h.rec=0;h.max=NY(h)*h.sk*h.hm;h.hp=h.max;h.x=MATA[h.s][0];h.y=MATA[h.s][1]}continue}
    const atB=D(h.x,h.y,...MATA[h.s])<6.5;if(atB)h.hp=Math.min(h.max,h.hp+h.max*.22*dt);else h.hp=Math.min(h.max,h.hp+h.max*.003*dt);
    for(const k of["cd","c1","c2","stun","sh","rage","weak"])if(h[k]>0)h[k]-=dt*(h.bb>g.t&&k[0]==="c"?1.3:1);if(h.ic>0)h.ic-=dt;if(h.stun>0){if(h.rec>0)cancelRecall(g,h);continue}
    if(g.recallRules===2){const start=(h.rcl||h.mode==="mundur"&&h.mode2==="heal")&&!atB&&g.t>=(h.recBlockedUntil||0)&&!g.H.some(o=>o.s!==h.s&&!o.dead&&o.lh&&D(o.x,o.y,h.x,h.y)<9)&&!g.T.some(t=>t.s!==h.s&&t.hp>0&&D(t.x,t.y,h.x,h.y)<8);if(h.rec>0||start){h.rec=Math.min(TL.recall,h.rec+dt);h.rcl=1;h.gx=h.x;h.gy=h.y;h.ket="Recall";if((g.t*10|0)%5===h.i%5){naikL(g,h);belanja(g,h)}continue}h.rcl=0;}
    const dps=DM(h)*h.sk*h.dm*ph(h,g.t)*rc(g,h)*fok(g,h.s)*(h.rage>0?1.6:1)*(h.weak>0?.62:1)*(h.bm>g.t?1.1:1)*srO(g,h,null)*(h.ks||1)*(.8+g.R()*.4);let v=null;
    // target: fokus tim kalau komunikasinya jalan, selain itu yang terdekat. Mekanik tinggi lebih sering memilih yang sekarat
    let dv=99;const jg=h.mek>g.R()*140;for(const o of g.H)if(o.s!==h.s&&!o.dead&&o.lh){const d=D(o.x,o.y,h.x,h.y);if(d>=9||o.gaib>g.t&&d>4||D(o.x,o.y,...MATA[o.s])<6)continue;const n=h.fo&&o===g.fk[h.s]?-9:jg?o.hp/o.max*9:d;if(n<dv)dv=n,v=o}
    // saat bertahan dari Lord, pemberi damage memukul Lord dulu kecuali ada lawan yang hampir gugur
    const LW=v&&h.mode==="bertahan"&&(h.i===1||h.i===2||h.i===3)&&v.hp>v.max*.35&&g.W.find(w=>w.s!==h.s&&w.lord&&D(w.x??0,w.y??0,h.x,h.y)<9);if(LW){h.tg=LW;LW.hp-=dps*1.5*dt;continue}
    if(v){h.tg=v;(h.by2??={})[v.i]=g.t;const cm=(h.vs.includes(v.hero)?1.16:1)*(v.vs.includes(h.hero)?.9:1);
      // serangan pertama dari semak yang tidak terlihat lawan
      if(h.sm>=0&&!h.lh&&h.buka<g.t){h.sgp=g.t+1.6;if(D(v.x,v.y,h.x,h.y)<9)catat(g,h,"sergap",`${h.hero} menyergap ${v.hero} dari semak`)}
      h.buka=g.t+2.5;
      // Roamer (atau pemimpin culik) membuka war: menerjang dan menahan lawan. Berhasil tidaknya dari mekanik dan komunikasi
      if(h.ic<=0&&h.hp>h.max*.45&&h.mode!=="mundur"&&!v.dead&&!bahayaT(g,h,v.x,v.y)){const cu=g.cl[h.s],ik=cu&&cu.v===v&&cu.H[0]===h.s*5+h.i,te=h.role==="Roam"&&!ik?g.H.filter(o=>o.s===h.s&&!o.dead&&D(o.x,o.y,h.x,h.y)<13).length:0;
        if(ik||te>2&&h.mode!=="bertahan"||te>1&&v.hp<v.max*.5){h.ic=ik?20:26;g.ni++;h.x+=(v.x-h.x)*.65;h.y+=(v.y-h.y)*.65;const ok=g.R()<Math.max(.3,Math.min(.92,.6+(h.mek-v.mek)*.006+(KOM(g,h.s)-.5)*.2)),kn=[v,...g.H.filter(o=>o!==v&&o.s!==h.s&&!o.dead&&D(o.x,o.y,v.x,v.y)<5)].slice(0,ik?1:2);h.it=g.t;h.io=ok;if(ok)for(const o of kn){cancelRecall(g,o);o.stun=Math.max(o.stun,ik?1.5:1.1)}h.sh=Math.max(h.sh,1.6);if(ok)catat(g,h,"buka",`${h.hero} membuka war`)}}
      const b=dps*(OD(g,h.s)==="culik"?srO(g,h,v)/srO(g,h,null):1)*cm*(h.sgp>g.t?1.3:1);hurt(g,v,b*TL.dasar*dt,h);if(h.ls)pulih(g,h,b*TL.dasar*dt*h.ls);h.rec=0;
      if(h.ult&&h.cd<=0&&h.lv>=4&&!v.dead)cast(g,h,v,b);
      if(!v.dead&&g.t-h.cast>1)for(const i of[0,1]){const c=i?"c2":"c1";if(h[c]>0||i&&h.lv<2||g.t-Math.max(h.b1,h.b2)<1.2)continue;const k=h.kd[i];if(!k||k==="perisai"&&h.hp>h.max*.8||k==="sembuh"&&!g.H.some(o=>o.s===h.s&&!o.dead&&o.hp<o.max*.8&&D(o.x,o.y,h.x,h.y)<11))continue;h[c]=CDS[i]*(1-Math.min(.35,h.cr));h[i?"b2":"b1"]=g.t;
        // mekanik menentukan skill kena atau meleset
        if(!["perisai","sembuh","buff","hilang"].includes(k)&&g.R()>Math.max(.35,Math.min(.95,.68+(h.mek-v.mek)*.0055))){h.mls=g.t;break}SKL[k](g,h,v,b*TL.skl);break}}
    else{const w=g.W.find(w=>w.s!==h.s&&D(w.x??0,w.y??0,h.x,h.y)<8),T=g.T.find(t=>t.s!==h.s&&t.hp>0&&D(t.x,t.y,h.x,h.y)<8),O=g.obj;
      if(O&&D(O.x,O.y,h.x,h.y)<8){h.tg=O;O.hp-=dps*(h.role==="Jungle"?2.2:1)*dt;h.hp-=(O.lord?26:14)*dt;if(h.hp<1)h.hp=1;
        if(O.hp<=0){g.obj=null;g.pit=PIT[Math.floor(g.R()*2)];g.H.forEach(o=>{if(o.s===h.s)o.xp+=O.lord?20:26});g.nextObj=O.lord?g.t+180:g.t>360?Math.max(480,g.t+120):g.t+120;if(O.lord){g.lord[h.s]++;gold(g,h.s,220);const l=Math.floor(g.R()*3),kL=1+TL.naik*(g.lord[0]+g.lord[1]-1);/* Lord berikutnya makin kuat supaya match tidak berlarut */g.W.push({s:h.s,l,t:h.s,hp:TL.lh*late*kL,max:TL.lh*late*kL,lord:kL});g.push[h.s]=l}else{(g.siege??=[0,0])[h.s]=g.t+50;g.turtle[h.s]++;gold(g,h.s,170)}say(g,h.s,O.lord?"LORD DIREBUT":"TURTLE DIREBUT",1,{kn:O.lord?"lord":"turtle",k:h.s*5+h.i,obj:O.lord?"lord":"turtle"})}}
      else if(h.mode==="farm"&&h.cp&&g.J[h.cp[0]][h.cp[1]].hp>0&&g.J[h.cp[0]][h.cp[1]].up<=g.t&&D(h.x,h.y,g.J[h.cp[0]][h.cp[1]].x,g.J[h.cp[0]][h.cp[1]].y)<5.6){const c=g.J[h.cp[0]][h.cp[1]],q=MONS[c.i];h.tg=c;c.hit=g.t;c.hp-=dps*(h.role==="Jungle"?2.3:1.1)*dt;h.hp=Math.max(h.max*.22,h.hp-(c.i%2?6:10)*Math.sqrt(late)*dt);
        if(c.hp<=0){c.hp=0;h.mc=(h.mc||0)+1;g.nc++;{const cr=c.s!==h.s?OD(g,h.s)==="hutan"?kk(g,h.s,3):1.2:1;h.gold+=q[2]*h.far*(1+g.t/1500)*cr;h.xp+=q[3]*(h.role==="Jungle"?1:.7)*cr;if(cr>1.3)gold(g,h.s,34)}if(c.i===0)h.bb=g.t+LBUF,g.nb++;if(c.i===2)h.bm=g.t+LBUF,g.nb++;g.mk.push({t:g.t,x:c.x,y:c.y,i:c.i,z:c.s,h:h.s*5+h.i,g:Math.round(q[2]*h.far),curi:c.s!==h.s});if(c.s!==h.s)catat(g,h,"curi",`${h.hero} mencuri ${c.i%2?"monster hutan":c.i?"buff merah":"buff biru"}`);h.dc=g.t}}
      else if(w){h.tg=w;w.hp-=dps*1.5*dt;h.gold+=(h.role==="Roam"?2:h.role==="Gold"?8:6.5)*emO(g,h)*h.far*dt}
      else if(T&&(lindungT(g,h.s,T)||T.base&&g.H.filter(o=>o.s===h.s&&!o.dead&&D(o.x,o.y,T.x,T.y)<11).length>2)){h.tg=T;const cover=g.W.some(w=>w.s===h.s&&D(w.x??0,w.y??0,T.x,T.y)<9)||T.base&&g.H.filter(o=>o.s===h.s&&!o.dead&&D(o.x,o.y,T.x,T.y)<11).length>2;if(cover)T.hp-=dps*1.15*(P(g,h.s)==="split"&&h.role==="EXP"?1.4:1)*(OD(g,h.s)==="split"&&h.role==="EXP"?kk(g,h.s,1.9):OD(g,h.s)==="tahan2"?.6:1)*Math.pow(late,TL.sg)*dt}
      }
    if(g.recallRules!==2&&(h.rcl||h.mode==="mundur"&&h.mode2==="heal")&&!v&&!atB){h.rec+=dt;if(h.rec>TL.recall){h.rcl=0;h.x=MATA[h.s][0];h.y=MATA[h.s][1];h.rec=0}}
    if((g.t*10|0)%5===h.i%5){naikL(g,h);if(!h.dead)belanja(g,h)}const d=D(h.gx,h.gy,h.x,h.y);if((d>.6||bahayaT(g,h,h.x,h.y,8.4))&&!(h.rec>2)&&!h.rcl)jalan(g,h,Math.min(Math.max(d,1),(v&&h.mode==="duel"&&!bahayaT(g,h,h.x,h.y)?1.6:2.7)*dt))}
  // Resolve completed channels only after every enemy has had its combat turn.
  if(g.recallRules===2)for(const h of g.H)if(!h.dead&&h.rec>=TL.recall-1e-9){h.rec=0;h.rcl=0;[h.x,h.y]=MATA[h.s];h.gx=h.x;h.gy=h.y;h.ket="Pulih";h.recallCompletedAt=g.t;h.dc=g.t}
  g.W=g.W.filter(w=>w.hp>0);
  for(const z of g.J)for(const c of z)if(c.hp<=0){if(!c.nx)c.nx=g.t+MONS[c.i][1];else if(g.t>=c.nx){c.nx=0;c.up=g.t;c.max=c.hp=MONS[c.i][0]*(1+g.t/800)}}else if(c.hp<c.max&&g.t-(c.hit??-9)>6)c.hp=Math.min(c.max,c.hp+c.max*.12*dt);
  MK.forEach((t,i)=>{t.hp=Math.max(t.hp,m0[i]-t.max*TL.cepat*dt);if(m0[i]>t.hp){if(g.t>(t.wr??-1))say(g,1-t.s,"BASE DISERANG",1,{base:1});t.wr=g.t+25;t.kena=g.t}});
  for(const t of g.T)if(t.hp<=0&&!t.down){t.down=1;const o=1-t.s;if(t.base){g.over=o;return}gold(g,o,130);say(g,o,"TURRET HANCUR",1)}
}
const mvp=g=>g.H.filter(h=>h.s===g.over).sort((a,b)=>(b.k*3+b.a*1.5-b.d*2+b.dmg/4000)-(a.k*3+a.a*1.5-a.d*2+a.dmg/4000))[0];
return{rng,ciri,hargaT,PRT,SRH,MONS,nilaiO,saranO,perintah,suruh,beda,OR,OD,TL,SMK,BRG,RAKIT,MOM,nilai,putus,coachP,KG,kuat,create,step,pos,LANES,BASE,MATA,PIT,CAMP,ROLE,total,mvp}})();
if(typeof module!=="undefined")module.exports=Sim;
