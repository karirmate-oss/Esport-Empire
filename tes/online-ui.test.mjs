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
async function client(name,club,hook=null) {
  const user=await api("POST","/daftar",null,{nama:name,kunci:"a".repeat(64)});
  const token=user.token;
  const squad=n=>Array.from({length:n},(_,i)=>({nama:"Pemain "+i,ovr:60+i}));
  const profile={nama:club,manajer:name,jabatan:"Pemilik",logo:1,warna:2,divisi:{m:squad(5),b:squad(4)},trofi:[]};
  const root=new Root();
  let poll;
  const context=vm.createContext({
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
  assert.match(a.root.innerHTML,/\+0 poin/);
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
 await a.root.click("npc","3");await idle(a.root);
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
 await a.root.click("npc","3");await a.root.click("start",r.id);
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
 await a.root.click("npc","1");await a.root.click("start",r.id);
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
