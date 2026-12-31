import {test} from "node:test";
import assert from "node:assert/strict";
import {makeStageConfig,discoverStage,bindingId,STAGE,SUBDOMAIN,waitForPublicRoutes} from "../server/deploy/stage.mjs";
const account="a".repeat(32),prod="11111111-1111-4111-8111-111111111111",stage="22222222-2222-4222-8222-222222222222";
const settings={bindings:[{name:"DB",type:"d1",id:prod}],compatibility_date:"2026-12-01",compatibility_flags:[]};
test("staging config never points at production, disables payments, enforces terms and schedules cleanup",()=>{
 const config=makeStageConfig({accountId:account,productionSettings:settings,stagingDb:{name:STAGE,uuid:stage}});
 assert.equal(config.name,STAGE);assert.equal(config.d1_databases[0].database_id,stage);assert.equal(config.vars.PLAY_BILLING_ENABLED,"0");assert.equal(config.vars.REQUIRE_ONLINE_TERMS,"1");
 assert.deepEqual(config.triggers.crons,["* * * * *"]);
 assert.throws(()=>makeStageConfig({accountId:account,productionSettings:settings,stagingDb:{name:STAGE,uuid:prod}}),/isolated/);
 assert.throws(()=>makeStageConfig({accountId:account,productionSettings:settings,stagingDb:{name:"production",uuid:stage}}),/isolated/);
 assert.throws(()=>bindingId({bindings:[]}),/unique/);
});
test("discovery only creates a staging D1 and refuses an unexpected target account or existing binding",async()=>{
 const calls=[]; const mock=async(path,opts={})=>{
  calls.push({path,method:opts.method??"GET",body:opts.body});
  if(path.endsWith("/workers/subdomain"))return{subdomain:SUBDOMAIN};
  if(path.endsWith("/workers/scripts/esports-empire/settings"))return settings;
  if(path.includes("d1/database?"))return [];
  if(path.endsWith("/d1/database")&&opts.method==="POST")return{name:STAGE,uuid:stage};
  if(path.endsWith(STAGE+"/settings"))return null;
  throw Error("Unexpected "+path);
 };
 const d=await discoverStage(mock,account);assert.equal(d.config.d1_databases[0].database_id,stage);
 assert.deepEqual(calls.filter(x=>x.method!=="GET").map(x=>x.body),[{name:STAGE}]);
 await assert.rejects(discoverStage(async()=>({subdomain:"another-account"}),account),/does not match/);
 await assert.rejects(discoverStage(async(p,o)=>p.endsWith(STAGE+"/settings")?settings:mock(p,o),account),/binding differs/);
});

test("public route propagation retries transient missing endpoints, never skips permanent 404",async()=>{
 const origin="https://test.invalid";let deletionAttempts=0;
 const get=async url=>{const p=new URL(url).pathname,missing=p==="/delete-account"&&++deletionAttempts===1;return new Response(missing?'{"galat":"tidak_ada"}':"OK",{status:missing?404:200,headers:{"content-type":p==="/"||missing?"application/json":p.endsWith(".js")?"text/javascript":"text/html"}})};
 const result=await waitForPublicRoutes(origin,{get,sleep:async()=>{},attempts:2});assert.equal(result.length,5);assert.equal(deletionAttempts,2);
 await assert.rejects(waitForPublicRoutes(origin,{get:async url=>new Response("not found",{status:404}),sleep:async()=>{},attempts:2}),/Staging propagation check failed/);
});
