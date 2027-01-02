// Production receipt validation foundation. Activation remains explicitly gated until live Play verification and refund handling.
import {PRODUCTS} from "./play-products.mjs";
const PACKAGE="id.esportsempire.game", SCOPE="https://www.googleapis.com/auth/androidpublisher";
const encoder=new TextEncoder();
const b64url=data=>btoa(String.fromCharCode(...new Uint8Array(data))).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
const json64=obj=>b64url(encoder.encode(JSON.stringify(obj)));
export const accountBinding=async id=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",encoder.encode(PACKAGE+"|"+id)))].map(x=>x.toString(16).padStart(2,"0")).join("");
export class BillingError extends Error {constructor(code){super(code);this.code=code}}
const reject=code=>{throw new BillingError(code)};
export function product(id){return PRODUCTS.find(x=>x.productId===id)||reject("unknown_product")}
export function validateReceipt(data,sku,token,binding,{allowTest=false}={}){
 const p=product(sku);
 if(!data||data.productId!==sku||data.purchaseToken!==token||data.obfuscatedExternalAccountId!==binding)reject("receipt_mismatch");
 if(data.purchaseState!==0||(!p.cash&&data.consumptionState!==0)||(p.cash&&![0,1].includes(data.consumptionState))||(data.quantity??1)!==1||(data.refundableQuantity??1)!==1)reject("not_purchased");
 if(data.purchaseType===0&&!allowTest)reject("test_purchase");
 if(data.acknowledgementState!==0&&data.acknowledgementState!==1)reject("receipt_mismatch");
 return {productId:sku,grants:p.grants,acknowledged:data.acknowledgementState===1,consumed:data.consumptionState===1};
}
async function oauth(env,fetcher){
 let secret;try{secret=JSON.parse(env.PLAY_SERVICE_ACCOUNT_JSON||"")}catch{reject("billing_unconfigured")}
 if(!secret?.client_email||!secret?.private_key)reject("billing_unconfigured");
 const now=Math.floor(Date.now()/1000),endpoint="https://oauth2.googleapis.com/token";
 const part=json64({alg:"RS256",typ:"JWT"})+"."+json64({iss:secret.client_email,scope:SCOPE,aud:endpoint,iat:now,exp:now+600});
 let key;try{key=await crypto.subtle.importKey("pkcs8",Uint8Array.from(atob(secret.private_key.replace(/-----[^-]+-----|\s/g,"")),c=>c.charCodeAt(0)),{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["sign"])}catch{reject("billing_unconfigured")}
 const assertion=part+"."+b64url(await crypto.subtle.sign("RSASSA-PKCS1-v1_5",key,encoder.encode(part)));
 const r=await fetcher(endpoint,{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams({grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",assertion})});
 if(!r.ok)reject("billing_unavailable");
 const o=await r.json();if(!o.access_token)reject("billing_unavailable");return o.access_token;
}
export async function verifyWithGoogle(env,{sku,token,accountId},{fetcher=fetch,accessToken}={}){
 // Separate activation flag; test transactions are never accepted in production mode.
 if(env.PLAY_BILLING_ENABLED!=="1")reject("billing_disabled");
 product(sku);if(typeof token!=="string"||token.length<16||token.length>2048||!Number.isSafeInteger(accountId)||accountId<1)reject("bad_receipt");
 const binding=await accountBinding(accountId),access=accessToken||await oauth(env,fetcher);
 const url="https://androidpublisher.googleapis.com/androidpublisher/v3/applications/"+PACKAGE+"/purchases/products/"+encodeURIComponent(sku)+"/tokens/"+encodeURIComponent(token);
 const headers={authorization:"Bearer "+access};
 const r=await fetcher(url,{headers});if(!r.ok)reject(r.status===404||r.status===410?"invalid_receipt":"billing_unavailable");
 const receipt=validateReceipt(await r.json(),sku,token,binding,{allowTest:env.PLAY_BILLING_TEST==="1"});
 // Caller must persist unique token ownership and entitlement before acknowledgment.
 return {...receipt,consume:async()=>{if(receipt.consumed)return;const c=await fetcher(url+":consume",{method:"POST",headers});if(!c.ok)reject("billing_consume_retry")},acknowledge:async()=>{if(receipt.acknowledged)return;const ack=await fetcher(url+":acknowledge",{method:"POST",headers:{...headers,"content-type":"application/json"},body:"{}"});if(!ack.ok)reject("billing_ack_retry")}};
}

// Durable idempotent entitlement ledger. Exposed only after checkout/RTDN/restore QA is complete.
const digest=async v=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",encoder.encode(v)))].map(x=>x.toString(16).padStart(2,"0")).join("");
const q=(db,sql,...args)=>db.prepare(sql).bind(...args);
export async function registerVerifiedPurchase(db,accountId,sku,token,verified,{now=Date.now()}={}){
 const p=product(sku);
 if(p.cash)reject("wrong_product_type");
 if(verified.productId!==sku||JSON.stringify(verified.grants)!==JSON.stringify(p.grants))reject("receipt_mismatch");
 const key=await digest(token);
 await q(db,"INSERT INTO play_purchase(token_hash,akun,sku,token,state,updated) SELECT ?,?,?,?,'verified',? WHERE EXISTS(SELECT 1 FROM akun WHERE id=?) ON CONFLICT(token_hash) DO NOTHING",key,accountId,sku,token,now,accountId).run();
 const row=await q(db,"SELECT akun,sku,state FROM play_purchase WHERE token_hash=?",key).first();
 if(!row||row.akun!==accountId||row.sku!==sku)reject("receipt_already_bound");
 if(row.state==="revoked")reject("receipt_revoked");
 await verified.acknowledge();
 await q(db,"UPDATE play_purchase SET state='active',updated=? WHERE token_hash=? AND akun=? AND state IN ('verified','active')",now,key,accountId).run();
 return await ownedProducts(db,accountId);
}
export async function ownedProducts(db,id){
 const result=await q(db,"SELECT DISTINCT sku FROM play_purchase WHERE akun=? AND state='active'",id).all();
 return [...new Set((result.results||[]).flatMap(x=>product(x.sku).grants))].sort();
}
export async function revokePurchase(db,token,now=Date.now()){
 const key=await digest(token);
 await db.batch([q(db,"UPDATE play_purchase SET state='revoked',updated=? WHERE token_hash=?",now,key),q(db,"UPDATE store_credit SET ready=0 WHERE id=?",key)]);
}
// Account deletion removes identity and receipt token, preserving only one-way replay-prevention marker.
export const billingCleanup=(db,id)=>q(db,"UPDATE play_purchase SET akun=NULL,token=NULL,state='revoked' WHERE akun=?",id);
