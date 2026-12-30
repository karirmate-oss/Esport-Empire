import assert from "node:assert/strict";
import {test} from "node:test";
import worker from "../server/akun.js";
import {localD1} from "./online-d1.mjs";
import {initLive,advanceLive,validCommand,liveView,liveResults} from "../server/online-live.js";
import {HEROES} from "../server/online-heroes.js";

const roleCount={m:5,b:4};
const profile=(name,ovr=65)=>({nama:name,manajer:name,jabatan:"Manager",logo:1,warna:3,divisi:Object.fromEntries(Object.entries(roleCount).map(([k,n])=>[k,Array.from({length:n},(_,i)=>({nama:"Pemain "+i,ovr}))]))});
const entries=(div,n,ovr=65)=>Array.from({length:n},(_,i)=>({peserta:"u:"+(i+1),akun:i+1,profil:JSON.stringify(profile("Team "+(i+1),ovr))}));
const event=(div,ronde=3,jenis="cup",seed=71233)=>({id:"test",divisi:div,ronde,jenis,seed,peta:div==="m"?"arena":"rotasi"});
const finish=s=>{advanceLive(s,10_000_000);assert.equal(s.done,true);return liveResults(s);};
test("MOBA 2–8 clubs, all BO formats: deterministic draft, valid bracket, final standings",()=>{
  for(let n=2;n<=8;n++)for(const rounds of [1,3,5]){
    const e=event("m",rounds),list=entries("m",n);
    const a=initLive(e,list,0),b=initLive(e,list,0);
    const ar=finish(a),br=finish(b);
    assert.deepEqual(ar,br);
    assert.equal(ar.length,n);
    assert.equal(ar.filter(x=>x.posisi===1).length,1);
    assert.ok(ar.every(r=>r.posisi>=1&&r.posisi<=n));
    for(const r of ar)for(const d of r.detail)for(const g of d.games){
      const all=[...g.bans,...g.picks.flat()];
      assert.equal(all.length,20);
      assert.equal(new Set(all).size,20);
      for(const team of g.picks)team.forEach((h,i)=>assert.equal(HEROES.find(x=>x.name===h).role,i));
    }
  }
});
test("ranked roster attributes cannot produce stat advantage; scrim keeps actual stats",()=>{
  for(const div of ["m","b"]){
    const e=event(div),a=entries(div,4,1),b=entries(div,4,99);
    assert.deepEqual(finish(initLive(e,a,0)),finish(initLive(e,b,0)));
    const scrim=initLive({...e,jenis:"scrim"},b,0);
    assert.ok(Object.values(scrim.teams).every(t=>t.rating===99));
    assert.ok(finish(scrim).every(x=>x.poin===0));
  }
});
test("Royale all capacities through 16 and six rounds: real elimination accounting",()=>{
 for(let n=4;n<=16;n++){
  const s=initLive(event("b",6),entries("b",n),0),rows=finish(s);
  assert.equal(rows.length,n);
  assert.equal(new Set(rows.map(x=>x.posisi)).size,n);
  assert.ok(rows.every(x=>x.detail.length===6));
  for(let r=0;r<6;r++){
    const d=rows.map(x=>x.detail[r]);assert.equal(new Set(d.map(x=>x.posisi)).size,n);
    assert.ok(d.reduce((sum,x)=>sum+x.kill,0)<=4*(n-1)+3);
    assert.ok(d.every(x=>x.poin===x.pp+x.kill&&x.kill>=0));
  }
 }
});
test("command validity, hidden queued commands, tactical decision affects live telemetry",()=>{
 const e=event("m",1,"scrim"),a=initLive(e,entries("m",2),0);
 for(let i=0;i<20;i++){
  const p=a.pairs[0];const views=p.keys.map(k=>liveView(a,a.teams[k].account,a.deadline-1));
  const selected=views.find(v=>v.options.length);
  assert.equal(views.filter(v=>v.options.length).length,1);
  assert.ok(validCommand(a,selected.you,selected.options[0]));
  assert.equal(validCommand(a,views.find(v=>v!==selected).you,selected.options[0]),false);
  a.commands[selected.you]=selected.options[0];
  assert.equal(liveView(a,a.teams[selected.you].account,0).selected,selected.options[0]);
  assert.equal(liveView(a,57,0).selected,null);
  assert.equal("seed" in liveView(a,57,0),false);
  advanceLive(a,a.deadline);
 }
 assert.equal(a.phase,"match");
 const b=structuredClone(a),k=a.pairs[0].keys[0];
 a.commands[k]="serbu";b.commands[k]="bertahan";
 advanceLive(a,a.deadline);advanceLive(b,b.deadline);
 assert.deepEqual(a.pairs[0].tactics[0],"serbu");assert.deepEqual(b.pairs[0].tactics[0],"bertahan");
 assert.notDeepEqual(a.pairs[0].score,b.pairs[0].score);
});
test("authenticated live API: racing starts/commands, stale and foreign rejection, persisted reconnect and single results",async()=>{
 const DB=localD1();
 const real=Date.now;let now=real();Date.now=()=>now;
 async function api(method,path,token,payload,allowed=[200]){
  const response=await worker.fetch(new Request("https://local.test"+path,{method,headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},...(payload!==undefined?{body:JSON.stringify(payload)}:{})}),{DB});
  const value=await response.json();assert.ok(allowed.includes(response.status),response.status+" "+path+" "+JSON.stringify(value));return value;
 }
 async function register(name){
  const a=await api("POST","/daftar",null,{nama:name,kunci:"a".repeat(64)},[201]);
  const p=await api("POST","/online/profile",a.token,profile(name));
  return {t:a.token,key:"u:"+p.profil.id};
 }
 try{
  const a=await register("LiveTeamA"),b=await register("LiveTeamB"),c=await register("Outsider");
  const room=await api("POST","/online/room/create",a.t,{divisi:"m",nama:"Live",ronde:1,privat:false});
  await api("POST","/online/room/join",b.t,{id:room.id});
  const starts=await Promise.all([api("POST","/online/room/start",a.t,{id:room.id}),api("POST","/online/room/start",a.t,{id:room.id})]);
  assert.equal(starts[0].live.stage,starts[1].live.stage);
  assert.equal(DB.sqlite.prepare("SELECT count(*) n FROM oa_live").get().n,1);
  const url="/online/room?id="+room.id;
  const av=await api("GET",url,a.t),bv=await api("GET",url,b.t);
  const turn=av.live.options.length?[a,av,b]:[b,bv,a],cmd={id:room.id,stage:turn[1].live.stage,value:turn[1].live.options[0]};
  assert.equal((await api("POST","/online/command",c.t,cmd,[403])).galat,"bukan_peserta");
  assert.equal((await api("POST","/online/command",turn[2].t,cmd,[409])).galat,"perintah_salah");
  const accepted=await Promise.all([api("POST","/online/command",turn[0].t,cmd),api("POST","/online/command",turn[0].t,cmd)]);
  assert.equal(accepted[0].live.selected,cmd.value);
  assert.ok(accepted[0].live.deadline-now<=1500,"confirmed draft should advance promptly");
  assert.equal((await api("GET",url,turn[2].t)).live.selected,null);
  assert.equal((await api("GET",url,turn[0].t)).live.selected,cmd.value);
  now=accepted[0].live.deadline+1;
  const newer=await api("GET",url,turn[2].t);
  assert.equal(newer.live.pair.bans[0],cmd.value);
  assert.equal((await api("POST","/online/command",turn[0].t,cmd,[409])).galat,"fase_berubah");
  // Other device signs into the same account and sees the same authoritative stage.
  const re=await api("POST","/masuk",null,{nama:"LiveTeamA",kunci:"a".repeat(64)});
  assert.equal((await api("GET",url,re.token)).live.stage,newer.live.stage);
  now+=3600000;
  const results=await Promise.all([api("GET",url,a.t),api("GET",url,b.t),api("GET",url,c.t)]);
  assert.ok(results.every(r=>r.status==="done"));
  assert.deepEqual(results[0].hasil,results[1].hasil);
  assert.equal(DB.sqlite.prepare("SELECT count(*) n FROM oa_result").get().n,2);
  assert.ok(results[0].hasil.every(r=>r.poin===0));
  const replay=await api("GET","/online/replay?id="+room.id,a.t);
  assert.ok(replay.matches.length&&replay.matches[0].frames.length);
  assert.ok(replay.matches[0].frames[0].units[0].length===5);
  assert.equal("seed" in replay,false);
  const r=await api("POST","/online/room/create",a.t,{divisi:"b",nama:"Private Royale",maksimum:4,ronde:1,peta:"rotasi",privat:true});
  await api("POST","/online/room/join",b.t,{id:r.id,kode:r.kode});
  await api("POST","/online/room/npc",a.t,{id:r.id,jumlah:2});
  const br=await api("POST","/online/room/start",a.t,{id:r.id});
  assert.equal(br.live.phase,"prep");
  await api("POST","/online/command",a.t,{id:r.id,stage:br.live.stage,value:"utara"});
  // Deletion is transactional, cancels an ongoing match and purges live state.
  await api("POST","/hapus",b.t,{kunci:"a".repeat(64)});
  assert.equal((await api("GET","/online/room?id="+r.id,a.t)).status,"cancelled");
  assert.equal(DB.sqlite.prepare("SELECT count(*) n FROM oa_live WHERE event=?").get(r.id).n,0);
  assert.equal(DB.sqlite.prepare("SELECT count(*) n FROM oa_result WHERE event=?").get(r.id).n,0);
 }finally{Date.now=real;}
});


test("new format keeps exact offline side order, five bans per side, and legacy live payloads still finish",()=>{
 const s=initLive(event("m",1,"scrim"),entries("m",2),0);
 const base=s.pairs[0].game%2===1?0:1;
 const sides="01010101100110101001";
 const types="BBBBBBPPPPPPBBBBPPPP";
 for(let i=0;i<20;i++){
  const view=liveView(s,1,s.deadline-1);
  assert.equal(view.pair.turn,s.pairs[0].keys[Number(sides[i])^base]);
  assert.equal(view.draftAction,types[i]==="B"?"ban":"pick");
  advanceLive(s,s.deadline);
 }
 assert.deepEqual(liveView(s,1,0).pair.bansBySide.map(x=>x.length),[5,5]);
 const old=initLive(event("m",1,"scrim"),entries("m",2),0);delete old.draftFormat;
 assert.equal(liveView(old,1,0).draftTotal,12);
 for(let i=0;i<12;i++)advanceLive(old,old.deadline);
 assert.equal(old.phase,"match");assert.equal(old.pairs[0].bans.length,2);
 assert.equal(finish(old).length,2);
});
