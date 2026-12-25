// turret: kerusakan tanpa minion harus nol, seberapa sakit serangannya, dan berapa lama bertahan. pakai: node tes/turret.js jumlah
const S=require('../game/sys.js'),M=require(process.env.SIM||'../game/sim.js');if(process.env.TL)Object.assign(M.TL,JSON.parse(process.env.TL));let q=11;const R=()=>{q=(q*16807)%2147483647;return q/2147483647},ri=(a,b)=>a+Math.floor(R()*(b-a+1));
const ro=S.RL.map((_,r)=>S.HR.filter(h=>S.H[h].role===r)),T=u=>{const pl=S.RL.map((_,r)=>({n:'p',role:r,mek:60,mak:60,lan:60,tf:60,kon:60,sta:80,mor:70,age:21,tr:'tenang',ms:{}})),hs=pl.map((p,r)=>{let h;do h=ro[r][ri(0,ro[r].length-1)];while(u.has(h));u.add(h);p.ms[h]=70;return h});return{pl,hs,chem:60,coach:{tak:50}}};
const D=(a,b,x,y)=>Math.hypot(a-x,b-y);let tm=0,adaM=0,mati=0,kill=0,dur=0,jt=[[],[],[]],n=+process.argv[2]||60,un=0;
for(let i=0;i<n;i++){const u=new Set,A=T(u),B=T(u),e=S.evaluate(A,B),g=M.create([e.a.U,e.b.U],ri(1,1e9));g.ct=[50,50];
 while(g.over<0&&g.t<2700){const h0=g.T.map(t=>t.hp),d0=g.H.map(h=>h.d),near=g.T.map(t=>g.W.some(w=>w.s!==t.s&&w.x!=null&&D(w.x,w.y,t.x,t.y)<9.6)),ht=g.T.map(t=>t.hit);M.step(g,.1);
  g.T.forEach((t,j)=>{const d=h0[j]-t.hp;if(!t.base){near[j]?adaM+=d:tm+=d;if(h0[j]>0&&t.hp<=0)jt[t.k].push(g.t/60)}});g.H.forEach((h,j)=>{if(h.d>d0[j]){kill++;if(g.T.some((t,k)=>ht[k]===h||t.hit===h))mati++}})}
 dur+=g.t;if(g.over<0)un++}
const av=a=>a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1):'-';
console.log(`durasi ${(dur/n/60).toFixed(1)} mnt, tak selesai ${un} | damage ke turret: dengan minion ${Math.round(adaM/n)}, tanpa minion ${Math.round(tm/n)} per match | gugur saat dipukul turret ${(mati/n).toFixed(1)} dari ${(kill/n).toFixed(1)} per match | turret luar jatuh menit ${av(jt[2])} (${(jt[2].length/n).toFixed(1)}), tengah ${av(jt[1])} (${(jt[1].length/n).toFixed(1)}), dalam ${av(jt[0])} (${(jt[0].length/n).toFixed(1)})`)
