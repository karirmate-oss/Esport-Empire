// keseimbangan mesin battle royale. pakai: node tes/br.js <jumlah game>
const B=require('../game/br.js'),n=+process.argv[2]||60,R=Math.random,pl=o=>['igl','frag','sup','sct'].map((rl,i)=>({n:'P'+i,rl,...Object.fromEntries(B.SENI.map(k=>[k,Math.max(20,Math.min(97,o+(R()-.5)*8))]))}));
const tim=(o,g)=>({pl:pl(o),gaya:g});let W={},P={},K={},dur=0,t0=Date.now(),Z=Array(9).fill(0),gt=0,top={},buruk=0,kl=0;
for(let i=0;i<n;i++){const T=Array.from({length:16},(_,j)=>({n:'T'+j,...tim(50+j*1.6)}));const g=B.main(T,i*7919+3);dur+=g.t;const H=B.hasil(g);if(H.some((h,k)=>h.pos!==k+1))buruk++;for(const h of H){(P[h.i]??=[]).push(h.poin);W[h.i]=(W[h.i]||0)+(h.pos===1);kl+=h.kill;const q=g.W[h.i].gaya;(K[q]??=[]).push(h.poin);}
 g.W.forEach(w=>{if(w.th<180)gt++})}
const r=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1);
console.log('durasi',(dur/n/60).toFixed(1),'menit, kill per game',(kl/n).toFixed(1),', gugur sebelum menit 3:',(gt/n).toFixed(1),'regu, urutan rusak',buruk,', waktu',((Date.now()-t0)/n).toFixed(0),'ms per game');
console.log('poin rata-rata OVR 50..74:',Object.keys(P).map(k=>r(P[k])).join(' '));console.log('menang %:',Object.keys(P).map(k=>Math.round((W[k]||0)/n*100)).join(' '));console.log('gaya:',Object.entries(K).map(([k,v])=>k+' '+r(v)).join(', '));
