// Uji notifikasi kill dari pertandingan simulasi sungguhan. pakai: node kill.js jumlah [sim lama untuk dibandingkan]
const S=require('../game/sys.js'),M=require('../game/sim.js'),L=process.argv[3]?require(require('path').resolve(process.argv[3])):null;let q=99;const R=()=>{q=(q*16807)%2147483647;return q/2147483647},ri=(a,b)=>a+Math.floor(R()*(b-a+1));
const T=u=>{const pl=S.RL.map((_,r)=>({n:'p',role:r,mek:54,mak:54,lan:54,tf:54,kon:60,sta:80,mor:70,age:21,tr:'tenang',ms:{}})),hs=pl.map((p,r)=>{let h;do h=S.HR[ri(0,121)];while(u.has(h)||S.H[h].role!==r);u.add(h);p.ms[h]=70;return h});return{pl,hs,chem:60,coach:{tak:50}}};
const C={},ok=(c,m)=>{if(!c)throw Error(m)};let beda=0,gd=0,n=+process.argv[2],kl=0,tr=0;
for(let i=0;i<n;i++){const u=new Set,A=T(u),B=T(u),e=S.evaluate(A,B),U=[e.a.U,e.b.U],sd=ri(1,1e9),g=M.create(U,sd);while(g.over<0&&g.t<2400)M.step(g,.1);gd+=g.t;
  if(L){const f=L.create(U,sd);while(f.over<0&&f.t<2400)L.step(f,.1);if(f.over!==g.over||f.t!==g.t||f.kills+''!==g.kills+''||f.H.some((h,j)=>h.gold!==g.H[j].gold))beda++}
  // hitung ulang secara terpisah dari urutan kejadian
  const st=Array(10).fill(0),la=Array(10).fill(-99),mu=Array(10).fill(0);let first=0;const K=g.ev.filter(e=>e.kn&&!e.obj),O=g.ev.filter(e=>e.obj);
  ok(K.length===g.kills[0]+g.kills[1],'jumlah kill');ok(O.filter(o=>o.obj==='turtle').length===g.turtle[0]+g.turtle[1]&&O.filter(o=>o.obj==='lord').length===g.lord[0]+g.lord[1],'objektif');
  O.forEach(o=>ok(g.H[o.k].s===o.s,'last hit sisi'));const D=Array(10).fill(0),KK=Array(10).fill(0);
  for(const e of g.ev){if(e.txt?.includes('gugur oleh turret')){const h=g.H.findIndex(h=>e.txt.startsWith(h.hero+' '));st[h]=0;D[h]++;tr++;continue}if(!e.kn||e.obj)continue;kl++;
    ok(g.H[e.k].s===e.s&&g.H[e.v].s===1-e.s,'sisi');ok(e.txt===`${g.H[e.k].hero} mengalahkan ${g.H[e.v].hero}`,'nama');KK[e.k]++;D[e.v]++;
    mu[e.k]=e.t-la[e.k]<=10?mu[e.k]+1:1;la[e.k]=e.t;st[e.k]++;const p=st[e.v];ok(e.multi===mu[e.k]&&e.streak===st[e.k]&&e.putus===p,'hitungan');
    const w=!first?'first':mu[e.k]>=5?'savage':mu[e.k]===4?'maniac':mu[e.k]===3?'triple':p>=3?'shutdown':mu[e.k]===2?'double':0;if(w)ok(e.kn===w,'prioritas '+w+' '+e.kn);else ok(e.kn==='slain'||st[e.k]>={spree:3,mega:5,unstoppable:7}[e.kn],'streak');first=1;st[e.v]=0}
  g.H.forEach((h,j)=>ok(h.k===KK[j]&&h.d===D[j],'KDA'));
  for(const e of g.ev)if(e.kn){(C[e.kn]??=[0,0])[e.s]++}}
console.log(n,'pertandingan, rata2',(gd/n/60).toFixed(1),'menit, kill',(kl/n).toFixed(1),', tumbang turret',tr);console.table(Object.fromEntries(Object.entries(C).map(([k,v])=>[k,{biru:v[0],merah:v[1]}])));if(L)console.log('hasil berbeda dari engine lama:',beda);console.log('semua pemeriksaan lolos');
