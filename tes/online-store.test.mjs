import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import worker from "../server/akun.js";
import {PRODUCTS} from "../server/play-products.mjs";
import {registerVerifiedPurchase,ownedProducts,validateReceipt} from "../server/play-billing.mjs";
import {localD1} from "./online-d1.mjs";
import {registerCash,claimCredits,startAd,registerAd,verifyAdCallback,derToRaw} from "../server/store.mjs";
const source=readFileSync(new URL("../game/store.js",import.meta.url),"utf8");
const context={};vm.runInNewContext(source,context);const C=context.EEStore;
const A="a".repeat(32),B="b".repeat(32),now=Date.now();
const db=localD1();
for(const [id,n] of [[1,"StoreOne"],[2,"StoreTwo"]])db.sqlite.prepare("INSERT INTO akun(id,nama,kunci_nama,garam,sidik,pulih,dibuat) VALUES(?,?,?,?,?,?,?)").run(id,n,n.toLowerCase(),"salt","hash","recovery",now);
test("Store SKU catalog matches Play catalog; Elite explicitly owns customization and Premium",async()=>{
 assert.deepEqual([...C.ids].sort(),PRODUCTS.map(p=>p.productId).sort());
 for(const s of C.skins){
  const e=PRODUCTS.find(p=>p.productId==="ee_elite_"+s),p=PRODUCTS.find(p=>p.productId==="ee_premium_"+s);
  for(const k of p.grants)assert.ok(e.grants.includes(k));
  assert.ok(e.grants.includes("kustom")&&e.grants.includes("iklan")&&e.grants.includes("moba")&&e.grants.includes("royale"));
 }
 const p=PRODUCTS.find(p=>p.productId==="ee_elite_arsip");
 await registerVerifiedPurchase(db,1,p.productId,"verified-elite-token",{productId:p.productId,grants:p.grants,acknowledge:async()=>{}});
 assert.ok((await ownedProducts(db,1)).includes("kustom"));
 assert.ok(!C.qa());assert.ok(!C.permitted());
});
test("cash products cannot be obtained with local simulation or consumed receipt without prior binding",async()=>{
 const p=PRODUCTS.find(p=>p.productId==="ee_cash_25"),v={productId:p.productId,grants:[],consumed:true,consume:async()=>{}};
 await assert.rejects(registerCash(db,1,p.productId,"consumed-unknown-token",v),/receipt_already_consumed/);
 assert.equal((await claimCredits(db,1,A)).length,0);
 const a=readFileSync(new URL("../game/app.js",import.meta.url),"utf8");
 assert.doesNotMatch(a,/data-a="kasu"|Kas uji|Tambah kas \(uji\)/);
 assert.match(a,/beriB=id=>\{if\(!UJI\)return 0/);
 assert.match(a,/storecash\(\)\{X.tko\(\{v:"c"\}\)\}/);
});
test("verified cash: cancellation, failed consumption, retry, duplicate and cross-account replay",async()=>{
 const sku="ee_cash_100",token="verified-cash-token",base={productId:sku,grants:[],consumed:false};
 await assert.rejects(registerCash(db,1,sku,token,{...base,consume:async()=>{throw Error("offline")}}),/offline/);
 assert.equal((await claimCredits(db,1,A)).length,0);
 let consume=0;
 await registerCash(db,1,sku,token,{...base,consume:async()=>{consume++}});
 await registerCash(db,1,sku,token,{...base,consumed:true,consume:async()=>{consume++}});
 assert.equal(consume,1);
 await assert.rejects(registerCash(db,2,sku,token,{...base,consumed:true,consume:async()=>{}}),/receipt_already_bound/);
 const credits=await claimCredits(db,1,A);
 assert.equal(credits.length,1);assert.equal(credits[0].amount,100);
 assert.equal((await claimCredits(db,1,B)).length,0);
 const c={storeCareer:A};assert.equal(C.applyCredits(c,credits)[0].amount,100);assert.equal(C.applyCredits(c,credits).length,0);
 assert.equal(C.applyCredits({storeCareer:B},credits).length,0);
 const receipt={productId:sku,purchaseToken:token,obfuscatedExternalAccountId:"binding",purchaseState:2,consumptionState:0,acknowledgementState:0};
 assert.throws(()=>validateReceipt(receipt,sku,token,"binding"),/not_purchased/);
});
function rawToDER(raw){
 const ints=[raw.slice(0,32),raw.slice(32)].map(v=>{while(v.length>1&&v[0]===0)v=v.slice(1);return v[0]&128?Uint8Array.from([0,...v]):v});
 const body=ints.flatMap(v=>[2,v.length,...v]);return Uint8Array.from([48,body.length,...body]);
}
test("rewarded SSV: signed callback, tampering, repeat transaction and nonce dedupe",async()=>{
 const issued=await startAd(db,2,B,now);
 await assert.rejects(startAd(db,2,B,now+1),/ad_rate_limit/);
 const kp=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign","verify"]);
 const pem="-----BEGIN PUBLIC KEY-----\n"+Buffer.from(await crypto.subtle.exportKey("spki",kp.publicKey)).toString("base64")+"\n-----END PUBLIC KEY-----";
 const env={ADMOB_REWARDED_ENABLED:"1",ADMOB_REWARDED_UNIT:"ca-app-pub-1234567890123456/1234567890"};
 const fetcher=async()=>Response.json({keys:[{keyId:123,pem}]});
 const signed="ad_unit=1234567890&custom_data="+issued.nonce+"&reward_amount=1&reward_item=career_cash&timestamp="+now+"&transaction_id=tx-123";
 const raw=new Uint8Array(await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},kp.privateKey,new TextEncoder().encode(signed)));
 const der=rawToDER(raw);assert.deepEqual(derToRaw(der),raw);
 const url="https://local.test/store/ad-callback?"+signed+"&signature="+Buffer.from(der).toString("base64url")+"&key_id=123";
 const v=await verifyAdCallback(url,env,{fetcher,now});
 await registerAd(db,v);await registerAd(db,v);
 await registerAd(db,{...v,transaction:"other-signed-transaction"});
 assert.equal((await claimCredits(db,2,B)).filter(c=>c.amount===1).length,1);
 await assert.rejects(verifyAdCallback(url.replace("reward_amount=1","reward_amount=500"),env,{fetcher,now}),/bad_signature/);
 await assert.rejects(verifyAdCallback(url,{...env,ADMOB_REWARDED_ENABLED:"0"},{fetcher,now}),/ads_disabled/);
});
test("real server requires authenticated account; no receipt or ad shortcuts before configuration",async()=>{
 const d=localD1(),env={DB:d};
 const req=(method,path,body,token)=>worker.fetch(new Request("https://local.test"+path,{method,headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},...(body?{body:JSON.stringify(body)}:{})}),env);
 assert.equal((await req("GET","/store/status")).status,401);
 const a=await (await req("POST","/daftar",{nama:"LiveStoreTest",kunci:"a".repeat(64)})).json();
 const r=await (await req("GET","/store/status",null,a.token)).json();
 assert.equal(r.billing,false);assert.equal(r.ads,false);assert.deepEqual(r.grants,[]);
 assert.equal((await req("POST","/store/receipt",{sku:"ee_cash_500",token:"fake"},a.token)).status,503);
 assert.equal((await req("POST","/store/ad",{career:A},a.token)).status,503);
 assert.equal((await req("POST","/beli",{produk:"ee_cash_500",harga:0},a.token)).status,403);
 assert.deepEqual((await (await req("POST","/store/credits",{career:A},a.token)).json()).credits,[]);
});
test("Store package rendering explicitly lists included features; public cash page has no free grant",()=>{
 const js=readFileSync(new URL("../game/app.js",import.meta.url),"utf8");
 const store=js.slice(js.indexOf("V.toko=()=>"),js.indexOf("// beri():"));
 const cash=js.slice(js.indexOf("const cashButton="),js.indexOf("let storeSyncing="));
 const c={EEStore:C,V:{},S:{tkt:"p"},G:{uang:25},GBR:{},BL:{},KTE:{SKIN:[{elite:1,n:"Rimba Neon"},{elite:1,n:"Alien Invasion"}]},SKJ:()=>C.skins.map(s=>[s,s]),pkS:()=>["arsip","arsip"],pny:()=>false,ico:()=>"",rpH:()=>"Belum tersedia",UJI:false,es:String,jt:n=>"Rp"+n+" jt"};
 vm.runInNewContext(cash+"\n"+store,c);
 const html=c.V.toko();const elite=html.slice(html.indexOf("<h3>Empire Elite"));
 assert.match(elite,/Customization Pack lengkap/);assert.match(elite,/Remove Ads permanen/);assert.match(elite,/Skin match Rimba Neon/);assert.match(elite,/Skin match Alien Invasion/);assert.doesNotMatch(html,/Mode uji/);
 c.S.tkt="c";const cashHtml=c.V.toko();for(const a of [1,25,100,500])assert.match(cashHtml,new RegExp("Rp"+a+" jt"));assert.match(cashHtml,/Iklan belum tersedia/);assert.equal((cashHtml.match(/ disabled/g)||[]).length,4);
});
