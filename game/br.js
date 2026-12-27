// Mesin match battle royale. 16 regu isi 4; setiap pemain punya posisi, perlindungan, penglihatan, granat, dan keputusan sendiri.
// Tanpa tampilan, bisa dijalankan di node. Satu satuan = 8 meter.
const BR=(()=>{
const PLU=typeof MEDAN!=="undefined"?MEDAN:require("./medan.js"),URUT=["macet","sawit","tambang"];let MD="",TPT=[],biaya=null,mpk="",OB=[],PT=null;
const N=128,L=1000,S=L/N,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=(a,b)=>Math.sqrt(a*a+b*b),PI=Math.PI;
const sel=(x,y)=>MD[cl(Math.floor(y/S),0,N-1)*N+cl(Math.floor(x/S),0,N-1)],air=(x,y)=>sel(x,y)==="~",LIND={b:.55,h:.34,r:.3,".":.06,"~":0},lind=(x,y)=>LIND[sel(x,y)];
// senjata: nama karangan, jenis, damage per tembakan, tembakan per detik, jarak ideal, jarak jauh, gambar
const SJT=[["Garuda-4","ar",17,2.6,26,62,0],["Kelana-47","ar",20,2.2,22,56,1],["Pasir-X","ar",18,2.6,30,66,2],["Rimba-S","ar",17,2.7,24,58,3],["Elang-99","sr",68,.45,60,105,4],["Kayu-8","sr",60,.5,54,95,5],["Gurun-14","dm",37,1.1,46,82,6],["Koboi-94","dm",42,.8,38,68,7],["Lebah-5","sm",13,3.9,11,30,8],["Hening-9","sm",13,3.6,13,33,9],["Banteng-2","lm",17,3,28,60,10],["Badak-D","lm",17,3.1,25,56,11],["Dobel-12","sg",46,.9,5,13,12],["Pompa-7","sg",42,1,6,14,13],["Saku-9","ps",12,2.4,9,24,14],["Wajan","mw",0,0,1,1,15]];
// zona: jari-jari, detik menunggu, detik mengecil, damage per detik di luar
const ZN=[[640,0,0,0],[330,165,130,.5],[205,120,95,1],[125,95,75,1.7],[72,80,60,2.8],[40,65,45,4.5],[19,50,40,7],[7,38,35,10],[0,25,40,15]];
const POIN=[10,6,5,4,3,2,1,1];
// 22 atribut dalam lima kelompok
const KEL={mek:["aim","acc","ref","rcl"],mak:["pos","gsn","rot","sct","loo","sur","dec"],lan:["cqb","lrc","mov","clu"],tf:["tmw","com","led","adp"],kon:["cst","men","stm"]},SENI=Object.values(KEL).flat(),KL5={mek:"aim",mak:"gs",lan:"clo",tf:"utl",kon:"kon"};
const ROLE={igl:["led","dec","gsn","com","rot"],rus:["cqb","mov","ref","clu","aim"],frag:["aim","rcl","acc","clu","ref"],sup:["tmw","sur","com","adp","loo"],sct:["sct","rot","pos","mov","gsn"],snp:["lrc","acc","pos","cst","aim"]};
// taktik: agr agresivitas 1-5, rot rotasi (0 awal, 1 normal, 2 telat), loot, ken kendaraan, air peti bantuan, pos zona (0 tengah, 1 bebas, 2 tepi), frm formasi (0 rapat, 1 normal, 2 menyebar), lwn (0 hindari, 1 lihat keadaan, 2 incar yang lemah)
const TAK={agresif:{agr:5,rot:1,loot:1,ken:1,air:1,pos:1,frm:2,lwn:2},seimbang:{agr:3,rot:1,loot:1,ken:1,air:1,pos:1,frm:2,lwn:1},bertahan:{agr:1,rot:0,loot:1,ken:1,air:0,pos:1,frm:1,lwn:0},pinggir:{agr:3,rot:2,loot:2,ken:2,air:1,pos:2,frm:2,lwn:1},cepat:{agr:3,rot:0,loot:1,ken:2,air:1,pos:0,frm:1,lwn:1},pecah:{agr:2,rot:0,loot:1,ken:1,air:1,pos:0,frm:3,lwn:0}},GAYA=Object.keys(TAK);
const TKA={agresif:["aim","cqb","ref","clu","mov"],seimbang:["cst","adp","dec","aim"],bertahan:["pos","sur","men","tmw"],pinggir:["rot","sct","lrc","dec"],cepat:["rot","gsn","pos","com"],pecah:["com","sct","lrc","tmw"]};
const rt=(p,A)=>A.reduce((n,k)=>n+p[k],0)/A.length;
// pemain lama hanya punya lima nilai: sisanya diturunkan dengan selisih tetap per orang supaya tiap pemain punya watak sendiri
const acakT=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return((h>>>0)%1000)/1000};
const lengkap=p=>{if(p.acc!=null&&p.led!=null)return p;const q={...p};for(const g in KEL){const d=KEL[g].map(k=>acakT((p.id??p.n)+k)-.5),m=d.reduce((a,b)=>a+b,0)/d.length;KEL[g].forEach((k,i)=>{q[k]=cl((p[KL5[g]]??60)+(d[i]-m)*17,5,99)})}return q};
const nilai=p0=>{const p=lengkap(p0);return Math.round(rt(p,SENI)*.45+rt(p,ROLE[p.rl]||ROLE.frag)*.55)};
// ---- benda di peta: 0 rumah, 1 gedung beratap datar, 2 menara, 3 batu, 4 pohon, 5 kontainer. Dicari lewat petak 40
const PK=25,PS=L/PK,susun=o=>{const G=Array.from({length:PK*PK},()=>[]);o.forEach((b,i)=>G[cl(b[1]/PS|0,0,PK-1)*PK+cl(b[0]/PS|0,0,PK-1)].push(i));return G};
const dekatO=(x,y,R,f)=>{const a=cl((x-R)/PS|0,0,PK-1),b=cl((x+R)/PS|0,0,PK-1),c=cl((y-R)/PS|0,0,PK-1),d=cl((y+R)/PS|0,0,PK-1);for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)for(const k of PT[j*PK+i]){const o=OB[k];if(hyp(o[0]-x,o[1]-y)<=R)f(o,k)}};
// perlindungan tiap jenis tempat: [menahan dari arah hadap, menahan dari samping dan belakang, mudah terlihat, tinggi]
const LDG={dalam:[.74,.62,.34,0],atap:[.56,.4,.62,1],menara:[.5,.36,.7,1.2],batu:[.66,.12,.5,0],kontainer:[.64,.14,.52,0],pohon:[.5,.12,.46,0],sudut:[.62,.1,.56,0],bukit:[.4,.22,.6,.6],terbuka:[.04,.04,1,0]};
// ---- jalur lewat darat: A* di kisi 64
const M=64,Q=L/M,hitungB=()=>{const biaya=new Float32Array(M*M);for(let j=0;j<M;j++)for(let i=0;i<M;i++){let a=0,c=0;for(const[u,v]of[[.25,.25],[.75,.25],[.25,.75],[.75,.75]]){const k=sel((i+u)*Q,(j+v)*Q);a+=k==="~";c+=k==="h"?1.25:k==="r"?1.5:1}biaya[j*M+i]=a>=3?0:c/4+a*1.2}return biaya},pakai=k=>{if(!PLU[k])k="sawit";if(k===mpk)return;mpk=k;const p=PLU[k];MD=p.md;TPT=p.t;OB=p.o;PT=p.g??=susun(p.o);biaya=p.b??=hitungB()};
const dekat=(x,y)=>{let i=cl(Math.floor(x/Q),0,M-1),j=cl(Math.floor(y/Q),0,M-1);if(biaya[j*M+i])return j*M+i;for(let r=1;r<14;r++){let b=-1,d=1e9;for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++){const a=i+u,c=j+v;if(a<0||c<0||a>=M||c>=M||!biaya[c*M+a])continue;const e=u*u+v*v;if(e<d){d=e;b=c*M+a}}if(b>=0)return b}return j*M+i};
const tepi=p=>{for(let r=2;r<60;r+=3)for(let a=0;a<12;a++){const x=p.x+Math.cos(a*.5236)*r,y=p.y+Math.sin(a*.5236)*r;if(!air(x,y)){p.x=x;p.y=y;return}}};
const jalur=(x0,y0,x1,y1)=>{const s=dekat(x0,y0),t=dekat(x1,y1);if(s===t)return[[x1,y1]];const g=new Float32Array(M*M).fill(1e9),dr=new Int32Array(M*M).fill(-1),tx=t%M,ty=(t/M)|0,H=[],h=k=>hyp(k%M-tx,((k/M)|0)-ty),psh=(k,f)=>{H.push([f,k]);let i=H.length-1;while(i){const q=(i-1)>>1;if(H[q][0]<=H[i][0])break;[H[q],H[i]]=[H[i],H[q]];i=q}},pp=()=>{const r=H[0],e=H.pop();if(H.length){H[0]=e;let i=0;for(;;){let m=i,a=2*i+1;if(a<H.length&&H[a][0]<H[m][0])m=a;if(a+1<H.length&&H[a+1][0]<H[m][0])m=a+1;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return r};
 g[s]=0;psh(s,h(s));while(H.length){const[f,k]=pp();if(k===t)break;if(f>g[k]+h(k)+1e-3)continue;const i=k%M,j=(k/M)|0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){if(!u&&!v)continue;const a=i+u,c=j+v;if(a<0||c<0||a>=M||c>=M)continue;const n=c*M+a,b=biaya[n];if(!b||u&&v&&(!biaya[j*M+a]||!biaya[c*M+i]))continue;const e=g[k]+b*(u&&v?1.414:1);if(e<g[n]){g[n]=e;dr[n]=k;psh(n,e+h(n))}}}
 if(dr[t]<0)return[[x1,y1]];const P=[];for(let k=t;k!==s&&k>=0;k=dr[k])P.push([(k%M+.5)*Q,(((k/M)|0)+.5)*Q]);P.reverse();if(!air(x1,y1))P[P.length-1]=[x1,y1];return P};
const acak=seed=>{let a=seed>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
// T: 16 regu {n, me, pl:[{n, rl, pf, atribut}], gaya, tk (ubahan taktik), turun, turun2, kom}
const create=(T,seed=1,mp="sawit")=>{pakai(mp);const R=acak(seed),ang=R()*PI*2,ox=500+(R()-.5)*360,oy=500+(R()-.5)*360,g={mp,R,t:0,over:0,fd:[],nt:[],tm:[],ef:[],dr:[],rz:null,rzn:240+R()*120,W:null,z:0,fz:0,tz:0,cz:{x:500,y:500,r:ZN[0][0]},nz:null,urut:[],mt1:0,jar:{},st:{asap:0,frag:0,flash:0,api:0,rev:0,knock:0,fragK:0},psw:{x0:ox-Math.cos(ang)*760,y0:oy-Math.sin(ang)*760,x1:ox+Math.cos(ang)*760,y1:oy+Math.sin(ang)*760,d:52},hot:TPT.map(()=>0)};
 g.W=T.map((t,i)=>{const gaya=TAK[t.gaya]?t.gaya:GAYA[Math.floor(R()*GAYA.length)],P=t.pl.map((p0,j)=>{const p=lengkap(p0);return{pl:p0,id:p.id,n:p.n,rl:p.rl,face:p.face,...Object.fromEntries(SENI.map(k=>[k,p[k]])),pf:p.pf??85,i:j,w_:i,hp:100,ar:0,lt:0,w:14,md:2,st:"h",x:0,y:0,sp:null,cd:R(),k:0,dm:0,as:0,kc:0,rvv:0,sv:0,rv:0,kk:0,ke:[],kn:-99,tb:-99,bt:1+(R()+R()-1)*.34*(1.25-p.cst/100),g:{s:0,f:0,l:0,m:0},buta:0,lih:new Map,ps:R()*.7,akt:"",hl:0,nl:nilai(p),geser:-99,cr:0,fl:0,sb:0,rm:null,jt:0,tj:null,diam:false,hd:0,te:-9,te_:null,gr:-9,tl_:0,ak_:0,oleh:null,dr:null,kena:null,dit:0,api:0,up:0,g1:0,g2:0,g3:0,tk:0,td:0,rvp:0,kv:0,ar_:0,vis:[],jk:null,lpk:""}}),ld=P.find(p=>p.rl==="igl")||P[0];
  return{i,n:t.n,me:!!t.me,gaya,sbr:t.sbr??.35,tk:{...TAK[gaya],...(t.tk||{})},kom:cl((t.kom??60)*.5+P.reduce((n,p)=>n+p.com,0)/P.length*.25+ld.led*.25,5,99),ig:ld,tm:t.turun??-1,tm2:t.turun2??-1,x:0,y:0,ax:0,ay:0,st:"pesawat",md:"",jl:null,mb:0,hemat:false,T:null,bt:null,kb:0,sj:0,su:0,bs:0,gn:0,lari:0,ar:0,ug:0,as:0,fk:null,cl:0,dk:null,kv:0,x0:0,y0:0,dx:0,dy:0,lk:0,trs:0,t0:0,jr:1,pin:0,jauh:0,th:0,nx:R()*2,kill:0,pos:0,lok:0,lw:-1,tb:-99,aman:0,ket:"",P}});
 const jrP=p=>{const{x0,y0,x1,y1}=g.psw,dx=x1-x0,dy=y1-y0,k=cl(((p[1]-x0)*dx+(p[2]-y0)*dy)/(dx*dx+dy*dy),0,1);return[hyp(p[1]-x0-dx*k,p[2]-y0-dy*k),k]};
 for(const[i,w]of g.W.entries())w.rm=T[i].rm??-1;const urt=g.W.map(w=>[(w.rm>=0?0:.5)+R(),w]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);for(const w of urt){if(w.tm<0){let b=0,s=-9;const ig=(w.ig.dec+w.ig.gsn)/2;TPT.forEach((p,i)=>{const v=p[4]*(1.2+w.tk.loot*.15)-jrP(p)[0]/520-g.hot[i]*(.95+ig/200-w.tk.agr*.07+w.sbr*1.3)*(i?1:.6)+(w.rm===i?.6+w.sbr*2.4:0)+(w.tk.agr>4&&p[4]>1?.12:0)+R()*.9;if(v>s){s=v;b=i}});w.tm=b}g.hot[w.tm]++}
 for(const w of g.W)if(w.tm2>=0&&w.tm2!==w.tm&&g.hot[w.tm]-1>=2&&g.hot[w.tm2]<g.hot[w.tm]-1){g.hot[w.tm]--;w.tm=w.tm2;g.hot[w.tm]++;w.pin=1}
 // tiap pemain turun di titiknya sendiri di sekitar tempat yang sama
 for(const w of g.W){const p=TPT[w.tm],[d,k]=jrP(p);w.lk=k*g.psw.d+2;w.trs=9+d/42;let x,y,c=0;do{const a=R()*6.283,q=Math.sqrt(R())*p[3]*.8;x=p[1]+Math.cos(a)*q;y=p[2]+Math.sin(a)*q}while((air(x,y)||c<24&&g.W.some(o=>o!==w&&o.dx&&hyp(o.dx-x,o.dy-y)<34-c))&&c++<40);w.dx=w.ax=x;w.dy=w.ay=y;w.x0=g.psw.x0+(g.psw.x1-g.psw.x0)*k;w.y0=g.psw.y0+(g.psw.y1-g.psw.y0)*k;const a0=R()*6.283;for(const q of w.P){let e=0;do{const a=a0+q.i*1.57+R()*.6,r=7+R()*12;q.dx=x+Math.cos(a)*r;q.dy=y+Math.sin(a)*r}while(air(q.dx,q.dy)&&e++<12);if(air(q.dx,q.dy))q.dx=x,q.dy=y}}
 g.nz=zonaBaru(g);return g};
const zonaBaru=g=>{const n=ZN[g.z+1];if(!n)return null;const R=g.R,m=Math.max(0,g.cz.r-n[0]);let x,y,c=0;do{const a=R()*6.283,q=Math.sqrt(R())*Math.min(m,g.z?m:235);x=g.cz.x+Math.cos(a)*q;y=g.cz.y+Math.sin(a)*q}while((air(x,y)||x<90||y<90||x>910||y>910)&&c++<60);return{x,y,r:n[0]}};
const hidup=w=>w.P.filter(p=>p.st==="h"),ada=w=>w.P.some(p=>p.st==="h"),kabar=(g,o)=>{g.fd.unshift({t:g.t,...o});if(g.fd.length>60)g.fd.pop()},seru=(g,j,o={})=>g.nt.push({t:g.t,j,...o});
const satu=(g,w)=>{if(g.t-w.tb<12&&w.lw>=0&&w.P.length>1&&hidup(w).length===1)w.cl=Math.max(w.cl,hidup(g.W[w.lw]).length)};
const mati=(g,p,w,by,bw,sb)=>{if(p.st==="d")return;p.st="d";satu(g,w);p.sv=g.t;p.td=g.t;if(by&&bw!==w){by.k++;bw.kill++;if(sb==="granat")g.st.fragK++;for(const q of bw.P)if(q!==by&&p.kena?.includes(q))q.as++;by.ke=by.ke.filter(t=>g.t-t<20);by.ke.push(g.t);if(!g.mt1){g.mt1=1;seru(g,"pertama",{a:by.n,w:bw.i})}if(by.ke.length===2)seru(g,"dua",{a:by.n,w:bw.i});else if(by.ke.length===3)seru(g,"tiga",{a:by.n,w:bw.i})}kabar(g,{j:"gugur",a:by?by.n:sb,aw:bw?bw.i:-1,b:p.n,bw:w.i,s:sb})};
const habis=(g,w,bw)=>{if(w.pos)return;const sisa=g.W.filter(x=>x!==w&&!x.pos);if(!sisa.length&&g.over)return;w.pos=sisa.length+1;w.st="habis";w.th=g.t;g.urut.unshift(w.i);kabar(g,{j:"habis",aw:w.i,pos:w.pos});
 if(bw&&bw!==w&&!bw.pos){const h=hidup(bw);if(h.length===1&&bw.P.length>1&&(bw.cl||0)>1)seru(g,"clutch",{a:h[0].n,w:bw.i,n:bw.cl});bw.cl=0}
 seru(g,"tim",{w:w.i,pos:w.pos});if(sisa.length===1){const v=sisa[0];v.pos=1;v.st="juara";v.th=g.t;for(const p of v.P)if(p.st!=="d")p.sv=g.t;g.urut.unshift(v.i);g.over=1;kabar(g,{j:"juara",aw:v.i});seru(g,"juara",{w:v.i})}};
// darah habis: jatuh dulu selama masih ada teman yang berdiri; tanpa teman yang berdiri langsung gugur
const luka=(g,p,w,d,by,bw,sj)=>{if(p.st==="d"||w.pos)return;if(p.st==="h"&&sj!=="zona")d*=1-p.ar*.115;else if(p.st==="k"&&by)d*=sj==="granat"?.55:2.1;if(by&&bw!==w){by.dm+=Math.min(d,Math.max(0,p.hp));(p.kena??=[]).includes(by)||p.kena.push(by);p.dr=[by.x,by.y];p.tb=g.t}p.hp-=d;p.kn=g.t;p.hl=0;if(p.hp>0)return;
 if(p.st==="k"||!w.P.some(q=>q!==p&&q.st==="h")){const a=p.oleh||(by?[by,bw]:null);mati(g,p,w,by||a?.[0],by?bw:a?.[1],sj);if(!ada(w)){let hb=by?bw:a?.[1];for(const q of w.P)if(q.st==="k"){const o=q.oleh;hb??=o?.[1];mati(g,q,w,o?.[0]||by,o?.[1]||bw,sj)}habis(g,w,hb)}}
 else{p.st="k";p.kk++;p.hp=100;p.rv=0;p.tk=g.t;p.sp=null;p.tj=null;p.akt="";p.oleh=by?[by,bw]:p.oleh;g.st.knock++;satu(g,w);if(by&&bw!==w)by.kc++;kabar(g,{j:"knock",a:by?by.n:sj,aw:bw?bw.i:-1,b:p.n,bw:w.i,s:sj})}};
const kond=(g,w,p)=>{const n=hidup(w).length,tek=(g.z>4?.6:0)+(n<w.P.length?.4:0);return p.bt*(1-g.t/1900*(1-p.stm/100)*.2)*(1-tek*(1-p.men/100)*.16)*(1-(1-p.pf/100)*(.3-.18*p.adp/100))*(n===1&&w.P.length>1?.98+(p.clu-50)/100*.5:1)};
const nl=p=>p.nl,kuat=w=>hidup(w).reduce((n,p)=>n+(40+nl(p))*(.6+p.lt*.4)*(p.hp/100*.6+.4),0);
const tinggi=p=>p.sp&&p.diam?LDG[p.sp.j][3]:0;
// ---- garis pandang: asap menutup, bangunan menghalangi kecuali dilihat dari tempat yang lebih tinggi
const kabut=(g,x0,y0,x1,y1)=>{for(const e of g.ef){if(e.j!=="asap"||g.t<e.t+1)continue;const dx=x1-x0,dy=y1-y0,l=dx*dx+dy*dy,k=l?cl(((e.x-x0)*dx+(e.y-y0)*dy)/l,0,1):0;if(hyp(x0+dx*k-e.x,y0+dy*k-e.y)<e.r)return true}return false};
const halang=(a,b)=>{const ha=tinggi(a),hb=tinggi(b),d=hyp(b.x-a.x,b.y-a.y);if(d<9||ha>=1&&hb>=1)return false;const oa=a.sp?.o,ob=b.sp?.o,n=Math.ceil(d/6);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;for(const k of PT[cl(y/PS|0,0,PK-1)*PK+cl(x/PS|0,0,PK-1)]){const o=OB[k];if(o[3]>1||k===oa||k===ob)continue;if(o[3]===0&&(ha>=1||hb>=1))continue;if(hyp(o[0]-x,o[1]-2-y)<o[2]*.72)return true}}return false};
// seberapa terlindung pemain q dari arah penembak p (0 terbuka, 1 tertutup)
const tutup=(q,p)=>{if(!q.sp||!q.diam)return lind(q.x,q.y)*.45;const l=LDG[q.sp.j],a=Math.atan2(p.y-q.y,p.x-q.x),b=Math.abs(Math.atan2(Math.sin(a-q.hd),Math.cos(a-q.hd)));let v=b<1.15?l[0]:l[1];const dt=tinggi(p)-l[3];if(dt>.4&&q.sp.j!=="dalam")v*=.72;else if(dt<-.4)v+=.12;return cl(v*(.8+q.pos/330),0,.86)};
// ---- tempat berlindung di sekitar (x,y)
const tempat=(g,w,p,x,y,R0,an,f)=>{const z=g.z>0||g.fz?g.nz&&g.nz.r>6?g.nz:g.cz:null,C=[],R=g.R,isi=w.P.filter(q=>q!==p&&q.st==="h"&&q.sp).map(q=>q.sp),add=(a,b,j,o,v)=>{if(air(a,b)||isi.some(s=>s.o===o&&o>=0&&(s.j===j||j!=="atap"&&s.j!=="atap"&&OB[o][2]<14)||hyp(s.x-a,s.y-b)<3.5))return;const d=hyp(a-p.x,b-p.y);if(z&&hyp(a-g.cz.x,b-g.cz.y)>g.cz.r*.96)v-=2;C.push([v-d/(R0*1.6)+R()*.3*(1.3-p.pos/100)+f(a,b,j),{x:a,y:b,j,o}])};
 const snp=p.rl==="sct"||p.rl==="snp"||p.lrc>p.cqb+6?.32:0;
 dekatO(x,y,R0,(o,k)=>{const t=o[3];if(t<2){add(o[0]+(R()-.5)*o[2]*.7,o[1]-1.5,"dalam",k,1);if(t===1)add(o[0]+(R()-.5)*o[2]*.8,o[1]-1.2,"atap",k,.72+snp);const s=R()<.5?-1:1;add(o[0]+s*(o[2]+1.6),o[1]-.8,"sudut",k,.5)}else if(t===2)add(o[0],o[1]-.6,"menara",k,.42+snp*1.4);else{const a=an==null?R()*6.283:an+PI,r=o[2]*.7+1.6;add(o[0]+Math.cos(a)*r,o[1]-1+Math.sin(a)*r*.8,t===3?"batu":t===4?"pohon":"kontainer",k,t===3?.66:t===4?.44:.62)}});
 for(let i=0;i<5;i++){const a=R()*6.283,r=Math.sqrt(R())*R0,u=x+Math.cos(a)*r,v=y+Math.sin(a)*r,m=sel(u,v);if(m==="h")add(u,v,"pohon",-1,.36);else if(m==="r")add(u,v,"bukit",-1,.42+snp)}
 if(!C.length)return null;return C.sort((a,b)=>b[0]-a[0])[0][1]};
const duduk=(p,s,hd)=>{p.sp=s;p.tj=[s.x,s.y];p.diam=false;p.hd=hd??p.hd??0};
// ---- penilaian tempat regu
const pilih=(g,w,z,R)=>{const h=hidup(w),ig=(w.ig.st==="h"?w.ig.dec*.5+w.ig.gsn*.5:Math.max(...h.map(p=>p.gsn))*.85)/100*(.75+w.kom/400);let b=null,s=-1e9;const n=Math.round(8+ig*16);for(let i=0;i<n;i++){const a=R()*6.283,q=Math.sqrt(R())*Math.max(z.r*.9,2);let x=z.x+Math.cos(a)*q,y=z.y+Math.sin(a)*q;if(air(x,y)&&z.r>30)continue;let bg=0,bt=0;dekatO(x,y,20,o=>{o[3]<2?bg++:bt++});const d=hyp(x-w.x,y-w.y);let v=(Math.min(bg,4)*.24+Math.min(bt,5)*.1+(sel(x,y)==="h"?.24:sel(x,y)==="r"?.3:0))*(1.3+ig*.6)-d/Math.max(z.r*2.4,60)*(w.mb?.5:1);const e=q/Math.max(z.r,1);v+=w.tk.pos===0?(1-e)*.4:w.tk.pos===2?e*.55:.1;for(const o of g.W){if(o===w||o.pos||o.st!=="darat")continue;const j=hyp(o.x-x,o.y-y);if(j<95)v-=(1-j/95)*(1.45-w.tk.agr*.23+w.sbr*.9)*(w.tk.lwn===0?cl(kuat(o)/Math.max(1,kuat(w)),.6,1.7):1)*ig*(.6+R()*.6)}v+=(R()-.5)*(1.25-ig);if(v>s){s=v;b=[x,y]}}return b||[z.x,z.y]};
const pergi=(g,w,x,y,lari)=>{w.jl=jalur(w.ax,w.ay,x,y);w.jauh=w.jl.reduce((n,p,i)=>n+(i?hyp(p[0]-w.jl[i-1][0],p[1]-w.jl[i-1][1]):hyp(p[0]-w.ax,p[1]-w.ay)),0);w.md="rotasi";w.lari=lari?g.t+14:0;if(!lari&&w.jauh>[190,130,80][w.tk.ken]&&!w.mb&&g.R()<[.4,.78,.95][w.tk.ken])w.mb=1+Math.floor(g.R()*3);w.kv=w.mb&&w.tk.frm>1&&hidup(w).length>2?2:1;for(const p of w.P)if(p.st==="h"){p.sp=null;p.diam=false;p.akt=""}};
// menempati posisi: tiap pemain mencari tempat sendiri di sekitar titik regu, menghadap ke arah yang berbeda
const JF=[15,28,28,38],KLP=[[0,0,0,0],[0,0,0,1],[0,0,1,1],[0,1,2,3]];
const tempati=(g,w,hd)=>{w.md="tahan";w.jl=null;w.mb=0;const h=hidup(w),jz=(g.nz?.r||g.cz.r),R0=Math.min(JF[w.tk.frm],Math.max(9,jz*.8)),
 // tiap kelompok kecil punya titik jangkar sendiri: Scout, Sniper, dan Rusher memegang sisi luar
 kl=h.length>2?KLP[w.tk.frm]:[0,1,2,3],nk=Math.max(...kl.slice(0,h.length))+1,a0=hd??g.R()*6.283,jr=nk<2?0:Math.min([0,24,21,22][w.tk.frm],jz*.7),
 J=Array.from({length:nk},(_,k)=>{const a=w.tk.frm===1&&k===0?a0+PI:a0+(nk===2?(k?1:-1)*1.45:k*6.283/nk),q=w.tk.frm===1&&k===0?jr*.2:nk===2&&w.tk.frm===2?jr*.75:jr;let x=w.ax+Math.cos(a)*q,y=w.ay+Math.sin(a)*q;if(air(x,y))x=w.ax,y=w.ay;return[x,y,a]}),
 ur={igl:0,sup:1,frag:2,rus:2.5,snp:3,sct:3.5};
 for(const p of h)p.sp=null;[...h].sort((a,b)=>(ur[a.rl]??2)-(ur[b.rl]??2)).forEach((p,i)=>{const k=kl[Math.min(i,3)]%nk,[jx,jy,ja]=J[k],an=hd!=null?hd+(i%2?1:-1)*(i>1?.7:.25):ja+(i%2?.5:-.5);const s=tempat(g,w,p,jx,jy,nk<2?R0:nk===4?13:11,an,(x,y,j)=>{let v=0;for(const q of h)if(q!==p&&q.sp){const d=hyp(q.sp.x-x,q.sp.y-y);v-=d<4?.9:d<6?.25:0}return v+(p.rl==="sup"||p.rl==="igl"?j==="dalam"?.25:j==="atap"||j==="menara"?-.2:0:0)+(w.hemat&&j==="dalam"?.5:0)});if(s)duduk(p,s,an);else{p.sp=null;p.tj=[jx+Math.cos(an)*5,jy+Math.sin(an)*5];if(air(...p.tj))p.tj=[w.ax,w.ay];p.diam=false;p.hd=an}p.jk=[jx,jy]})};
// ---- lemparan
const SP={s:"asap",f:"frag",l:"flash",m:"api"};
const lempar=(g,w,p,k,x,y)=>{if(!p.g[k]||p.tl_>g.t)return false;p.g[k]--;p.tl_=g.t+3.2;const d=hyp(x-p.x,y-p.y),s=(1-p.adp/140)*Math.min(6,d*.14);x+=(g.R()-.5)*2*s;y+=(g.R()-.5)*2*s;g.st[SP[k]]++;g.ef.push({j:"lempar",k,x0:p.x,y0:p.y,x,y,t:g.t,u:g.t+1.1+d/26,w:w.i,p});p.akt="lempar";p.lpk=k;p.ak_=g.t+1.3;return true};
const jatuh=(g,e)=>{const w=g.W[e.w],k=e.k;if(k==="s")g.ef.push({j:"asap",x:e.x,y:e.y,r:11,t:g.t,u:g.t+19,w:e.w});else if(k==="m")g.ef.push({j:"api",x:e.x,y:e.y,r:5.4,t:g.t,u:g.t+11,w:e.w,p:e.p});else{g.ef.push({j:k==="f"?"ledak":"kilat",x:e.x,y:e.y,r:k==="f"?6.5:10,t:g.t,u:g.t+1.3,w:e.w});if(k==="f")g.ef.push({j:"bekas",x:e.x,y:e.y,r:4,t:g.t,u:g.t+45});for(const o of g.W)if(!o.pos&&o.st==="darat")for(const q of o.P){if(q.st==="d")continue;const d=hyp(q.x-e.x,q.y-e.y);if(k==="f"){if(d<6.5&&!(o===w&&d>2.5)){const c=q.sp&&q.diam&&d>2.6?(q.sp.j==="dalam"?.6:.42):0;luka(g,q,o,(98-d*11)*(1-c),e.p,w,"granat");if(q.st==="h")q.geser=g.t}}else if(d<10&&o!==w&&q.st==="h"&&g.R()<(q.sp?.j==="dalam"&&d>4?.45:.85)){q.buta=g.t+1.6+(1-d/10)*2.6*(1.2-q.ref/200)}}}};
// ---- keputusan regu (IGL)
const rekap=(g,w)=>{// lawan yang diketahui regu, dikelompokkan per tim
 const T=new Map;for(const p of w.P)if(p.st==="h")for(const[q,t]of p.lih){if(g.t-t>7||q.st==="d"){if(g.t-t>9||q.st==="d")p.lih.delete(q);continue}let e=T.get(q.w_);if(!e)T.set(q.w_,e={i:q.w_,S:new Set,d:1e9});e.S.add(q);e.d=Math.min(e.d,hyp(q.x-p.x,q.y-p.y))}let b=null;for(const e of T.values()){let x=0,y=0,n=0;for(const q of e.S){x+=q.x;y+=q.y;n++}e.x=x/n;e.y=y/n;e.n=[...e.S].filter(q=>q.st==="h").length;const v=e.d-(g.t-(w.lw===e.i?w.tb:-99)<6?25:0);if(!b||v<b.v){b=e;b.v=v}}return[b,T.size]};
const putuskan=(g,w,A)=>{const R=g.R,h=hidup(w),n=h.length,ig=w.ig.st==="h"?(w.ig.dec+w.ig.gsn)/2:Math.max(...h.map(p=>p.dec))*.85,z=g.nz||g.cz,agr=cl(w.tk.agr-(n<3&&w.P.length>2?1:0)-(n<2?1:0),1,5),[T]=rekap(g,w),sj=w.P.filter(p=>p.st==="k").length;
 w.hemat=n<2&&w.P.length>1||n===2&&w.P.length>3&&(agr<4||g.z>3)&&!sj;w.T=T;
 const dz=hyp(w.ax-z.x,w.ay-z.y)-z.r*.92,nn=ZN[g.z+1],sisa=nn?(g.fz?nn[2]-g.tz:nn[1]-g.tz+nn[2]*.6):99,rtk=Math.max(...h.map(p=>p.rot)),jln=Math.max(0,dz)/(w.mb||dz>130?6.4:2.6),duel=g.t-w.tb<7,luar=hyp(w.ax-g.cz.x,w.ay-g.cz.y)>g.cz.r*.95;
 if(luar&&g.t>90&&!(w.md==="rotasi"&&w.jl)){pergi(g,w,...pilih(g,w,z,R),duel);w.aman=g.z+1;return}
 if(T&&T.d<78&&(duel||T.d<(g.z<4?42-w.sbr*24:42))){const o=g.W[T.i];if(o.pos)return;w.lw=T.i;
  const r=kuat(w)/Math.max(1,kuat(o)*(.75+R()*.5*(1.2-ig/100)*2)),jt=[...T.S].filter(q=>q.st==="k").length,un=n-T.n;
  if(w.md!=="mundur"&&!(w.kb>g.t)&&(w.hemat||r<.74-agr*.07+(g.z<3&&T.d>16?w.sbr*.38:0)||n===1&&T.n>1)&&w.md!=="serbu"){// mundur: menjauh sambil menutup dengan asap
   const a=Math.atan2(w.ay-T.y,w.ax-T.x);let b=null,s=-9;for(let i=0;i<12;i++){const c=a+(R()-.5)*2,d=28+R()*38,x=w.ax+Math.cos(c)*d,y=w.ay+Math.sin(c)*d;if(air(x,y))continue;let v=lind(x,y)*1.4-(hyp(x-z.x,y-z.y)>z.r?.8:0);dekatO(x,y,14,o=>{v+=o[3]<2?.25:.12});if(v>s){s=v;b=[x,y]}}if(b){w.kb=g.t+16;w.ket="Mundur";if(g.t>w.as)for(const p of h)if(p.g.s&&T.d>9&&T.n>=n&&R()<.2+p.adp/300){lempar(g,w,p,"s",p.x+(T.x-p.x)*.22,p.y+(T.y-p.y)*.22);w.as=g.t+16;break}pergi(g,w,...b,1);w.md="mundur";return}}
  if(!w.hemat&&w.md!=="serbu"&&T.d<62&&g.t>(w.sj||0)&&(jt&&un>=0||r>1.3-agr*.065+(g.z<3?w.sbr*.4:0)||un>1)&&R()<(.25+agr*.13)*(g.z<3?1-w.sbr*.6:1)){// serbu: sebagian menahan, sebagian memutar dari samping
   w.md="serbu";w.mb=0;w.jl=null;w.su=g.t+20+R()*8;w.sj=w.su+14;w.ket="Menyerbu";const L=[...h].sort((a,b)=>(b.cqb+b.mov+(b.rl==="frag"||b.rl==="rus"?25:0))-(a.cqb+a.mov+(a.rl==="frag"||a.rl==="rus"?25:0))),m=n>2?Math.ceil(n/2):n,a0=Math.atan2(w.ay-T.y,w.ax-T.x);L.forEach((p,i)=>{p.sb=i<m?(i%2?-1:1)*(.7+R()*.6):0;if(p.sb){const a=a0+p.sb,d=13+R()*4,x=T.x+Math.cos(a)*d,y=T.y+Math.sin(a)*d;p.sp=null;p.diam=false;p.fl=1;const s=tempat(g,w,p,x,y,8,a,()=>0);if(s)duduk(p,s,a+PI);else p.tj=air(x,y)?[T.x,T.y]:[x,y]}});return}
  if(w.md==="serbu"&&(g.t>w.su||r<.6&&R()<.4)){w.md="tahan";w.sj=g.t+14;w.ax=w.x;w.ay=w.y;for(const p of h)p.sb=0,p.fl=0}
  if(w.md==="tahan"||w.md==="jarah"||w.md==="rotasi"&&!w.lari&&dz<25){if(w.md!=="tahan"){w.ax=w.x;w.ay=w.y;tempati(g,w,Math.atan2(T.y-w.y,T.x-w.x))}w.ket=w.hemat?"Bersembunyi":"Baku tembak"}
  return}
 if(w.md==="serbu"){if(!T||g.t>w.su){w.md="bersih";w.ax=w.x;w.ay=w.y;w.bs=g.t+7;w.ket="Mengambil perlengkapan";for(const p of h)p.sb=0,p.fl=0}return}
 if(w.md==="bersih"&&g.t<w.bs)return;
 if(w.md==="rotasi"||w.md==="mundur"){if(w.jl)return}
 if(sj&&!duel){w.ket="Menolong teman";return}
 if(g.t<w.lok&&w.md==="jarah")return;
 const wkt=w.hemat?.3:[1,.6,.32][w.tk.rot],mau=dz>0&&(jln*(1.1+rtk/260)>sisa*(1-wkt*.65)||w.tk.rot===0&&g.z>0),ktk=!w.hemat&&w.tk.air&&g.z<5&&g.dr.find(d=>!d.o&&hyp(d.x-w.x,d.y-w.y)<(w.tk.air>1?260:110)&&hyp(d.x-g.cz.x,d.y-g.cz.y)<g.cz.r);
 if(mau&&w.aman!==g.z+1){pergi(g,w,...pilih(g,w,z,R));w.aman=g.z+1;w.ket=w.mb?"Pindah pakai kendaraan":"Rotasi";return}
 if(ktk&&!mau&&R()<(w.tk.air>1?.4:.1)&&w.dk!==ktk){w.dk=ktk;pergi(g,w,ktk.x,ktk.y);w.ket="Mengejar peti bantuan";return}
 if(!w.hemat&&n>1&&R()<[0,.02,.05,.1,.12][agr-1]*(g.z<3?1-w.sbr*.9:1)){const o=A.find(o=>o!==w&&!o.pos&&o.st==="darat"&&hyp(o.x-w.x,o.y-w.y)<(g.t-o.tb<8?140:95)&&(g.t-o.tb<8||w.tk.lwn===2)&&kuat(w)>kuat(o)*(1.12-ig/300));if(o){const a=Math.atan2(w.y-o.y,w.x-o.x);pergi(g,w,o.x+Math.cos(a)*34,o.y+Math.sin(a)*34);w.ket=g.t-o.tb<8?"Mendatangi suara tembakan":"Mengincar lawan";return}}
 if(w.md!=="tahan"||g.t>(w.gn||0)){w.gn=g.t+22+R()*30;tempati(g,w);w.ket=w.hemat?"Bersembunyi":"Menguasai posisi"}};
// ---- melempar ke lawan: granat memaksa keluar dari perlindungan, molotov menutup rumah dan jalan masuk, flashbang membuka serbuan
const serang=(g,w,p,dt)=>{if(g.t<(p.tl_||0)||g.t<(w.ug||0)||p.akt==="revive"||!(p.g.f||p.g.l||p.g.m))return;const R=g.R;if(R()>dt*(.22+p.adp/230)*(p.rl==="sup"?1.35:1)*(w.md==="serbu"?1.7:1)*(g.z>3?1.3:1))return;let b=null,bv=0,bd=0;for(const[q,t]of p.lih){if(q.st==="d"||g.t-t>5||g.W[q.w_].pos)continue;const d=hyp(q.x-p.x,q.y-p.y);if(d>30||d<5)continue;const v=(q.sp&&q.diam?1.4:.5)+(q.st==="k"?.5:0)+(q.akt==="revive"?1.6:0)+g.W[q.w_].P.filter(o=>o!==q&&o.st!=="d"&&hyp(o.x-q.x,o.y-q.y)<6).length*.6-d*.02;if(v>bv)bv=v,b=q,bd=d}if(!b)return;const dl=b.sp&&b.diam,rm=dl&&b.sp.j==="dalam",dkt=w.md==="serbu"&&bd<20,datang=!dl&&bd<20,k=dkt&&p.g.l&&R()<.7?"l":(rm||datang)&&p.g.m&&R()<.75?"m":p.g.f&&(dl||b.st==="k")?"f":p.g.l&&bd<22&&b.st==="h"?"l":p.g.m&&bd<24?"m":p.g.f?"f":null;if(!k)return;const s=datang&&k==="m"?.6:1;if(lempar(g,w,p,k,p.x+(b.x-p.x)*s,p.y+(b.y-p.y)*s))w.ug=g.t+1.8+R()*2};
// ---- satu pemain
const maju=(g,w,p,v,dt)=>{if(!p.tj)return true;const dx=p.tj[0]-p.x,dy=p.tj[1]-p.y,d=hyp(dx,dy);if(d<.6)return true;const q=Math.min(d,v*dt),x=p.x+dx/d*q,y=p.y+dy/d*q;p.ar_=Math.atan2(dy,dx);if(air(x,y)&&!air(p.x,p.y)){const u=air(p.x+dx/d*q,p.y),e=air(p.x,p.y+dy/d*q);if(!u)p.x=x;else if(!e)p.y=y;else{p.tj=null;p.sp=null}return false}p.x=x;p.y=y;p.gr=g.t;return false};
const ambil=(g,p)=>{// isi kantong lemparan mengikuti perlengkapan
 const R=g.R,G=p.g,ad=(k,q)=>{if(R()<q)G[k]++};if(p.lt>.2&&!p.g1){p.g1=1;ad("s",.95);ad("f",.7);ad("m",.25)}if(p.lt>.5&&!p.g2){p.g2=1;ad("s",.8);ad("f",.7);ad("l",.7);ad("m",.45)}if(p.lt>.85&&!p.g3){p.g3=1;ad("s",.7);ad("f",.45);ad("l",.45);ad("m",.25)}};
const pilihS=(p,R)=>p.rl==="snp"?[4,5,4][Math.floor(R()*3)]:p.rl==="sct"?[6,7,4][Math.floor(R()*3)]:p.rl==="rus"?[8,12,1,9][Math.floor(R()*4)]:p.rl==="frag"?[1,0,10,3][Math.floor(R()*4)]:[0,1,2,3,7,11][Math.floor(R()*6)];
const orang=(g,w,p,dt)=>{const R=g.R,W=g.W;
 if(p.st==="k"){// jatuh: merangkak ke teman atau tempat tertutup, darah terus berkurang
  if(!p.dit){p.hp-=dt*100/[95,60,34,18][Math.min(3,p.kk-1)]*(1.15-p.sur/330);if(p.hp<=0){luka(g,p,w,1,null,null,"kehabisan darah");return}const t=hidup(w).map(q=>[hyp(q.x-p.x,q.y-p.y),q]).sort((a,b)=>a[0]-b[0])[0];if(t&&t[0]>6&&t[0]<60){p.tj=[t[1].x,t[1].y];maju(g,w,p,.55,dt)}}p.dit=0;return}
 const duel=g.t-p.tb<4,buta=p.buta>g.t;if(p.ak_&&g.t>p.ak_){p.ak_=0;if(p.akt==="lempar")p.akt=""}
 // terbakar: keluar dari api
 for(const e of g.ef)if(e.j==="api"&&hyp(e.x-p.x,e.y-p.y)<e.r){luka(g,p,w,11*dt,e.p,W[e.w],"molotov");if(p.st!=="h")return;if(!p.api){p.api=1;const a=Math.atan2(p.y-e.y,p.x-e.x);p.sp=null;p.diam=false;p.tj=[p.x+Math.cos(a)*7,p.y+Math.sin(a)*7]}}if(p.api&&R()<dt*.4)p.api=0;
 if(w.mb&&w.md==="rotasi")return;
 // menolong teman yang jatuh
 const kn=w.P.filter(q=>q.st==="k");if(kn.length&&(!w.bt||w.bt.st!=="h"||w.bt===p)){const q=kn.sort((a,b)=>hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y))[0],d=hyp(q.x-p.x,q.y-p.y),L=hidup(w).filter(o=>!(g.t-o.tb<2)),tp=(L.length?L:hidup(w)).map(o=>[hyp(o.x-q.x,o.y-q.y)-(o.rl==="sup"?14:0),o]).sort((a,b)=>a[0]-b[0])[0][1],tutupA=g.ef.some(e=>e.j==="asap"&&hyp(e.x-q.x,e.y-q.y)<e.r+2);
  if(tp===p&&d<60&&(g.t-p.tb>4.5||tutupA&&g.t-p.tb>3)&&!(w.T&&w.T.n>0&&w.T.d<(w.hemat?30:17))){w.bt=p;const bhy=w.T&&w.T.d<70&&g.t-w.tb<9;if(bhy&&!tutupA&&g.t>(w.as||0)&&p.g.s&&d<38&&R()<.25+p.adp/130){if(lempar(g,w,p,"s",q.x+(w.T.x-q.x)*.08,q.y+(w.T.y-q.y)*.08))w.as=g.t+9}
   if(d>2.2){p.sp=null;p.diam=false;p.tj=[q.x,q.y];p.akt="tolong";maju(g,w,p,3.1,dt)}else{p.akt="revive";q.dit=1;q.rv+=dt*(p.rl==="sup"?1.22:1)*(.78+p.tmw/220);p.rvp=q.rv/10;if(q.rv>=10){q.st="h";q.hp=20;q.rv=0;q.oleh=null;q.akt="";p.akt="";p.rvv++;g.st.rev++;w.bt=null;kabar(g,{j:"revive",a:p.n,aw:w.i,b:q.n});if(w.md==="tahan"){const s=tempat(g,w,q,q.x,q.y,16,w.T?Math.atan2(w.T.y-q.y,w.T.x-q.x):null,(x,y,j)=>j==="dalam"?.4:0);if(s)duduk(q,s)}}}return}
  if(w.bt===p){w.bt=null;p.akt=""}}else if(w.bt===p&&!kn.length){w.bt=null;p.akt=""}
 // memulihkan darah di tempat aman
 if((p.hp<74||p.hp<92&&g.t-p.tb>14)&&p.md>0&&g.t-p.kn>3.2&&!(duel&&p.hp>45)&&(p.diam||!w.jl)){p.hl=(p.hl||0)+dt*(.75+p.sur/200);p.akt="obati";if(p.hl>4.6){p.hl=0;p.md--;p.hp=Math.min(100,p.hp+62);p.akt=""}}else if(p.akt==="obati")p.akt="";
 // kena tembak di tempat terbuka: cari perlindungan, atau tutup dengan asap
 if(g.t-p.kn<.5&&p.dr&&!p.fl&&(!p.diam||!p.sp)&&g.t>(p.cr||0)&&w.md!=="mundur"){p.cr=g.t+4;const a=Math.atan2(p.dr[1]-p.y,p.dr[0]-p.x),s=tempat(g,w,p,p.x-Math.cos(a)*4,p.y-Math.sin(a)*4,20,a,(x,y)=>-hyp(x-p.x,y-p.y)*.035);if(s)duduk(p,s,a);else if(p.g.s&&g.t>w.as&&R()<.12+p.adp/300&&(w.as=g.t+16))lempar(g,w,p,"s",p.x+Math.cos(a)*3,p.y+Math.sin(a)*3);p.akt="lindung"}
 // granat jatuh di dekatnya, atau terlalu lama ditembaki: pindah tempat
 else if(p.sp&&p.diam&&g.t-(p.geser||-99)<.5||p.sp&&g.t-p.kn<.4&&p.hp<58&&g.t>(p.cr||0)){p.geser=-99;p.cr=g.t+6;const a=p.dr?Math.atan2(p.dr[1]-p.y,p.dr[0]-p.x):p.hd,s=tempat(g,w,p,p.x,p.y,15,a,(x,y,j)=>(p.sp&&hyp(x-p.sp.x,y-p.sp.y)<2.5?-2:0)+(j==="dalam"?.25:0));if(s){duduk(p,s,a);p.akt="lindung"}}
 // terlalu jauh dari regu: rapatkan lagi
 if(w.md==="tahan"&&!duel&&R()<dt*.5&&hyp((p.sp||p).x-w.ax,(p.sp||p).y-w.ay)>JF[w.tk.frm]*1.25+8){const s=tempat(g,w,p,...(p.jk||[w.ax,w.ay]),13,null,()=>0);if(s)duduk(p,s,p.hd)}
 // gerak
 const lari=(2.35+p.mov/300)*(p.akt==="lindung"||p.fl||w.lari>g.t?1.3:1);
 if(w.md==="jarah"){if(!p.tj||p.diam){if(p.rm!=null&&g.t<p.jt)p.akt="jarah";else{let b=null,s=-9;dekatO(w.ax,w.ay,Math.max(26,TPT[w.tm][3]*.75),(o,k)=>{if(o[3]>1||g.jar[k])return;const v=-hyp(o[0]-p.x,o[1]-p.y)*.06+R()*.8-w.P.reduce((n,q)=>n+(q!==p&&q.st==="h"&&q.rm!=null&&hyp(OB[q.rm][0]-o[0],OB[q.rm][1]-o[1])<6?.8:0),0);if(v>s){s=v;b=[o,k]}});if(b){g.jar[b[1]]=1;p.rm=b[1];p.jt=1e9;p.diam=false;duduk(p,{x:b[0][0]+(R()-.5)*b[0][2]*.6,y:b[0][1]-1.5,j:"dalam",o:b[1]},R()*6.283)}else if(!p.sp){p.rm=null;p.jt=g.t+6;const s=tempat(g,w,p,w.ax,w.ay,24,null,()=>0);if(s)duduk(p,s,R()*6.283)}else p.jt=g.t+6}}}
 else if((w.md==="rotasi"||w.md==="mundur")&&w.jl){// berjalan berjarak: Scout di depan, yang lain menyebar
  const a=w.ar||0,j=hidup(w).filter(q=>q!==w.bt).indexOf(p),f=[.75,1.1,1.2,1.8][w.tk.frm],o=p.rl==="sct"?[12*f,j%2?4:-4]:[[2,7],[-3,-7],[-9,2],[5,-3]][j]?.map(v=>v*f)||[0,0];let x=w.ax+Math.cos(a)*o[0]-Math.sin(a)*o[1],y=w.ay+Math.sin(a)*o[0]+Math.cos(a)*o[1];if(air(x,y))x=w.ax,y=w.ay;p.tj=[x,y];p.sp=null;p.diam=false}
 else if(w.md==="serbu"&&w.T&&p.sb){const T=w.T,o=[...T.S].filter(q=>q.st!=="d").sort((a,b)=>hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y))[0];if(o){const d=hyp(o.x-p.x,o.y-p.y),dl=o.sp&&o.diam;if(p.diam&&d>8&&R()<dt*.5||!p.sp&&d>7){p.sp=null;p.diam=false;p.tj=[o.x+(p.x-o.x)/Math.max(d,1)*6,o.y+(p.y-o.y)/Math.max(d,1)*6]}}}
 else if(w.md==="bersih"&&!p.sp){p.tj??=[w.ax+(R()-.5)*16,w.ay+(R()-.5)*16];if(air(...p.tj))p.tj=null}
 if(p.tj&&!p.diam){const jeda=p.akt==="obati"&&w.md!=="mundur";if(!jeda&&maju(g,w,p,lari*(buta?.5:1),dt)){p.diam=!!p.sp;if(p.akt==="lindung")p.akt="";if(w.md==="jarah"&&p.rm!=null)p.jt=g.t+6+R()*4;if(!p.sp)p.tj=null}}
 // perlengkapan
 if(p.lt<1&&(w.md==="jarah"&&p.diam&&p.rm!=null||w.md==="bersih"||p.sp?.j==="dalam"&&p.diam&&!duel)){p.lt=Math.min(1,p.lt+dt*(w.md==="jarah"?.0175:w.md==="bersih"?.03:.0045)*(w.jr||1)*(.62+p.loo/145));if(p.lt>.1&&p.w===14)p.w=[8,9,3,0,12][Math.floor(R()*5)];if(p.lt>.42&&!p.up){p.up=1;p.w=pilihS(p,R)}p.ar=p.lt<.2?0:p.lt<.5?1:p.lt<.85?2:3;if(R()<dt*.03)p.md=Math.min(5,p.md+1);ambil(g,p)}
};
// ---- melihat dan menembak
const lihat=(g,w,p,A)=>{const R=g.R;if(p.buta>g.t)return;const ht=tinggi(p),jp=(46+p.sct*.42)*(p.rl==="sct"||p.rl==="snp"?1.12:1)*(1+ht*.16);for(const o of A){if(o===w||o.pos||o.st!=="darat"||hyp(o.x-p.x,o.y-p.y)>jp*1.9+40)continue;for(const q of o.P){if(q.st==="d")continue;const d=hyp(q.x-p.x,q.y-p.y);if(d>jp*1.75)continue;const c=p.lih.has(q),tb=g.t-(q.te||-9)<1.6,gk=g.t-(q.gr||-9)<.6;let e=q.sp&&q.diam?LDG[q.sp.j][2]:sel(q.x,q.y)==="h"?.62:1;if(o.hemat&&q.diam)e*=.42;e*=(gk?1.2:.8)*(tb?1.9:1)*(o.mb?1.6:1)*(c?1.5:1);const m=jp*Math.min(1.75,e);if(d>m)continue;if(!c&&d>8&&R()>.32+(1-d/m)*.5+p.sct/500)continue;if(d>5&&kabut(g,p.x,p.y,q.x,q.y)||halang(p,q))continue;p.lih.set(q,g.t);if(!c&&R()<w.kom/115)for(const s of w.P)if(s!==p&&s.st==="h"&&!s.lih.has(q))s.lih.set(q,g.t-3)}}};
const tembak=(g,w,p,dt)=>{const R=g.R,W=g.W;p.cd-=dt;const sj=SJT[p.w];if(p.cd>0||!sj[3]||p.buta>g.t||p.akt==="revive"||p.akt==="lempar"||w.mb||p.akt==="tolong")return;let b=null,bv=-1e9;for(const[q,t]of p.lih){if(g.t-t>1.6||q.st==="d"||W[q.w_].pos)continue;const d=hyp(q.x-p.x,q.y-p.y);if(d>sj[5]*1.12)continue;let v=-d*.5-q.hp*.22+(q.st==="k"?-22:0)+(w.fk===q?p.tmw*.22:0)+(W[q.w_].i===w.lw?8:0)+(q.lih.has(p)?6:0);if(v>bv)bv=v,b=q}if(!b){p.cd=.2;return}
 const o=W[b.w_],d=hyp(b.x-p.x,b.y-p.y);
 // bersembunyi: tidak membuka tembakan kecuali sudah ketahuan dari dekat atau lawan sudah lemah
 if(w.hemat&&!(g.t-p.kn<5||d<13||b.st==="h"&&b.hp<35&&d<30)){p.cd=.5;return}
 if(p.akt==="obati"&&d>14){p.cd=.4;return}
 if(b.st==="k"&&(w.T&&w.T.n>1&&R()<.3||d>56)){p.cd=.4;return}
 if(g.z<4&&d>10&&b.st==="h"&&!w.hemat){const u=w.sbr*(1.04-w.tk.agr*.03);if(g.t-w.tb>7?R()<u:g.t-p.kn>3&&d>14&&R()<u*.85){p.cd=1.5;return}}
 if(g.t-p.te_>8||p.te_==null){// reaksi awal; menembak dari jauh hanya kalau taktiknya berani atau senjatanya cocok
  if(g.t-w.tb>7&&!b.lih.has(p)&&d>sj[4]*1.15&&R()>.06+w.tk.agr*.07){p.cd=.6;return}p.cd=(b.lih.has(p)?1.15:.8-p.ref/200)*R()*1.3;p.te_=g.t;return}
 p.te_=g.t;p.te=g.t;if(kabut(g,p.x,p.y,b.x,b.y)&&d>5||halang(p,b)){p.cd=.35;p.lih.delete(b);return}
 if(g.t-w.tb>7){if(hidup(w).length===1&&w.P.length>1)w.cl=o.P.filter(q=>q.st!=="d").length}w.tb=g.t;w.lw=b.w_;if(o.lw<0||g.t-o.tb>7)o.lw=w.i;o.tb=Math.max(o.tb,g.t-2);w.fk=b;p.hd=Math.atan2(b.y-p.y,b.x-p.x);if(!b.lih.has(p)&&R()<.5+b.ref/250)b.lih.set(p,g.t);
 p.cd+=Math.max(.5,1/sj[3])*(p.sp&&p.diam?1.25:1);
 const n=Math.max(1,Math.round(sj[3]*Math.max(.5,1/sj[3]))),jr=d<sj[4]?1:cl(1-(d-sj[4])/(sj[5]-sj[4]),.06,1),ak=(d<16?p.cqb*.55+p.aim*.25+p.ref*.2:d>44?p.lrc*.55+p.aim*.25+p.acc*.2:p.aim*.6+p.acc*.4)/100,rcl=n>1&&d>14?.86+.28*p.rcl/100:1,gb=g.t-(b.gr||-9)<.6,gp=g.t-(p.gr||-9)<.6,tt=b.st==="k"?0:tutup(b,p),dh=tinggi(p)-tinggi(b),bb=b.buta>g.t?1.35:1,kg=!b.lih.has(p)?1.18:1;
 const pr=TL.kena*Math.pow(ak+.24,2.6)*(.42+.58*jr)*(1-tt*(1.14-p.acc/330))*(gp?.5+p.mov/330:1)*(gb?1-b.mov/420:1)*rcl*kond(g,w,p)*(.74+.26*p.hp/100)*(.8+w.kom/500)*(.72+.28*p.lt)*(dh>.4?1.12:dh<-.4?.92:1)*bb*kg;let hit=0;for(let i=0;i<n;i++)if(R()<pr)hit++;
 g.tm.push({t:g.t,x0:p.x,y0:p.y,h0:p.sp&&p.diam?p.sp:null,h1:b.sp&&b.diam?b.sp:null,x1:b.x+(R()-.5)*(hit?1:7),y1:b.y+(R()-.5)*(hit?1:7),w:w.i,h:hit,sj:sj[1]});
 if(hit){const kp=R()<.05+p.acc/100*.13;luka(g,b,o,Math.min(sj[1]==="sr"||sj[1]==="sg"?112:72,sj[2]*hit*(kp?1.7:1)),p,w,sj[0])}};
// ---- satu langkah
const TL={kena:.325};
const step=(g,dt)=>{if(g.over)return;pakai(g.mp);const R=g.R;g.t+=dt;g.lk=(g.lk||0)+1;g.tm=g.tm.filter(x=>g.t-x.t<.6);
 if(g.ef.length){for(const e of g.ef)if(e.j==="lempar"&&g.t>=e.u&&!e.x_){e.x_=1;jatuh(g,e)}g.ef=g.ef.filter(e=>g.t<e.u&&!e.x_)}
 if(g.t>75){g.tz+=dt;const n=ZN[g.z+1];if(n){if(!g.fz){if(g.tz>=n[1]){g.fz=1;g.tz=0;g.az={...g.cz};kabar(g,{j:"zona",z:g.z+1});if(g.z===4)seru(g,"zona")}}else{const k=Math.min(1,g.tz/n[2]);g.cz.x=g.az.x+(g.nz.x-g.az.x)*k;g.cz.y=g.az.y+(g.nz.y-g.az.y)*k;g.cz.r=g.az.r+(g.nz.r-g.az.r)*k;if(k>=1){g.z++;g.fz=0;g.tz=0;g.nz=zonaBaru(g)}}}}
 if(g.t>210&&g.z<5&&g.dr.length<g.z+1&&R()<dt*.03){const a=R()*6.283,q=Math.sqrt(R())*g.cz.r*.7,x=g.cz.x+Math.cos(a)*q,y=g.cz.y+Math.sin(a)*q;if(!air(x,y)){g.dr.push({x,y,t:g.t,o:0});kabar(g,{j:"peti"})}}
 if(!g.rz&&g.t>g.rzn&&g.z<4){const a=R()*6.283,q=Math.sqrt(R())*g.cz.r*.8;g.rz={x:g.cz.x+Math.cos(a)*q,y:g.cz.y+Math.sin(a)*q,r:62,t:g.t+28};g.rzn=g.t+150+R()*140;kabar(g,{j:"merah"})}
 if(g.rz){if(g.t>g.rz.t)g.rz=null;else if(R()<dt*1.6){const a=R()*6.283,q=Math.sqrt(R())*g.rz.r,x=g.rz.x+Math.cos(a)*q,y=g.rz.y+Math.sin(a)*q;g.ef.push({j:"ledak",x,y,r:9,t:g.t,u:g.t+.8,bs:1});for(const w of g.W)if(!w.pos&&w.st==="darat")for(const p of w.P)if(p.st!=="d"&&hyp(p.x-x,p.y-y)<8&&p.sp?.j!=="dalam")luka(g,p,w,45+R()*35,null,null,"zona merah")}}
 const A=g.W.filter(w=>!w.pos);
 for(const w of A){
  if(w.st==="pesawat"){if(g.t>=w.lk){w.st="terjun";w.t0=g.t}continue}
  if(w.st==="terjun"){const k=Math.min(1,(g.t-w.t0)/w.trs);w.x=w.x0+(w.dx-w.x0)*k;w.y=w.y0+(w.dy-w.y0)*k;for(const p of w.P){p.x=w.x0+(p.dx-w.x0)*k;p.y=w.y0+(p.dy-w.y0)*k}if(k>=1){w.st="darat";w.md="jarah";w.ket="Menjarah";w.lok=g.t+[38,58,80][w.tk.loot]+R()*24;w.jr=TPT[w.tm][4]/Math.sqrt(1+(g.hot[w.tm]-1)*.4)}continue}
  const h=hidup(w);if(!h.length)continue;let x=0,y=0;for(const p of h)x+=p.x,y+=p.y;w.x=x/h.length;w.y=y/h.length;
  for(const p of w.P)if(p.st!=="d"&&hyp(p.x-g.cz.x,p.y-g.cz.y)>g.cz.r)luka(g,p,w,(g.fz||g.z?ZN[Math.min(g.z+(g.fz?1:0),8)][3]:0)*dt*(1.15-p.sur/100*.3),null,null,"zona");if(w.pos)continue;
  w.nx-=dt;if(w.nx<=0){const ig=w.ig.st==="h"?(w.ig.dec+w.ig.gsn)/2:45;w.nx=(1.8-ig/130)+R()*1.1;putuskan(g,w,A);if(w.pos)continue}
  // titik regu berjalan di jalur
  if(w.jl&&w.jl.length){const jt=w.P.some(p=>p.st==="k"),cp=h.reduce((n,p)=>n+p.mov,0)/h.length,jauh=Math.max(...h.map(p=>hyp(p.x-w.ax,p.y-w.ay))),sb=w.md!=="mundur"&&jt&&g.t-w.tb>3;let v=(w.mb?6.8:(2.3+cp/320)*(w.lari>g.t?1.25:1)*(jauh>24?.25:1))*(sb?0:1)*dt;while(v>0&&w.jl.length){const[a,b]=w.jl[0],d=hyp(a-w.ax,b-w.ay);if(d>.01)w.ar=Math.atan2(b-w.ay,a-w.ax);if(d<=v){w.ax=a;w.ay=b;v-=d;w.jl.shift()}else{w.ax+=(a-w.ax)/d*v;w.ay+=(b-w.ay)/d*v;v=0}}
   if(w.mb){for(const p of w.P)if(p.st!=="d"){const u=w.kv>1&&p.i%2?1:0,e=u?-11:0,s=(p.i>1?-1:1)*.8,x=w.ax+Math.cos(w.ar)*(e+s)-Math.sin(w.ar)*(u?7:0),y=w.ay+Math.sin(w.ar)*(e+s)+Math.cos(w.ar)*(u?7:0);const[a,b]=air(x,y)?[w.ax,w.ay]:[x,y],k=Math.min(1,dt*2.2);p.x+=(a-p.x)*k;p.y+=(b-p.y)*k;p.gr=g.t;p.kv=u;p.sp=null;p.diam=false}
    if(g.t-w.tb<2.5&&h.some(p=>g.t-p.kn<1.5)&&R()<dt*.5){w.mb=0;w.jl=null;w.md="tahan";w.gn=0;w.nx=0}
    if(R()<dt*.5)for(const o of A){if(o===w||o.pos||o.mb||o.st!=="darat")continue;const q=o.P.find(q=>q.st!=="d"&&!(q.sp&&q.diam)&&hyp(q.x-w.ax,q.y-w.ay)<4);if(q&&R()<.5-q.mov/260){luka(g,q,o,75+R()*60,h[0],w,"kendaraan");break}}}
   if(w.jl&&!w.jl.length){w.jl=null;w.mb=0;if(w.md==="mundur"){w.lari=0}w.md="tiba";w.nx=Math.min(w.nx,.3)}}
  for(const p of w.P)if(p.st!=="d"&&!w.pos){orang(g,w,p,dt);if(air(p.x,p.y))tepi(p)}
 }
 for(const w of A){if(w.pos||w.st!=="darat")continue;for(const p of w.P){if(p.st!=="h")continue;if((p.ps-=dt)<=0){p.ps=.55+R()*.35;lihat(g,w,p,A)}if(p.lih.size){tembak(g,w,p,dt);if(p.st==="h"&&!w.pos&&!w.mb&&(g.t-w.tb<8||w.md==="serbu"))serang(g,w,p,dt)}if(w.pos||g.over)break}}
 for(const d of g.dr)if(!d.o){const w=A.find(w=>!w.pos&&w.st==="darat"&&w.P.some(p=>p.st==="h"&&hyp(p.x-d.x,p.y-d.y)<9));if(w){d.o=1;const p=hidup(w).sort((a,b)=>b.lrc-a.lrc)[0];if(p){for(const q of hidup(w)){q.lt=Math.min(1,q.lt+.25);ambil(g,q)}p.w=4;p.up=1}}}
 if(g.t>2100){const s=A.filter(w=>!w.pos).sort((a,b)=>kuat(a)-kuat(b));for(const w of s.slice(0,-1))habis(g,w)}};
const skor=w=>(POIN[w.pos-1]||0)+w.kill,
 rapor=(p,w)=>Math.round(cl(4.2+p.k*.7+p.dm/300+p.as*.3+p.rvv*.3+p.sv/1000*.9+(16-w.pos)*.07,3,10)*10)/10,
 bersih=p=>{const{lih,kena,oleh,sp,tj,dr,vis,g:_,...q}=p;return q},
 hasil=g=>g.W.map(w=>({i:w.i,n:w.n,me:w.me,pos:w.pos,kill:w.kill,pp:POIN[w.pos-1]||0,poin:skor(w),dm:Math.round(w.P.reduce((n,p)=>n+p.dm,0)),kc:w.P.reduce((n,p)=>n+p.kc,0),as:w.P.reduce((n,p)=>n+p.as,0),rv:w.P.reduce((n,p)=>n+p.rvv,0),sv:Math.round(w.th||g.t),P:w.P.map(p=>({...bersih(p),rt:rapor(p,w)}))})).sort((a,b)=>a.pos-b.pos);
const LK=.25,main=(T,seed,mp)=>{const g=create(T,seed,mp);for(let i=0;i<9000&&!g.over;i++)step(g,LK);return g};
// hasil cepat untuk lobi yang tidak ditonton: sebaran posisi dan kill meniru hasil mesin penuh (diukur dari 420 match)
const KPS=[11.5,7.4,6.3,5.3,4.5,4.15,3.5,3.05,2.35,2.15,1.82,1.52,1.37,1.05,.83,.48],kilat=(k,seed)=>{const R=acak(seed),m=k.reduce((a,b)=>a+b,0)/k.length;return k.map((o,i)=>[o*.052-Math.log(-Math.log(R()*.9998+.0001)),i,o]).sort((a,b)=>b[0]-a[0]).map(([,i,o],j)=>{const u=KPS[j]*Math.exp((o-m)*.016),v=u*(1+(R()+R()+R()-1.5)*(.62+j*.045));return{i,pos:j+1,kill:Math.max(0,Math.round(v)),pp:POIN[j]||0,get poin(){return this.pp+this.kill}}})};
const saranT=P0=>{const P=P0.map(lengkap);return GAYA.map(k=>[P.reduce((n,p)=>n+rt(p,TKA[k])-rt(p,SENI),0)/P.length+(k==="seimbang"?1:0),k]).sort((a,b)=>b[0]-a[0])};
return{tpt:k=>(PLU[k]||PLU.sawit).t,URUT,PLU,nama:k=>PLU[k]?.n||"",TL,LDG,SJT,ZN,POIN,GAYA,TAK,TKA,KEL,ROLE,SENI,LK,rt,lengkap,nilai,saranT,kilat,create,step,hasil,skor,main,air,lind,jalur,L,hidup,objek:k=>(PLU[k]||PLU.sawit).o}})();
if(typeof module!=="undefined")module.exports=BR;
