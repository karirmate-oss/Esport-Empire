import {test} from "node:test";
import assert from "node:assert/strict";
import {initLive,advanceLive,liveView,liveResults,validCommand,replayView} from "../server/online-live.js";
import {loadEngine} from "../server/engine-checkpoint.mjs";
const event=(div,ronde=1)=>({id:"shared-"+div,jenis:"scrim",divisi:div,ronde,seed:12345,peta:div==="m"?"arena":"sawit",engineVersion:2});
const entries=(div,n)=>Array.from({length:n},(_,i)=>({akun:i+1,peserta:"u:"+(i+1),profil:JSON.stringify({nama:"Club "+i,logo:i,warna:i,divisi:{[div]:Array.from({length:div==="m"?5:4},(_,r)=>({nama:"Player "+i+"."+r,ovr:65,role:r}))}})}));
function advance(s){assert.ok(advanceLive(s,s.deadline,1)>0);}
test("new MOBA rooms use 20 draft actions, ready screen, real engine, server result and replay", {timeout:60000},()=>{
 const s=initLive(event("m"),entries("m",2),0);
 for(let i=0;i<20;i++)advance(s);
 assert.equal(s.phase,"ready");
 assert.ok(validCommand(s,s.pairs[0].keys[0],"ready"));
 advance(s);assert.equal(s.phase,"match");
 const v=liveView(s,1,s.deadline-1);assert.equal(v.engineVersion,2);assert.ok(v.snapshot);assert.equal(v.snapshot.kind,"m");assert.ok(!JSON.stringify(v.snapshot).includes('"rng"'));
 const g0=loadEngine("m",s.pairs[0].engine);assert.equal(g0.t,0);assert.equal(g0.H.length,10);
 const key=s.pairs[0].keys[0];assert.ok(validCommand(s,key,"team:kumpul"));s.commands[key]="team:kumpul";
 advance(s);const g1=loadEngine("m",s.pairs[0].engine);assert.equal(g1.od[0].k,"kumpul");assert.ok(g1.t>0);
 for(let i=0;i<3000&&!s.done;i++)advance(s);
 assert.ok(s.done);const result=liveResults(s);assert.equal(result.length,2);assert.equal(result[0].posisi,1);
 const rep=replayView(s).matches[0];assert.equal(rep.engineVersion,2);assert.ok(rep.config);assert.ok(rep.final);assert.ok(rep.commands.some(c=>c.value==="team:kumpul"));assert.equal(rep.winner,result[0].peserta);
 assert.ok(rep.final.H.every(h=>Number.isFinite(h.dmg)));assert.ok(rep.final.H.some(h=>h.k>0));
});
test("new Royale room gets actual drop map, individual squad combat, final official placements",{timeout:60000},()=>{
 const s=initLive(event("b"),entries("b",4),0);
 const prep=liveView(s,1,s.deadline-1);assert.equal(prep.engineVersion,2);assert.ok(prep.dropSites.length>4);assert.ok(prep.flightPath);
 assert.ok(validCommand(s,"u:1","drop:0:agresif"));s.commands["u:1"]="drop:0:agresif";
 advance(s);assert.equal(s.phase,"match");let g=loadEngine("b",s.brEngine);assert.equal(g.W.length,4);assert.equal(g.W[0].P.length,4);
 assert.equal(g.W[0].tm,0);assert.equal(g.W[0].gaya,"agresif");
 const v=liveView(s,1,s.deadline-1);assert.equal(v.snapshot.kind,"b");assert.ok(!JSON.stringify(v.snapshot).includes('"rng"'));
 for(let i=0;i<3000&&!s.done;i++)advance(s);
 assert.ok(s.done);const rep=replayView(s).matches[0],res=liveResults(s);
 assert.equal(rep.engineVersion,2);assert.equal(rep.final.length,4);assert.ok(rep.final.every(w=>w.P.length===4));assert.equal(res[0].posisi,1);assert.equal(new Set(rep.final.map(w=>w.pos)).size,4);
});

import NetworkReplay from "../game/network-replay.js";
import Sim from "../game/sim.js";
import Sys from "../game/sys.js";
import BR from "../game/br.js";
test("replay reproduces authoritative result for each offline engine",()=>{
 for(const [div,n] of [["m",2],["b",4]]){
 const s=initLive(event(div),entries(div,n),0);
 for(let i=0;i<3000&&!s.done;i++)advance(s);
 const rec=replayView(s).matches[0],r=NetworkReplay.create(rec,{Sim,Sys,BR});r.go(rec.steps);
 assert.ok(r.done());
 if(div==="m"){assert.equal(r.state().over,rec.final.over);assert.deepEqual(r.state().kills,rec.final.kills);assert.deepEqual(r.state().H.map(h=>h.dmg),rec.final.H.map(h=>h.dmg))}
 else assert.deepEqual(BR.hasil(r.state()).map(w=>[w.i,w.pos,w.kill,w.poin]),rec.final.map(w=>[w.i,w.pos,w.kill,w.poin]));
 }
});
