// Kekuatan Lord, pertahanan, dan peluang membalik keadaan. pakai: node tes/lord.js jumlah [benih] [selisih atribut]
const S=require('../game/sys.js'),M=require('../game/sim.js');if(process.env.TL)Object.assign(M.TL,JSON.parse(process.env.TL));let q=+process.argv[3]||7;const df=+process.argv[4]||0;const R=()=>{q=(q*16807)%2147483647;return q/2147483647},ri=(a,b)=>a+Math.floor(R()*(b-a+1));
const ro=S.RL.map((_,r)=>S.HR.filter(h=>S.H[h].role===r)),T=(u,v)=>{const pl=S.RL.map((_,r)=>({n:'p',role:r,mek:v,mak:v,lan:v,tf:v,kon:60,sta:80,mor:70,age:21,tr:'tenang',ms:{}})),hs=pl.map((p,r)=>{let h;do h=ro[r][ri(0,ro[r].length-1)];while(u.has(h));u.add(h);p.ms[h]=70;return h});return{pl,hs,chem:60,coach:{tak:50}}};
const X={n:0,dur:0,W:0,p:0,lord:0,L1:0,L1w:0,tw:0,hb:0,end:0,sel:{},tj:0,def:0,dn:0,kill:0,un:0,lm:0},rt=[];
for(let i=0;i<+process.argv[2];i++){const u=new Set,A=T(u,54+df),B=T(u,54),e=S.evaluate(A,B),g=M.create([e.a.U,e.b.U],ri(1,1e9));g.ct=[50,50];g.tac=[ri(0,2),ri(0,2)];let G={},l0=[0,0],act=[],L1=-1,mx=[0,0];
 while(g.over<0&&g.t<2700){M.step(g,.1);const d=M.total(g,0)-M.total(g,1),t=M.total(g,0)+M.total(g,1);for(const s of[0,1])mx[s]=Math.max(mx[s],(s?-d:d)/t*2);for(const m of[480,600,720,900])if(!G[m]&&g.t>=m)G[m]=d>0?1:-1,G[m+'x']=Math.abs(d)/(t/2);
  for(const s of[0,1])if(g.lord[s]>l0[s]){l0[s]=g.lord[s];if(L1<0)L1=s;X.lord++;act.push({s,t:g.t,k:g.T.filter(t=>t.s!==s&&t.hp<=0).length})}
  act=act.filter(a=>{if(g.t-a.t<75&&g.over<0)return 1;const k=g.T.filter(t=>t.s!==a.s&&t.hp<=0).length-a.k;X.tw+=k;if(!k)X.def++;if(g.over===a.s)X.end++;X.dn++;return 0})}
 for(const a of act){const k=g.T.filter(t=>t.s!==a.s&&t.hp<=0).length-a.k;X.tw+=k;if(!k)X.def++;if(g.over===a.s)X.end++;X.dn++}
 const w=g.over===0?1:-1;X.n++;X.dur+=g.t;rt.push(g.t);if(g.over<0)X.un++;X.W+=w>0;X.p+=e.p;X.kill+=g.kills[0]+g.kills[1];if(L1>=0){X.L1++;X.L1w+=(L1===0)===(w>0)}for(const m of[480,600,720,900])if(G[m]){const z=X.sel[m]??=[0,0,0];z[0]++;z[1]+=G[m]===w;z[2]+=G[m+'x']}
 X.lm+=mx[w>0?1:0]>.1}
rt.sort((a,b)=>a-b);const f=(a,b)=>Math.round(a/b*1000)/10;
console.log(`match ${X.n}, menang tim A ${f(X.W,X.n)}% (perkiraan ${f(X.p,X.n)}%), durasi rata ${(X.dur/X.n/60).toFixed(1)} mnt [${[.05,.5,.95].map(k=>(rt[Math.floor(rt.length*k)]/60).toFixed(1))}], tak selesai ${X.un}, kill ${(X.kill/X.n).toFixed(1)}`);
console.log(`Lord ${(X.lord/X.n).toFixed(2)} per match; perebut Lord pertama menang ${f(X.L1w,X.L1)}%; tiap Lord: ${(X.tw/X.dn).toFixed(2)} turret, langsung menang ${f(X.end,X.dn)}%, tertahan tanpa turret ${f(X.def,X.dn)}%`);
console.log('unggul gold lalu menang:',Object.entries(X.sel).map(([m,z])=>`menit ${m/60} ${f(z[1],z[0])}% (selisih ${f(z[2],z[0])}%, ${z[0]} match)`).join('; '),`| menang setelah sempat tertinggal >10%: ${f(X.lm,X.n)}%`);
