// Replay is a local read-only reconstruction of an already completed server match.
// It never posts points or commands and receives a seed only after the event closes.
const NetworkReplay=(()=>{
 const copy=(src,seen=new Map())=>{
  if(typeof src==="function")return undefined;
  if(src===null||typeof src!=="object")return src;
  if(seen.has(src))return seen.get(src);
  const out=Array.isArray(src)?new Array(src.length):src instanceof Map?new Map():src instanceof Set?new Set():{};
  seen.set(src,out);
  if(src instanceof Map)for(const [k,v] of src)out.set(copy(k,seen),copy(v,seen));
  else if(src instanceof Set)for(const v of src)out.add(copy(v,seen));
  else for(const k of Object.keys(src))Object.defineProperty(out,k,{value:copy(src[k],seen),enumerable:true,writable:true,configurable:true});
  return out;
 };
 function create(record,engines={Sim,Sys,BR}){
  const {Sim,Sys,BR}=engines,c=structuredClone(record.config),m=record.kind==="m";
  let g;
  if(m){const ev=Sys.evaluate(...c.teams);g=Sim.create([ev.a.U,ev.b.U].map((u,i)=>u.map((p,j)=>({...p,id:Sys.HR.indexOf(c.teams[i].hs[j])}))),c.seed);
   g.recallRules=c.recallRules===2?2:1;g.tac=[1,1];g.tanya=0;g.ct=c.teams.map(t=>t.coach?.tak??45);g.tanyaSides=c.tanyaSides||[true,true];
  }else g=BR.create(c.teams,c.seed,c.map);
  let step=0,at=0;
  const cmds=record.commands;
  function go(n){
   const end=Math.min(record.steps,step+n);
   while(step<end){
    while(at<cmds.length&&cmds[at].step===step){
     const {side,value}=cmds[at++], [t,i,k]=value.split(":");
     if(m){if(t==="tactic")g.tac[side]=+i;else if(t==="team")Sim.perintah(g,side,i,"kamu");else if(t==="player")Sim.suruh(g,side*5+Number(i),k);else if(t==="decision")Sim.putus(g,side,i)}
     else BR.perintah(g,g.W[side],value);
    }
    if(m)Sim.step(g,.1);else BR.step(g,BR.LK);
    step++;
   }
  }
  return {go,view:()=>copy(g),state:()=>g,done:()=>step===record.steps,step:()=>step};
 }
 return {create};
})();
if(typeof module!=="undefined")module.exports=NetworkReplay;
