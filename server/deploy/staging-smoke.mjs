// Staging-only HTTP integration. No test clocks or test routes are deployed.
import assert from "node:assert/strict";
import {randomBytes} from "node:crypto";
import NetworkState from "../../game/network-state.js";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const profile=name=>({nama:name,manajer:name,playVersion:2,divisi:{
 m:Array.from({length:5},(_,i)=>({nama:"QA Player "+i,ovr:65})),
 b:Array.from({length:4},(_,i)=>({nama:"QA Player "+i,ovr:65}))
}});
export async function smoke({request,waitUntil,moderationKey,log=console.log}){
 const users=[],times=[];
 async function call(method,path,token,body,expected=200) {
  const t=performance.now();
  const r=await request(method,path,token,body);
  times.push({method,path:path.split("?")[0],ms:Math.round(performance.now()-t),status:r.status});
  assert.equal(r.status,expected,`${method} ${path.split("?")[0]} HTTP ${r.status}`);
  return r;
 }
 const api=async(...a)=>(await call(...a)).json();
 const pass=label=>log("PASS "+label);
 async function create(){
  const name="QA"+randomBytes(5).toString("hex"),kunci=randomBytes(32).toString("hex");
  const a=await api("POST","/daftar",null,{nama:name,kunci},201);
  const user={id:a.id,token:a.token,name,kunci};
  users.push(user);
  await api("POST","/online/profile",user.token,profile(name),403);
  await api("POST","/online/terms",user.token,{version:1,accept:true});
  await api("POST","/online/profile",user.token,profile(name));
  assert.equal((await api("GET","/online/safety",user.token)).accepted,true);
  return user;
 }
 const room=(id,user)=>api("GET","/online/room?id="+encodeURIComponent(id),user.token);
 const command=(id,user,v,value)=>api("POST","/online/command",user.token,{id,stage:v.live.stage,matchId:v.live.matchId,value});
 const due=v=>waitUntil(v.live.deadline);
 try{
  const root=await api("GET","/");assert.equal(root.nama,"Esports Empire");
  for(const p of ["/privacy","/community","/delete-account"]){
   const r=await call("GET",p);assert.match(r.headers.get("content-type"),/text\/html/);
   assert.match(await r.text(),/Triple K Studio/);
  }
  pass("Public privacy, community and deletion pages");
  const a=await create(), b=await create(), c=await create(), d=await create(), e=await create(), f=await create();
  pass("Terms enforcement and six isolated test accounts");
  await api("PUT","/simpan",a.token,{ver:0,data:"{\"qa\":true}",ket:"staging"});
  assert.equal((await api("GET","/simpan",a.token)).data,'{"qa":true}');
  const login=await api("POST","/masuk",null,{nama:a.name,kunci:a.kunci});
  assert.equal(login.id,a.id);await api("POST","/keluar",login.token,{});
  pass("Account login and save sync");
  const created=await api("POST","/online/room/create",a.token,{nama:"QA MOBA",divisi:"m",ronde:1,maksimum:2,privat:true});
  await api("POST","/online/room/invite",a.token,{id:created.id,target:b.id});
  assert.equal((await api("GET","/online/inbox",b.token)).jumlah,1);
  await api("POST","/online/block",b.token,{target:a.id,block:true});
  assert.equal((await api("GET","/online/inbox",b.token)).jumlah,0);
  const reported=await api("POST","/online/report",b.token,{kind:"profile",target:a.id,reason:"spam"});
  await api("GET","/moderation/reports",b.token,undefined,403);
  const reports=await api("GET","/moderation/reports",moderationKey);
  assert.ok(reports.reports.some(x=>x.id===reported.id));
  await api("POST","/moderation/review",moderationKey,{id:reported.id,action:"dismiss"});
  await api("POST","/online/block",b.token,{target:a.id,block:false});
  await api("POST","/online/room/invite",a.token,{id:created.id,target:b.id});
  const joined=await api("POST","/online/invite/respond",b.token,{id:created.id,terima:true});
  assert.equal(joined.jumlah,2);
  pass("Invite, block, report, moderation, unblock, join (staging only)");
  const id=created.id;let v=await api("POST","/online/room/start",a.token,{id});
  assert.equal(v.live.engineVersion,2);
  for(let i=0;i<30&&v.live.phase!=="match";i++){
    if(v.live.phase==="draft"){
      let p=a,view=v;
      if(view.live.pair.turn!==view.live.you){p=b;view=await room(id,b)}
      if(view.live.options.length) v=await command(id,p,view,view.live.options[0]);
    }
    await due(v);v=await room(id,a);
  }
  assert.equal(v.live.phase,"match");assert.equal(v.live.engineVersion,2);
  const rev=v.revision;
  v=await command(id,a,v,"tactic:0");assert.equal(v.live.selected,"tactic:0");assert.ok(v.revision>rev);
  assert.equal(NetworkState.decode(v.live.snapshot,"m").tac[v.live.pair.keys.indexOf(v.live.you)],0);
  for(let i=0;i<2&&v.live?.phase==="match";i++){await due(v);v=await room(id,a)}
  pass("MOBA two-manager draft, immediate authoritative command and live ticks");
  const br=await api("POST","/online/room/create",c.token,{nama:"QA Royale",divisi:"b",ronde:1,maksimum:4,peta:"sawit",privat:true});
  for(const p of [d,e,f])await api("POST","/online/room/join",p.token,{id:br.id,kode:br.kode});
  let bv=await api("POST","/online/room/start",c.token,{id:br.id});
  assert.equal(bv.live.engineVersion,2);
  for(let i=0;i<4&&bv.live.phase!=="match";i++){await due(bv);bv=await room(br.id,c)}
  assert.equal(bv.live.phase,"match");
  assert.equal(NetworkState.decode(bv.live.snapshot,"b").W.length,4);
  for(let i=0;i<2&&bv.live?.phase==="match";i++){await due(bv);bv=await room(br.id,c)}
  pass("Royale four-manager room, shared engine and live ticks");
 }finally{
  // Only delete the unique synthetic users created by this invocation.
  let failed=0;
  for(const u of users){
   try{const r=await request("POST","/hapus",u.token,{kunci:u.kunci});if(r.status!==200)failed++}catch{failed++}
  }
  assert.equal(failed,0,"staging QA account cleanup");
 }
 pass("Synthetic accounts deleted");
 const sorted=times.filter(x=>x.status===200||x.status===201).map(x=>x.ms).sort((a,b)=>a-b);
 return {checks:"staging-http-smoke",requests:times.length,medianMs:sorted[Math.floor(sorted.length/2)],p95Ms:sorted[Math.floor((sorted.length-1)*.95)],maxMs:sorted.at(-1)};
}
export function remoteRequest(origin){
 if(!/^https:\/\/esports-empire-staging-01111\.ilhamramdhani763-dc9\.workers\.dev$/.test(origin))throw Error("Smoke tests are permitted on the dedicated staging Worker only");
 return (method,path,token,data)=>fetch(origin+path,{method,headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},...(data!==undefined?{body:JSON.stringify(data)}:{}),signal:AbortSignal.timeout(30000)});
}
export const realWait=async deadline=>{
 if(!Number.isFinite(deadline))throw Error("Missing live deadline");
 await sleep(Math.max(0,deadline-Date.now()+250));
};
