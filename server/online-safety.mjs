// Community controls share the authenticated account and D1 transaction boundary.
const q=(db,sql,...p)=>db.prepare(sql).bind(...p),first=(db,sql,...p)=>q(db,sql,...p).first(),all=async(db,sql,...p)=>(await q(db,sql,...p).all()).results||[];
export const TERMS_VERSION=1;
const reasons=new Set(["nama_tidak_pantas","pelecehan","penyamaran","spam","lainnya"]);
export const suspended=(db,id)=>first(db,"SELECT 1 AS yes FROM oa_suspension WHERE akun=?",id);
export const accepted=(db,id)=>first(db,"SELECT 1 AS yes FROM oa_terms WHERE akun=? AND version=?",id,TERMS_VERSION);
export async function blockedIds(db,id){const rows=await all(db,"SELECT CASE WHEN blocker=? THEN target ELSE blocker END AS id FROM oa_block WHERE blocker=? OR target=?",id,id,id);return new Set(rows.map(x=>x.id))}
export const blockBetween=(db,a,b)=>first(db,"SELECT 1 AS yes FROM oa_block WHERE (blocker=? AND target=?) OR (blocker=? AND target=?)",a,b,b,a);
export async function safetyRoute(route,request,db,account,{body,error,now,visibleRoom}){
 const id=account.id;
 if(route==="GET /online/safety"){
   const [terms,blocks,ban]=await Promise.all([accepted(db,id),all(db,"SELECT b.target AS id, COALESCE(json_extract(o.profil,'$.nama'),'Organisasi') AS nama FROM oa_block b LEFT JOIN oa_org o ON o.akun=b.target WHERE b.blocker=? ORDER BY b.created DESC LIMIT 100",id),suspended(db,id)]);
   return {version:TERMS_VERSION,accepted:!!terms,blocked:blocks,suspended:!!ban};
 }
 if(route==="POST /online/terms"){
   const b=await body(request);if(b.accept!==true||b.version!==TERMS_VERSION)error("isi_salah");
   await q(db,"INSERT INTO oa_terms(akun,version,accepted) VALUES(?,?,?) ON CONFLICT(akun) DO UPDATE SET version=excluded.version,accepted=excluded.accepted",id,TERMS_VERSION,now).run();
   return {ok:1};
 }
 if(route==="POST /online/block"){
   const b=await body(request),target=Number(b.target);
   if(!Number.isSafeInteger(target)||target<=0||target===id||typeof b.block!=="boolean")error("isi_salah");
   if(!b.block){await q(db,"DELETE FROM oa_block WHERE blocker=? AND target=?",id,target).run();return {ok:1}}
   if(!await first(db,"SELECT 1 AS yes FROM oa_org WHERE akun=?",target))error("profil_tidak_ada",404);
   const count=await first(db,"SELECT COUNT(*) AS n FROM oa_block WHERE blocker=?",id);
   if(count.n>=100&&!await first(db,"SELECT 1 AS yes FROM oa_block WHERE blocker=? AND target=?",id,target))error("terlalu_banyak_blokir",409);
   await db.batch([q(db,"INSERT INTO oa_block(blocker,target,created) VALUES(?,?,?) ON CONFLICT(blocker,target) DO NOTHING",id,target,now),q(db,"UPDATE oa_invite SET status='declined' WHERE status='pending' AND ((akun=? AND pengirim=?) OR (akun=? AND pengirim=?))",id,target,target,id)]);
   return {ok:1};
 }
 if(route==="POST /online/report"){
   const b=await body(request);if(!reasons.has(b.reason)||!["profile","room"].includes(b.kind))error("isi_salah");
   let target,subject,evidence;
   if(b.kind==="profile"){
     target=Number(b.target);subject=String(target);
     if(!Number.isSafeInteger(target)||target<=0||target===id)error("isi_salah");
     const p=await first(db,"SELECT profil FROM oa_org WHERE akun=?",target);if(!p)error("profil_tidak_ada",404);
     const v=JSON.parse(p.profil);evidence=JSON.stringify({nama:v.nama,manajer:v.manajer,username:v.username,logoImage:v.logoImage,managerPhoto:v.managerPhoto,players:Object.values(v.divisi||{}).flat().map(p=>({nama:p.nama,photo:p.photo}))});
   }else{
     if(typeof b.event!=="string"||b.event.length>100)error("isi_salah");
     const room=await visibleRoom(b.event);if(!room||!room.host||room.host===id)error("room_tidak_ada",404);
     target=room.host;subject=room.id;evidence=JSON.stringify({nama:room.nama});
   }
   // Store only the reported public fields; never store password, private save, or contact data.
   const exists=await first(db,"SELECT id FROM oa_report WHERE reporter=? AND kind=? AND subject=?",id,b.kind,subject);
   if(exists)return {ok:1,id:exists.id};
   const count=await first(db,"SELECT COUNT(*) AS n FROM oa_report WHERE reporter=? AND created>=?",id,now-86400000);
   if(count.n>=20)error("terlalu_sering",429);
   const reportId=crypto.randomUUID();
   await q(db,"INSERT INTO oa_report(id,reporter,target,kind,subject,reason,evidence,created) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(reporter,kind,subject) DO NOTHING",reportId,id,target,b.kind,subject,b.reason,evidence,now).run();
   const saved=await first(db,"SELECT id FROM oa_report WHERE reporter=? AND kind=? AND subject=?",id,b.kind,subject);
   return {ok:1,id:saved.id};
 }
 return null;
}
export function safetyCleanup(db,id){return [
 q(db,"DELETE FROM oa_terms WHERE akun=?",id),q(db,"DELETE FROM oa_block WHERE blocker=? OR target=?",id,id),
 q(db,"DELETE FROM oa_report WHERE reporter=? OR target=?",id,id),q(db,"DELETE FROM oa_suspension WHERE akun=?",id)
]}
const response=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
const secureEqual=async(a,b)=>{const enc=new TextEncoder(),[x,y]=await Promise.all([crypto.subtle.digest("SHA-256",enc.encode(a)),crypto.subtle.digest("SHA-256",enc.encode(b))]);let d=0;const u=new Uint8Array(x),v=new Uint8Array(y);for(let i=0;i<u.length;i++)d|=u[i]^v[i];return d===0};
// Independent admin-only secret, not a player session and never shipped to clients.
export async function moderationRoute(request,env){
 const path=new URL(request.url).pathname;
 if(!path.startsWith("/moderation/"))return null;
 const secret=env.MODERATION_KEY,auth=request.headers.get("authorization")||"";
 if(typeof secret!=="string"||secret.length<32)return response({galat:"tidak_tersedia"},503);
 if(!(await secureEqual(auth,"Bearer "+secret)))return response({galat:"tidak_diizinkan"},403);
 const db=env.DB,now=Date.now();
 if(request.method==="GET"&&path==="/moderation/reports"){
   const rows=await all(db,"SELECT * FROM oa_report WHERE status='pending' ORDER BY created,id LIMIT 100");
   return response({reports:rows});
 }
 if(request.method==="POST"&&path==="/moderation/review"){
   let b;try{const raw=await request.text();if(raw.length>2048)return response({galat:"isi_salah"},400);b=JSON.parse(raw)}catch{return response({galat:"isi_salah"},400)}
   if(typeof b?.id!=="string"||!["dismiss","hide_room","suspend"].includes(b.action))return response({galat:"isi_salah"},400);
   const r=await first(db,"SELECT * FROM oa_report WHERE id=? AND status='pending'",b.id);if(!r)return response({galat:"tidak_ada"},404);
   if(b.action==="hide_room"&&r.kind!=="room")return response({galat:"isi_salah"},400);
   const ops=[];
   if(b.action==="hide_room")ops.push(q(db,"UPDATE oa_event SET nama='Room dimoderasi',status=CASE WHEN status='open' THEN 'cancelled' ELSE status END WHERE id=?",r.subject));
   if(b.action==="suspend"){
     // Strip published media from profile and room entries in bounded SQL writes.
     const paths=["$.logoImage","$.managerPhoto",...["m","b"].flatMap(d=>Array.from({length:d==="m"?5:4},(_,i)=>"$.divisi."+d+"["+i+"].photo"))].map(p=>"'"+p+"'").join(",");
     ops.push(q(db,"UPDATE oa_org SET profil=json_remove(profil,"+paths+") WHERE akun=?",r.target));
     ops.push(q(db,"UPDATE oa_entry SET profil=json_remove(profil,"+paths+") WHERE akun=?",r.target));
     ops.push(q(db,"INSERT INTO oa_suspension(akun,created,reason) VALUES(?,?,?) ON CONFLICT(akun) DO UPDATE SET reason=excluded.reason",r.target,now,r.reason));
     ops.push(q(db,"UPDATE oa_event SET nama='Room dimoderasi',status=CASE WHEN status='open' THEN 'cancelled' ELSE status END WHERE host=?",r.target));
     ops.push(q(db,"UPDATE oa_invite SET status='declined' WHERE status='pending' AND (akun=? OR pengirim=?)",r.target,r.target));
   }
   ops.push(q(db,"UPDATE oa_report SET status=? WHERE id=? AND status='pending'",b.action==="dismiss"?"dismissed":"resolved",r.id));
   await db.batch(ops);return response({ok:1});
 }
 if(request.method==="POST"&&path==="/moderation/unsuspend"){
   let b;try{const raw=await request.text();if(raw.length>200)return response({galat:"isi_salah"},400);b=JSON.parse(raw)}catch{return response({galat:"isi_salah"},400)}
   if(!Number.isSafeInteger(b?.target)||b.target<1)return response({galat:"isi_salah"},400);
   await q(db,"DELETE FROM oa_suspension WHERE akun=?",b.target).run();return response({ok:1});
 }
 return response({galat:"tidak_ada"},404);
}
