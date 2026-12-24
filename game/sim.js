// Simulasi pertandingan: peta 100x100, biru di kiri bawah, merah di kanan atas.
const Sim=(()=>{
const LANES=[[[9,91],[9,24],[24,9],[91,9]],[[9,91],[91,9]],[[9,91],[76,91],[91,76],[91,9]]];
const LEN=LANES.map(p=>p.slice(1).reduce((a,q,i)=>a+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0));
const ROLE=["EXP","Jungle","Mid","Gold","Roam"],BASE=[[9,91],[91,9]],PIT=[[34,34],[66,66]];
const CAMP=[[[24,62],[27,46],[40,74],[56,78]],[[76,38],[73,54],[60,26],[44,22]]];
const pos=(l,t)=>{let d=Math.max(0,Math.min(1,t))*LEN[l],p=LANES[l];for(let i=1;i<p.length;i++){const s=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(d<=s||i===p.length-1){const k=Math.min(1,d/s);return[p[i-1][0]+(p[i][0]-p[i-1][0])*k,p[i-1][1]+(p[i][1]-p[i-1][1])*k]}d-=s}};
const D=(a,b,x,y)=>Math.hypot(a-x,b-y);
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

function create(teams,seed){
  const g={t:0,over:-1,R:rng(seed),H:[],W:[],T:[],ev:[],kills:[0,0],turtle:[0,0],lord:[0,0],tac:[1,1],obj:null,nextObj:120,wave:10,push:[1,1],call:[1,1],think:0,mo:[null,null],dk:[null,null],mn:[0,0],hs:[[],[]],ak:[0,0]};
  teams.forEach((tm,s)=>{const hari=1+(g.R()-.5)*TL.hari;/* performa tim hari itu */tm.forEach((p,i)=>g.H.push({hm:1,dm:1,cv:0,lan:1,tf:1,far:1,vs:[],ult:null,cd:0,stun:0,sh:0,rage:0,weak:0,cast:-99,...p,sk:Math.pow(p.sk||1,TL.beda)*hari*(1+(g.R()-.5)*(p.tr==="tenang"?.05:.05+(100-(p.kon??60))/100*.14)),s,i,role:ROLE[i],x:BASE[s][0]+(i-2)*2,y:BASE[s][1]+(i%2?2:-2),gold:300,hp:1036,max:1036,dead:0,k:0,d:0,a:0,by:{},rec:0,camp:0,gx:0,gy:0,tg:null,dmg:0,gank:-1}))});
  for(const s of[0,1]){for(let l=0;l<3;l++)[.13,.27,.4].forEach((f,k)=>{const t=s?1-f:f,[x,y]=pos(l,t);g.T.push({s,l,t,x,y,k,max:[4600,3600,2000][k],hp:[4600,3600,2000][k]})});g.T.push({s,l:-1,t:s,x:BASE[s][0],y:BASE[s][1],base:1,max:TL.base,hp:TL.base})}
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
// lh darah Lord, ld serangan Lord ke turret, naik penguatan Lord berikutnya, jaga pengurang damage di dekat turret atau markas sendiri, kejar tambahan gold tim yang tertinggal, sg pertumbuhan serangan hero ke turret, beda pengaruh selisih kemampuan, hari naik turun performa tim
const TL={lh:3800,ld:55,naik:1.2,jaga:.12,kejar:1.1,sg:1.2,tur:.35,base:6500,mati:2.4,beda:.45,hari:.1};
const P=(g,s)=>g.pl?.[s],KG=[.12,.007];
// ---- momen keputusan ----
// Muncul dari keadaan nyata di peta. Tiap pilihan mengubah tujuan hero selama DUR detik; tepat tidaknya dibanding pilihan terbaik (f, -1 sampai 1) mengubah kekuatan sampai 6%.
const DUR=40,MOM={
 obj:["rebut","tukar","aman"],unggul:["push","objektif","farm"],kritis:["tahan","curi","lepas"],lordk:["ikut","pisah","sabar"],akhir:["war","pisah","sabar"]};
const kuat=(g,s)=>g.H.reduce((n,h)=>n+(h.s===s&&!h.dead&&h.dead<=0?Math.sqrt(Math.max(.05,h.hp/h.max))*DM(h.gold)*h.sk*h.dm*(h.cd<=6?1.12:1)*(1-(h.tl||0)/600):0),0);
const nilai=(g,s,id)=>{const o=1-s,A=kuat(g,s),E=kuat(g,o),r=Math.max(-1.2,Math.min(1.2,Math.log((A+20)/(E+20)))),H=z=>g.H.filter(h=>h.s===z),mt=z=>H(z).filter(h=>h.dead>0).length,dn=mt(o)-mt(s),J=H(s)[1],jg=!J.dead&&J.hp>J.max*.45,cv=H(s).reduce((n,h)=>n+h.cv,0)/5-H(o).reduce((n,h)=>n+h.cv,0)/5,tb=[0,1].map(z=>g.T.filter(t=>t.s===z&&!t.base&&t.hp>0).length),L=g.obj?.lord,
 v={rebut:r*.8+(jg?.22:-.5),tukar:-Math.abs(r+.2)*.5+.2,aman:-r*.7-.15,push:dn*.28+r*.4-.15,objektif:g.obj?dn*.22+r*.6+(L?.25:.05)+(jg?0:-.5):-1,farm:-r*.7-dn*.15+.1,tahan:r*.8+.35-(tb[s]<4?0:.15),curi:g.obj&&jg?.05+(J.cd<=0?.25:-.1):-1,lepas:-r*.5+.1-(tb[s]<3?.5:0),ikut:r*.9+.35,pisah:.12-Math.abs(r)*.5+(H(s)[0].dead?-.7:.1),sabar:cv*1.1-r*.8,war:r*1.4-cv*.6};
 return MOM[id].filter(k=>v[k]>-1).map(k=>({k,f:Math.max(-1,Math.min(1,v[k]))}))};
const foto=(g,s)=>{const q=z=>g.T.filter(t=>t.s!==z&&t.hp<=0).length;return(g.kills[s]-g.kills[1-s])+(q(s)-q(1-s))*1.6+(g.turtle[s]-g.turtle[1-s])*1.5+(g.lord[s]-g.lord[1-s])*3};
const putus=(g,s,k)=>{const m=g.mo[s];if(!m)return;const o=m.o.find(x=>x.k===k)||m.o[0],mx=Math.max(...m.o.map(x=>x.f)),f=Math.max(-1,1-(mx-o.f)*2.2);g.mo[s]=null;g.dk[s]={k:o.k,f,id:m.id,t:g.t,u:g.t+DUR,q:foto(g,s),oleh:g.tanya&&!s?"kamu":"coach"};if(o.k==="push"||o.k==="tukar"||o.k==="war"){const w=[0,1,2].map(l=>{const q=outer(g,1-s,l);return(q.base?3:q.k)*1+(1-q.hp/q.max)+Math.max(0,...g.W.filter(w=>w.s===s&&w.l===l).map(w=>s?1-w.t:w.t))});g.push[s]=w.indexOf(Math.max(...w))}};
// pilihan coach: makin tinggi taktiknya makin jarang salah baca
const coachP=(g,s)=>{const m=g.mo[s],z=(100-(g.ct?.[s]??50))/100;return[...m.o].map(o=>[o.f+(g.R()-.5)*1.5*z,o.k]).sort((a,b)=>b[0]-a[0])[0][1]};
function momen(g){for(const s of[0,1]){const d=g.dk[s];if(d&&g.t>=d.u){const q=foto(g,s)-d.q;(g.hs[s]).push({...d,h:q,ok:q>.4?1:q<-.4?-1:0});g.dk[s]=null}
  if(g.mo[s]){if(!(g.tanya&&!s)||g.t-g.mo[s].t>12)putus(g,s,coachP(g,s));continue}
  if(g.dk[s]||g.t<110||g.t<g.mn[s])continue;const mt=z=>g.H.filter(h=>h.s===z&&h.dead>5).length,a=mt(1-s),b=mt(s);let id="";
  if(g.obj&&!g.obj.m?.[s]){(g.obj.m??=[0,0])[s]=1;if(g.obj.lord||g.t>200)id="obj"}else if(a>=2&&a>b)id="unggul";else if(b>=3&&b>a)id="kritis";else if(g.W.some(w=>w.s===s&&w.lord&&!w.m)){g.W.forEach(w=>{if(w.s===s&&w.lord)w.m=1});id="lordk"}else if(g.t>840&&!g.ak[s]){g.ak[s]=1;id="akhir"}
  if(!id)continue;const o=nilai(g,s,id);if(o.length<2)continue;g.mo[s]={id,o,t:g.t};g.mn[s]=g.t+75;if(!(g.tanya&&!s))putus(g,s,coachP(g,s))}}
const GT={rebut:2,objektif:2,curi:2,push:1,tukar:1,ikut:1,war:1,tahan:1,aman:0,farm:0,lepas:0,sabar:0,pisah:0},DK=(g,s)=>g.dk[s]?g.dk[s].k:"",fok=(g,s)=>g.dk[s]?1+g.dk[s].f*.06:1;
const NY=x=>1000+x*KG[0],DM=x=>45+x*KG[1];
function hurt(g,v,d,a){if(v.sh>0)d*=.5;if(v.df)d*=1-TL.jaga;if(v.tr==="agresif")d*=1.05;v.hp-=d;if(a)v.by[a.i]=g.t,a.dmg+=d;
  if(v.hp>0||v.dead)return;v.hp=0;v.d++;v.dead=8+g.t/60*TL.mati;v.rec=0;const o=1-v.s;
  let k=a;if(!k){const l=Object.entries(v.by).filter(e=>g.t-e[1]<12).sort((p,q)=>q[1]-p[1])[0];if(l)k=g.H.find(h=>h.s===o&&h.i==l[0])}
  if(k){k.k++;/* menjatuhkan lawan yang lebih kaya atau sedang streak dibayar lebih */k.gold+=260*Math.max(.55,Math.min(2,1+(v.gold-k.gold)/(k.gold+500)*1.6))+((v.st||0)>=3?160:0);g.kills[o]++;let n=0;for(const h of g.H)if(h.s===o&&h!==k&&g.t-(h.by2?.[v.i]??-99)<10){h.a++;h.gold+=110;n++}
    say(g,o,`${k.hero} mengalahkan ${v.hero}`,0,nama(g,k,v));
    if(g.H.filter(h=>h.s===v.s).every(h=>h.dead))say(g,o,"WIPE OUT",1)}else say(g,o,`${v.hero} gugur oleh turret`);
  v.st=0;v.tk=0;v.by={}}

function plan(g){
  if(g.t>540&&Math.floor(g.t/50)!==g.pk){g.pk=Math.floor(g.t/50);for(const s of[0,1]){const alive=[0,1,2].map(l=>outer(g,1-s,l).k??-1);const lord=g.W.find(w=>w.s===s&&w.lord);g.push[s]=lord?lord.l:g.R()<.6?alive.indexOf(Math.min(...alive)):Math.floor(g.R()*3)}}
  for(const s of[0,1]){const dn=g.H.filter(h=>h.s!==s&&h.dead>4).length-g.H.filter(h=>h.s===s&&h.dead).length;if(g.t>150&&dn>=1&&g.t>(g.siege?.[s]||0)){(g.siege??=[0,0])[s]=g.t+45;const k=[0,1,2].map(l=>outer(g,1-s,l).k??-1),w=[0,1,2].map(l=>{const q=g.W.filter(w=>w.s===s&&w.l===l).map(w=>s?1-w.t:w.t);return Math.max(0,...q)});g.push[s]=w.indexOf(Math.max(...w))}}
  const LJ=[0,1].map(s=>{const w=g.W.find(w=>w.s!==s&&w.lord&&w.x!=null);if(!w)return null;const t=outer(g,s,w.l);return D(w.x,w.y,t.x,t.y)<26?t:null});
  for(const h of g.H){if(h.dead)continue;h.df=g.T.some(t=>t.s===h.s&&t.hp>0&&D(t.x,t.y,h.x,h.y)<(t.base?16:9));const s=h.s,f=s?-1:1,B=BASE[s],near=(z,r)=>g.H.filter(o=>o.s===z&&!o.dead&&D(o.x,o.y,h.x,h.y)<r);
    let go;const en=near(1-s,14),al=near(s,14),pw=a=>a.reduce((n,o)=>n+o.hp*DM(o.gold)*o.sk*o.dm*(o.stun>0?.3:1),0),K=DK(g,s),tac=K?GT[K]:g.tac[s];
    h.mode="";
    if(h.hp<h.max*(tac===0?.31:.28)||(h.mode2==="heal"&&h.hp<h.max*.9)){h.mode2="heal";go=B;h.mode="mundur"}
    else{h.mode2="";
      const threat=g.T.find(t=>t.s===s&&t.hp>0&&(t.base||t.k===0)&&g.H.filter(o=>o.s!==s&&!o.dead&&D(o.x,o.y,t.x,t.y)<12).length>1);
      const O=g.obj;
      if(LJ[s])go=[LJ[s].x+(B[0]-LJ[s].x)*.08,LJ[s].y+(B[1]-LJ[s].y)*.08],h.mode="bertahan";
      else if(threat&&(h.role!=="EXP"||threat.base))go=[threat.x,threat.y],h.mode="bertahan";
      else if(O&&(K?K==="rebut"||K==="objektif"?h.role!=="EXP"||O.lord:K==="curi"&&["Jungle","Roam"].includes(h.role):g.call[s]&&(["Jungle","Roam","Mid"].includes(h.role)||O.lord||(tac===2&&h.role==="Gold"&&h.hp>h.max*.85&&g.t>420))))go=[O.x-f*2,O.y+f*2],h.mode="objektif";
      else if(["push","tukar","war","ikut"].includes(K)&&!(h.role==="EXP"&&K==="tukar"))go=front(g,s,g.push[s]),h.mode="push";
      else if(K==="pisah"&&h.role==="EXP"&&g.t>300)go=front(g,s,g.push[s]===0?2:0),h.mode="push";
      else if(!["aman","farm","sabar","lepas"].includes(K)&&(g.t>540||(g.siege?.[s]>g.t&&h.role!=="EXP"))&&!(h.role==="EXP"&&g.push[s]!==0&&h.i===0&&(P(g,s)==="split"||g.R()<.9)))go=front(g,s,g.push[s]),h.mode="push";
      else if(h.role==="Jungle"){if(h.gank<0&&g.R()<(P(g,s)==="invade"&&g.t<360?.06:.03))h.gank=Math.floor(g.R()*3),h.gt=g.t+18;if(h.gank>=0){go=front(g,s,h.gank);h.mode="gank";if(g.t>h.gt)h.gank=-1}else{go=CAMP[s][h.camp];h.mode="farm";if(D(h.x,h.y,...go)<4&&(h.cw=(h.cw||0)+1)>7)h.cw=0,h.camp=(h.camp+1)%4}}
      else go=front(g,s,h.role==="EXP"?0:h.role==="Mid"?1:h.role==="Gold"?2:P(g,s)==="gold"?2:P(g,s)==="invade"&&g.t<300?1:Math.floor(g.t/35)%2?1:2);
      if(en.length&&pw(al)<pw(en)*(tac===1?.88:tac===0?.96:.9)&&h.mode!=="bertahan"){go=[h.x+(B[0]-h.x)*.4,h.y+(B[1]-h.y)*.4];h.mode="mundur"}
      else if(en.length){const v=en.sort((a,b)=>a.hp-b.hp)[0],tw=g.T.some(t=>t.s!==s&&t.hp>0&&D(t.x,t.y,v.x,v.y)<9);if(!tw||v.hp<v.max*.25)go=[v.x-f*4,v.y+f*4],h.mode="duel"}}
    // formasi merah dicerminkan supaya kedua sisi sama adilnya
    const a=h.i*1.256,fr=h.mode==="mundur"?1:2.6,fc=Math.cos(a)*fr,fs=Math.sin(a)*fr;h.gx=go[0]+(s?fs:fc);h.gy=go[1]+(s?fc:fs)}
}

const rc=(g,h)=>{const k=P(g,h.s),t=g.t;return k==="invade"?t<300?1.05:t>660?.965:1:k==="late"?t<300?.965:t>600?1.035:1:k==="gold"?h.role==="Gold"?t>420?1.09:1:h.role==="EXP"?.95:1:k==="split"?h.role==="EXP"&&t>240?1.1:1:1};
const ph=(h,t)=>(1+h.cv*.13*Math.max(-1,Math.min(1,(t-480)/420)))*(t<300?h.lan:h.tf)*(h.tr==="agresif"&&t<360?1.08:1)*(h.tr==="clutch"&&t>600?1.06:1);
const near=(g,h,s,r)=>g.H.filter(o=>o.s===s&&!o.dead&&D(o.x,o.y,h.x,h.y)<r);
function cast(g,h,v,b){const E=near(g,h,1-h.s,11),A=near(g,h,h.s,12),low=A.some(o=>o.hp<o.max*.55),go={burst:1,dash:v.hp<v.max*.45,aoe:E.length>1||v.hp<v.max*.5,stun:E.length>1||v.hp<v.max*.6,heal:low,shield:low,rage:1,slow:E.length>1||low}[h.ult];if(!go)return;
  h.cd=52;h.cast=g.t;const X={burst(){hurt(g,v,b*6.4,h)},dash(){h.x+=(v.x-h.x)*.6;h.y+=(v.y-h.y)*.6;hurt(g,v,b*7,h)},aoe(){E.forEach(o=>hurt(g,o,b*2.9,h))},stun(){E.slice(0,3).forEach(o=>o.stun=2.6)},heal(){A.forEach(o=>o.hp=Math.min(o.max,o.hp+o.max*.2))},shield(){A.forEach(o=>o.sh=5)},rage(){h.rage=9},slow(){E.forEach(o=>o.weak=6)}};X[h.ult]()}
const total=(g,s)=>g.H.reduce((n,h)=>n+(h.s===s?h.gold:0),0);
function step(g,dt){
  if(g.over>=0)return;g.t+=dt;const late=1+g.t/500,G0=total(g,0),G1=total(g,1),kj=[G1-G0,G0-G1].map(d=>1+Math.max(0,Math.min(.25,d*2/(G0+G1)))*TL.kejar);
  if(g.t>=g.wave){g.wave+=30;for(const s of[0,1])for(let l=0;l<3;l++)g.W.push({s,l,t:s,hp:420*late})}
  if(!g.obj&&g.t>=g.nextObj){const lord=g.t>=475;const p=PIT[Math.floor(g.R()*2)];g.obj={x:p[0],y:p[1],lord,hp:lord?7000:3200,max:lord?7000:3200};for(const s of[0,1])g.call[s]=g.R()<[.63,.71,.7][g.tac[s]]+(P(g,s)==="turtle"?.06:P(g,s)==="split"?-.02:0)?1:0;if(!g.call[0]&&!g.call[1])g.call[g.R()<.5?0:1]=1;say(g,-1,lord?"LORD MUNCUL":"TURTLE MUNCUL",1)}
  if((g.think-=dt)<=0){g.think=1;momen(g);plan(g)}
  for(const w of g.W){const f=w.s?-1:1,[x,y]=pos(w.l,w.t);w.x=x;w.y=y;const dps=(w.lord?TL.ld*w.lord:26)*late;
    const e=g.W.find(o=>o.s!==w.s&&o.l===w.l&&(o.t-w.t)*f>-.01&&(o.t-w.t)*f*LEN[w.l]<4);
    const T=e?null:g.T.find(t=>t.s!==w.s&&t.hp>0&&(t.l===w.l||t.base)&&D(t.x,t.y,x,y)<4.5);
    if(e)e.hp-=dps*dt;else if(T){T.hp-=dps*(w.lord?1:1.8)*dt}else w.t+=f*1.7*dt/LEN[w.l]}
  for(const t of g.flip?[...g.T].reverse():g.T){if(t.hp<=0)continue;const w=g.W.find(w=>w.s!==t.s&&D(w.x??0,w.y??0,t.x,t.y)<8);if(w)w.hp-=(w.lord?95:30)*late*dt;
    t.hit=null;for(const h of g.H)if(h.s!==t.s&&!h.dead&&D(h.x,h.y,t.x,t.y)<8){t.hit=h;hurt(g,h,(w?22:130*(1+(late-1)*TL.tur))*dt);break}}
  g.flip=!g.flip;for(const h of g.flip?[...g.H].reverse():g.H){const B=BASE[h.s];h.max=NY(h.gold)*h.sk*h.hm;h.gold+=3.2*kj[h.s]*h.far*(P(g,h.s)==="late"&&g.t<600?1.06:P(g,h.s)==="turtle"?.95:1)*dt;h.tg=null;
    if(h.dead){h.dead-=dt;if(h.dead<=0){h.dead=0;h.max=NY(h.gold)*h.sk*h.hm;h.hp=h.max;h.x=B[0];h.y=B[1]}continue}
    const atB=D(h.x,h.y,...B)<7;if(atB)h.hp=Math.min(h.max,h.hp+h.max*.22*dt);else h.hp=Math.min(h.max,h.hp+h.max*.003*dt);
    for(const k of["cd","stun","sh","rage","weak"])if(h[k]>0)h[k]-=dt;if(h.stun>0)continue;
    const dps=DM(h.gold)*h.sk*h.dm*ph(h,g.t)*rc(g,h)*fok(g,h.s)*(h.rage>0?1.6:1)*(h.weak>0?.62:1)*(.8+g.R()*.4);let v=null;
    for(const o of g.H)if(o.s!==h.s&&!o.dead&&D(o.x,o.y,h.x,h.y)<9&&(!v||o.hp<v.hp))v=o;
    // saat bertahan dari Lord, pemberi damage memukul Lord dulu kecuali ada lawan yang hampir gugur
    const LW=v&&h.mode==="bertahan"&&(h.i===1||h.i===2||h.i===3)&&v.hp>v.max*.35&&g.W.find(w=>w.s!==h.s&&w.lord&&D(w.x??0,w.y??0,h.x,h.y)<9);if(LW){h.tg=LW;LW.hp-=dps*1.5*dt;continue}
    if(v){h.tg=v;(h.by2??={})[v.i]=g.t;const cm=(h.vs.includes(v.hero)?1.16:1)*(v.vs.includes(h.hero)?.9:1);hurt(g,v,dps*cm*dt,h);h.rec=0;if(h.ult&&h.cd<=0&&g.t>120&&!v.dead)cast(g,h,v,dps*cm)}
    else{const w=g.W.find(w=>w.s!==h.s&&D(w.x??0,w.y??0,h.x,h.y)<8),T=g.T.find(t=>t.s!==h.s&&t.hp>0&&D(t.x,t.y,h.x,h.y)<8),O=g.obj;
      if(O&&D(O.x,O.y,h.x,h.y)<8){h.tg=O;O.hp-=dps*(h.role==="Jungle"?2.2:1)*dt;h.hp-=(O.lord?26:14)*dt;if(h.hp<1)h.hp=1;
        if(O.hp<=0){g.obj=null;g.nextObj=g.t+(O.lord?150:110);if(O.lord){g.lord[h.s]++;gold(g,h.s,220);const l=Math.floor(g.R()*3),kL=1+TL.naik*(g.lord[0]+g.lord[1]-1);/* Lord berikutnya makin kuat supaya match tidak berlarut */g.W.push({s:h.s,l,t:h.s?.72:.28,hp:TL.lh*late*kL,max:TL.lh*late*kL,lord:kL});g.push[h.s]=l}else{(g.siege??=[0,0])[h.s]=g.t+50;g.turtle[h.s]++;gold(g,h.s,170)}say(g,h.s,O.lord?"LORD DIREBUT":"TURTLE DIREBUT",1,{kn:O.lord?"lord":"turtle",k:h.s*5+h.i,obj:O.lord?"lord":"turtle"})}}
      else if(w){h.tg=w;w.hp-=dps*1.5*dt;h.gold+=(h.role==="Roam"?2:h.role==="Gold"?8:6.5)*h.far*dt}
      else if(T){h.tg=T;const cover=g.W.some(w=>w.s===h.s&&D(w.x??0,w.y??0,T.x,T.y)<9);T.hp-=dps*(cover?1.15:.12)*(P(g,h.s)==="split"&&h.role==="EXP"?1.4:1)*Math.pow(late,TL.sg)*dt}
      else if(h.mode==="farm"&&D(h.x,h.y,h.gx,h.gy)<3)h.gold+=10*h.far*dt}
    if(h.mode==="mundur"&&!v&&!atB&&h.mode2==="heal"){h.rec+=dt;if(h.rec>7){h.x=B[0];h.y=B[1];h.rec=0}}
    const d=D(h.gx,h.gy,h.x,h.y);if(d>.6&&!(h.rec>2)){const q=Math.min(d,(v&&h.mode==="duel"?1.6:2.7)*dt);h.x+=(h.gx-h.x)/d*q;h.y+=(h.gy-h.y)/d*q}}
  g.W=g.W.filter(w=>w.hp>0);
  for(const t of g.T)if(t.hp<=0&&!t.down){t.down=1;const o=1-t.s;if(t.base){g.over=o;return}gold(g,o,130);say(g,o,"TURRET HANCUR",1)}
}
const mvp=g=>g.H.filter(h=>h.s===g.over).sort((a,b)=>(b.k*3+b.a*1.5-b.d*2+b.dmg/4000)-(a.k*3+a.a*1.5-a.d*2+a.dmg/4000))[0];
return{TL,MOM,nilai,putus,coachP,KG,kuat,create,step,pos,LANES,BASE,PIT,CAMP,ROLE,total,mvp}})();
if(typeof module!=="undefined")module.exports=Sim;
