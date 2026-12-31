import {test} from "node:test";
import assert from "node:assert/strict";
import worker from "../server/akun.js";
import {localD1} from "./online-d1.mjs";
test("polling active room before deadline reuses authorized view and avoids extra D1 reads",async()=>{
 const base=localD1();let count=0;
 const DB={prepare(sql){return {bind(...args){const q=base.prepare(sql).bind(...args);for(const m of ["first","all","run"]){const old=q[m];q[m]=(...a)=>{count++;return old(...a)}}return q}}},batch(x){count++;return base.batch(x)}};
 async function api(method,path,token,data){
  const r=await worker.fetch(new Request("https://local.test"+path,{method,headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},...(data?{body:JSON.stringify(data)}:{})}),{DB});
  assert.ok(r.ok,path+" "+r.status);return r.json();
 }
 const a=await api("POST","/daftar",null,{nama:"CostUser",kunci:"a".repeat(64)});
 const t=a.token;
 await api("POST","/online/profile",t,{nama:"Cost Team",manajer:"CostUser",divisi:{m:Array.from({length:5},(_,i)=>({nama:"Pemain "+i,ovr:65}))}});
 const r=await api("POST","/online/room/create",t,{nama:"Cost Room",divisi:"m",ronde:1,maksimum:2,privat:true});
 await api("POST","/online/room/npc",t,{id:r.id,jumlah:1});
 const started=await api("POST","/online/room/start",t,{id:r.id});
 count=0;const view=await api("GET","/online/room?id="+r.id,t);
 assert.equal(view.live.stage,started.live.stage);assert.ok(count<=6,"D1 calls: "+count);
 count=0;const unchanged=await api("GET","/online/room?id="+r.id+"&revision="+view.revision,t);
 assert.equal(unchanged.unchanged,true);assert.equal(unchanged.revision,view.revision);
 assert.deepEqual(Object.keys(unchanged).sort(),["deadline","now","revision","unchanged"]);
 assert.ok(count<=6,"conditional read D1 calls: "+count);
 const stranger=(await api("POST","/daftar",null,{nama:"StrangerCost",kunci:"a".repeat(64)})).token;
 await api("POST","/online/profile",stranger,{nama:"Other",manajer:"StrangerCost",divisi:{m:Array.from({length:5},()=>({nama:"Player",ovr:65}))}});
 const denied=await worker.fetch(new Request("https://local.test/online/room?id="+r.id+"&revision="+view.revision,{headers:{authorization:"Bearer "+stranger}}),{DB});
 assert.equal(denied.status,404);
 const clock=Date.now;
 try{Date.now=()=>view.live.deadline+1;
  const advanced=await api("GET","/online/room?id="+r.id+"&revision="+view.revision,t);
  assert.ok(advanced.live);assert.ok(advanced.revision>view.revision);
 }finally{Date.now=clock;}
 count=0;await api("GET","/online/state",t);assert.ok(count<=10,"state D1 calls: "+count);
 let current=await api("GET","/online/room?id="+r.id,t);
 if(!current.live.options.length){
  try{Date.now=()=>current.live.deadline+1;current=await api("GET","/online/room?id="+r.id,t)}finally{Date.now=clock}
 }
 assert.ok(current.live.options.length);
 count=0;
 const ack=await api("POST","/online/command",t,{id:r.id,stage:current.live.stage,value:current.live.options[0]});
 assert.ok(ack.live.selected);
 console.log("Live command D1 calls:",count);
 assert.ok(count<=10,"command D1 calls: "+count);
});

test("unrelated manager lobby and room creation never advance another manager's due scrim",async()=>{
 const DB=localD1(),clock=Date.now;let now=clock();Date.now=()=>now;
 async function call(method,path,token,data,status=200){
  const r=await worker.fetch(new Request("https://local.test"+path,{method,headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},...(data?{body:JSON.stringify(data)}:{})}),{DB});const j=await r.json();assert.equal(r.status,status,JSON.stringify(j).slice(0,300));return j
 }
 try{
  const managers=[];
  for(const name of ["DueOwner","OtherOwner"]){
   const a=await call("POST","/daftar",null,{nama:name,kunci:"a".repeat(64)},201);
   await call("POST","/online/profile",a.token,{nama:name,divisi:{m:Array.from({length:5},(_,i)=>({nama:"Player "+i,ovr:65}))}});
   managers.push(a);
  }
  const [a,b]=managers;
  const r=await call("POST","/online/room/create",a.token,{nama:"Due",divisi:"m",ronde:1});
  await call("POST","/online/room/npc",a.token,{id:r.id,jumlah:1});
  const started=await call("POST","/online/room/start",a.token,{id:r.id});
  now=started.live.deadline+1;
  const rev=DB.sqlite.prepare("SELECT revision FROM oa_live WHERE event=?").get(r.id).revision;
  await call("GET","/online/state",b.token);
  assert.equal(DB.sqlite.prepare("SELECT revision FROM oa_live WHERE event=?").get(r.id).revision,rev);
  await call("POST","/online/room/create",b.token,{nama:"New Room",divisi:"m",ronde:1});
  assert.equal(DB.sqlite.prepare("SELECT revision FROM oa_live WHERE event=?").get(r.id).revision,rev);
  // Owner polling and the scheduled worker still catch up the authoritative game.
  await worker.scheduled({scheduledTime:now},{DB});
  assert.ok(DB.sqlite.prepare("SELECT revision FROM oa_live WHERE event=?").get(r.id).revision>rev);
 }finally{Date.now=clock}
});
