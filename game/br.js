// Mesin match battle royale: 16 regu isi 4, terjun, menjarah, zona mengecil, tembak-menembak, poin. Tanpa tampilan, bisa dijalankan di node.
const BR=(()=>{
const MD=typeof MEDAN!=="undefined"?MEDAN:require("./medan.js"),N=128,L=1000,S=L/N,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot;
const sel=(x,y)=>MD[cl(Math.floor(y/S),0,N-1)*N+cl(Math.floor(x/S),0,N-1)],air=(x,y)=>sel(x,y)==="~",LIND={b:.55,h:.34,r:.3,".":.06,"~":0},lind=(x,y)=>LIND[sel(x,y)];
// tempat turun: nama, x, y, jari-jari, nilai jarahan
const TPT=[["Kota Baru",505,500,120,1.25],["Pelabuhan Timur",790,245,85,1.15],["Lereng Batu",320,292,48,.95],["Bandara Lama",762,765,70,1.05],["Pabrik Tua",238,782,62,1.05],["Kampung Nelayan",560,825,58,1],["Hutan Kemah",165,500,50,.85],["Ladang Raya",800,505,60,.85],["Rumah Ladang",772,403,30,.7],["Bukit Sepi",582,238,26,.65],["Pos Kebun",783,615,26,.65],["Pos Pantai",128,862,24,.6],["Pos Bukit",618,738,20,.6],["Warung Tikungan",370,811,18,.55]];
// senjata: nama karangan, jenis, damage per tembakan, tembakan per detik, jarak ideal, jarak jauh, gambar
const SJT=[["Garuda-4","ar",17,2.6,26,62,0],["Kelana-47","ar",20,2.2,22,56,1],["Pasir-X","ar",18,2.6,30,66,2],["Rimba-S","ar",17,2.7,24,58,3],["Elang-99","sr",68,.45,60,105,4],["Kayu-8","sr",60,.5,54,95,5],["Gurun-14","dm",37,1.1,46,82,6],["Koboi-94","dm",42,.8,38,68,7],["Lebah-5","sm",13,3.9,11,30,8],["Hening-9","sm",13,3.6,13,33,9],["Banteng-2","lm",17,3,28,60,10],["Badak-D","lm",17,3.1,25,56,11],["Dobel-12","sg",46,.9,5,13,12],["Pompa-7","sg",42,1,6,14,13],["Saku-9","ps",12,2.4,9,24,14],["Wajan","mw",0,0,1,1,15]];
// zona: jari-jari, detik menunggu, detik mengecil, damage per detik di luar
const ZN=[[640,0,0,0],[330,150,130,.5],[205,110,95,1],[125,90,75,1.7],[72,75,60,2.8],[40,60,45,4.5],[19,45,40,7],[7,35,35,10],[0,25,40,15]];
const POIN=[10,6,5,4,3,2,1,1],GAYA=["cepat","pinggir","agresif"],SENI=["aim","gs","clo","utl","kon"];
const nilai=p=>Math.round(p.aim*.32+p.gs*.26+p.clo*.2+p.utl*.12+p.kon*.1);
// jalur lewat darat: A* di kisi 64
const M=64,Q=L/M,biaya=new Float32Array(M*M);for(let j=0;j<M;j++)for(let i=0;i<M;i++){let a=0,c=0;for(const[u,v]of[[.25,.25],[.75,.25],[.25,.75],[.75,.75]]){const k=sel((i+u)*Q,(j+v)*Q);a+=k==="~";c+=k==="h"?1.25:k==="r"?1.5:1}biaya[j*M+i]=a>=3?0:c/4+a*1.2}
const dekat=(x,y)=>{let i=cl(Math.floor(x/Q),0,M-1),j=cl(Math.floor(y/Q),0,M-1);if(biaya[j*M+i])return j*M+i;for(let r=1;r<14;r++){let b=-1,d=1e9;for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++){const a=i+u,c=j+v;if(a<0||c<0||a>=M||c>=M||!biaya[c*M+a])continue;const e=u*u+v*v;if(e<d){d=e;b=c*M+a}}if(b>=0)return b}return j*M+i};
const jalur=(x0,y0,x1,y1)=>{const s=dekat(x0,y0),t=dekat(x1,y1);if(s===t)return[[x1,y1]];const g=new Float32Array(M*M).fill(1e9),dr=new Int32Array(M*M).fill(-1),tx=t%M,ty=(t/M)|0,H=[],h=k=>hyp(k%M-tx,((k/M)|0)-ty),psh=(k,f)=>{H.push([f,k]);let i=H.length-1;while(i){const q=(i-1)>>1;if(H[q][0]<=H[i][0])break;[H[q],H[i]]=[H[i],H[q]];i=q}},pp=()=>{const r=H[0],e=H.pop();if(H.length){H[0]=e;let i=0;for(;;){let m=i,a=2*i+1;if(a<H.length&&H[a][0]<H[m][0])m=a;if(a+1<H.length&&H[a+1][0]<H[m][0])m=a+1;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return r};
 g[s]=0;psh(s,h(s));while(H.length){const[f,k]=pp();if(k===t)break;if(f>g[k]+h(k)+1e-3)continue;const i=k%M,j=(k/M)|0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){if(!u&&!v)continue;const a=i+u,c=j+v;if(a<0||c<0||a>=M||c>=M)continue;const n=c*M+a,b=biaya[n];if(!b||u&&v&&(!biaya[j*M+a]||!biaya[c*M+i]))continue;const e=g[k]+b*(u&&v?1.414:1);if(e<g[n]){g[n]=e;dr[n]=k;psh(n,e+h(n))}}}
 if(dr[t]<0)return[[x1,y1]];const P=[];for(let k=t;k!==s&&k>=0;k=dr[k])P.push([(k%M+.5)*Q,(((k/M)|0)+.5)*Q]);P.reverse();if(!air(x1,y1))P[P.length-1]=[x1,y1];return P};
const acak=seed=>{let a=seed>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
// T: 16 regu {n, me, pl:[{n,aim,gs,clo,utl,kon,rl}], gaya, turun, kom}
const create=(T,seed=1)=>{const R=acak(seed),ang=R()*Math.PI*2,ox=500+(R()-.5)*360,oy=500+(R()-.5)*360,g={R,t:0,over:0,fd:[],tm:[],dr:[],W:null,z:0,fz:0,tz:0,cz:{x:500,y:500,r:ZN[0][0]},nz:null,urut:[],psw:{x0:ox-Math.cos(ang)*760,y0:oy-Math.sin(ang)*760,x1:ox+Math.cos(ang)*760,y1:oy+Math.sin(ang)*760,d:52},hot:TPT.map(()=>0)};
 g.W=T.map((t,i)=>({i,n:t.n,me:!!t.me,gaya:t.gaya||GAYA[Math.floor(R()*3)],kom:t.kom??60,tm:t.turun??-1,cal:"",calT:0,x:0,y:0,st:"pesawat",jl:null,tj:null,mb:0,nx:R()*2,kill:0,pos:0,lok:0,lw:-1,tb:-99,aman:0,tahu:{},P:t.pl.map((p,j)=>({...p,i:j,hp:100,ar:0,lt:0,w:14,md:2,st:"h",x:0,y:0,ox:[-4,4,-3,4][j],oy:[-4,-3,4,4][j],cd:R(),k:0,dm:0,as:0,bl:0,rv:0,sj:0,bt:1+(R()+R()-1)*.3*(1.25-p.kon/100)}))}));
 const pil=g.W.map(()=>0),jrP=p=>{const{x0,y0,x1,y1}=g.psw,dx=x1-x0,dy=y1-y0,k=cl(((p[1]-x0)*dx+(p[2]-y0)*dy)/(dx*dx+dy*dy),0,1);return[hyp(p[1]-x0-dx*k,p[2]-y0-dy*k),k]};
 for(const w of g.W){if(w.tm<0){let b=0,s=-9;const ig=Math.max(...w.P.map(p=>p.gs));TPT.forEach((p,i)=>{const v=p[4]*1.5-jrP(p)[0]/520-g.hot[i]*(.34+ig/260)*(i?1:.6)+(w.gaya==="agresif"&&p[4]>1?.35:0)+R()*.9;if(v>s){s=v;b=i}});w.tm=b}g.hot[w.tm]++;const p=TPT[w.tm],[d,k]=jrP(p);w.lk=k*g.psw.d+2;w.trs=9+d/42;let x,y,c=0;do{const a=R()*6.283,q=Math.sqrt(R())*p[3];x=p[1]+Math.cos(a)*q;y=p[2]+Math.sin(a)*q}while(air(x,y)&&c++<30);w.dx=x;w.dy=y;w.x0=g.psw.x0+(g.psw.x1-g.psw.x0)*k;w.y0=g.psw.y0+(g.psw.y1-g.psw.y0)*k}
 g.nz=zonaBaru(g);return g};
const zonaBaru=g=>{const n=ZN[g.z+1];if(!n)return null;const R=g.R,m=Math.max(0,g.cz.r-n[0]);let x,y,c=0;do{const a=R()*6.283,q=Math.sqrt(R())*Math.min(m,g.z?m:235);x=g.cz.x+Math.cos(a)*q;y=g.cz.y+Math.sin(a)*q}while((air(x,y)||x<90||y<90||x>910||y>910)&&c++<60);return{x,y,r:n[0]}};
const hidup=w=>w.P.filter(p=>p.st==="h"),ada=w=>w.P.some(p=>p.st==="h"),kabar=(g,o)=>{g.fd.unshift({t:g.t,...o});if(g.fd.length>60)g.fd.pop()};
const mati=(g,p,w,by,bw,sb)=>{p.st="d";if(by&&bw!==w){by.k++;bw.kill++}kabar(g,{j:"gugur",a:by?by.n:sb,aw:bw?bw.i:-1,b:p.n,bw:w.i,s:sb})};
const habis=(g,w)=>{const sisa=g.W.filter(x=>x!==w&&!x.pos);if(!sisa.length&&g.over)return;w.pos=sisa.length+1;w.st="habis";w.th=g.t;g.urut.unshift(w.i);kabar(g,{j:"habis",aw:w.i,pos:w.pos});if(sisa.length===1){const v=sisa[0];v.pos=1;v.st="juara";g.urut.unshift(v.i);g.over=1;kabar(g,{j:"juara",aw:v.i})}};
const luka=(g,p,w,d,by,bw,sj)=>{if(p.st==="d")return;const r=p.ar?1-p.ar*.115:1;d*=r;if(by&&bw!==w)by.dm+=Math.min(d,p.hp);p.hp-=d;p.kn=g.t;if(p.hp>0)return;if(p.st==="k"||!w.P.some(q=>q!==p&&q.st==="h")){const a=p.oleh||(by?[by,bw]:null);mati(g,p,w,by||a?.[0],by?bw:a?.[1],sj);if(!ada(w)){for(const q of w.P)if(q.st==="k"){const o=q.oleh;mati(g,q,w,o?.[0]||by,o?.[1]||bw,sj)}habis(g,w)}}else{p.st="k";p.hp=100;p.rv=0;p.oleh=by?[by,bw]:p.oleh;kabar(g,{j:"knock",a:by?by.n:sj,aw:bw?bw.i:-1,b:p.n,bw:w.i,s:sj})}};
const kuat=w=>hidup(w).reduce((n,p)=>n+(40+nilai(p))*(.6+p.lt*.4)*(p.hp/100*.6+.4),0);
// memilih posisi berikutnya
const pilih=(g,w,z,R)=>{const h=hidup(w),ig=Math.max(...h.map(p=>p.gs))/100*(.75+w.kom/400);let b=null,s=-1e9;const n=Math.round(8+ig*16);for(let i=0;i<n;i++){const a=R()*6.283,q=Math.sqrt(R())*Math.max(z.r*.93,2),x=z.x+Math.cos(a)*q,y=z.y+Math.sin(a)*q;if(air(x,y)&&z.r>30)continue;const d=hyp(x-w.x,y-w.y);let v=lind(x,y)*(1.7+ig)*(z.r<60?1.3:1)-d/Math.max(z.r*2.4,60)*(w.mb?.5:1);const e=q/Math.max(z.r,1);v+=w.gaya==="cepat"?(1-e)*.75:w.gaya==="pinggir"?e*.55:.1;for(const o of g.W){if(o===w||o.pos||o.st!=="darat")continue;const j=hyp(o.x-x,o.y-y);if(j<95)v-=(1-j/95)*(w.gaya==="agresif"?.1:.95)*ig*(.6+R()*.6)}v+=(R()-.5)*(1.25-ig);if(v>s){s=v;b=[x,y]}}return b||[z.x,z.y]};
const pergi=(g,w,x,y)=>{w.tj=[x,y];w.jl=jalur(w.x,w.y,x,y);w.jauh=w.jl.reduce((n,p,i)=>n+(i?hyp(p[0]-w.jl[i-1][0],p[1]-w.jl[i-1][1]):hyp(p[0]-w.x,p[1]-w.y)),0);if(w.jauh>130&&!w.mb&&g.R()<.75)w.mb=1+Math.floor(g.R()*3)};
const step=(g,dt)=>{if(g.over)return;const R=g.R;g.t+=dt;g.tm=g.tm.filter(x=>g.t-x.t<.6);
 // zona
 if(g.t>75){g.tz+=dt;const n=ZN[g.z+1];if(n){if(!g.fz){if(g.tz>=n[1]){g.fz=1;g.tz=0;g.az={...g.cz};kabar(g,{j:"zona",z:g.z+1})}}else{const k=Math.min(1,g.tz/n[2]);g.cz.x=g.az.x+(g.nz.x-g.az.x)*k;g.cz.y=g.az.y+(g.nz.y-g.az.y)*k;g.cz.r=g.az.r+(g.nz.r-g.az.r)*k;if(k>=1){g.z++;g.fz=0;g.tz=0;g.nz=zonaBaru(g)}}}}
 // peti bantuan
 if(g.t>210&&g.z<5&&g.dr.length<g.z+1&&R()<dt*.03){const a=R()*6.283,q=Math.sqrt(R())*g.cz.r*.7,x=g.cz.x+Math.cos(a)*q,y=g.cz.y+Math.sin(a)*q;if(!air(x,y)){g.dr.push({x,y,t:g.t,o:0});kabar(g,{j:"peti"})}}
 const A=g.W.filter(w=>!w.pos);
 for(const w of A){
  if(w.st==="pesawat"){if(g.t>=w.lk){w.st="terjun";w.t0=g.t}continue}
  if(w.st==="terjun"){const k=Math.min(1,(g.t-w.t0)/w.trs);w.x=w.x0+(w.dx-w.x0)*k;w.y=w.y0+(w.dy-w.y0)*k;if(k>=1){w.st="darat";w.lok=g.t+(48+R()*30)*(w.gaya==="cepat"?.75:1);w.jr=TPT[w.tm][4]/Math.sqrt(1+(g.hot[w.tm]-1)*.4)}for(const p of w.P){p.x=w.x+p.ox*2;p.y=w.y+p.oy*2}continue}
  const h=hidup(w);if(!h.length)continue;const ig=Math.max(...h.map(p=>p.gs)),z=g.nz||g.cz,duel=g.t-w.tb<6;
  // di luar zona
  for(const p of w.P)if(p.st!=="d"&&hyp(p.x-g.cz.x,p.y-g.cz.y)>g.cz.r)luka(g,p,w,(g.fz||g.z?ZN[Math.min(g.z+(g.fz?1:0),8)][3]:0)*dt,null,null,"zona");if(w.pos)continue;
  // menjarah menaikkan perlengkapan
  const me=!w.jl&&!duel&&lind(w.x,w.y)>.3;for(const p of h){if(p.lt<1&&(me||g.t<w.lok)){p.lt=Math.min(1,p.lt+dt*(g.t<w.lok?.0125:.0042)*w.jr*(.75+p.gs/200+(p.rl==="sct"?.25:0)));if(p.lt>.12&&p.w===14)p.w=[8,9,3,0,12][Math.floor(R()*5)];if(p.lt>.45&&!p.up){p.up=1;p.w=p.rl==="sct"?[4,5,6][Math.floor(R()*3)]:p.rl==="frag"?[1,0,10,8][Math.floor(R()*4)]:[0,1,2,3,7,11][Math.floor(R()*6)]}p.ar=p.lt<.2?0:p.lt<.5?1:p.lt<.85?2:3;if(R()<dt*.02)p.md=Math.min(5,p.md+1)}
   if(p.hp<72&&!duel&&p.md>0&&g.t-(p.kn||0)>4&&!w.mb){p.hl=(p.hl||0)+dt;if(p.hl>5){p.hl=0;p.md--;p.hp=Math.min(100,p.hp+60)}}}
  // menolong yang knock
  for(const p of w.P)if(p.st==="k"){p.hp-=dt*1.25;if(p.hp<=0){luka(g,p,w,1,null,null,"kehabisan darah");continue}const q=h.find(q=>q.rl==="sup")||h[0];if(q&&(!duel||g.t-w.tb>3||q.utl>70&&R()<.5*dt)){p.rv+=dt*(q.rl==="sup"?1.35:1);if(p.rv>8.5){p.st="h";p.hp=32;p.rv=0;p.oleh=null;q.as++;kabar(g,{j:"revive",a:q.n,aw:w.i,b:p.n})}}}
  if(w.pos)continue;
  // keputusan
  w.nx-=dt;if(w.nx<=0){w.nx=1.2+R()*1.4;const dz=hyp(w.x-z.x,w.y-z.y)-z.r*.92,n=ZN[g.z+1],sisa=n?(g.fz?n[2]-g.tz:n[1]-g.tz+n[2]*.6):99,jln=Math.max(0,dz)/(w.mb||dz>130?6.4:2.3),cal=g.t<w.calT?w.cal:"";
   if(w.kj!=null&&(g.W[w.kj].pos||g.t>w.kt)){w.kj=null}
   if(cal==="serang"&&w.kj==null){const o=A.filter(o=>o!==w&&!o.pos&&o.st==="darat").sort((a,b)=>hyp(a.x-w.x,a.y-w.y)-hyp(b.x-w.x,b.y-w.y))[0];if(o){w.kj=o.i;w.kt=g.t+22}}
   if(cal==="rotasi"&&w.cb!==w.calT){w.cb=w.calT;const p=pilih(g,w,z,R);pergi(g,w,...p);w.aman=g.z+1}
   else if(cal==="mundur"){if(w.lw>=0&&w.cb!==w.calT){w.cb=w.calT;const o=g.W[w.lw],a=Math.atan2(w.y-o.y,w.x-o.x);let x=w.x+Math.cos(a)*75,y=w.y+Math.sin(a)*75;if(hyp(x-z.x,y-z.y)>z.r&&g.z>1){x=(x+z.x)/2;y=(y+z.y)/2}pergi(g,w,x,y);w.kabur=g.t+12}}
   else if(cal==="tahan"&&dz<=0){w.jl=null;w.mb=0}
   else if(w.kj!=null){const o=g.W[w.kj];pergi(g,w,o.x,o.y)}
   else if(!duel&&g.t>w.lok){
    const wkt=w.gaya==="cepat"?1.0:w.gaya==="pinggir"?.32:.55,mau=dz>0&&(jln*(1.15+ig/300)>sisa*(1-wkt*.65)||w.gaya==="cepat"&&g.z>0);
    if(mau&&(!w.jl||w.aman!==g.z+1)){pergi(g,w,...pilih(g,w,z,R));w.aman=g.z+1}
    else if(!w.jl&&!me&&R()<.35)pergi(g,w,...pilih(g,w,{x:w.x,y:w.y,r:Math.min(45,z.r)},R));
    // mendatangi suara tembakan
    if(w.gaya==="agresif"&&w.kj==null&&R()<.16){const o=A.find(o=>o!==w&&!o.pos&&g.t-o.tb<8&&hyp(o.x-w.x,o.y-w.y)<150);if(o&&kuat(w)>kuat(o)*.75){w.kj=o.i;w.kt=g.t+30}}}
   if(duel&&w.lw>=0&&!w.me&&cal===""&&g.t>(w.kabur||0)){const o=g.W[w.lw];if(!o.pos&&kuat(w)<kuat(o)*(.42+(100-ig)/500)&&R()<.3){const a=Math.atan2(w.y-o.y,w.x-o.x);pergi(g,w,w.x+Math.cos(a)*60,w.y+Math.sin(a)*60);w.kabur=g.t+10}}}
  // bergerak
  if(w.jl&&w.jl.length&&(!duel||g.t<(w.kabur||0)||w.kj!=null&&hyp(g.W[w.kj].x-w.x,g.W[w.kj].y-w.y)>20||dzz(g,w))){let v=(w.mb?6.6:2.4)*(w.P.some(p=>p.st==="k")?.25:1)*(duel?.8:1)*dt;while(v>0&&w.jl.length){const[x,y]=w.jl[0],d=hyp(x-w.x,y-w.y);w.ar=Math.atan2(y-w.y,x-w.x);if(d<=v){w.x=x;w.y=y;v-=d;w.jl.shift()}else{w.x+=(x-w.x)/d*v;w.y+=(y-w.y)/d*v;v=0}}if(!w.jl.length){w.jl=null;w.mb=0}w.gr=g.t}else if(duel)w.mb=0;
  for(const p of w.P){if(p.st==="d")continue;const s=p.st==="k"?0:w.mb?.25:duel?1.6:1.05,tx=w.x+p.ox*s,ty=w.y+p.oy*s;if(p.st==="k")continue;const k=Math.min(1,dt*(w.mb?4:1.6));p.x+=(tx-p.x)*k;p.y+=(ty-p.y)*k}}
 // melihat dan menembak
 for(const w of A){if(w.pos||w.st!=="darat")continue;let b=null,bd=1e9;for(const o of A){if(o===w||o.pos||o.st!=="darat")continue;const d=hyp(o.x-w.x,o.y-w.y);if(d>108)continue;const lk=g.t-(o.gr||-9)<1.5,tm=g.t-o.tb<4,lt=(26+58*(1-lind(o.x,o.y)))*(lk?1.15:.72)*(tm?1.45:1)*(.8+Math.max(...hidup(w).map(p=>p.gs))/260)*(w.P.some(p=>p.rl==="sct"&&p.st==="h")?1.12:1);if(d<lt&&d<bd){b=o;bd=d}}
  if(!b){w.lw=-1;continue}const mulai=g.t-w.tb>6;if(mulai){const maju=w.gaya==="agresif"||w.kj===b.i||bd<24||g.t-b.tb<5,u=(maju?.9:.28)*(kuat(w)>kuat(b)*.8?1:.45)*(g.t<(w.kabur||0)?.2:1)*(w.me&&w.cal==="tahan"&&g.t<w.calT&&bd>30?.5:1);if(b.lw!==w.i&&R()>u*dt)continue}
  w.lw=b.i;w.tb=g.t;if(b.lw<0){b.lw=w.i}
  const E=b.P.filter(p=>p.st==="h"),K=b.P.filter(p=>p.st==="k");
  for(const p of hidup(w)){const sj=SJT[p.w];p.cd-=dt;if(p.cd>0||!sj[3])continue;p.cd+=Math.max(.5,1/sj[3]);const T=E.length?E:K;if(!T.length)break;const q=T[Math.floor(R()*T.length)],d=hyp(q.x-p.x,q.y-p.y),n=Math.max(1,Math.round(sj[3]*Math.max(.5,1/sj[3]))),jr=d<sj[4]?1:cl(1-(d-sj[4])/(sj[5]-sj[4]),.06,1),ak=(d<16?p.clo*.7+p.aim*.3:p.aim)/100,ld=lind(q.x,q.y)*(g.t-(b.gr||-9)<1?.45:1),gr=g.t-(w.gr||-9)<1?.72:1,pr=.40*Math.pow(ak+.24,2.1)*(.42+.58*jr)*(1-ld)*gr*p.bt*(.72+.28*p.hp/100)*(.8+w.kom/500)*(.74+.26*p.lt);let hit=0;for(let i=0;i<n;i++)if(R()<pr)hit++;g.tm.push({t:g.t,x0:p.x,y0:p.y,x1:q.x+(R()-.5)*(hit?1:9),y1:q.y+(R()-.5)*(hit?1:9),w:w.i,h:hit});if(hit){const kp=R()<.05+ak*.13;luka(g,q,b,sj[2]*hit*(kp?1.8:1),p,w,sj[0]);if(b.pos)break}
   if(!b.pos&&p.utl>45&&R()<dt*.012*(p.utl/60)*(p.rl==="sup"?1.7:1)&&d<34&&E.length){const m=E[Math.floor(R()*E.length)];g.tm.push({t:g.t,b:1,x1:m.x,y1:m.y,w:w.i});luka(g,m,b,30+R()*42,p,w,"granat");if(b.pos)break}}}
 for(const d of g.dr)if(!d.o){const w=A.find(w=>!w.pos&&w.st==="darat"&&hyp(w.x-d.x,w.y-d.y)<14);if(w){d.o=1;const p=hidup(w)[0];if(p){for(const q of hidup(w))q.lt=Math.min(1,q.lt+.25);p.w=4}}}
 if(g.t>1900){const s=A.filter(w=>!w.pos).sort((a,b)=>kuat(a)-kuat(b));for(const w of s.slice(0,-1))habis(g,w)}};
const dzz=(g,w)=>hyp(w.x-g.cz.x,w.y-g.cz.y)>g.cz.r*.97;
const calls=["rotasi","tahan","serang","mundur"],call=(g,k)=>{const w=g.W.find(w=>w.me);if(!w||w.pos)return;w.cal=k;w.calT=g.t+(k==="tahan"?45:k==="serang"?28:16);w.nx=0;if(k!=="serang")w.kj=null};
const skor=w=>(POIN[w.pos-1]||0)+w.kill,hasil=g=>g.W.map(w=>({i:w.i,n:w.n,me:w.me,pos:w.pos,kill:w.kill,poin:skor(w),P:w.P})).sort((a,b)=>a.pos-b.pos);
const main=(T,seed)=>{const g=create(T,seed);for(let i=0;i<9000&&!g.over;i++)step(g,.5);return g};
return{TPT,SJT,ZN,POIN,GAYA,SENI,nilai,create,step,call,calls,hasil,skor,main,air,lind,jalur,L}})();
if(typeof module!=="undefined")module.exports=BR;
