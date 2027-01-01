import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeProdConfig,activeVersion,assertAdditive,uploadedVersion} from "../server/deploy/production.mjs";
const id="11111111-1111-4111-8111-111111111111",stage="22222222-2222-4222-8222-222222222222",version="33333333-3333-4333-8333-333333333333";
const settings={bindings:[{name:"DB",type:"d1",id},{name:"MODERATION_KEY",type:"secret_text"},{name:"LEGACY",type:"plain_text",text:"not-real"}],compatibility_date:"2026-12-01",compatibility_flags:[]};
// Skema kini 32 pernyataan: termasuk tabel panel admin.
const base={accountId:"a".repeat(32),settings,db:{uuid:id,name:"ee-production"},stageDbId:stage,subdomain:{enabled:true,previews_enabled:false},schedules:{schedules:[{cron:"0 0 * * *"}]}};
test("production config retains original exact DB, vars, existing moderation credential and cron; cannot use staging DB",()=>{
 const {config,existingModeration,previousCrons}=makeProdConfig(base);assert.equal(config.name,"esports-empire");assert.equal(config.keep_vars,true);assert.equal(config.d1_databases[0].database_id,id);assert.equal(existingModeration,true);assert.deepEqual(previousCrons,["0 0 * * *"]);assert.deepEqual(config.triggers.crons,["0 0 * * *","* * * * *"]);assert.equal(config.vars.PLAY_BILLING_ENABLED,"0");
 for(const bad of [{...base,stageDbId:id},{...base,db:{uuid:stage,name:"esports-empire-staging-01111"}},{...base,subdomain:{enabled:false}},{...base,settings:{...settings,bindings:[...settings.bindings,{name:"other",type:"kv_namespace"}]}},{...base,settings:{...settings,bindings:[{name:"DB",type:"d1",id},{name:"MODERATION_KEY",type:"plain_text"}]}}])assert.throws(()=>makeProdConfig(bad));
});
test("schema must be exclusively additive; snapshot active Worker is a single full version; uploaded ID is exact",()=>{
 const sql=readFileSync(new URL("../server/skema.sql",import.meta.url),"utf8");assert.equal(assertAdditive(sql),32);
 for(const bad of ["DROP TABLE akun;","DELETE FROM akun;","ALTER TABLE akun ADD x;","INSERT INTO akun VALUES (1);"])assert.throws(()=>assertAdditive(sql+bad),/additive/);
 assert.equal(activeVersion({deployments:[{versions:[{percentage:100,version_id:version}]}]}),version);
 assert.throws(()=>activeVersion({deployments:[{versions:[{percentage:50,version_id:version},{percentage:50,version_id:stage}]}]}));
 const rec={type:"version-upload",worker_name:"esports-empire",version_id:version};
 assert.equal(uploadedVersion(JSON.stringify(rec)),version);
 assert.throws(()=>uploadedVersion(JSON.stringify({...rec,worker_name:"esports-empire-staging-01111"})));
 assert.throws(()=>uploadedVersion(JSON.stringify(rec)+"\n"+JSON.stringify(rec)));
});
