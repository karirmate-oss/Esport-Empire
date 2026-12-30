import {test} from "node:test";
import assert from "node:assert/strict";
import Sys from "../game/sys.js";
import Sim from "../game/sim.js";
import BR from "../game/br.js";
const moba=()=>[0,1].map(s=>({pl:Array.from({length:5},(_,r)=>({n:"M"+s+"-"+r,role:r,mek:65,mak:65,lan:65,tf:65,sta:100,mor:75,age:22,kon:65,fr:72})),hs:Array.from({length:5},(_,r)=>Sys.HR.filter(h=>Sys.H[h].role===r)[s]),chem:65,coach:{tak:65,draft:65},alat:50}));
const royale=()=>Array.from({length:16},(_,i)=>({n:"T"+i,kom:65,gaya:"seimbang",pl:Array.from({length:4},(_,r)=>({n:"P"+i+"-"+r,id:i*4+r,rl:["igl","frag","sup","sct"][r],pf:85,aim:65,gs:65,clo:65,utl:65,kon:65}))}));
const runner=async()=>{const m=await import("../server/engine-runner.mjs").catch(()=>null);assert.ok(m,"offline engine runner must exist");return m};
test("MOBA authoritative runner uses actual offline engine to produce game winner and MVP, including reconnection",{timeout:60000},async()=>{
 const r=await runner(),T=moba(),e=Sys.evaluate(...T),units=[e.a.U,e.b.U].map((u,i)=>u.map((p,j)=>({...p,id:Sys.HR.indexOf(T[i].hs[j])})));
 const expected=Sim.create(units,12345);expected.tac=[1,1];expected.tanya=0;expected.ct=[65,65];
 let state=r.startMatch("m",{teams:T,seed:12345});
 let checkpoint=r.saveMatch("m",state),got;
 for(let i=0;i<250&&!r.isComplete("m",state);i++){
  got=r.restoreMatch("m",checkpoint);
  r.advanceMatch("m",got,200);
  for(let j=0;j<200&&expected.over<0;j++)Sim.step(expected,.1);
  checkpoint=r.saveMatch("m",got);
  state=got;
 }
 assert.ok(r.isComplete("m",state),"actual base must be destroyed");
 assert.ok(expected.over===0||expected.over===1);
 assert.equal(state.over,expected.over);
 assert.deepEqual(state.kills,expected.kills);
 assert.equal(Sim.mvp(state).name,Sim.mvp(expected).name);
 assert.deepEqual(state.T.map(t=>[t.s,t.hp,t.down]),expected.T.map(t=>[t.s,t.hp,t.down]));
});
test("Royale authoritative runner produces the actual offline placement, kill and player result table",{timeout:60000},async()=>{
 const r=await runner(),T=royale(),expected=BR.create(T,12345,"sawit");
 let state=r.startMatch("b",{teams:T,seed:12345,map:"sawit"});
 for(let i=0;i<70&&!r.isComplete("b",state);i++){
  state=r.restoreMatch("b",r.saveMatch("b",state));
  r.advanceMatch("b",state,200);
  for(let j=0;j<200&&!expected.over;j++)BR.step(expected,.25);
 }
 assert.ok(r.isComplete("b",state));assert.ok(expected.over);
 assert.deepEqual(BR.hasil(state).map(w=>[w.i,w.pos,w.kill,w.poin,w.P.map(p=>[p.k,p.dm,p.rt])]),BR.hasil(expected).map(w=>[w.i,w.pos,w.kill,w.poin,w.P.map(p=>[p.k,p.dm,p.rt])]));
});
