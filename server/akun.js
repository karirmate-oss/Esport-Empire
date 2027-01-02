import {storeRoute,storeCleanup,verifyAdCallback,registerAd} from "./store.mjs";
import {BillingError,billingCleanup} from "./play-billing.mjs";
import {moderationRoute} from "./online-safety.mjs";
import {publicPage} from "./public-pages.mjs";
import { onlineRoute, cleanupOnline, maintenance } from "./online-arena.js";
import { adminRoute, halamanAdmin, hapusAdmin, diblokir, detak, catatBeli } from "./admin.js";
// Server akun Esports Empire (Cloudflare Worker + D1). Hanya menyimpan username, sidik password, dan simpanan game.
// Password asli tidak pernah dikirim: HP mengolahnya dulu dengan PBKDF2, server menyimpan sidik bergaram dari hasilnya.
const HARI=864e5,UMUR=180*HARI,MAKS=1.6e6,te=new TextEncoder;
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""),acak=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const sidik=async s=>hex(await crypto.subtle.digest("SHA-256",te.encode(s)));
const sama=(a,b)=>{if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0};
const HDR={"content-type":"application/json; charset=utf-8","access-control-allow-origin":"*","access-control-allow-headers":"content-type,authorization","access-control-allow-methods":"GET,POST,PUT,OPTIONS","access-control-max-age":"86400","cache-control":"no-store","x-content-type-options":"nosniff"};
const jwb=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:HDR});
class Gagal extends Error{constructor(kode,s=400,x={}){super(kode);this.s=s;this.x=x}}
// kode pemulihan: 16 huruf dan angka tanpa yang mudah tertukar
const HRF="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",kodeP=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(x=>HRF[x%32]).join("").replace(/(.{4})(?=.)/g,"$1-"),rapiK=k=>String(k||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
const LARANG=/^(admin|administrator|moderator|official|support|system|esportsempire|esports_empire|anonim|null|undefined)$/;
const cekNama=(n,daftar=false)=>{if(typeof n!=="string"||!/^[A-Za-z0-9_]{4,14}$/.test(n))throw new Gagal("nama_salah");const k=n.toLowerCase();if(daftar&&LARANG.test(k))throw new Gagal("nama_dipakai",409);return k},cekKunci=k=>{if(typeof k!=="string"||!/^[0-9a-f]{64}$/.test(k))throw new Gagal("kunci_salah");return k};
// batas percobaan. Alamat IP hanya disimpan sebagai sidik harian yang kedaluwarsa sendiri
const batas=async(db,k,maks,menit)=>{const t=Date.now(),r=await db.prepare("INSERT INTO coba(k,n,sampai) VALUES(?1,1,?2) ON CONFLICT(k) DO UPDATE SET n=CASE WHEN sampai<?3 THEN 1 ELSE n+1 END,sampai=CASE WHEN sampai<?3 THEN ?2 ELSE sampai END RETURNING n,sampai").bind(k,t+menit*6e4,t).first();if(r.n>maks)throw new Gagal("terlalu_sering",429,{tunggu:Math.ceil((r.sampai-t)/6e4)})};
const buatSesi=async(db,id)=>{const t=acak(32);await db.prepare("INSERT INTO sesi(sidik,akun,sampai) VALUES(?,?,?)").bind(await sidik(t),id,Date.now()+UMUR).run();return t};
const siapa=async(r,db)=>{const m=/^Bearer ([0-9a-f]{64})$/.exec(r.headers.get("authorization")||"");if(!m)throw new Gagal("belum_masuk",401);const s=await sidik(m[1]),t=Date.now(),a=await db.prepare("SELECT a.id,a.nama,a.garam,a.sidik,s.sampai,(SELECT v FROM atur WHERE k='perbaikan') AS perbaikan FROM sesi s JOIN akun a ON a.id=s.akun WHERE s.sidik=? AND s.sampai>?").bind(s,t).first();if(!a)throw new Gagal("belum_masuk",401);if(a.sampai<t+UMUR-7*HARI)await db.prepare("UPDATE sesi SET sampai=? WHERE sidik=?").bind(t+UMUR,s).run();return{...a,sesi:s}};
const cekSandi=async(a,k)=>sama(a.sidik,await sidik(a.garam+k));
const badan=async(r,maks=4096)=>{const n=+(r.headers.get("content-length")||0);if(n>maks)throw new Gagal("terlalu_besar",413);const t=await r.text();if(t.length>maks)throw new Gagal("terlalu_besar",413);try{const o=JSON.parse(t);if(o&&typeof o==="object")return o}catch{}throw new Gagal("isi_salah")};
const RUTE={
"GET /":async()=>jwb({ok:1,nama:"Esports Empire"}),
"POST /daftar":async(r,db,ip)=>{await batas(db,"d:"+ip,40,60);const b=await badan(r),n=cekNama(b.nama,true),k=cekKunci(b.kunci),g=acak(16),p=kodeP();const x=await db.prepare("INSERT INTO akun(nama,kunci_nama,garam,sidik,pulih,dibuat) VALUES(?,?,?,?,?,?) ON CONFLICT(kunci_nama) DO NOTHING RETURNING id").bind(b.nama,n,g,await sidik(g+k),await sidik(n+rapiK(p)),Date.now()).first();if(!x)throw new Gagal("nama_dipakai",409);return jwb({token:await buatSesi(db,x.id),nama:b.nama,id:x.id,pulih:p},201)},
"POST /masuk":async(r,db,ip)=>{const b=await badan(r),n=cekNama(b.nama),k=cekKunci(b.kunci);await batas(db,"m:"+ip+n,10,10);await batas(db,"n:"+n,60,10);const a=await db.prepare("SELECT id,nama,garam,sidik FROM akun WHERE kunci_nama=?").bind(n).first();if(!await cekSandi(a||{garam:"0",sidik:"0".repeat(64)},k)||!a)throw new Gagal("salah",401);if(await diblokir(db,a.id))throw new Gagal("diblokir",403);await db.prepare("DELETE FROM coba WHERE k=? OR sampai<?").bind("m:"+ip+n,Date.now()).run();return jwb({token:await buatSesi(db,a.id),nama:a.nama,id:a.id})},
"POST /pulih":async(r,db,ip)=>{const b=await badan(r),n=cekNama(b.nama),k=cekKunci(b.kunci);await batas(db,"p:"+ip+n,8,30);await batas(db,"q:"+n,30,60);const a=await db.prepare("SELECT id,nama,pulih FROM akun WHERE kunci_nama=?").bind(n).first();if(!sama(a?.pulih||"0".repeat(64),await sidik(n+rapiK(b.kode)))||!a)throw new Gagal("kode_salah",401);if(await diblokir(db,a.id))throw new Gagal("diblokir",403);const g=acak(16),p=kodeP();await db.batch([db.prepare("UPDATE akun SET garam=?,sidik=?,pulih=? WHERE id=?").bind(g,await sidik(g+k),await sidik(n+rapiK(p)),a.id),db.prepare("DELETE FROM sesi WHERE akun=?").bind(a.id)]);return jwb({token:await buatSesi(db,a.id),nama:a.nama,id:a.id,pulih:p})},
"POST /sandi":async(r,db,ip)=>{const a=await siapa(r,db),b=await badan(r);await batas(db,"s:"+a.id,10,10);if(!await cekSandi(a,cekKunci(b.lama)))throw new Gagal("salah",403);const g=acak(16);await db.batch([db.prepare("UPDATE akun SET garam=?,sidik=? WHERE id=?").bind(g,await sidik(g+cekKunci(b.kunci)),a.id),db.prepare("DELETE FROM sesi WHERE akun=? AND sidik<>?").bind(a.id,a.sesi)]);return jwb({ok:1})},
"POST /keluar":async(r,db)=>{const a=await siapa(r,db);await db.prepare("DELETE FROM sesi WHERE sidik=?").bind(a.sesi).run();return jwb({ok:1})},
"POST /hapus":async(r,db)=>{const a=await siapa(r,db),b=await badan(r);await batas(db,"h:"+a.id,10,10);if(!await cekSandi(a,cekKunci(b.kunci)))throw new Gagal("salah",403);await db.batch([...cleanupOnline(db,a.id),...storeCleanup(db,a.id),billingCleanup(db,a.id),...hapusAdmin(db,a.id),db.prepare("DELETE FROM simpan WHERE akun=?").bind(a.id),db.prepare("DELETE FROM sesi WHERE akun=?").bind(a.id),db.prepare("DELETE FROM coba WHERE k=? OR k=? OR k=? OR k=? OR k=? OR k=? OR (substr(k,1,2) IN ('m:','p:') AND substr(k,27)=?)").bind("n:"+a.nama.toLowerCase(),"q:"+a.nama.toLowerCase(),"s:"+a.id,"h:"+a.id,"oa:"+a.id,"oa-live:"+a.id,a.nama.toLowerCase()),db.prepare("DELETE FROM akun WHERE id=?").bind(a.id)]);return jwb({ok:1})},
"POST /detak":async(r,db)=>{const a=await siapa(r,db),b=await badan(r);return jwb(await detak(db,a.id,!!b.pergi))},
"POST /beli":async()=>{throw new Gagal("billing_disabled",403)},
"GET /simpan":async(r,db)=>{const a=await siapa(r,db),x=await db.prepare(new URL(r.url).searchParams.has("ringkas")?"SELECT ver,ket,waktu FROM simpan WHERE akun=?":"SELECT ver,ket,waktu,data FROM simpan WHERE akun=?").bind(a.id).first();return jwb(x||{ver:0})},
// ver: nomor simpanan server yang terakhir dilihat HP ini. Kalau server sudah lebih baru, ditolak supaya tidak menimpa HP lain
"PUT /simpan":async(r,db)=>{const a=await siapa(r,db);await batas(db,"w:"+a.id,60,10);const b=await badan(r,MAKS);if(typeof b.data!=="string"||!b.data||!Number.isInteger(b.ver)||b.ver<0||typeof b.ket!=="string"||b.ket.length>200)throw new Gagal("isi_salah");const t=Date.now(),x=await db.prepare("INSERT INTO simpan(akun,ver,data,ket,waktu) SELECT ?1,1,?2,?3,?4 WHERE ?5=0 OR EXISTS(SELECT 1 FROM simpan WHERE akun=?1) ON CONFLICT(akun) DO UPDATE SET ver=ver+1,data=?2,ket=?3,waktu=?4 WHERE ver=?5 RETURNING ver").bind(a.id,b.data,b.ket,t,b.ver).first();if(!x){const y=await db.prepare("SELECT ver,ket,waktu FROM simpan WHERE akun=?").bind(a.id).first();throw new Gagal("beda",409,y||{ver:0})}return jwb({ver:x.ver,waktu:t})}
};
export default{async scheduled(controller,env){const now=controller.scheduledTime||Date.now();await env.DB.batch([env.DB.prepare("DELETE FROM coba WHERE sampai<?").bind(now),env.DB.prepare("DELETE FROM sesi WHERE sampai<?").bind(now)]);await maintenance(env.DB,now,32)},async fetch(r,env){if(r.method==="OPTIONS")return new Response(null,{status:204,headers:HDR});try{const page=publicPage(r,env);if(page)return page;const moderation=await moderationRoute(r,env);if(moderation)return moderation;const path=new URL(r.url).pathname;
if(path==="/admin"&&r.method==="GET")return halamanAdmin();
if(path.startsWith("/admin/")){
 const a=await siapa(r,env.DB);
 return jwb(await adminRoute(r,env.DB,a,{body:badan,Gagal,sidik,acak}));
}
if(path==="/store/ad-callback"&&r.method==="GET"){return jwb(await registerAd(env.DB,await verifyAdCallback(r.url,env)))}
if(path.startsWith("/store/")){const a=await siapa(r,env.DB);if(a.perbaikan)throw new Gagal("perbaikan",503);await batas(env.DB,"store:"+a.id,60,10);return jwb(await storeRoute(r,env,a,{body:badan}))}
if(path.startsWith("/online/")){
 const a=await siapa(r,env.DB);
 if(a.perbaikan)throw new Gagal("perbaikan",503);
 if(r.method==="POST"){
   // A live manager must not exhaust the room-management quota through play.
   if(path==="/online/command")await batas(env.DB,"oa-live:"+a.id,120,1);
   else await batas(env.DB,"oa:"+a.id,120,10);
 }
 return jwb(await onlineRoute(r,env.DB,a,{body:badan,fail:(code,status)=>new Gagal(code,status),requireTerms:env.REQUIRE_ONLINE_TERMS==="1"}));
}
const f=RUTE[r.method+" "+path];if(!f)throw new Gagal("tidak_ada",404);const ip=(await sidik((r.headers.get("cf-connecting-ip")||"-")+new Date().toISOString().slice(0,10))).slice(0,24);return await f(r,env.DB,ip)}catch(e){if(e instanceof Gagal)return jwb({galat:e.message,...e.x},e.s);if(e instanceof BillingError)return jwb({galat:e.code},["billing_disabled","ads_disabled"].includes(e.code)?503:400);console.error(e?.message);return jwb({galat:"server"},500)}}};
