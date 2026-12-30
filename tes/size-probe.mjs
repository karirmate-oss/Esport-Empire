import {initLive,advanceLive,liveView} from "../server/online-live.js";
for(const [d,n] of [["m",8],["b",16]]){
const s=initLive({id:"test",jenis:"cup",divisi:d,ronde:3,seed:6135,peta:d==="m"?"arena":"rotasi",engineVersion:2},Array.from({length:n},(_,i)=>({akun:i+1,peserta:"u:"+(i+1),profil:JSON.stringify({nama:"Club "+i,divisi:{[d]:Array.from({length:d==="m"?5:4},(_,j)=>({nama:"Player "+j,ovr:65,role:j}))}})})),0);
let max=0,view=0,slow=0,i=0;for(;i<2000&&!s.done;i++){let t=performance.now();advanceLive(s,s.deadline,1);slow=Math.max(slow,performance.now()-t);max=Math.max(max,Buffer.byteLength(JSON.stringify(s)));if(i%10===0)view=Math.max(view,Buffer.byteLength(JSON.stringify(liveView(s,1,s.deadline-1))))}
console.log(d,n,i,s.done,{max,view,slow});
}
