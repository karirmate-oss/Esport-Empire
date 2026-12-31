import assert from "node:assert/strict";
import {test} from "node:test";
import worker from "../server/akun.js";
import {localD1} from "./online-d1.mjs";
import NetworkState from "../game/network-state.js";
import NetworkReplay from "../game/network-replay.js";
import Sim from "../game/sim.js";
import Sys from "../game/sys.js";
import BR from "../game/br.js";
test("modern authenticated rooms reach real offline engine snapshots and official result after absence",async()=>{
 const DB=localD1(),real=Date.now;let now=real();Date.now=()=>now;
 async function api(method,path,token,data,status=200){const r=await worker.fetch(new Request("https://local.test"+path,{method,headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},...(data?{body:JSON.stringify(data)}:{})}),{DB});const j=await r.json();assert.equal(r.status,status,JSON.stringify(j).slice(0,300));return j}
 try{
 const a=await api("POST","/daftar",null,{nama:"Modern",kunci:"a".repeat(64)},201),t=a.token;
 const make=n=>Array.from({length:n},(_,i)=>({nama:"Player "+i,ovr:65,stats:{mek:68,aim:73,acc:74,rl:"frag"}}));
 await api("POST","/online/profile",t,{nama:"Modern Team",playVersion:2,divisi:{m:make(5),b:make(4)}});
 for(const div of ["m","b"]){
 const r=await api("POST","/online/room/create",t,{divisi:div,ronde:1,maksimum:div==="m"?2:4,peta:"sawit"});
 await api("POST","/online/room/npc",t,{id:r.id,jumlah:div==="m"?1:3});
 let v=await api("POST","/online/room/start",t,{id:r.id});
 assert.equal(v.live.engineVersion,2);
 for(let i=0;i<25&&v.live.phase!=="match";i++){now=v.live.deadline;v=await api("GET","/online/room?id="+r.id,t)}
 assert.equal(v.live.phase,"match");
 const g=NetworkState.decode(v.live.snapshot,div);assert.equal(g.R,undefined);assert.equal(div==="m"?g.H.length:g.W.length,div==="m"?10:4);
 now+=3600000;
 // Bounded catch-up without any manager commands. The cron calls the identical server settlement.
 for(let i=0;i<400;i++){await worker.scheduled({scheduledTime:now},{DB});const state=DB.sqlite.prepare("SELECT status FROM oa_event WHERE id=?").get(r.id);if(state.status==="done")break;}
 v=await api("GET","/online/room?id="+r.id,t);assert.equal(v.status,"done");assert.ok(v.lastResult?.final);assert.ok(v.hasil.every(p=>p.poin===0));
 const st=await api("GET","/online/state",t);assert.ok(st.completed.some(x=>x.id===r.id));
 }
 }finally{Date.now=real}
});

test("live MOBA instructions apply immediately in authoritative snapshots without overwriting a prior command",async()=>{
 const DB=localD1(),real=Date.now;let now=real();Date.now=()=>now;
 async function call(method,path,token,data,status=200){const r=await worker.fetch(new Request("https://local.test"+path,{method,headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},...(data?{body:JSON.stringify(data)}:{})}),{DB});const j=await r.json();assert.equal(r.status,status,JSON.stringify(j).slice(0,200));return j}
 try{
  const a=await call("POST","/daftar",null,{nama:"ClickFast",kunci:"a".repeat(64)},201),t=a.token;
  await call("POST","/online/profile",t,{nama:"Fast Team",playVersion:2,divisi:{m:Array.from({length:5},(_,i)=>({nama:"Player "+i,ovr:65}))}});
  const r=await call("POST","/online/room/create",t,{divisi:"m",ronde:1,maksimum:2});
  await call("POST","/online/room/npc",t,{id:r.id,jumlah:1});
  let v=await call("POST","/online/room/start",t,{id:r.id});
  for(let i=0;i<25&&v.live.phase!=="match";i++){now=v.live.deadline;v=await call("GET","/online/room?id="+r.id,t)}
  const stage=v.live.stage,side=v.live.pair.keys.indexOf(v.live.you);
  assert.equal(v.live.phase,"match");
  const post=value=>call("POST","/online/command",t,{id:r.id,stage,matchId:v.live.matchId,value});
  // Signup, room management and gameplay have independent rate limits.
  DB.sqlite.prepare("UPDATE coba SET n=120 WHERE k=?").run("oa:"+a.id);
  v=await post("tactic:0");
  assert.equal(v.live.stage,stage);
  assert.equal(NetworkState.decode(v.live.snapshot,"m").tac[side],0,"tactic must be visible in same-stage response");
  const team=v.live.options.find(x=>x.startsWith("team:"));assert.ok(team);
  v=await post(team);
  assert.equal(v.live.stage,stage);
  const g=NetworkState.decode(v.live.snapshot,"m");
  assert.equal(g.tac[side],0,"second command must not overwrite the first");
  assert.equal(g.od[side].k,team.slice(5));
  const state=JSON.parse(DB.sqlite.prepare("SELECT payload FROM oa_live WHERE event=?").get(r.id).payload);
  const p=state.pairs.find(p=>p.keys.includes(v.live.you));
  assert.deepEqual(p.commandsLog.map(c=>c.value),["tactic:0",team]);
  now=v.live.deadline;await call("GET","/online/room?id="+r.id,t);
  const next=JSON.parse(DB.sqlite.prepare("SELECT payload FROM oa_live WHERE event=?").get(r.id).payload);
  assert.deepEqual(next.pairs.find(p=>p.keys.includes(v.live.you)).commandsLog.map(c=>c.value),["tactic:0",team],"no duplicated command at next tick");
  // The separated gameplay bucket remains rate limited.
  DB.sqlite.prepare("UPDATE coba SET n=120 WHERE k=?").run("oa-live:"+a.id);
  await call("POST","/online/command",t,{id:r.id,stage,matchId:v.live.matchId,value:"tactic:1"},429);
  now+=3600000;
  for(let i=0;i<400;i++){await worker.scheduled({scheduledTime:now},{DB});if(DB.sqlite.prepare("SELECT status FROM oa_event WHERE id=?").get(r.id).status==="done")break;}
  const record=(await call("GET","/online/replay?id="+r.id,t)).matches[0];
  const replay=NetworkReplay.create(record,{Sim,Sys,BR});replay.go(record.steps);
  assert.equal(replay.state().over,record.final.over);
  assert.deepEqual(replay.state().kills,record.final.kills);
  assert.deepEqual(replay.state().H.map(h=>h.dmg),record.final.H.map(h=>h.dmg));
 }finally{Date.now=real}
});
