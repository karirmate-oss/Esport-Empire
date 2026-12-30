import {test} from "node:test";
import assert from "node:assert/strict";
import Sim from "../game/sim.js";
import Sys from "../game/sys.js";
import BR from "../game/br.js";

const mobaTeams=()=>[0,1].map(s=>Array.from({length:5},(_,i)=>{
 const h=Sys.HR.filter(n=>Sys.H[n].role===i)[s];const p=Sys.H[h];
 return {name:"M"+s+"-"+i,hero:h,id:Sys.HR.indexOf(h),sk:1,hm:Sys.CL[p.kls][0],dm:Sys.CL[p.kls][1],kls:p.kls,vs:p.vs,ult:p.ult,cv:p.cv};
}));
const royaleTeams=n=>Array.from({length:n},(_,i)=>({n:"T"+i,gaya:"seimbang",kom:65,pl:Array.from({length:4},(_,j)=>({n:"P"+i+"-"+j,id:i*4+j,rl:["igl","frag","sup","sct"][j],pf:85,aim:65,gs:65,clo:65,utl:65,kon:65}))}));
const step=(engine,g,dt,count,ended)=>{for(let i=0;i<count&&!ended(g);i++)engine.step(g,dt);return g};
const codec=async()=>{ const m=await import("../server/engine-checkpoint.mjs").catch(()=>null);assert.ok(m,"engine checkpoint adapter must exist");return m;};
test("MOBA: a server checkpoint restores hero targeting and RNG without changing the offline engine outcome",{timeout:30000},async()=>{
 const c=await codec(),original=Sim.create(mobaTeams(),71233);
 step(Sim,original,.1,3000,g=>g.over>=0);
 const serialized=c.saveEngine("m",original);
 const restored=c.loadEngine("m",serialized);
 assert.equal(restored.t,original.t);
 assert.notEqual(restored.H[0],original.H[0]);
 assert.equal(c.saveEngine("m",restored),serialized);
 step(Sim,original,.1,2400,g=>g.over>=0);
 step(Sim,restored,.1,2400,g=>g.over>=0);
 assert.equal(c.saveEngine("m",restored),c.saveEngine("m",original));
 assert.ok(original.H.every(h=>Number.isFinite(h.hp)));
});
test("Royale: checkpoint preserves shared squad/player references, Set visibility and RNG",{timeout:30000},async()=>{
 const c=await codec(),original=BR.create(royaleTeams(16),71233,"sawit");
 step(BR,original,.25,1800,g=>!!g.over);
 const serialized=c.saveEngine("b",original),restored=c.loadEngine("b",serialized);
 assert.equal(restored.W[0].ig,restored.W[0].P.find(p=>p===restored.W[0].ig));
 assert.notEqual(original.W[0].P[0],restored.W[0].P[0]);
 assert.equal(c.saveEngine("b",restored),serialized);
 step(BR,original,.25,1200,g=>!!g.over);step(BR,restored,.25,1200,g=>!!g.over);
 assert.equal(c.saveEngine("b",restored),c.saveEngine("b",original));
 assert.ok(original.W.every(w=>w.P.every(p=>Number.isFinite(p.hp))));
});
