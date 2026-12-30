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
 const r=await api("POST","/online/room/create",t,{nama:"Cost Room",divisi:"m",ronde:1,maksimum:2});
 await api("POST","/online/room/npc",t,{id:r.id,jumlah:1});
 const started=await api("POST","/online/room/start",t,{id:r.id});
 count=0;const view=await api("GET","/online/room?id="+r.id,t);
 assert.equal(view.live.stage,started.live.stage);assert.ok(count<=6,"D1 calls: "+count);
 count=0;await api("GET","/online/state",t);assert.ok(count<=10,"state D1 calls: "+count);
});
