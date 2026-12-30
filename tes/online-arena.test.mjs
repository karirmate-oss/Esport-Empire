import assert from "node:assert/strict";
import { test } from "node:test";
import worker from "../server/akun.js";
import { localD1 } from "./online-d1.mjs";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
const squad = count => Array.from({length:count}, (_,i)=>({nama:"Pemain "+i,ovr:60+i}));
const profile = name => ({nama:name,manajer:name+" Manager",jabatan:"Pemilik",logo:1,warna:2,
  divisi:{m:squad(5),b:squad(4)},trofi:[{nama:"Piala Karier",jumlah:1}]});
const setup = () => {
  const DB = localD1();
  const request = async (method,path,token,data) => {
    const res = await worker.fetch(new Request("https://local.test"+path,{method,
      headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},
      ...(data!==undefined?{body:JSON.stringify(data)}:{})}),{DB});
    return {status:res.status, data:await res.json()};
  };
  const call = async (method,path,token,data,expected=200) => {
    const result = await request(method,path,token,data);
    assert.equal(result.status,expected,path+" "+JSON.stringify(result.data));
    return result.data;
  };
  const register = async name => {
    const acct = await call("POST","/daftar",null,{nama:name,kunci:"a".repeat(64)},201);
    const t=acct.token;
    const p=await call("POST","/online/profile",t,profile(name));
    return {t,id:p.profil.id};
  };
  return {DB,request,call,register};
};
test("auth, private MOBA lobby, persistent invitation and scrim never scores",async()=>{
  const {DB,call,register}=setup();
  const a=await register("Juragan"),b=await register("Garuda"),c=await register("Titan");
  await call("GET","/online/state",null,undefined,401);
  const room=await call("POST","/online/room/create",a.t,{divisi:"m",nama:"Latihan",privat:true,maksimum:2,ronde:3});
  assert.equal(room.jumlah,1);assert.equal(room.minimum,2);assert.equal(room.maksimum,2);
  await call("GET","/online/room?id="+room.id,b.t,undefined,404);
  await call("POST","/online/room/join",b.t,{id:room.id},403);
  await call("POST","/online/room/start",a.t,{id:room.id},409);
  await call("POST","/online/room/create",a.t,{divisi:"b",maksimum:4,ronde:3,peta:"rotasi"},409);
  DB.sqlite.prepare("UPDATE oa_org SET hadir=0 WHERE akun=?").run(b.id);
  const before=await call("GET","/online/state",a.t);
  assert.equal(before.ranking.find(p=>p.id===b.id).online,false);
  assert.ok(before.ranking.every(p=>!("divisi" in p)));
  await call("POST","/online/room/invite",a.t,{id:room.id,target:b.id});
  const state=await call("GET","/online/state",b.t);
  assert.equal(state.undangan[0].event,room.id);
  const joined=await call("POST","/online/invite/respond",b.t,{id:room.id,terima:true});
  assert.equal(joined.jumlah,2);
  await call("POST","/online/room/join",c.t,{kode:room.kode},409);
  await call("POST","/online/room/start",b.t,{id:room.id},403);
  const started=await call("POST","/online/room/start",a.t,{id:room.id});
  assert.equal(started.status,"running");
  assert.equal(started.live.phase,"draft");
  const old=Date.now;const now=old();let done;
  try{Date.now=()=>now+3600000;done=await call("GET","/online/room?id="+room.id,a.t);}finally{Date.now=old;}
  assert.equal(done.status,"done");assert.equal(done.hasil.length,2);
  assert.ok(done.hasil.every(r=>r.poin===0));
  const again=await call("POST","/online/room/start",a.t,{id:room.id});
  assert.deepEqual(again.hasil,done.hasil);
  assert.equal((await call("GET","/online/history?divisi=m",b.t)).history.length,1);
  assert.equal((await call("GET","/online/history?divisi=m&id="+a.id,c.t)).history.length,0);
  assert.equal((await call("GET","/online/profile?id="+a.id,b.t)).poin,0);
});
test("Royale slots, NPC, authorization, cancellation and no double membership",async()=>{
  const {call,register}=setup();
  const a=await register("RoyaleA"),b=await register("RoyaleB");
  await call("POST","/online/room/create",a.t,{divisi:"b",maksimum:17,ronde:3,peta:"rotasi"},400);
  await call("POST","/online/room/create",a.t,{divisi:"b",maksimum:3,ronde:3,peta:"rotasi"},400);
  const r=await call("POST","/online/room/create",a.t,{divisi:"b",maksimum:4,ronde:3,peta:"rotasi"});
  const joined=await call("POST","/online/room/join",b.t,{id:r.id});
  assert.equal(joined.jumlah,2);
  const duplicate=await call("POST","/online/room/join",b.t,{id:r.id});
  assert.equal(duplicate.jumlah,2);
  await call("POST","/online/room/npc",b.t,{id:r.id,jumlah:2},403);
  const filled=await call("POST","/online/room/npc",a.t,{id:r.id,jumlah:4});
  assert.equal(filled.jumlah,4);assert.equal(filled.peserta.filter(p=>p.npc).length,2);
  await call("POST","/online/room/npc",a.t,{id:r.id,jumlah:1},409);
  const started=await call("POST","/online/room/start",a.t,{id:r.id});
  assert.equal(started.live.phase,"prep");
  const old=Date.now;const now=old();let result;
  try{Date.now=()=>now+3600000;result=await call("GET","/online/room?id="+r.id,a.t);}finally{Date.now=old;}
  assert.equal(result.hasil.length,4);assert.ok(result.hasil.every(p=>p.detail.length===3&&p.poin===0));
  const room=await call("POST","/online/room/create",a.t,{divisi:"b",maksimum:16,ronde:3,peta:"sawit"});
  await call("POST","/online/room/leave",a.t,{id:room.id});
  assert.equal((await call("GET","/online/room?id="+room.id,a.t)).status,"cancelled");
});
test("official scheduled cups sum both divisions exactly once; history stays separate",async()=>{
  const {DB,call,register}=setup();
  const realNow=Date.now;
  let now=Date.UTC(2026,11,30,12,0);
  Date.now=()=>now;
  try {
    const users=[];
    for(let i=0;i<4;i++) users.push(await register("CupUser"+i));
    const s=await call("GET","/online/state",users[0].t);
    const cups=s.rooms.filter(r=>r.jenis==="cup");
    assert.equal(cups.length,2);
    assert.equal(cups[0].mulai,Date.UTC(2026,11,30,13,0));
    for(const cup of cups){
      await call("POST","/online/room/npc",users[0].t,{id:cup.id,jumlah:1},403);
      await call("POST","/online/room/start",users[0].t,{id:cup.id},403);
      for(const user of users) await call("POST","/online/room/join",user.t,{id:cup.id});
    }
    now += 2*3600000;
    const done=await call("GET","/online/state",users[0].t);
    assert.equal(done.ranking.reduce((n,r)=>n+r.poin,0),2400);
    for(const user of users){
      const mh=await call("GET","/online/history?divisi=m",user.t);
      const bh=await call("GET","/online/history?divisi=b",user.t);
      assert.equal(mh.history.length,1);assert.equal(bh.history.length,1);
      const row=done.ranking.find(r=>r.id===user.id);
      assert.equal(row.poin,mh.history[0].poin+bh.history[0].poin);
      assert.ok(!("moba" in row)&&!("royale" in row));
    }
    const repeat=await call("GET","/online/state",users[1].t);
    assert.equal(repeat.ranking.reduce((n,r)=>n+r.poin,0),2400);
    assert.equal(DB.sqlite.prepare("SELECT count(*) AS n FROM oa_result").get().n,8);
    await call("POST","/online/room/join",users[0].t,{id:cups[0].id}); // idempotent existing member
    await call("POST","/online/result",users[0].t,{poin:999999},404);
    const first=users[0];
    await call("POST","/hapus",first.t,{kunci:"a".repeat(64)});
    await call("GET","/online/profile?id="+first.id,users[1].t,undefined,404);
    assert.equal(DB.sqlite.prepare("SELECT count(*) AS n FROM oa_result WHERE akun=?").get(first.id).n,0);
  } finally { Date.now=realNow; }
});
test("additive schema migration preserves existing accounts, sessions and career save",()=>{
 const db=new DatabaseSync(":memory:");
 const schema=readFileSync(new URL("../server/skema.sql",import.meta.url),"utf8");
 db.exec(schema.split("-- Online Arena.")[0]);
 db.prepare("INSERT INTO akun VALUES(1,'AkunLama','akunlama','salt','hash','recover',1)").run();
 db.prepare("INSERT INTO simpan VALUES(1,4,'SAVE','Musim 4',10)").run();
 db.prepare("INSERT INTO sesi VALUES('token',1,123)").run();
 db.exec(schema);db.exec(schema);
 assert.equal(db.prepare("SELECT nama FROM akun WHERE id=1").get().nama,"AkunLama");
 assert.equal(db.prepare("SELECT data FROM simpan WHERE akun=1").get().data,"SAVE");
 assert.equal(db.prepare("SELECT sampai FROM sesi WHERE akun=1").get().sampai,123);
 assert.ok(db.prepare("SELECT name FROM sqlite_master WHERE name='oa_live'").get());
});
