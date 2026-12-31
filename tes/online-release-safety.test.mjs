import {test} from "node:test";
import assert from "node:assert/strict";
import worker from "../server/akun.js";
import {localD1} from "./online-d1.mjs";

const db=localD1(),secret="test-only-secret-for-moderation-0123456789";
const env={DB:db,REQUIRE_ONLINE_TERMS:"1",MODERATION_KEY:secret,SUPPORT_EMAIL:"support@example.invalid"};
async function req(method,path,token,body,expected=200,override={}){
 const r=await worker.fetch(new Request("https://local.test"+path,{method,headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})}),{...env,...override});
 assert.equal(r.status,expected,path);
 return r;
}
async function api(...args){return (await req(...args)).json()}
const credential="a".repeat(64),profile=n=>({nama:n,manajer:n,divisi:{m:Array.from({length:5},(_,i)=>({nama:"Pemain "+i,ovr:65}))}});
async function account(n){
 const a=await api("POST","/daftar",null,{nama:n,kunci:credential},201);
 await api("POST","/online/profile",a.token,profile(n),403);
 await api("POST","/online/terms",a.token,{version:1,accept:true});
 await api("POST","/online/profile",a.token,profile(n));
 return a;
}
test("public privacy, terms and deletion pages work without auth; no external scripts or password in URL",async()=>{
 for(const p of ["/privacy","/community","/delete-account"]){
  const r=await req("GET",p,null,undefined);
  assert.match(r.headers.get("content-type"),/text\/html/);
  assert.match(r.headers.get("content-security-policy"),/frame-ancestors 'none'/);
  assert.match(await r.text(),/Triple K Studio/);
 }
 const r=await req("GET","/delete-account.js",null,undefined);
 const js=await r.text();
 assert.match(js,/PBKDF2/);assert.match(js,/iterations:210000/);
 assert.match(js,/req\('\/hapus',\{kunci\},token\)/);
 assert.doesNotMatch(js,/https?:\/\//);
});
test("terms, reports, bilateral block, unblock, moderator controls and deletion",async()=>{
 const a=await account("SafetyAlpha"),b=await account("SafetyBeta");
 assert.equal((await api("GET","/online/safety",a.token)).accepted,true);
 const r=await api("POST","/online/room/create",a.token,{nama:"Safe lobby",divisi:"m",ronde:1});
 await api("POST","/online/room/invite",a.token,{id:r.id,target:b.id});
 assert.equal((await api("GET","/online/inbox",b.token)).jumlah,1);
 await api("POST","/online/block",b.token,{target:a.id,block:true});
 assert.equal((await api("GET","/online/inbox",b.token)).jumlah,0);
 assert.equal((await api("GET","/online/safety",b.token)).blocked[0].id,a.id);
 assert.ok(!(await api("GET","/online/state",b.token)).ranking.some(x=>x.id===a.id));
 assert.ok(!(await api("GET","/online/state",b.token)).rooms.some(x=>x.id===r.id));
 await api("GET","/online/profile?id="+a.id,b.token,undefined,404);
 await api("GET","/online/room?id="+r.id,b.token,undefined,404);
 await api("POST","/online/room/invite",a.token,{id:r.id,target:b.id},403);
 await api("POST","/online/room/join",b.token,{id:r.id},403);
 const rep=await api("POST","/online/report",b.token,{kind:"profile",target:a.id,reason:"nama_tidak_pantas"});
 assert.equal((await api("POST","/online/report",b.token,{kind:"profile",target:a.id,reason:"spam"})).id,rep.id);
 await api("GET","/moderation/reports",b.token,undefined,403);
 const list=await api("GET","/moderation/reports",secret);
 assert.equal(list.reports.length,1);assert.equal(list.reports[0].target,a.id);
 assert.doesNotMatch(list.reports[0].evidence,/password|kunci|sidik/);
 await api("POST","/online/block",b.token,{target:a.id,block:false});
 await api("POST","/online/room/invite",a.token,{id:r.id,target:b.id});
 const roomReport=await api("POST","/online/report",b.token,{kind:"room",event:r.id,reason:"spam"});
 await api("POST","/moderation/review",secret,{id:roomReport.id,action:"hide_room"});
 assert.equal(db.sqlite.prepare("SELECT status FROM oa_event WHERE id=?").get(r.id).status,"cancelled");
 await api("POST","/moderation/review",secret,{id:rep.id,action:"suspend"});
 await api("POST","/online/profile",a.token,profile("SafetyAlpha"),403);
 await api("GET","/online/state",a.token,undefined,403);
 assert.ok(!(await api("GET","/online/state",b.token)).ranking.some(x=>x.id===a.id));
 await api("POST","/moderation/unsuspend",secret,{target:a.id});
 await api("GET","/online/state",a.token);
 // Completed scores belonging to the other player are preserved; identifying references are removed.
 db.sqlite.prepare("UPDATE oa_event SET status='done' WHERE id=?").run(r.id);
 db.sqlite.prepare("INSERT INTO oa_entry(event,peserta,akun,profil,gabung) VALUES(?,?,?,?,?)").run(r.id,"u"+b.id,b.id,JSON.stringify({nama:"SafetyBeta"}),1);
 db.sqlite.prepare("INSERT INTO oa_result(event,peserta,akun,posisi,poin,detail) VALUES(?,?,?,?,?,?)").run(r.id,"u"+b.id,b.id,1,9,JSON.stringify([{lawan:"SafetyAlpha",skor:"2-0"}]));
 // Same authenticated deletion endpoint as the website, removes moderation and social records.
 const web=await api("POST","/masuk",null,{nama:"SafetyAlpha",kunci:credential});
 await api("POST","/hapus",web.token,{kunci:"b".repeat(64)},403);
 await api("POST","/hapus",web.token,{kunci:credential});
 await api("POST","/masuk",null,{nama:"SafetyAlpha",kunci:credential},401);
 for(const table of ["oa_terms","oa_org","oa_suspension"])assert.equal(db.sqlite.prepare("SELECT COUNT(*) AS n FROM "+table+" WHERE akun=?").get(a.id).n,0);
 const surviving=db.sqlite.prepare("SELECT poin,detail FROM oa_result WHERE event=? AND akun=?").get(r.id,b.id);
 assert.equal(surviving.poin,9);
 assert.deepEqual(JSON.parse(surviving.detail),[{lawan:"Tim dihapus",skor:"2-0"}]);
 assert.equal(db.sqlite.prepare("SELECT COUNT(*) AS n FROM oa_report WHERE target=? OR reporter=?").get(a.id,a.id).n,0);
});
