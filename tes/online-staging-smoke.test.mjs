import {test} from "node:test";
import assert from "node:assert/strict";
import worker from "../server/akun.js";
import {localD1} from "./online-d1.mjs";
import {smoke,remoteRequest} from "../server/deploy/staging-smoke.mjs";
test("staging smoke covers deployed API and cleans up synthetic users; no production target",async()=>{
 const DB=localD1(),clock=Date.now;let now=clock();Date.now=()=>now;
 const key="test-staging-moderation-key-not-real-123456";
 try{
  const actual=await smoke({moderationKey:key,log:()=>{},waitUntil:async deadline=>{now=Math.max(now+1,deadline+1)},request:(method,path,token,data)=>worker.fetch(new Request("https://staging.test"+path,{method,headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},...(data!==undefined?{body:JSON.stringify(data)}:{})}),{DB,REQUIRE_ONLINE_TERMS:"1",MODERATION_KEY:key})});
  assert.ok(actual.requests>40);
  assert.equal(DB.sqlite.prepare("SELECT count(*) AS n FROM akun").get().n,0);
  assert.throws(()=>remoteRequest("https://esports-empire.ilhamramdhani763-dc9.workers.dev"),/staging Worker only/);
 }finally{Date.now=clock}
});
