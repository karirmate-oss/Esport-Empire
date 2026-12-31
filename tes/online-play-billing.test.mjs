import {test} from "node:test";
import assert from "node:assert/strict";
import {PRODUCTS} from "../server/play-products.mjs";
import {accountBinding,validateReceipt,verifyWithGoogle} from "../server/play-billing.mjs";
const sku="ee_moba",token="test-receipt-token-123456789";
test("billing catalog has unique one-time product identifiers and no nonexistent ad removal",()=>{
 assert.equal(PRODUCTS.length,12);
 assert.equal(new Set(PRODUCTS.map(x=>x.productId)).size,PRODUCTS.length);
 assert.ok(PRODUCTS.every(x=>/^ee_[a-z0-9_]+$/.test(x.productId)&&x.priceIDR>0&&x.grants.length===1));
 assert.ok(!PRODUCTS.some(x=>/iklan|premium|elite/.test(x.productId)));
});
test("Google receipt validation rejects pending, refunded, consumed, wrong account or product, test receipt",async()=>{
 const binding=await accountBinding(4);
 const data={productId:sku,purchaseToken:token,obfuscatedExternalAccountId:binding,purchaseState:0,consumptionState:0,quantity:1,refundableQuantity:1,acknowledgementState:0};
 assert.deepEqual(validateReceipt(data,sku,token,binding).grants,["moba"]);
 for(const fields of [{purchaseState:2},{purchaseState:1},{consumptionState:1},{refundableQuantity:0},{quantity:2},{obfuscatedExternalAccountId:await accountBinding(5)},{purchaseToken:"different"},{productId:"ee_royale"},{purchaseType:0}])assert.throws(()=>validateReceipt({...data,...fields},sku,token,binding));
 assert.equal(validateReceipt({...data,purchaseType:0},sku,token,binding,{allowTest:true}).acknowledged,false);
 const calls=[];
 const mock=async(url,opts)=>{calls.push([url,opts]);return url.endsWith(":acknowledge")?new Response(null,{status:200}):Response.json(data)};
 await assert.rejects(verifyWithGoogle({}, {sku,token,accountId:4},{fetcher:mock,accessToken:"mock"}),/billing_disabled/);
 assert.equal(calls.length,0);
 const good=await verifyWithGoogle({PLAY_BILLING_ENABLED:"1"},{sku,token,accountId:4},{fetcher:mock,accessToken:"mock"});
 assert.equal(calls.length,1);assert.match(calls[0][0],/androidpublisher.googleapis.com/);assert.deepEqual(good.grants,["moba"]);
 await good.acknowledge();assert.equal(calls.length,2);assert.match(calls[1][0],/:acknowledge$/);
});

import {localD1} from "./online-d1.mjs";
import {registerVerifiedPurchase,ownedProducts,revokePurchase,billingCleanup} from "../server/play-billing.mjs";
test("receipt ledger binds token once, confirms only after ack, revokes and anonymizes deleted account",async()=>{
 const db=localD1();
 for(const id of [1,2])db.sqlite.prepare("INSERT INTO akun(id,nama,kunci_nama,garam,sidik,pulih,dibuat) VALUES(?,?,?,?,?,?,?)").run(id,"Test"+id,"test"+id,"x","x","x",1);
 let retries=0;
 const verified={productId:sku,grants:["moba"],acknowledge:async()=>{if(++retries===1)throw Error("ack retry")}};
 await assert.rejects(registerVerifiedPurchase(db,1,sku,token,verified),/ack retry/);
 assert.deepEqual(await ownedProducts(db,1),[]);
 await assert.rejects(registerVerifiedPurchase(db,2,sku,token,verified),/receipt_already_bound/);
 assert.deepEqual(await registerVerifiedPurchase(db,1,sku,token,verified),["moba"]);
 assert.deepEqual(await registerVerifiedPurchase(db,1,sku,token,verified),["moba"]);
 await revokePurchase(db,token);
 assert.deepEqual(await ownedProducts(db,1),[]);
 await assert.rejects(registerVerifiedPurchase(db,1,sku,token,verified),/receipt_revoked/);
 await billingCleanup(db,1).run();
 assert.deepEqual({...db.sqlite.prepare("SELECT akun, token, state FROM play_purchase").get()},{akun:null,token:null,state:"revoked"});
});
