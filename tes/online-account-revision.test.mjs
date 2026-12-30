import {test} from "node:test";
import assert from "node:assert/strict";
import worker from "../server/akun.js";
import {localD1} from "./online-d1.mjs";
import vm from "node:vm";
import {readFileSync} from "node:fs";
const source=readFileSync(new URL("../game/akun.js",import.meta.url),"utf8");
const key="a".repeat(64);
async function api(DB,path,body,token,method="POST"){
 const r=await worker.fetch(new Request("https://local.test"+path,{method,headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},...(body?{body:JSON.stringify(body)}:{})}),{DB});
 return {status:r.status,data:await r.json()};
}
function client(DB,initial=[],deriveGate=null){
 const data=new Map(initial),handlers={},calls=[];let reloaded=0;
 const mg={addEventListener(n,f){handlers[n]=f}};
 const context=vm.createContext({location:{protocol:"file:",search:"?server=https://local.test",reload(){reloaded++}},URLSearchParams,localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},crypto:deriveGate?{subtle:{importKey:async(...args)=>{await deriveGate;return crypto.subtle.importKey(...args)},deriveBits:crypto.subtle.deriveBits.bind(crypto.subtle)}}:crypto,TextEncoder,TextDecoder,Blob,Response,AbortController,setTimeout,clearTimeout,setInterval:()=>1,document:{getElementById:()=>mg,addEventListener(){},hidden:false},addEventListener(){},navigator:{onLine:true},window:{},btoa,atob,fetch:async(url,init)=>{calls.push([url,init.method]);return worker.fetch(new Request(url,init),{DB})}});
 vm.runInContext(source+"\nglobalThis.api=Akun;",context);
 const a=context.api;
 a.siap({kunci:["karier","tutor"],cadangan:["cadangan"],ada:()=>data.has("karier"),berhenti(){},es:x=>String(x),modal:(title,body,opts)=>{opts.find(x=>x[0]==="Sudah disimpan")?.[1]()},draw(){},masuk(){},main:()=>false,sela:()=>false,ringkas:()=>data.get("karier")||"kosong"});
 function form(mode,name,password="test-sandi-123"){
  a.aksi.akm({v:mode});
  for(const [k,v] of [["n",name],["p",password],["p2",password]])handlers.input({target:{dataset:{ak:k},value:v}});
  return handlers.submit({preventDefault(){},target:{matches:()=>true}});
 }
 return {a,data,calls,form,reloaded:()=>reloaded};
}
async function waitUntil(f){for(let i=0;i<150;i++){if(f())return;await new Promise(r=>setTimeout(r,20))}assert.fail("Timed out waiting for auth operation")}
test("reserved username login uses invalid credentials, registration still rejects it",async()=>{
 const DB=localD1();
 assert.equal((await api(DB,"/masuk",{nama:"admin",kunci:key})).data.galat,"salah");
 assert.equal((await api(DB,"/daftar",{nama:"admin",kunci:key})).data.galat,"nama_dipakai");
});
test("new registration isolates previous career and preserves an owner backup",async()=>{
 const DB=localD1(),old="KARIER-AKUN-LAMA";
 const c=client(DB,[["karier",old],["cadangan","save sebelumnya"],["tutor","1"],["ee_akun",JSON.stringify({n:"AkunLama",t:"",punya:"AkunLama",h:"old",ver:1})]]);
 c.form("daftar","AkunBaru");await waitUntil(()=>c.a.nama()==="AkunBaru");
 await new Promise(r=>setTimeout(r,100));
 assert.equal(c.data.has("karier"),false);
 assert.equal(c.data.has("cadangan"),false);
 assert.equal(c.data.has("tutor"),false);
 assert.ok([...c.data.values()].some(v=>v.includes(old)));
 assert.equal(c.reloaded(),1);
 const acc=c.a._uji.A();
 const s=await api(DB,"/simpan?ringkas",null,acc.t,"GET");
 assert.equal(s.data.ver,0);
});
test("login mode cannot change while password derivation is pending",async()=>{
 const DB=localD1();let release;const gate=new Promise(r=>release=r);
 const c=client(DB,[],gate);c.form("masuk","UnknownUser");
 c.a.aksi.akm({v:"daftar"});release();
 await waitUntil(()=>c.calls.some(([url])=>url.endsWith("/masuk")||url.endsWith("/daftar")));
 assert.equal(c.calls[0][0],"https://local.test/masuk");
});
test("existing account restores its own server career instead of a previous owner's local career",async()=>{
 const DB=localD1(),a=client(DB);a.form("daftar","FirstUser");await waitUntil(()=>a.reloaded()>0);
 const first=a.a._uji.A();
 const own="Karier milik FirstUser",packet="t"+Buffer.from(JSON.stringify({v:1,s:{karier:own}})).toString("base64");
 assert.equal((await api(DB,"/simpan",{ver:0,data:packet,ket:"Karier FirstUser"},first.t,"PUT")).status,200);
 const b=client(DB,[["karier","Karier pemilik lain"],["ee_akun",JSON.stringify({n:"OtherUser",t:"",punya:"OtherUser",id:999,h:"x",ver:0})]]);
 b.form("masuk","FirstUser");await waitUntil(()=>b.reloaded()>0);
 assert.equal(b.data.get("karier"),own);
 assert.equal(b.a._uji.A().id,first.id);
 assert.equal(b.a._uji.A().ver,1);
 assert.ok([...b.data.values()].some(v=>v.includes("Karier pemilik lain")));
});
test("legacy interrupted cross-account session requires login and never syncs wrong-owner data",async()=>{
 const DB=localD1(),a=await api(DB,"/daftar",{nama:"TargetUser",kunci:key});
 const c=client(DB,[["karier","Karier milik lain"],["ee_akun",JSON.stringify({n:"TargetUser",t:a.data.token,punya:"OldUser",ver:0,h:""})]]);
 assert.equal(c.a.perlu(),true);
 await c.a._uji.sinkron(1);
 const remote=await api(DB,"/simpan",null,a.data.token,"GET");
 assert.equal(remote.data.ver,0);
 assert.equal(c.data.get("karier"),"Karier milik lain");
});
test("switch back restores unsynced own archive by account ID, never a newly registered same name",async()=>{
 const DB=localD1(),a=client(DB);a.form("daftar","ReturnUser");await waitUntil(()=>a.reloaded()>0);
 const first=a.a._uji.A();
 const b=client(DB,[["karier","Unsynced first career"],["ee_akun",JSON.stringify({...first,t:""})]]);
 b.form("daftar","SecondUser");await waitUntil(()=>b.reloaded()>0);
 const initial=[...b.data];const next=JSON.parse(b.data.get("ee_akun"));next.t="";
 const c=client(DB,initial.map(([k,v])=>[k,k==="ee_akun"?JSON.stringify(next):v]));
 c.form("masuk","ReturnUser");await waitUntil(()=>c.reloaded()>0);
 assert.equal(c.data.get("karier"),"Unsynced first career");
 assert.equal(c.a._uji.A().id,first.id);
 const enc=new TextEncoder(),secret=await crypto.subtle.importKey("raw",enc.encode("test-sandi-123"),"PBKDF2",false,["deriveBits"]);
 const password=Buffer.from(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:enc.encode("esports-empire|returnuser"),iterations:210000},secret,256)).toString("hex");
 assert.equal((await api(DB,"/hapus",{kunci:password},c.a._uji.A().t)).status,200);
 const d=client(DB,[...c.data].map(([k,v])=>[k,k==="ee_akun"?JSON.stringify({...c.a._uji.A(),t:""}):v]));
 d.form("daftar","ReturnUser");await waitUntil(()=>d.reloaded()>0);
 assert.notEqual(d.a._uji.A().id,first.id);assert.equal(d.data.has("karier"),false);
});
