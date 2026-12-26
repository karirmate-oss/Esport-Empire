// Ukuran cara main tim: level, hutan, berpencar atau berkumpul, culik, inisiasi, pengaruh instruksi. pakai: node tes/makro.js <jumlah> [instruksi tim biru]
const S=require('../game/sys.js'),M=require(process.env.SIM||'../game/sim.js');let q=11;const R=()=>{q=(q*16807)%2147483647;return q/2147483647},ri=(a,b)=>a+Math.floor(R()*(b-a+1)),D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const ro=S.RL.map((_,r)=>S.HR.filter(h=>S.H[h].role===r)),T=u=>{const pl=S.RL.map((_,r)=>({n:'p',role:r,mek:60,mak:60,lan:60,tf:60,kon:60,sta:80,mor:70,age:21,tr:'tenang',ms:{}})),hs=pl.map((p,r)=>{let h;do h=ro[r][ri(0,ro[r].length-1)];while(u.has(h));u.add(h);p.ms[h]=70;return h});return{pl,hs,chem:60,coach:{tak:50}}};
const n=+process.argv[2]||60,O=process.argv[3];let dur=0,k=0,un=0,win=0,cul=0,lv=[0,0,0,0],lc=[0,0,0,0],br=[[0,0,0],[0,0,0],[0,0,0]],jg=[0,0],camp=0,buf=0,ini=0,nk=0,hs={},gm=0,td=0,first=0,rol=[0,0,0,0,0],gold=[0,0,0,0,0];
for(let i=0;i<n;i++){const u=new Set,A=T(u),B=T(u),e=S.evaluate(A,B),g=M.create([e.a.U,e.b.U],ri(1,1e9));g.ct=[50,50];let kk=0,nt=0;const d0=g.H.map(()=>0);
 while(g.over<0&&g.t<2700){if(O&&M.perintah&&g.t>nt&&g.t>60){{const N=Object.entries(M.nilaiO(g,0)).sort((a,b)=>b[1]-a[1]);const k=O==='tepat'?N[0][0]:O==='salah'?N.at(-1)[0]:O;M.perintah(g,0,k);nt=O==='tepat'||O==='salah'?g.t+M.PRT[k]+6:g.t+50}}M.step(g,.1);
  g.H.forEach((h,j)=>{if(h.d>d0[j]){d0[j]=h.d;k++;const P=g.H.filter(o=>o.s!==h.s&&g.t-(h.by2&&0||(o.by2?.[h.i]??-99))<8).length,al=g.H.filter(o=>o.s===h.s&&o!==h&&!o.dead&&D(o,h)<15).length;if(!al&&P>1)cul++}});
  if(++kk%10===0){for(const s of[0,1]){const L=g.H.filter(h=>h.s===s&&!h.dead);if(L.length<4)continue;let mx=0;for(const a of L)mx=Math.max(mx,L.filter(b=>D(a,b)<13).length);const f=g.t<420?0:g.t<840?1:2;br[f][mx>=4?0:mx===3?1:2]++;const J=g.H[s*5+1];if(!J.dead&&g.t<600){jg[1]++;if(J.mode==='farm')jg[0]++}}[2,4,8,12].forEach((v,z)=>g.H.forEach(h=>{const y='l'+v;if(!h[y]&&h.lv>=v){h[y]=1;lv[z]+=g.t;lc[z]++}}))}}
 g.H.forEach(h=>{rol[h.i]+=h.k+h.a;gold[h.i]+=h.gold});dur+=g.t;if(g.over<0)un++;win+=(g.over===0)-e.p;camp+=g.nc||0;buf+=g.nb||0;ini+=g.ni||0;nk+=g.nk||0;for(const h of g.hs[0])if(h.prt){const z=hs[h.k]??=[0,0,0];z[h.ok+1]++}}
const p=a=>{const t=a[0]+a[1]+a[2]||1;return a.map(x=>Math.round(x/t*100)+'%').join('/')};
console.log(`durasi ${(dur/n/60).toFixed(1)} mnt, tak selesai ${un}, gugur ${(k/n).toFixed(1)} per match, ${(cul/k*100).toFixed(0)}% karena diculik saat sendirian`);
console.log('level 2/4/8/12 rata-rata detik',lv.map((x,i)=>Math.round(x/lc[i])).join(' / '));
console.log('berkumpul 4+ / bertiga / berpencar: awal',p(br[0]),' tengah',p(br[1]),' akhir',p(br[2]));
console.log(`jungler di hutan sebelum menit 10: ${(jg[0]/jg[1]*100).toFixed(0)}%, monster diambil ${(camp/n).toFixed(1)}, buff ${(buf/n).toFixed(1)}, inisiasi roam ${(ini/n).toFixed(1)}`);
console.log('kill+assist per role',rol.map(x=>(x/n/2).toFixed(1)).join(' '),' gold',gold.map(x=>Math.round(x/n/2)).join(' '),' selisih menang dari harapan',(win/n*100).toFixed(1)+'%');
if(nk)console.log("culik berhasil",(nk/n).toFixed(1),"per match | instruksi tim biru (gagal/biasa/berhasil)",JSON.stringify(hs));
