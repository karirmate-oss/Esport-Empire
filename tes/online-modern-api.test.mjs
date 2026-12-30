import assert from "node:assert/strict";
import {test} from "node:test";
import worker from "../server/akun.js";
import {localD1} from "./online-d1.mjs";
import NetworkState from "../game/network-state.js";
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
