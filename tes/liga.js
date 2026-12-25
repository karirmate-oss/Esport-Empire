// format kompetisi: liga dan grup dulu, gugur hanya di playoff. pakai: node tes/liga.js
const C=require('../game/comp.js'),R=Math.random;let gagal=0;
for(const id of['micc','mdl','mpl','mct','wc','ni','ai','we','msc','m']){const d=C.DEF[id];let min=99,max=0,lolos=0,pj=0,N=400;
 for(let z=0;z<N;z++){const c=C.make(id,Array.from({length:d.N},(_,i)=>({n:'T'+i,o:50+R()*10})));let n=0,k0=0,q;while(q=C.cur(c)){if(c.st===0)k0++;n++;const w=R()<.5,b=(q.bo+1)/2;C.play(c,w?[b,0]:[0,b])}
  const t=c.old[0].tb;if(t.some(x=>x.w+x.l!==k0)||d.st[0].k!=='rr'||!c.end||c.end.ch==null||c.end.ru==null||c.end.ch===c.end.ru)gagal++;
  if(d.st[0].gr&&c.old[1]?.k==='se'){const L=c.old[1].ms.filter(m=>m.r===0);if(L.some(m=>t.find(x=>x.t===C.ref(c.old[1],m.a)).g===t.find(x=>x.t===C.ref(c.old[1],m.b)).g))gagal++}
  min=Math.min(min,n);max=Math.max(max,n);lolos+=n>k0;pj=k0}
 console.log(id.padEnd(5),'match liga/grup',pj,'total',min+'-'+max,'lolos playoff',Math.round(lolos/N*100)+'%')}
console.log('gagal',gagal);process.exit(gagal?1:0)
