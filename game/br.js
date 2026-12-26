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
const POIN=[10,6,5,4,3,2,1,1];
// 22 atribut dalam lima kelompok; nilai kelompok adalah rata-ratanya
const KEL={mek:["aim","acc","ref","rcl"],mak:["pos","gsn","rot","sct","loo","sur","dec"],lan:["cqb","lrc","mov","clu"],tf:["tmw","com","led","adp"],kon:["cst","men","stm"]},SENI=Object.values(KEL).flat();
// kebutuhan tiap role, dipakai untuk kecocokan dan saran
const ROLE={igl:["led","dec","gsn","com","rot"],rus:["cqb","mov","ref","clu","aim"],frag:["aim","rcl","acc","clu","ref"],sup:["tmw","sur","com","adp","loo"],sct:["sct","rot","pos","mov","gsn"],snp:["lrc","acc","pos","cst","aim"]};
// taktik: agresivitas 1-5, rotasi (0 awal, 1 normal, 2 telat), jarahan (0 cepat, 1 cukup, 2 lengkap), kendaraan, peti bantuan, posisi zona (0 tengah, 1 bebas, 2 tepi), formasi (0 rapat, 1 normal, 2 menyebar), lawan (0 hindari, 1 lihat keadaan, 2 incar yang lemah)
const TAK={agresif:{agr:5,rot:1,loot:0,ken:1,air:1,pos:1,frm:1,lwn:2},seimbang:{agr:3,rot:1,loot:1,ken:1,air:1,pos:1,frm:1,lwn:1},bertahan:{agr:1,rot:0,loot:2,ken:1,air:0,pos:1,frm:0,lwn:0},pinggir:{agr:3,rot:2,loot:2,ken:2,air:1,pos:2,frm:1,lwn:1},cepat:{agr:2,rot:0,loot:0,ken:2,air:0,pos:0,frm:1,lwn:1},pecah:{agr:2,rot:0,loot:1,ken:1,air:1,pos:0,frm:2,lwn:0}},GAYA=Object.keys(TAK);
// atribut yang membuat sebuah taktik berhasil
const TKA={agresif:["aim","cqb","ref","clu","mov"],seimbang:["cst","adp","dec","aim"],bertahan:["pos","sur","men","tmw"],pinggir:["rot","sct","lrc","dec"],cepat:["rot","gsn","pos","com"],pecah:["com","sct","lrc","tmw"]};
const rt=(p,A)=>A.reduce((n,k)=>n+p[k],0)/A.length,nilai=p=>Math.round(rt(p,SENI)*.45+rt(p,ROLE[p.rl]||ROLE.frag)*.55);
const lengkap=p=>{if(p.acc!=null)return p;const q={...p};for(const k of SENI)q[k]??=p[{mek:"aim",mak:"gs",lan:"clo",tf:"utl",kon:"kon"}[Object.keys(KEL).find(g=>KEL[g].includes(k))]]??60;q.aim=p.aim??60;return q};
// jalur lewat darat: A* di kisi 64
const M=64,Q=L/M,biaya=new Float32Array(M*M);for(let j=0;j<M;j++)for(let i=0;i<M;i++){let a=0,c=0;for(const[u,v]of[[.25,.25],[.75,.25],[.25,.75],[.75,.75]]){const k=sel((i+u)*Q,(j+v)*Q);a+=k==="~";c+=k==="h"?1.25:k==="r"?1.5:1}biaya[j*M+i]=a>=3?0:c/4+a*1.2}
const dekat=(x,y)=>{let i=cl(Math.floor(x/Q),0,M-1),j=cl(Math.floor(y/Q),0,M-1);if(biaya[j*M+i])return j*M+i;for(let r=1;r<14;r++){let b=-1,d=1e9;for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++){const a=i+u,c=j+v;if(a<0||c<0||a>=M||c>=M||!biaya[c*M+a])continue;const e=u*u+v*v;if(e<d){d=e;b=c*M+a}}if(b>=0)return b}return j*M+i};
const jalur=(x0,y0,x1,y1)=>{const s=dekat(x0,y0),t=dekat(x1,y1);if(s===t)return[[x1,y1]];const g=new Float32Array(M*M).fill(1e9),dr=new Int32Array(M*M).fill(-1),tx=t%M,ty=(t/M)|0,H=[],h=k=>hyp(k%M-tx,((k/M)|0)-ty),psh=(k,f)=>{H.push([f,k]);let i=H.length-1;while(i){const q=(i-1)>>1;if(H[q][0]<=H[i][0])break;[H[q],H[i]]=[H[i],H[q]];i=q}},pp=()=>{const r=H[0],e=H.pop();if(H.length){H[0]=e;let i=0;for(;;){let m=i,a=2*i+1;if(a<H.length&&H[a][0]<H[m][0])m=a;if(a+1<H.length&&H[a+1][0]<H[m][0])m=a+1;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return r};
 g[s]=0;psh(s,h(s));while(H.length){const[f,k]=pp();if(k===t)break;if(f>g[k]+h(k)+1e-3)continue;const i=k%M,j=(k/M)|0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){if(!u&&!v)continue;const a=i+u,c=j+v;if(a<0||c<0||a>=M||c>=M)continue;const n=c*M+a,b=biaya[n];if(!b||u&&v&&(!biaya[j*M+a]||!biaya[c*M+i]))continue;const e=g[k]+b*(u&&v?1.414:1);if(e<g[n]){g[n]=e;dr[n]=k;psh(n,e+h(n))}}}
 if(dr[t]<0)return[[x1,y1]];const P=[];for(let k=t;k!==s&&k>=0;k=dr[k])P.push([(k%M+.5)*Q,(((k/M)|0)+.5)*Q]);P.reverse();if(!air(x1,y1))P[P.length-1]=[x1,y1];return P};
const acak=seed=>{let a=seed>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
// T: 16 regu {n, me, pl:[{n, rl, pf, 22 atribut}], gaya, tk (ubahan taktik), turun, turun2, kom}
const create=(T,seed=1)=>{const R=acak(seed),ang=R()*Math.PI*2,ox=500+(R()-.5)*360,oy=500+(R()-.5)*360,g={R,t:0,over:0,fd:[],nt:[],tm:[],dr:[],rz:null,rzn:240+R()*120,W:null,z:0,fz:0,tz:0,cz:{x:500,y:500,r:ZN[0][0]},nz:null,urut:[],mt1:0,psw:{x0:ox-Math.cos(ang)*760,y0:oy-Math.sin(ang)*760,x1:ox+Math.cos(ang)*760,y1:oy+Math.sin(ang)*760,d:52},hot:TPT.map(()=>0)};
 g.W=T.map((t,i)=>{const gaya=t.gaya||GAYA[Math.floor(R()*GAYA.length)],P=t.pl.map((p0,j)=>{const p=lengkap(p0);return{...p,pf:p.pf??85,i:j,hp:100,ar:0,lt:0,w:14,md:2,st:"h",x:0,y:0,ox:[-4,4,-3,4][j],oy:[-4,-3,4,4][j],cd:R(),k:0,dm:0,as:0,kc:0,rvv:0,sv:0,rv:0,ke:[],bt:1+(R()+R()-1)*.34*(1.25-p.cst/100)}}),ld=P.find(p=>p.rl==="igl")||P[0];
  return{i,n:t.n,me:!!t.me,gaya,tk:{...TAK[gaya],...(t.tk||{})},kom:cl((t.kom??60)*.5+rt2(P,"com")*.25+ld.led*.25,5,99),ig:ld,tm:t.turun??-1,tm2:t.turun2??-1,x:0,y:0,st:"pesawat",jl:null,tj:null,mb:0,nx:R()*2,kill:0,pos:0,lok:0,lw:-1,tb:-99,aman:0,P}});
 const jrP=p=>{const{x0,y0,x1,y1}=g.psw,dx=x1-x0,dy=y1-y0,k=cl(((p[1]-x0)*dx+(p[2]-y0)*dy)/(dx*dx+dy*dy),0,1);return[hyp(p[1]-x0-dx*k,p[2]-y0-dy*k),k]};
 for(const w of g.W){if(w.tm<0){let b=0,s=-9;const ig=(w.ig.dec+w.ig.gsn)/2;TPT.forEach((p,i)=>{const v=p[4]*(1.2+w.tk.loot*.15)-jrP(p)[0]/520-g.hot[i]*(.62+ig/260-w.tk.agr*.1)*(i?1:.6)+(w.tk.agr>4&&p[4]>1?.35:0)+R()*.9;if(v>s){s=v;b=i}});w.tm=b}g.hot[w.tm]++}
 // tempat turun cadangan dipakai kalau tempat utama terlalu ramai saat pesawat lewat
 for(const w of g.W)if(w.tm2>=0&&w.tm2!==w.tm&&g.hot[w.tm]-1>=2&&g.hot[w.tm2]<g.hot[w.tm]-1){g.hot[w.tm]--;w.tm=w.tm2;g.hot[w.tm]++;w.pin=1}
 for(const w of g.W){const p=TPT[w.tm],[d,k]=jrP(p);w.lk=k*g.psw.d+2;w.trs=9+d/42;let x,y,c=0;do{const a=R()*6.283,q=Math.sqrt(R())*p[3];x=p[1]+Math.cos(a)*q;y=p[2]+Math.sin(a)*q}while(air(x,y)&&c++<30);w.dx=x;w.dy=y;w.x0=g.psw.x0+(g.psw.x1-g.psw.x0)*k;w.y0=g.psw.y0+(g.psw.y1-g.psw.y0)*k}
 g.nz=zonaBaru(g);return g},rt2=(P,k)=>P.reduce((n,p)=>n+p[k],0)/P.length;
const zonaBaru=g=>{const n=ZN[g.z+1];if(!n)return null;const R=g.R,m=Math.max(0,g.cz.r-n[0]);let x,y,c=0;do{const a=R()*6.283,q=Math.sqrt(R())*Math.min(m,g.z?m:235);x=g.cz.x+Math.cos(a)*q;y=g.cz.y+Math.sin(a)*q}while((air(x,y)||x<90||y<90||x>910||y>910)&&c++<60);return{x,y,r:n[0]}};
const hidup=w=>w.P.filter(p=>p.st==="h"),ada=w=>w.P.some(p=>p.st==="h"),kabar=(g,o)=>{g.fd.unshift({t:g.t,...o});if(g.fd.length>60)g.fd.pop()},seru=(g,j,o={})=>g.nt.push({t:g.t,j,...o});
const mati=(g,p,w,by,bw,sb)=>{p.st="d";p.sv=g.t;if(by&&bw!==w){by.k++;bw.kill++;for(const q of bw.P)if(q!==by&&p.kena?.includes(q))q.as++;by.ke=by.ke.filter(t=>g.t-t<14);by.ke.push(g.t);if(!g.mt1){g.mt1=1;seru(g,"pertama",{a:by.n,w:bw.i})}if(by.ke.length===2)seru(g,"dua",{a:by.n,w:bw.i});else if(by.ke.length===3)seru(g,"tiga",{a:by.n,w:bw.i})}kabar(g,{j:"gugur",a:by?by.n:sb,aw:bw?bw.i:-1,b:p.n,bw:w.i,s:sb})};
const habis=(g,w,bw)=>{const sisa=g.W.filter(x=>x!==w&&!x.pos);if(!sisa.length&&g.over)return;w.pos=sisa.length+1;w.st="habis";w.th=g.t;g.urut.unshift(w.i);kabar(g,{j:"habis",aw:w.i,pos:w.pos});
 if(bw&&bw!==w&&!bw.pos){const h=hidup(bw);if(h.length===1&&bw.P.length>1&&(bw.cl||0)>1)seru(g,"clutch",{a:h[0].n,w:bw.i,n:bw.cl});bw.cl=0}
 seru(g,"tim",{w:w.i,pos:w.pos});if(sisa.length===1){const v=sisa[0];v.pos=1;v.st="juara";v.th=g.t;for(const p of v.P)if(p.st!=="d")p.sv=g.t;g.urut.unshift(v.i);g.over=1;kabar(g,{j:"juara",aw:v.i});seru(g,"juara",{w:v.i})}};
const luka=(g,p,w,d,by,bw,sj)=>{if(p.st==="d")return;const a0=p.ar?1-p.ar*.115:1;d*=a0;if(by&&bw!==w){by.dm+=Math.min(d,Math.max(0,p.hp));(p.kena??=[]).includes(by)||p.kena.push(by)}p.hp-=d;p.kn=g.t;if(p.hp>0)return;if(p.st==="k"||!w.P.some(q=>q!==p&&q.st==="h")){const a=p.oleh||(by?[by,bw]:null);mati(g,p,w,by||a?.[0],by?bw:a?.[1],sj);if(!ada(w)){let hb=by?bw:a?.[1];for(const q of w.P)if(q.st==="k"){const o=q.oleh;hb??=o?.[1];mati(g,q,w,o?.[0]||by,o?.[1]||bw,sj)}habis(g,w,hb)}}else{p.st="k";p.hp=100;p.rv=0;p.oleh=by?[by,bw]:p.oleh;if(by&&bw!==w)by.kc++;kabar(g,{j:"knock",a:by?by.n:sj,aw:bw?bw.i:-1,b:p.n,bw:w.i,s:sj})}};
// kondisi pemain sekarang: lelah, tekanan zona akhir, role yang belum dikuasai, dan kemampuan saat sendirian
const kond=(g,w,p)=>{const n=hidup(w).length,tek=(g.z>4?.6:0)+(n<w.P.length?.4:0);return p.bt*(1-g.t/1900*(1-p.stm/100)*.2)*(1-tek*(1-p.men/100)*.16)*(1-(1-p.pf/100)*(.3-.18*p.adp/100))*(n===1&&w.P.length>1?.98+(p.clu-50)/100*.5:1)};
const kuat=w=>hidup(w).reduce((n,p)=>n+(40+(p.nl??=nilai(p)))*(.6+p.lt*.4)*(p.hp/100*.6+.4),0);
// memilih posisi berikutnya
const pilih=(g,w,z,R)=>{const h=hidup(w),ig=(w.ig.st==="h"?w.ig.dec*.5+w.ig.gsn*.5:Math.max(...h.map(p=>p.gsn))*.85)/100*(.75+w.kom/400);let b=null,s=-1e9;const n=Math.round(8+ig*16);for(let i=0;i<n;i++){const a=R()*6.283,q=Math.sqrt(R())*Math.max(z.r*.93,2),x=z.x+Math.cos(a)*q,y=z.y+Math.sin(a)*q;if(air(x,y)&&z.r>30)continue;const d=hyp(x-w.x,y-w.y);let v=lind(x,y)*(1.7+ig)*(z.r<60?1.3:1)-d/Math.max(z.r*2.4,60)*(w.mb?.5:1);const e=q/Math.max(z.r,1);v+=w.tk.pos===0?(1-e)*.75:w.tk.pos===2?e*.55:.1;for(const o of g.W){if(o===w||o.pos||o.st!=="darat")continue;const j=hyp(o.x-x,o.y-y);if(j<95)v-=(1-j/95)*(1.25-w.tk.agr*.23)*(w.tk.lwn===0?cl(kuat(o)/Math.max(1,kuat(w)),.6,1.7):1)*ig*(.6+R()*.6)}v+=(R()-.5)*(1.25-ig);if(v>s){s=v;b=[x,y]}}return b||[z.x,z.y]};
const pergi=(g,w,x,y)=>{w.tj=[x,y];w.jl=jalur(w.x,w.y,x,y);w.jauh=w.jl.reduce((n,p,i)=>n+(i?hyp(p[0]-w.jl[i-1][0],p[1]-w.jl[i-1][1]):hyp(p[0]-w.x,p[1]-w.y)),0);if(w.jauh>[190,130,80][w.tk.ken]&&!w.mb&&g.R()<[.4,.78,.95][w.tk.ken])w.mb=1+Math.floor(g.R()*3)};
const step=(g,dt)=>{if(g.over)return;const R=g.R;g.t+=dt;g.tm=g.tm.filter(x=>g.t-x.t<.6);
 // zona
 if(g.t>75){g.tz+=dt;const n=ZN[g.z+1];if(n){if(!g.fz){if(g.tz>=n[1]){g.fz=1;g.tz=0;g.az={...g.cz};kabar(g,{j:"zona",z:g.z+1});if(g.z===6)seru(g,"zona")}}else{const k=Math.min(1,g.tz/n[2]);g.cz.x=g.az.x+(g.nz.x-g.az.x)*k;g.cz.y=g.az.y+(g.nz.y-g.az.y)*k;g.cz.r=g.az.r+(g.nz.r-g.az.r)*k;if(k>=1){g.z++;g.fz=0;g.tz=0;g.nz=zonaBaru(g)}}}}
 // peti bantuan
 if(g.t>210&&g.z<5&&g.dr.length<g.z+1&&R()<dt*.03){const a=R()*6.283,q=Math.sqrt(R())*g.cz.r*.7,x=g.cz.x+Math.cos(a)*q,y=g.cz.y+Math.sin(a)*q;if(!air(x,y)){g.dr.push({x,y,t:g.t,o:0});kabar(g,{j:"peti"})}}
 // zona merah: serangan udara singkat di area acak sebelum lingkaran mengecil jauh
 if(!g.rz&&g.t>g.rzn&&g.z<4){const a=R()*6.283,q=Math.sqrt(R())*g.cz.r*.8;g.rz={x:g.cz.x+Math.cos(a)*q,y:g.cz.y+Math.sin(a)*q,r:62,t:g.t+28};g.rzn=g.t+150+R()*140;kabar(g,{j:"merah"})}
 if(g.rz){if(g.t>g.rz.t)g.rz=null;else if(R()<dt*1.6){const a=R()*6.283,q=Math.sqrt(R())*g.rz.r,x=g.rz.x+Math.cos(a)*q,y=g.rz.y+Math.sin(a)*q;g.tm.push({t:g.t,b:1,x1:x,y1:y,w:-1});for(const w of g.W)if(!w.pos&&w.st==="darat")for(const p of w.P)if(p.st!=="d"&&hyp(p.x-x,p.y-y)<8&&lind(p.x,p.y)<.5)luka(g,p,w,55+R()*40,null,null,"zona merah")}}
 const A=g.W.filter(w=>!w.pos);
 for(const w of A){
  if(w.st==="pesawat"){if(g.t>=w.lk){w.st="terjun";w.t0=g.t}continue}
  if(w.st==="terjun"){const k=Math.min(1,(g.t-w.t0)/w.trs);w.x=w.x0+(w.dx-w.x0)*k;w.y=w.y0+(w.dy-w.y0)*k;if(k>=1){w.st="darat";w.lok=g.t+[34,52,74][w.tk.loot]+R()*26;w.jr=TPT[w.tm][4]/Math.sqrt(1+(g.hot[w.tm]-1)*.4)}for(const p of w.P){p.x=w.x+p.ox*2;p.y=w.y+p.oy*2}continue}
  const h=hidup(w);if(!h.length)continue;const ig=w.ig.st==="h"?(w.ig.dec+w.ig.gsn)/2:Math.max(...h.map(p=>p.dec))*.85,agr=h.length<2?Math.min(2,w.tk.agr):h.length<3&&w.P.length>2?Math.max(1,w.tk.agr-1):w.tk.agr,z=g.nz||g.cz,duel=g.t-w.tb<6;
  // di luar zona
  for(const p of w.P)if(p.st!=="d"&&hyp(p.x-g.cz.x,p.y-g.cz.y)>g.cz.r)luka(g,p,w,(g.fz||g.z?ZN[Math.min(g.z+(g.fz?1:0),8)][3]:0)*dt*(1.15-p.sur/100*.3),null,null,"zona");if(w.pos)continue;
  // menjarah menaikkan perlengkapan
  const me=!w.jl&&!duel&&lind(w.x,w.y)>.3;for(const p of h){if(p.lt<1&&(me||g.t<w.lok)){p.lt=Math.min(1,p.lt+dt*(g.t<w.lok?.0125:.0042)*w.jr*(.62+p.loo/145+(p.rl==="sct"?.18:0)));if(p.lt>.12&&p.w===14)p.w=[8,9,3,0,12][Math.floor(R()*5)];if(p.lt>.45&&!p.up){p.up=1;p.w=p.rl==="snp"?[4,5,4][Math.floor(R()*3)]:p.rl==="sct"?[6,7,2][Math.floor(R()*3)]:p.rl==="rus"?[8,12,1,9][Math.floor(R()*4)]:p.rl==="frag"?[1,0,10,3][Math.floor(R()*4)]:[0,1,2,3,7,11][Math.floor(R()*6)]}p.ar=p.lt<.2?0:p.lt<.5?1:p.lt<.85?2:3;if(R()<dt*.02)p.md=Math.min(5,p.md+1)}
   if(p.hp<72&&!duel&&p.md>0&&g.t-(p.kn||0)>4&&!w.mb){p.hl=(p.hl||0)+dt*(.75+p.sur/200);if(p.hl>5){p.hl=0;p.md--;p.hp=Math.min(100,p.hp+60)}}}
  // menolong yang knock
  for(const p of w.P)if(p.st==="k"){p.hp-=dt*(1.5-p.sur/200);if(p.hp<=0){luka(g,p,w,1,null,null,"kehabisan darah");continue}const q=h.find(q=>q.rl==="sup")||h[0];if(q&&(!duel||g.t-w.tb>3||(q.tmw+q.adp)/2>70&&R()<.5*dt)){p.rv+=dt*(q.rl==="sup"?1.25:1)*(.75+q.tmw/200)*[1.15,1,.62][w.tk.frm];if(duel&&!w.sm&&R()<dt*q.adp/260){w.sm=g.t+11;kabar(g,{j:"asap",aw:w.i})}if(p.rv>8.5){p.st="h";p.hp=32;p.rv=0;p.oleh=null;q.rvv++;kabar(g,{j:"revive",a:q.n,aw:w.i,b:p.n})}}}
  if(w.pos)continue;if(w.sm&&g.t>w.sm)w.sm=0;
  // keputusan
  w.nx-=dt;if(w.nx<=0){w.nx=(1.9-ig/130)+R()*1.3;const dz=hyp(w.x-z.x,w.y-z.y)-z.r*.92,n=ZN[g.z+1],sisa=n?(g.fz?n[2]-g.tz:n[1]-g.tz+n[2]*.6):99,rtk=Math.max(...h.map(p=>p.rot)),jln=Math.max(0,dz)/(w.mb||dz>130?6.4:2.3);
   if(w.kj!=null&&(g.W[w.kj].pos||g.t>w.kt))w.kj=null;
   if(w.kj!=null){const o=g.W[w.kj];pergi(g,w,o.x,o.y)}
   else if(!duel&&g.t>w.lok){
    const wkt=[1,.6,.32][w.tk.rot],mau=dz>0&&(jln*(1.05+rtk/260)>sisa*(1-wkt*.65)||w.tk.rot===0&&g.z>0),kotak=w.tk.air&&g.z<5&&g.dr.find(d=>!d.o&&hyp(d.x-w.x,d.y-w.y)<(w.tk.air>1?260:110)&&hyp(d.x-g.cz.x,d.y-g.cz.y)<g.cz.r);
    if(mau&&(!w.jl||w.aman!==g.z+1)){pergi(g,w,...pilih(g,w,z,R));w.aman=g.z+1}
    else if(kotak&&!mau&&R()<(w.tk.air>1?.4:.1)&&w.dk!==kotak){w.dk=kotak;pergi(g,w,kotak.x,kotak.y)}
    else if(!w.jl&&!me&&R()<.35)pergi(g,w,...pilih(g,w,{x:w.x,y:w.y,r:Math.min(45,z.r)},R));
    // mendatangi pertempuran tim lain atau mengincar tim yang lemah
    if(w.kj==null&&R()<[0,0,.03,.1,.18][agr-1]){const o=A.find(o=>o!==w&&!o.pos&&g.t-o.tb<8&&hyp(o.x-w.x,o.y-w.y)<150);if(o&&kuat(w)>kuat(o)*(1.15-ig/250)){w.kj=o.i;w.kt=g.t+30}}
    if(w.kj==null&&w.tk.lwn===2&&R()<.12){const o=A.find(o=>o!==w&&!o.pos&&o.st==="darat"&&hyp(o.x-w.x,o.y-w.y)<95&&kuat(w)>kuat(o)*1.2);if(o){w.kj=o.i;w.kt=g.t+26}}}
   if(duel&&w.lw>=0&&g.t>(w.kabur||0)){const o=g.W[w.lw];if(!o.pos&&kuat(w)<kuat(o)*(.72-agr*.07+ig/900)&&R()<.16+ig/500){const a=Math.atan2(w.y-o.y,w.x-o.x);w.kj=null;pergi(g,w,w.x+Math.cos(a)*60,w.y+Math.sin(a)*60);w.kabur=g.t+10;if(!w.sm&&R()<.4){w.sm=g.t+9;kabar(g,{j:"asap",aw:w.i})}}}}
  // bergerak
  if(w.jl&&w.jl.length&&(!duel||g.t<(w.kabur||0)||w.kj!=null&&hyp(g.W[w.kj].x-w.x,g.W[w.kj].y-w.y)>20||dzz(g,w))){let v=(w.mb?6.6:2.2+rt2(h,"mov")/330)*(w.P.some(p=>p.st==="k")?.25:1)*(duel?.8:1)*dt;while(v>0&&w.jl.length){const[x,y]=w.jl[0],d=hyp(x-w.x,y-w.y);w.ar=Math.atan2(y-w.y,x-w.x);if(d<=v){w.x=x;w.y=y;v-=d;w.jl.shift()}else{w.x+=(x-w.x)/d*v;w.y+=(y-w.y)/d*v;v=0}}if(!w.jl.length){w.jl=null;w.mb=0}w.gr=g.t;if(w.mb&&R()<dt*.5)for(const o of A){if(o===w||o.pos||o.mb||o.st!=="darat")continue;const q=o.P.find(q=>q.st!=="d"&&hyp(q.x-w.x,q.y-w.y)<5);if(q&&R()<.5-q.mov/260){luka(g,q,o,75+R()*60,h[0],w,"kendaraan");break}}}else if(duel)w.mb=0;
  for(const p of w.P){if(p.st==="d")continue;const s=(w.mb?.25:duel?1.6:1.05)*(w.mb?1:[.7,1,2.6][w.tk.frm]),tx=w.x+p.ox*s,ty=w.y+p.oy*s;if(p.st==="k")continue;const k=Math.min(1,dt*(w.mb?4:1.6));p.x+=(tx-p.x)*k;p.y+=(ty-p.y)*k}}
 // melihat dan menembak
 for(const w of A){if(w.pos||w.st!=="darat")continue;const h=hidup(w);if(!h.length)continue;let b=null,bd=1e9;const lht=(.74+Math.max(...h.map(p=>p.sct*(p.rl==="sct"||p.rl==="snp"?1.15:.92)))/230)*[.94,1,1.14][w.tk.frm];for(const o of A){if(o===w||o.pos||o.st!=="darat")continue;const d=hyp(o.x-w.x,o.y-w.y);if(d>112)continue;const lk=g.t-(o.gr||-9)<1.5,tm=g.t-o.tb<4,lt=(26+58*(1-lind(o.x,o.y)))*(lk?1.15:.72)*(tm?1.45:1)*(o.sm?.6:1)*lht;if(d<lt&&d<bd){b=o;bd=d}}
  if(!b){w.lw=-1;w.cl=0;continue}const mulai=g.t-w.tb>6;if(mulai){const maju=w.kj===b.i||bd<24||g.t-b.tb<5,a=h.length<2?1:w.tk.agr,u=(maju?.9:.06+a*.15)*(kuat(w)>kuat(b)*.8?1:.4)*(g.t<(w.kabur||0)?.2:1);if(b.lw!==w.i&&R()>u*dt)continue;for(const p of h)p.cd=Math.max(p.cd,(1-p.ref/100)*1.5*R());if(h.length===1&&w.P.length>1)w.cl=b.P.filter(p=>p.st!=="d").length}
  w.lw=b.i;w.tb=g.t;if(b.lw<0){b.lw=w.i;for(const p of b.P)p.cd=Math.max(p.cd,(1.15-p.ref/100)*1.6*R())}
  const E=b.P.filter(p=>p.st==="h"),K=b.P.filter(p=>p.st==="k");
  for(const p of h){if(p.st!=="h")continue;const sj=SJT[p.w];p.cd-=dt;if(p.cd>0||!sj[3])continue;p.cd+=Math.max(.5,1/sj[3]);const T=E.length?E:K;if(!T.length)break;let q=T[Math.floor(R()*T.length)];if(w.fk&&w.fk.st==="h"&&T.includes(w.fk)&&R()<p.tmw/135)q=w.fk;else w.fk=q;
   const d=hyp(q.x-p.x,q.y-p.y),n=Math.max(1,Math.round(sj[3]*Math.max(.5,1/sj[3]))),jr=d<sj[4]?1:cl(1-(d-sj[4])/(sj[5]-sj[4]),.06,1),ak=(d<16?p.cqb*.55+p.aim*.25+p.ref*.2:d>44?p.lrc*.55+p.aim*.25+p.acc*.2:p.aim*.6+p.acc*.4)/100,rcl=n>1&&d>14?.86+.28*p.rcl/100:1,gb=g.t-(b.gr||-9)<1,ld=Math.min(.88,(lind(q.x,q.y)*(gb?.45:1)*(.82+q.pos/280)+(b.sm?.25:0))*(1.18-p.acc/280)),gr=(g.t-(w.gr||-9)<1?.6+p.mov/420:1)*(gb?1.03-q.mov/500:1),
   pr=.40*Math.pow(ak+.24,2.1)*(.42+.58*jr)*(1-ld)*gr*rcl*kond(g,w,p)*(.72+.28*p.hp/100)*(.8+w.kom/500)*(.74+.26*p.lt);let hit=0;for(let i=0;i<n;i++)if(R()<pr)hit++;g.tm.push({t:g.t,x0:p.x,y0:p.y,x1:q.x+(R()-.5)*(hit?1:9),y1:q.y+(R()-.5)*(hit?1:9),w:w.i,h:hit});if(hit){const kp=R()<.05+p.acc/100*.13;luka(g,q,b,sj[2]*hit*(kp?1.8:1),p,w,sj[0]);if(b.pos)break}
   if(!b.pos&&R()<dt*.012*((p.adp+p.tmw)/120)*(p.rl==="sup"?1.7:1)&&d<34&&E.length){const m=E[Math.floor(R()*E.length)];g.tm.push({t:g.t,b:1,x1:m.x,y1:m.y,w:w.i});luka(g,m,b,30+R()*42,p,w,"granat");if(b.pos)break}}}
 for(const d of g.dr)if(!d.o){const w=A.find(w=>!w.pos&&w.st==="darat"&&hyp(w.x-d.x,w.y-d.y)<14);if(w){d.o=1;const p=hidup(w)[0];if(p){for(const q of hidup(w))q.lt=Math.min(1,q.lt+.25);p.w=4}}}
 if(g.t>1900){const s=A.filter(w=>!w.pos).sort((a,b)=>kuat(a)-kuat(b));for(const w of s.slice(0,-1))habis(g,w)}};
const dzz=(g,w)=>hyp(w.x-g.cz.x,w.y-g.cz.y)>g.cz.r*.97;
const skor=w=>(POIN[w.pos-1]||0)+w.kill,
 // nilai tampil 3 sampai 10 dari eliminasi, damage, bantuan, waktu bertahan, dan posisi tim
 rapor=(p,w)=>Math.round(cl(4.2+p.k*.7+p.dm/300+p.as*.3+p.rvv*.3+p.sv/1000*.9+(16-w.pos)*.07,3,10)*10)/10,
 hasil=g=>g.W.map(w=>({i:w.i,n:w.n,me:w.me,pos:w.pos,kill:w.kill,pp:POIN[w.pos-1]||0,poin:skor(w),dm:Math.round(w.P.reduce((n,p)=>n+p.dm,0)),kc:w.P.reduce((n,p)=>n+p.kc,0),as:w.P.reduce((n,p)=>n+p.as,0),rv:w.P.reduce((n,p)=>n+p.rvv,0),sv:Math.round(w.th||g.t),P:w.P.map(p=>({...p,rt:rapor(p,w)}))})).sort((a,b)=>a.pos-b.pos);
// semua cara memutar match memakai langkah waktu yang sama, jadi hasilnya sama untuk benih yang sama
const LK=.25,main=(T,seed)=>{const g=create(T,seed);for(let i=0;i<9000&&!g.over;i++)step(g,LK);return g};
// taktik yang paling cocok dengan empat pemain
const saranT=P=>GAYA.map(k=>[P.reduce((n,p)=>n+rt(p,TKA[k])-rt(p,SENI),0)/P.length+(k==="seimbang"?1:0),k]).sort((a,b)=>b[0]-a[0]);
return{TPT,SJT,ZN,POIN,GAYA,TAK,TKA,KEL,ROLE,SENI,LK,rt,nilai,saranT,create,step,hasil,skor,main,air,lind,jalur,L}})();
if(typeof module!=="undefined")module.exports=BR;
