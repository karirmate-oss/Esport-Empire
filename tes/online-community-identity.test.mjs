import {test} from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import worker from "../server/akun.js";
import {initLive,liveView} from "../server/online-live.js";
import {localD1} from "./online-d1.mjs";
const require=createRequire(import.meta.url),I=require("../game/identity.js");
const img="data:image/webp;base64,UklGRjwAAABXRUJQVlA4IDAAAADQAQCdASoMAAwAAUAmJaACdLoB+AADsAD+899n/uyf7ZP9sn/vGf/KVeCxub4AAAA=";
const large="data:image/webp;base64,UklGRsIAAABXRUJQVlA4ILYAAABwEQCdASoAAQABPm02mUmkIyKhICgAgA2JaW7hdrEe3AfgAAAVm7Xi5OQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJx/AAP7/cbN///srH0rH0rH7wX//8KtwxDJ0AAAAAAAAAAAAAA==";
const base={format:"ee.identity",version:1,club:{name:"Juragan Esports",logo:img},players:[{division:"m",slot:0,name:"Rookie Prime",photo:img},{division:"b",slot:0,name:"Royale Pro"}]};
test("identity patch never mutates roster, stats, wallet, gear or career keys; roundtrip portable by slot",()=>{
 const career={name:"Default",uang:100,pl:[{id:8,n:"Original",mek:75,mak:60,role:0,pot:80}],pb:{pl:[{id:9,n:"Royal",mek:66}]}};
 const before=JSON.stringify(career);
 const graphics=I.apply(I.parse(JSON.stringify(base)),career,{jersey:"keep",ident:{online:true}});
 assert.equal(JSON.stringify(career),before);
 assert.equal(I.club(graphics,career),"Juragan Esports");
 assert.equal(I.player(graphics,career.pl[0]),"Rookie Prime");
 assert.equal(I.player(graphics,career.pb.pl[0]),"Royale Pro");
 assert.equal(graphics.p[8],img);
 assert.equal(graphics.jersey,"keep");
 assert.equal(graphics.ident.online,true);
 assert.deepEqual(I.exportPatch(career,graphics),base);
 const other={name:"Other",pl:[{id:88,n:"Other player",mek:23}],pb:{pl:[{id:99,n:"Other BR"}]}};
 assert.equal(I.player(I.apply(base,other,{}),other.pl[0]),"Rookie Prime");
 assert.equal(other.pl[0].mek,23);
 assert.throws(()=>I.apply(base,{pl:career.pl},{}),/Slot B/);
});
test("Reject attribute injection, unknown data, malicious content, invalid or duplicate slots",()=>{
 for(const p of [
  {...base,ovr:99},
  {...base,club:{name:"Club",cash:999}},
  {...base,players:[{division:"m",slot:0,name:"Hello",attributes:{mek:99}}]},
  {...base,players:[{division:"m",slot:0,name:"Hello",ovr:99}]},
  {...base,players:[{division:"m",slot:8,name:"Hello"}]},
  {...base,players:[base.players[0],base.players[0]]},
  {...base,club:{name:"<script>evil</script>"}},
  {...base,club:{logo:"data:image/svg+xml;base64,PHN2Zz4="}},
  {...base,players:[{division:"m",slot:0,photo:"https://bad.example/a.webp"}]}
 ])assert.throws(()=>I.parse(JSON.stringify(p)));
 assert.equal(I.image(img),img);
 assert.equal(I.image(large,I.MAX_THUMB),"");
 assert.throws(()=>I.parse(" ".repeat(I.MAX_PATCH+1)));
});
test("New Non-Pro is generated with low requested range, no manual skill, no direct roster insertion",()=>{
 const pool=[],roster=[{id:1,n:"Original",mek:85}],market=[];
 const args={pool,roster,market,role:2,roleCount:5,displayName:"New Rookie",season:3,region:"ID",generate:(r,lo,hi)=>{assert.deepEqual([r,lo,hi],[2,24,30]);return {id:2,n:"Random",role:r,mek:lo,mak:hi,lan:lo,tf:hi,pot:89,ms:{hero:99}}},finish:p=>p.pot=53};
 const p=I.createProspect(args);
 assert.equal(pool[0],p);assert.equal(roster.length,1);assert.equal(roster[0].mek,85);
 assert.equal(p.nonpro,true);assert.equal(p.age,17);assert.equal(p.xp,0);assert.equal(p.kb,"");assert.equal(p.kon,30);assert.deepEqual(p.ms,{});assert.equal(p.pot,53);
 assert.throws(()=>I.createProspect(args),/sudah dipakai/);
 assert.throws(()=>I.createProspect({...args,role:5}),/role/);
});
test("Authenticated online identity appears to another account and in room + live draft; ranked remains 65",async()=>{
 const DB=localD1(),env={DB,MODERATION_KEY:"test-moderation-key-abcdefghijklmnopqrstuvwxyz"};
 const call=async(method,path,token,payload,status=200)=>{
  const r=await worker.fetch(new Request("https://local.test"+path,{method,headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},...(payload!==undefined?{body:JSON.stringify(payload)}:{})}),env);
  let o=await r.json();assert.equal(r.status,status,JSON.stringify(o));return o;
 };
 const a=await call("POST","/daftar",null,{nama:"PatchTester1",kunci:"a".repeat(64)},201);
 const b=await call("POST","/daftar",null,{nama:"PatchTester2",kunci:"b".repeat(64)},201);
 const squad=Array.from({length:5},(_,i)=>({nama:"Player "+i,ovr:60+i,photo:i===0?img:i===1?large:"https://evil.example/img",stats:{mek:30}}));
 const profile={nama:"Juragan Custom",logoImage:img,managerPhoto:img,divisi:{m:squad},playVersion:2};
 const pub=await call("POST","/online/profile",a.token,profile);
 assert.equal(pub.profil.divisi.m[0].ovr,60);
 assert.equal(pub.profil.divisi.m[0].stats.mek,30);
 assert.equal(pub.profil.divisi.m[0].photo,img);
 assert.equal(pub.profil.divisi.m[1].photo,undefined);
 assert.equal(pub.profil.divisi.m[2].photo,undefined);
 await call("POST","/online/profile",b.token,{nama:"Rival",divisi:{m:squad.map(({photo,...p})=>p)},playVersion:2});
 const seen=await call("GET","/online/profile?id="+a.id,b.token);
 assert.equal(seen.logoImage,img);assert.equal(seen.managerPhoto,img);assert.equal(seen.divisi.m[0].photo,img);
 const state=await call("GET","/online/state",b.token);
 assert.equal(state.ranking.find(p=>p.id===a.id).logoImage,img);
 // Render actual OnlineArena UI from the second player's session.
 const root={isConnected:true,innerHTML:"",callbacks:{},content:{scrollTop:0},querySelector(sel){return sel===".oa-content"?this.content:null},addEventListener(n,f){this.callbacks[n]=f}};
 const ctx=vm.createContext({Date,Akun:{nama:()=>b.nama,onlineRequest:(m,path,p)=>call(m,path,b.token,p)},document:{querySelectorAll:()=>[],addEventListener(){},hidden:false},setInterval:()=>1,clearInterval(){},addEventListener(){}});
 vm.runInContext(readFileSync(new URL("../game/online-arena.js",import.meta.url),"utf8")+"\nglobalThis.oa=OnlineArena;",ctx);
 ctx.oa.mount(root,async()=>({nama:"Rival",divisi:{m:squad.map(({photo,...p})=>p)},playVersion:2}),"m");
 const idle=async()=>{for(let i=0;i<200&&!root.innerHTML.includes('aria-busy="false"');i++)await new Promise(r=>setTimeout(r,5));assert.match(root.innerHTML,/aria-busy="false"/)};
 const click=async(oa,value="")=>{await root.callbacks.click({target:{closest:()=>({dataset:{oa,value},disabled:false})}});await idle()};
 await idle();await click("page","leaderboard");assert.ok(root.innerHTML.includes(img));
 await click("profile",String(a.id));assert.ok(root.innerHTML.includes("oa-ident-player"));assert.ok(root.innerHTML.includes(img));assert.ok(root.innerHTML.includes("Juragan Custom"));ctx.oa.unmount();
 const room=await call("POST","/online/room/create",a.token,{divisi:"m",maksimum:2,ronde:1,privat:false});
 const joined=await call("POST","/online/room/join",b.token,{id:room.id});
 assert.equal(joined.peserta.find(p=>p.id===a.id).logoImage,img);
 const live=await call("POST","/online/room/start",a.token,{id:room.id});
 assert.equal(live.live.teams["u:"+a.id].logoImage,img);
 assert.equal(live.live.teams["u:"+a.id].players[0].photo,img);
 const ranked=initLive({id:"test-cup",jenis:"cup",divisi:"m",ronde:1,peta:"arena",seed:1,engineVersion:2},[{akun:a.id,peserta:"u:"+a.id,profil:JSON.stringify(pub.profil)},{akun:99,peserta:"u:99",profil:JSON.stringify(pub.profil)}],Date.now());
 assert.equal(ranked.teams["u:"+a.id].rating,65);assert.equal(ranked.teams["u:"+a.id].players[0].ovr,65);assert.equal(ranked.teams["u:"+a.id].players[0].photo,img);
 const report=await call("POST","/online/report",b.token,{kind:"profile",target:a.id,reason:"nama_tidak_pantas"});
 const moderation=await call("GET","/moderation/reports",env.MODERATION_KEY);
 assert.ok(JSON.parse(moderation.reports.find(x=>x.id===report.id).evidence).logoImage);
 await call("POST","/moderation/review",env.MODERATION_KEY,{id:report.id,action:"suspend"});
 await call("GET","/online/profile?id="+a.id,b.token,undefined,404);
 const after=await call("GET","/online/room?id="+room.id,b.token);
 assert.equal(after.peserta.find(p=>p.id===a.id).logoImage,undefined);
 assert.equal(after.live.teams["u:"+a.id].logoImage,undefined);
 assert.equal(after.live.teams["u:"+a.id].players[0].photo,undefined);
});
