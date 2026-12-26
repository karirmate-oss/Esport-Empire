// Rotasi dibanding turnamen asli: waktu diam, tower tanpa minion, objektif, durasi, posisi tiap role. pakai: node tes/rotasi.js <jumlah>
const S=require('../game/sys.js'),M=require(process.env.SIM||'../game/sim.js');if(process.env.TL)Object.assign(M.TL,JSON.parse(process.env.TL));let q=+process.argv[3]||11;const R=()=>{q=(q*16807)%2147483647;return q/2147483647},ri=(a,b)=>a+Math.floor(R()*(b-a+1)),D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const ro=S.RL.map((_,r)=>S.HR.filter(h=>S.H[h].role===r)),T=u=>{const pl=S.RL.map((_,r)=>({n:'p',role:r,mek:60,mak:60,lan:60,tf:60,kon:60,sta:80,mor:70,age:21,tr:'tenang',ms:{}})),hs=pl.map((p,r)=>{let h;do h=ro[r][ri(0,ro[r].length-1)];while(u.has(h));u.add(h);p.ms[h]=70;return h});return{pl,hs,chem:60,coach:{tak:50}}};
const N=+process.argv[2]||40,RL=['EXP','Jungle','Mid','Gold','Roam'],dm=[0,0,0,0,0],hd=[0,0,0,0,0],kt={},tn=[0,0,0,0,0],mt=[0,0,0,0,0],l4=[0,0],hadir=[[],[]],A={dur:[],k:0,tu:0,lo:0,tw:0,un:0,l1:[]},dg=[];
for(let i=0;i<N;i++){const u=new Set,e=S.evaluate(T(u),T(u)),g=M.create([e.a.U,e.b.U],ri(1,1e9));g.ct=[50,50];const P=g.H.map(h=>({x:h.x,y:h.y,t:0,d:0,l:0}));let ob=null,L0=0,k=0;
 while(g.over<0&&g.t<2700){const ht=g.T.map(t=>t.hit),cv=g.T.map(t=>g.W.some(w=>w.s!==t.s&&w.x!=null&&D(w,t)<10));M.step(g,.1);
  if(g.obj&&g.obj!==ob&&!g.obj.lord&&g.t<480){for(const s of[0,1])hadir[g.t<200?0:1].push(g.H.filter(h=>h.s===s&&!h.dead&&D(h,g.obj)<20).length)}ob=g.obj;
  if(g.lord[0]+g.lord[1]&&!L0)L0=g.t;
  g.H.forEach((h,j)=>{const p=P[j];if(h.d>p.d){p.d=h.d;mt[h.i]++;if(g.T.some((t,z)=>!t.base&&ht[z]===h&&!cv[z]))tn[h.i]++}if(h.i===1&&!p.l&&h.lv>=4){p.l=1;l4[0]+=g.t;l4[1]++}});
  if(++k%10===0)g.H.forEach((h,j)=>{const p=P[j];if(h.dead){p.t=0;return}hd[h.i]++;const w=D(h,p)<.35&&!h.tg&&!(h.rec>0)&&D(h,{x:h.s?91:9,y:h.s?9:91})>8;p.t=w?p.t+1:0;if(p.t>=3&&g.t>20){dm[h.i]++;const z=RL[h.i]+' '+h.ket;kt[z]=(kt[z]||0)+1}p.x=h.x;p.y=h.y})}
 A.dur.push(g.t/60);if(g.over<0)A.un++;A.k+=g.kills[0]+g.kills[1];A.tu+=g.turtle[0]+g.turtle[1];A.lo+=g.lord[0]+g.lord[1];A.tw+=g.T.filter(t=>!t.base&&t.hp<=0).length;if(L0)A.l1.push(L0/60)}
const f=x=>(x/N).toFixed(1),av=a=>(a.reduce((x,y)=>x+y,0)/(a.length||1)).toFixed(1);A.dur.sort((a,b)=>a-b);
console.log(`durasi ${av(A.dur)} (${A.dur[N/10|0].toFixed(0)}-${A.dur[N*.9|0].toFixed(0)}) | kill ${f(A.k)} turtle ${f(A.tu)} lord ${f(A.lo)} turret ${f(A.tw)} | tak selesai ${A.un}, Lord pertama menit ${av(A.l1)}`);
console.log('diam 3+ detik tanpa sebab, % waktu hidup:',RL.map((r,i)=>r+' '+(dm[i]/hd[i]*100).toFixed(1)).join(', '),'|',Object.entries(kt).sort((a,b)=>b[1]-a[1]).slice(0,7).map(([k,v])=>k+' '+f(v)).join(', '));
console.log('gugur dipukul turret tanpa minion per match:',RL.map((r,i)=>r+' '+(tn[i]/N).toFixed(2)+' dari '+f(mt[i])).join(', '));
console.log('jungler level 4 detik',(l4[0]/l4[1]).toFixed(0),'| hadir di Turtle pertama',av(hadir[0]),'berikutnya',av(hadir[1]));
