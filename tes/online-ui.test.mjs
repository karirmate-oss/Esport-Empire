// UI logic integration in a minimal DOM harness; not a pixel/layout test.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import worker from "../server/akun.js";
import {localD1} from "./online-d1.mjs";

const code=readFileSync(new URL("../game/online-arena.js", import.meta.url),"utf8");
const db=localD1();
async function api(method,path,t,payload) {
  const response=await worker.fetch(new Request("https://local.test"+path,{method,
    headers:{"content-type":"application/json",...(t?{authorization:"Bearer "+t}:{})},
    ...(payload!==undefined?{body:JSON.stringify(payload)}:{})}),{DB:db});
  const json=await response.json();
  if(!response.ok) throw Object.assign(new Error(JSON.stringify(json)),{kode:json.galat});
  return json;
}
class Root {
  isConnected=true; innerHTML=""; content={scrollTop:0}; callbacks={};
  querySelector(sel){return sel===".oa-content"?this.content:null;}
  addEventListener(n,fn){this.callbacks[n]=fn;}
  async click(oa,value=""){await this.callbacks.click({target:{closest:()=>({dataset:{oa,value},disabled:false})}});}
  async submit(form,fields){await this.callbacks.submit({target:{closest:()=>({dataset:{form},fields})},preventDefault(){},stopPropagation(){}});}
}
async function idle(root) {
  const deadline=performance.now()+5000;
  while(performance.now()<deadline&&!root.innerHTML.includes('aria-busy="false"')){
    await new Promise(resolve=>setTimeout(resolve,5));
  }
  assert.match(root.innerHTML,/aria-busy="false"/);
  assert.doesNotMatch(root.innerHTML,/class="oa-error"/);
}
async function client(name,club,hook=null,match=null,modern=false,brui=null) {
  const user=await api("POST","/daftar",null,{nama:name,kunci:"a".repeat(64)});
  const token=user.token;
  const squad=n=>Array.from({length:n},(_,i)=>({nama:"Pemain "+i,ovr:60+i}));
  const profile={...(modern?{playVersion:2}:{}),nama:club,manajer:name,jabatan:"Pemilik",logo:1,warna:2,divisi:{m:squad(5),b:squad(4)},trofi:[]};
  const root=new Root();
  let poll;
  const context=vm.createContext({
    Date,
    ...(match?{Match:match}:{}),...(brui?{BrUI:brui}:{}),
    Akun:{nama:()=>name,onlineRequest:(m,p,d)=>hook?hook(m,p,d,()=>api(m,p,token,d)):api(m,p,token,d)},
    document:{querySelectorAll:()=>[],addEventListener(){},hidden:false},
    setInterval:f=>{poll=f;return 1},clearInterval(){},addEventListener(){},
    FormData:class {constructor(form){return Object.entries(form.fields);}},
  });
  vm.runInContext(code+"\nglobalThis.oa=OnlineArena;",context);
  context.oa.mount(root,()=>profile,"m");
  await idle(root);
  const state=await api("GET","/online/state",token);
  return {root,token,id:state.me.id,context,poll:()=>poll()};
}
test("two clients: global ranking, profile, offline invite, private scrim, zero-point division history",async()=>{
  const a=await client("ManagerA","Juragan Esport"),b=await client("ManagerB","Garuda Gaming");
  assert.match(a.root.innerHTML,/SCRIM ONLINE/);
  assert.match(a.root.innerHTML,/TURNAMEN ONLINE/);
  db.sqlite.prepare("UPDATE oa_org SET hadir=0 WHERE akun=?").run(b.id);
  await a.root.click("refresh"); await idle(a.root);
  await a.root.click("page","leaderboard");
  assert.match(a.root.innerHTML,/Total Poin/);
  assert.match(a.root.innerHTML,/Garuda Gaming/);
  assert.doesNotMatch(a.root.innerHTML,/Poin MOBA|Poin Royale/);
  await a.root.click("profile",String(b.id));await idle(a.root);
  assert.match(a.root.innerHTML,/Garuda Gaming/);
  assert.match(a.root.innerHTML,/Pemilik/);
  assert.match(a.root.innerHTML,/Offline/);
  await a.root.click("inviteProfile");await idle(a.root);
  assert.match(a.root.innerHTML,/Buat Room Scrim/);
  await a.root.submit("create",{nama:"Uji Scrim",ronde:"3",privat:"1"});await idle(a.root);
  assert.match(a.root.innerHTML,/Undangan dikirim ke Garuda Gaming/);
  const state=await api("GET","/online/state",a.token);
  const room=state.rooms.find(r=>r.jenis==="scrim");
  assert.ok(room);
  await b.root.click("refresh");await idle(b.root);
  await b.root.click("page","inbox");
  assert.match(b.root.innerHTML,/Juragan Esport/);
  await b.root.click("accept",room.id);await idle(b.root);
  assert.match(b.root.innerHTML,/2\/2 tim/);
  await a.root.click("refresh");await idle(a.root);
  assert.match(a.root.innerHTML,/2\/2 tim/);
  await a.root.click("start",room.id);await idle(a.root);
  assert.match(a.root.innerHTML,/BAN HERO/);
  await b.root.click("refresh");await idle(b.root);
  assert.match(b.root.innerHTML,/BAN HERO/);
  const live=(await api("GET","/online/room?id="+room.id,a.token)).live;
  const active=live.options.length?a:b;
  const current=(await api("GET","/online/room?id="+room.id,active.token)).live;
  assert.ok(current.options.length);
  await active.root.click("heroSelect",current.options[0]);
  assert.match(active.root.innerHTML,/Konfirmasi|Ban /);
  assert.equal((await api("GET","/online/room?id="+room.id,active.token)).live.selected,null);
  await active.root.click("heroConfirm",current.options[0]);await idle(active.root);
  assert.match(active.root.innerHTML,/Pilihan:/);
  const old=Date.now;const now=old();
  try{Date.now=()=>now+3600000;await a.root.click("refresh");await idle(a.root);}finally{Date.now=old;}
  assert.match(a.root.innerHTML,/Hasil Scrim/);
  await a.root.click("replay");await idle(a.root);
  assert.match(a.root.innerHTML,/REPLAY PERTANDINGAN/);
  await a.root.click("replayFrame","1");
  assert.match(a.root.innerHTML,/Frame 2/);
  await a.root.click("back");
  await a.root.click("back");await a.root.click("back");
  await a.root.click("ownHistory");await idle(a.root);
  assert.match(a.root.innerHTML,/Tanpa poin peringkat/);
  await a.root.click("div","b");await idle(a.root);
  assert.match(a.root.innerHTML,/Belum ada riwayat/);
  a.context.oa.unmount();b.context.oa.unmount();
});

test("Royale UI live controls and replay",async()=>{
 const a=await client("RoyaleTest","Juragan Royale");
 await a.root.click("div","b");
 await a.root.click("create");
 await a.root.submit("create",{nama:"Royale Live",maksimum:"4",ronde:"1",peta:"rotasi",privat:"0"});await idle(a.root);
 const r=(await api("GET","/online/state",a.token)).rooms.find(r=>r.nama==="Royale Live");
 await api("POST","/online/room/npc",a.token,{id:r.id,jumlah:3});await a.root.click("refresh");await idle(a.root);
 await a.root.click("start",r.id);await idle(a.root);
 assert.match(a.root.innerHTML,/PILIH AREA TURUN/);
 await a.root.click("command","utara");await idle(a.root);
 assert.match(a.root.innerHTML,/oa-active[^>]*" data-oa="command" data-value="utara"/);
 const real=Date.now;let now=real();
 try{
  Date.now=()=>now+16000;await a.root.click("refresh");await idle(a.root);
  assert.match(a.root.innerHTML,/LIVE MATCH/);
  assert.match(a.root.innerHTML,/KLASEMEN RONDE/);
  await a.root.click("command","zona");await idle(a.root);
  Date.now=()=>now+3600000;await a.root.click("refresh");await idle(a.root);
  assert.match(a.root.innerHTML,/Hasil Scrim/);
  await a.root.click("replay");await idle(a.root);
  assert.match(a.root.innerHTML,/REPLAY PERTANDINGAN/);
  assert.match(a.root.innerHTML,/oa-br-map/);
 }finally{Date.now=real;a.context.oa.unmount();}
});



test("slow live poll never blocks a command or overwrites its newer selection",async()=>{
 let release,started=false,hold=false,posts=0;
 const a=await client("PollTest","Poll Test",async(m,p,d,go)=>{
  if(hold&&m==="GET"&&p.startsWith("/online/room?")){const stale=await go();started=true;await new Promise(r=>release=r);return stale}
  if(m==="POST"&&p==="/online/command")posts++;
  return go();
 });
 await a.root.click("div","b");await a.root.click("create");
 await a.root.submit("create",{nama:"Poll Match",maksimum:"4",ronde:"1",peta:"rotasi",privat:"0"});
 const r=(await api("GET","/online/state",a.token)).rooms.find(r=>r.nama==="Poll Match");
 await api("POST","/online/room/npc",a.token,{id:r.id,jumlah:3});await a.root.click("refresh");await a.root.click("start",r.id);
 hold=true;a.poll();
 for(let i=0;i<100&&!started;i++)await new Promise(r=>setTimeout(r,1));
 assert.equal(started,true);
 try{
  await a.root.click("command","utara");
  assert.equal(posts,1);
 }finally{release?.();await new Promise(r=>setTimeout(r,10));a.context.oa.unmount()}
 assert.match(a.root.innerHTML,/oa-active[^>]*" data-oa="command" data-value="utara"/);
});

test("draft role filter, complete hero names and auto selection keep server authority",async()=>{
 const a=await client("AutoDraft","Auto Draft");
 await a.root.click("create");
 await a.root.submit("create",{nama:"Auto Draft",ronde:"1",privat:"0"});
 const r=(await api("GET","/online/state",a.token)).rooms.find(r=>r.nama==="Auto Draft");
 await api("POST","/online/room/npc",a.token,{id:r.id,jumlah:1});await a.root.click("refresh");await a.root.click("start",r.id);
 let view=await api("GET","/online/room?id="+r.id,a.token);
 if(!view.live.options.length){
  const old=Date.now;try{Date.now=()=>view.live.deadline+1;await a.root.click("refresh");view=await api("GET","/online/room?id="+r.id,a.token)}finally{Date.now=old}
 }
 assert.ok(view.live.options.length);
 await a.root.click("heroRole","2");
 assert.match(a.root.innerHTML,/data-value="2" aria-pressed="true"/);
 assert.doesNotMatch(a.root.innerHTML,/data-oa="heroSelect" data-value="Rhogar"/);
 assert.match(a.root.innerHTML,/data-oa="heroSelect" data-value="Nalindra"/);
 await a.root.click("heroAuto");await idle(a.root);
 const after=await api("GET","/online/room?id="+r.id,a.token);
 assert.ok(after.live.selected||after.live.stage>view.live.stage);
 a.context.oa.unmount();
});

test("offline draft renderer sends authoritative confirmation through Online Arena",async()=>{
 let shared;
 const a=await client("SharedDraft","Shared Draft",null,{onlineDraft(l,c){shared={l,c};return true},leaveOnlineDraft(){shared=null}});
 const prev=Date.now,now=prev();
 try{
  Date.now=()=>now;await a.root.click("create");await a.root.submit("create",{nama:"Shared Draft",ronde:"1",privat:"0"});await idle(a.root);
  const r=(await api("GET","/online/state",a.token)).rooms.find(r=>r.nama==="Shared Draft");
  await api("POST","/online/room/npc",a.token,{id:r.id,jumlah:1});await a.root.click("refresh");await idle(a.root);await a.root.click("start",r.id);
  assert.ok(shared,"Online Arena must use the shared offline draft renderer");
  if(!shared.l.options.length){Date.now=()=>now+3000;await a.root.click("refresh");}
  assert.ok(shared.l.options.length);
  const h=shared.l.options[0];shared.c.select(h);
  assert.equal((await api("GET","/online/room?id="+r.id,a.token)).live.selected,null);
  await shared.c.confirm(h);
  assert.equal((await api("GET","/online/room?id="+r.id,a.token)).live.selected,h);
 }finally{Date.now=prev;a.context.oa.unmount();}
});

test("modern history uses career tables, frozen identities and original detailed result renderers for both divisions",async()=>{
 const captured=[];
 const renderer={onlineResult:(l,cfg)=>{captured.push({l,cfg,kind:"m"});return true},leaveOnlineDraft(){}};
 const royale={onlineResult:(l,cfg)=>{captured.push({l,cfg,kind:"b"});return true},remotePlaying:()=>false};
 const a=await client("HistoryModern","Juragan History",null,renderer,true,royale);
 const real=Date.now;let now=real();
 try{
  for(const d of ["m","b"]){
   const r=await api("POST","/online/room/create",a.token,{nama:"History "+d,divisi:d,ronde:1,maksimum:d==="m"?2:4,peta:"sawit"});
   await api("POST","/online/room/npc",a.token,{id:r.id,jumlah:d==="m"?1:3});
   await api("POST","/online/room/start",a.token,{id:r.id});
   now+=3600000;Date.now=()=>now;
   for(let i=0;i<400;i++){await worker.scheduled({scheduledTime:now},{DB:db});if(db.sqlite.prepare("SELECT status FROM oa_event WHERE id=?").get(r.id).status==="done")break;}
   const done=await api("GET","/online/room?id="+r.id,a.token);
   assert.equal(done.status,"done");assert.equal(done.games.length,1);assert.equal(done.games[0].hasStats,true);
   assert.ok(!JSON.stringify(done.games).includes('"seed"'));assert.ok(!JSON.stringify(done.games).includes('"config"'));
   const list=await api("GET","/online/history?divisi="+d,a.token);
   assert.equal(list.history[0].pesertaTim.find(x=>x.key==="u:"+a.id).nama,"Juragan History");
   assert.equal(list.history[0].poin,0);
   if(d==="m"){assert.equal(list.history[0].detail[0].lawanKey,done.games[0].keys.find(k=>k!=="u:"+a.id));assert.equal(done.games[0].picks.flat().length,10)}
   else assert.equal(done.games[0].placements.length,4);
   await a.root.click("ownHistory");await idle(a.root);
   await a.root.click("div",d);await idle(a.root);
   assert.match(a.root.innerHTML,/Tanpa poin peringkat/);
   assert.match(a.root.innerHTML,d==="m"?/class="kr1 oa-history-table"/:/class="pbh oa-royale-history"/);
   await a.root.click("historyKind","cup");assert.match(a.root.innerHTML,/Belum ada riwayat turnamen/);
   await a.root.click("historyKind","scrim");assert.match(a.root.innerHTML,/History [mb]/);
   await a.root.click("room",r.id);await idle(a.root);
   assert.match(a.root.innerHTML,/Hasil Scrim/);assert.doesNotMatch(a.root.innerHTML,/Kode room/);
   assert.match(a.root.innerHTML,d==="m"?/Hasil setiap game/:/Hasil setiap ronde/);
   assert.match(a.root.innerHTML,d==="m"?/Hero diban/:/Klasemen akhir/);
   await a.root.click("scoreboardDetail","0");await idle(a.root);assert.equal(captured.at(-1).kind,d);
   captured.at(-1).cfg.back();await a.root.click("back");
   await a.root.click("matchDetail","0");await idle(a.root);
   assert.match(a.root.innerHTML,/Statistik Lengkap/);assert.match(a.root.innerHTML,/Putar Replay/);
   await a.root.click("viewReplayResult");const call=captured.at(-1);assert.equal(call.kind,d);
   assert.equal(call.l.you,"u:"+a.id);
   if(d==="m"){assert.equal(call.l.final.H.length,10);assert.ok(call.l.final.H.every(h=>Number.isFinite(h.dmg)))}
   else{assert.equal(call.l.final.length,4);assert.equal(call.l.final[0].P.length,4)}
   call.cfg.back();await a.root.click("back");await a.root.click("back");
   assert.match(a.root.innerHTML,/Riwayat Pertandingan/);
   await a.root.click("back");
  }
 }finally{Date.now=real;a.context.oa.unmount();}
});

test("lobby automatically syncs invitation acceptance and match start without manual refresh or NPC actions",async()=>{
 const a=await client("AutoLobbyHost","Tim Host"),b=await client("AutoLobbyGuest","Tim Tamu");
 const clock=Date.now,now=clock();
 try{
  await a.root.click("create");
  await a.root.submit("create",{nama:"Room Otomatis",ronde:"1",privat:"1"});
  await idle(a.root);
  const r=(await api("GET","/online/state",a.token)).rooms.find(r=>r.nama==="Room Otomatis");
  assert.match(a.root.innerHTML,/1\/2 tim/);
  assert.match(a.root.innerHTML,/Slot kosong/);
  assert.match(a.root.innerHTML,/data-oa="start"[^>]* disabled/);
  assert.doesNotMatch(a.root.innerHTML,/Refresh|Tambah NPC|Isi NPC|data-oa="npc"/);
  await a.root.click("inviteList");
  await a.root.click("invite",String(b.id));
  await a.root.click("back");
  assert.match(a.root.innerHTML,/1\/2 tim/);
  await b.root.click("page","inbox");
  await b.poll();
  assert.match(b.root.innerHTML,/Tim Host/);
  await b.root.click("accept",r.id);
  assert.match(b.root.innerHTML,/2\/2 tim/);
  Date.now=()=>now+5000;
  await a.poll();
  assert.match(a.root.innerHTML,/2\/2 tim/);
  assert.doesNotMatch(a.root.innerHTML,/Slot kosong|data-oa="start"[^>]* disabled/);
  await a.root.click("start",r.id);
  assert.match(a.root.innerHTML,/BAN HERO/);
  Date.now=()=>now+7500;
  await b.poll();
  assert.match(b.root.innerHTML,/BAN HERO/);
  assert.doesNotMatch(b.root.innerHTML,/Refresh|Tambah NPC|Isi NPC/);
 }finally{Date.now=clock;a.context.oa.unmount();b.context.oa.unmount();}
});

test("room creation, join and start complete on their authoritative response without waiting for global state",async()=>{
 const calls=[];
 const a=await client("FastHost","Fast Host",async(m,p,d,go)=>{calls.push(m+" "+p.split("?")[0]);return go()});
 const b=await client("FastGuest","Fast Guest");
 const only=async(fn,expected)=>{calls.length=0;await fn();await idle(a.root);assert.deepEqual(calls,expected)};
 try{
  await a.root.click("create");
  await only(()=>a.root.submit("create",{nama:"Fast Room",ronde:"1",privat:"0"}),["POST /online/room/create"]);
  assert.match(a.root.innerHTML,/1\/2 tim/);
  const r=(await api("GET","/online/state",a.token)).rooms.find(r=>r.nama==="Fast Room");
  await api("POST","/online/room/join",b.token,{id:r.id});
  await only(()=>a.root.click("refresh"),["GET /online/room"]);
  assert.match(a.root.innerHTML,/2\/2 tim/);
  await only(()=>a.root.click("start",r.id),["POST /online/room/start"]);
  assert.match(a.root.innerHTML,/BAN HERO/);
  await a.root.click("back");assert.match(a.root.innerHTML,/Berlangsung/);
  await a.root.click("back");assert.match(a.root.innerHTML,/PERTANDINGAN BERLANGSUNG/);
  await only(()=>a.root.click("ownHistory"),["GET /online/history"]);
 }finally{a.context.oa.unmount();b.context.oa.unmount()}
});

test("joining by code or accepting invite does not fetch state twice",async()=>{
 const calls=[];
 const a=await client("JoinHost","Join Host");
 const b=await client("JoinGuest","Join Guest",async(m,p,d,go)=>{calls.push(m+" "+p.split("?")[0]);return go()});
 try{
  await a.root.click("create");await a.root.submit("create",{nama:"Join Room",ronde:"1",privat:"0"});
  const r=(await api("GET","/online/state",a.token)).rooms.find(r=>r.nama==="Join Room");
  const room=await api("GET","/online/room?id="+r.id,a.token);
  await b.root.click("page","scrim");calls.length=0;
  await b.root.submit("code",{kode:room.kode});await idle(b.root);
  assert.deepEqual(calls,["POST /online/room/join"]);assert.match(b.root.innerHTML,/2\/2 tim/);
  await b.root.click("leave",r.id);await idle(b.root);
  await api("POST","/online/room/invite",a.token,{id:r.id,target:b.id});
  await b.root.click("refresh");await b.root.click("page","inbox");calls.length=0;
  await b.root.click("accept",r.id);await idle(b.root);
  assert.deepEqual(calls,["POST /online/invite/respond"]);assert.match(b.root.innerHTML,/2\/2 tim/);
  await b.root.click("back");await b.root.click("back");await b.root.click("page","inbox");
  assert.match(b.root.innerHTML,/Tidak ada undangan baru/);
 }finally{a.context.oa.unmount();b.context.oa.unmount()}
});

test("shared live UI displays pending input before the server replies and confirms only after response",async()=>{
 let captured,release,started=false;
 const renderer={onlineGame:(l,cfg)=>{captured={l,cfg};return true},onlineDraft:()=>true,leaveOnlineDraft(){}};
 const a=await client("ImmediateUI","Immediate UI",async(m,p,d,go)=>{
  if(m==="POST"&&p==="/online/command"){started=true;await new Promise(r=>release=r)}
  return go()
 },renderer,true);
 const real=Date.now;let now=real();Date.now=()=>now;
 try{
  await a.root.click("create");await a.root.submit("create",{nama:"Input Delay",ronde:"1",privat:"0"});
  const r=(await api("GET","/online/state",a.token)).rooms.find(r=>r.nama==="Input Delay");
  await api("POST","/online/room/npc",a.token,{id:r.id,jumlah:1});
  await a.root.click("refresh");await a.root.click("start",r.id);
  let v=await api("GET","/online/room?id="+r.id,a.token);
  for(let i=0;i<25&&v.live.phase!=="match";i++){now=v.live.deadline;v=await api("GET","/online/room?id="+r.id,a.token)}
  await a.root.click("refresh");assert.equal(captured.l.phase,"match");
  const before=captured.cfg.revision;
  const submitted=captured.cfg.command("tactic:0");
  assert.equal(started,true);
  assert.equal(captured.cfg.pending,"tactic:0");
  assert.equal(captured.cfg.revision,before);
  assert.equal((await api("GET","/online/room?id="+r.id,a.token)).live.selected,null);
  release();await submitted;
  assert.equal(captured.cfg.pending,"");
  assert.ok(captured.cfg.revision>before);
  assert.equal(captured.l.selected,"tactic:0");
 }finally{release?.();Date.now=real;a.context.oa.unmount()}
});

test("online player can report, block and unblock through UI",async()=>{
 const a=await client("ReportUI","Safe Club A"), b=await client("BlockedUI","Safe Club B");
 try{
  await a.root.click("refresh");await idle(a.root);
  await a.root.click("page","leaderboard");
  await a.root.click("profile",String(b.id));await idle(a.root);
  assert.match(a.root.innerHTML,/Laporkan Profil/);
  await a.root.click("reportProfile");
  await a.root.submit("report",{reason:"spam"});await idle(a.root);
  assert.match(a.root.innerHTML,/Laporan/);
  await a.root.click("blockProfile");
  await a.root.click("confirmBlock",String(b.id));await idle(a.root);
  assert.doesNotMatch(a.root.innerHTML,/Safe Club B/);
  await a.root.click("safety");await idle(a.root);
  assert.match(a.root.innerHTML,/Safe Club B/);
  await a.root.click("unblock",String(b.id));await idle(a.root);
  assert.match(a.root.innerHTML,/Belum ada pengguna diblokir/);
 }finally{a.context.oa.unmount();b.context.oa.unmount();}
});
