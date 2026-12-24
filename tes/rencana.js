// Uji keadilan rencana main: tim setara, satu tim memakai rencana, satu Seimbang. Hasil harus dekat 50%.
const S=require('../game/sys.js'),M=require('../game/sim.js');const [,,k,n='200',sd='7']=process.argv;let q=+sd;const R=()=>{q=(q*16807)%2147483647;return q/2147483647},ri=(a,b)=>a+Math.floor(R()*(b-a+1));
const T=u=>{const pl=S.RL.map((_,r)=>({n:'p',role:r,mek:54,mak:54,lan:54,tf:54,kon:60,sta:80,mor:70,age:21,tr:Object.keys(S.TR)[ri(0,4)],ms:{}})),hs=pl.map((p,r)=>{let h;do h=S.HR[ri(0,S.HR.length-1)];while(u.has(h)||S.H[h].role!==r);u.add(h);p.ms[h]=70;return h});return{pl,hs,chem:60,coach:{tak:50}}};
let w=0;for(let i=0;i<+n;i++){const u=new Set,A=T(u),B=T(u),e=S.evaluate(A,B),f=S.evaluate(B,A),s=i%2,U=s?[e.b.U,e.a.U]:[e.a.U,e.b.U],g=M.create(U,ri(1,1e9));g.pl=s?['seimbang',k]:[k,'seimbang'];while(g.over<0&&g.t<2400)M.step(g,.1);w+=g.over===s;w-=e.p}
console.log(k,'selisih dari harapan',(w/+n*100).toFixed(1)+'%');
