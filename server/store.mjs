import {PRODUCTS} from "./play-products.mjs";
import {accountBinding,verifyWithGoogle,registerVerifiedPurchase,ownedProducts,BillingError,product} from "./play-billing.mjs";
const q=(db,sql,...args)=>db.prepare(sql).bind(...args);
const fail=code=>{throw new BillingError(code)};
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("");
const digest=async t=>hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t)));
const validCareer=c=>typeof c==="string"&&/^[a-f0-9]{32}$/.test(c);
export const billingEnabled=env=>env.PLAY_BILLING_ENABLED==="1"&&!!env.PLAY_SERVICE_ACCOUNT_JSON&&env.PLAY_REFUND_QA==="1";
export const adsEnabled=env=>env.ADMOB_REWARDED_ENABLED==="1"&&/^ca-app-pub-\d{16}\/\d{10}$/.test(env.ADMOB_REWARDED_UNIT||"");
export async function registerCash(db,id,sku,token,verified,now=Date.now()){
 const p=product(sku);
 if(!p.cash||verified.productId!==sku||!Array.isArray(verified.grants)||verified.grants.length)fail("receipt_mismatch");
 const key=await digest(token);
 let old=await q(db,"SELECT akun,sku,state FROM play_purchase WHERE token_hash=?",key).first();
 if(verified.consumed&&!old)fail("receipt_already_consumed");
 // Store a verified purchase before consuming, so the transaction is recoverable.
 if(!old)await q(db,"INSERT INTO play_purchase(token_hash,akun,sku,token,state,updated) SELECT ?,?,?,?,'verified',? WHERE EXISTS(SELECT 1 FROM akun WHERE id=?) ON CONFLICT(token_hash) DO NOTHING",key,id,sku,token,now,id).run();
 old=await q(db,"SELECT akun,sku,state FROM play_purchase WHERE token_hash=?",key).first();
 if(!old||old.akun!==id||old.sku!==sku||old.state==="revoked")fail("receipt_already_bound");
 // Insert credit before consumption, but mark it claimable only after consumption succeeded.
 await q(db,"INSERT INTO store_credit(id,akun,amount,source,career,ready,created) VALUES(?,?,?,'play',NULL,0,?) ON CONFLICT(id) DO NOTHING",key,id,p.cash,now).run();
 if(old.state!=="active")await verified.consume();
 await db.batch([
  q(db,"UPDATE play_purchase SET state='active',updated=? WHERE token_hash=? AND akun=? AND state!='revoked'",now,key,id),
  q(db,"UPDATE store_credit SET ready=1 WHERE id=? AND akun=? AND EXISTS(SELECT 1 FROM play_purchase WHERE token_hash=? AND state='active')",key,id,key)
 ]);
}
export async function claimCredits(db,id,career){
 if(!validCareer(career))fail("bad_career");
 // One assignment per credit, concurrent career claims cannot reassign a claimed credit.
 await q(db,"UPDATE store_credit SET career=? WHERE akun=? AND ready=1 AND career IS NULL",career,id).run();
 const rows=await q(db,"SELECT id,amount,career FROM store_credit WHERE akun=? AND ready=1 AND career=? ORDER BY created",id,career).all();
 return rows.results||[];
}
export async function startAd(db,id,career,now=Date.now()){
 if(!validCareer(career))fail("bad_career");
 const nonce=hex(crypto.getRandomValues(new Uint8Array(24)));
 // One reward request per 60 seconds, max 20 per UTC day. Unfinished requests also rate-limit spam.
 const made=await q(db,"INSERT INTO store_ad(nonce,akun,career,created,expires) SELECT ?,?,?,?,? WHERE (SELECT count(*) FROM store_ad WHERE akun=? AND created>=?)<20 AND NOT EXISTS(SELECT 1 FROM store_ad WHERE akun=? AND created>?) RETURNING nonce",nonce,id,career,now,now+1800000,id,now-86400000,id,now-60000).first();
 if(!made)fail("ad_rate_limit");
 return {nonce};
}
const b64=s=>Uint8Array.from(atob(s.replaceAll("-","+").replaceAll("_","/").padEnd(Math.ceil(s.length/4)*4,"=")),c=>c.charCodeAt(0));
// Google's signature is DER encoded; WebCrypto expects fixed width r||s for P-256.
export function derToRaw(der){
 if(der[0]!==0x30||der[1]!==der.length-2)fail("bad_signature");
 let off=2;const raw=new Uint8Array(64);
 for(let i=0;i<2;i++){
  if(der[off++]!==2)fail("bad_signature");
  const n=der[off++];if(n<1||n>33||off+n>der.length)fail("bad_signature");
  let v=der.slice(off,off+n);off+=n;if(v.length===33){if(v[0]!==0)fail("bad_signature");v=v.slice(1)}
  raw.set(v,32*i+32-v.length);
 }
 if(off!==der.length)fail("bad_signature");return raw;
}
let cachedKeys,keysUntil=0;
async function googleKeys(fetcher=fetch){
 if(cachedKeys&&Date.now()<keysUntil)return cachedKeys;
 const r=await fetcher("https://www.gstatic.com/admob/reward/verifier-keys.json");
 if(!r.ok)fail("keys_unavailable");
 const j=await r.json();if(!Array.isArray(j.keys))fail("keys_unavailable");
 cachedKeys=j.keys;keysUntil=Date.now()+3600000;return cachedKeys;
}
export async function verifyAdCallback(url,env,{fetcher=fetch,now=Date.now()}={}){
 if(!adsEnabled(env))fail("ads_disabled");
 const raw=new URL(url).search.slice(1);
 // The exact encoded query before &signature is signed; key_id follows signature.
 const m=/^(.*)&signature=([^&]+)&key_id=(\d+)$/.exec(raw);
 if(!m||!m[1]||m[1].includes("&signature=")||m[1].includes("&key_id="))fail("bad_signature");
 const params=new URLSearchParams(m[1]),unique=["ad_unit","custom_data","reward_amount","reward_item","timestamp","transaction_id"];
 for(const k of unique)if(params.getAll(k).length!==1)fail("bad_ad");
 const keys=await googleKeys(fetcher),k=keys.find(x=>String(x.keyId)===m[3]);
 if(!k?.pem)fail("bad_signature");
 let good=false;try{
  const key=await crypto.subtle.importKey("spki",b64(k.pem.replace(/-----[^-]+-----|\s/g,"")),{name:"ECDSA",namedCurve:"P-256"},false,["verify"]);
  good=await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},key,derToRaw(b64(decodeURIComponent(m[2]))),new TextEncoder().encode(m[1]));
 }catch{}
 if(!good)fail("bad_signature");
 // SSV ad_unit is the numeric unit ID; require the configured ID, exact reward 1, and fresh timestamp.
 if(params.get("ad_unit")!==env.ADMOB_REWARDED_UNIT.split("/")[1]||params.get("reward_amount")!=="1"||params.get("reward_item")!=="career_cash")fail("bad_ad");
 const timestamp=Number(params.get("timestamp"));
 if(!Number.isSafeInteger(timestamp)||timestamp>now+300000||timestamp<now-86400000)fail("bad_ad");
 const nonce=params.get("custom_data"),transaction=params.get("transaction_id");
 if(!/^[a-f0-9]{48}$/.test(nonce)||!transaction||transaction.length>200)fail("bad_ad");
 return {nonce,transaction,timestamp};
}
export async function registerAd(db,{nonce,transaction,timestamp},now=Date.now()){
 const x=await q(db,"SELECT akun,career,created,expires FROM store_ad WHERE nonce=?",nonce).first();
 if(!x||timestamp<x.created-10000||timestamp>x.expires)fail("bad_ad");
 const id=await digest("ad|"+transaction);
 // Unique nonce and transaction. Use one D1 statement so callbacks cannot double credit.
 await q(db,"INSERT INTO store_credit(id,akun,amount,source,career,ready,created,ad_nonce) SELECT ?,akun,1,'ad',career,1,?,nonce FROM store_ad WHERE nonce=? ON CONFLICT DO NOTHING",id,now,nonce).run();
 return {ok:1};
}
export const storeCleanup=(db,id)=>[
 q(db,"DELETE FROM store_credit WHERE akun=?",id),q(db,"DELETE FROM store_ad WHERE akun=?",id)
];
export async function storeRoute(r,env,a,{body}){
 const db=env.DB,path=new URL(r.url).pathname,k=r.method+" "+path;
 if(k==="GET /store/status")return {billing:billingEnabled(env),ads:adsEnabled(env),binding:await accountBinding(a.id),grants:await ownedProducts(db,a.id)};
 if(k==="POST /store/receipt"){
  if(!billingEnabled(env))fail("billing_disabled");
  const b=await body(r),sku=b.sku,token=b.token,p=product(sku),verified=await verifyWithGoogle(env,{sku,token,accountId:a.id});
  if(p.cash)await registerCash(db,a.id,sku,token,verified);else await registerVerifiedPurchase(db,a.id,sku,token,verified);
  return {grants:await ownedProducts(db,a.id)};
 }
 if(k==="POST /store/credits"){const b=await body(r);return {credits:await claimCredits(db,a.id,b.career)}}
 if(k==="POST /store/ad"){
  if(!adsEnabled(env))fail("ads_disabled");const b=await body(r);return startAd(db,a.id,b.career);
 }
 fail("unknown_store_route");
}
