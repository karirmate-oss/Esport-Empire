// Production deployment is allowed only after the exact game bundle passes isolated staging.
// No user records are exported, restored, deleted or rewritten by the migration.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdtempSync,rmSync,unlinkSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
import {randomBytes} from "node:crypto";
import {spawnSync} from "node:child_process";
import {pathToFileURL} from "node:url";
import {PROD,STAGE,SUBDOMAIN,bindingId,waitForPublicRoutes} from "./stage.mjs";
const BRANCH="refs/heads/deploy/ee-backend-prod-0.1.111",ORIGIN="https://"+PROD+"."+SUBDOMAIN+".workers.dev";
const uuid=s=>typeof s==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
export function activeVersion(deployments){
 const versions=deployments?.deployments?.[0]?.versions;
 if(!Array.isArray(versions)||versions.length!==1||versions[0].percentage!==100||!uuid(versions[0].version_id))throw Error("Expected one current production version; refuse split or unknown deployment");
 return versions[0].version_id;
}
export function uploadedVersion(text){
 const rows=text.trim().split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line));
 const records=rows.filter(x=>x.type==="version-upload"&&x.worker_name===PROD&&uuid(x.version_id));
 if(records.length!==1)throw Error("Could not verify exact uploaded production version");return records[0].version_id;
}
export function assertAdditive(sql){
 const statements=sql.replace(/--[^\n]*/g,"").split(";").map(s=>s.trim()).filter(Boolean);
 if(statements.length<20||statements.some(s=>!/^CREATE (?:TABLE|(?:UNIQUE )?INDEX) IF NOT EXISTS\s+[A-Za-z_][A-Za-z0-9_]*\s*\(/i.test(s)&&!/^CREATE (?:UNIQUE )?INDEX IF NOT EXISTS\s+[A-Za-z_][A-Za-z0-9_]*\s+ON\s+[A-Za-z_][A-Za-z0-9_]*\s*\(/i.test(s)))throw Error("Schema is not exclusively additive CREATE IF NOT EXISTS statements");
 return statements.length;
}
export function makeProdConfig({accountId,settings,db,stageDbId,subdomain,schedules}){
 if(!/^[0-9a-f]{32}$/i.test(accountId)||subdomain?.enabled!==true)throw Error("Production account or workers.dev availability unverified");
 const id=bindingId(settings);
 if(!uuid(db?.uuid)||db.uuid!==id||id===stageDbId||!db.name||db.name===STAGE||/staging/i.test(db.name))throw Error("Production D1 identity mismatch");
 if(!/^\d{4}-\d{2}-\d{2}$/.test(settings.compatibility_date??""))throw Error("Missing production compatibility date");
 if(settings.bindings.some(b=>!["plain_text","secret_text","json","d1"].includes(b.type)||(b.type==="d1"&&b.name!=="DB")))throw Error("Production has additional bindings requiring manual preservation");
 if(settings.bindings.some(b=>b.name==="MODERATION_KEY"&&b.type!=="secret_text"))throw Error("Moderation key must be a secret, not a plaintext var");
 const original=schedules?.schedules;
 if(!Array.isArray(original)||original.some(s=>typeof s.cron!=="string"||!s.cron.trim()))throw Error("Cannot verify existing production cron triggers");
 const previousCrons=[...new Set(original.map(s=>s.cron))],crons=[...new Set([...previousCrons,"* * * * *"])];
 return {previousCrons,existingModeration:settings.bindings.some(b=>b.name==="MODERATION_KEY"&&b.type==="secret_text"),
  config:{name:PROD,account_id:accountId,main:"server/akun.js",compatibility_date:settings.compatibility_date,
   compatibility_flags:settings.compatibility_flags??[],workers_dev:true,preview_urls:subdomain.previews_enabled??false,keep_vars:true,
   ...(settings.observability?{observability:settings.observability}:{}),
   vars:{REQUIRE_ONLINE_TERMS:"1",SUPPORT_EMAIL:"triplekastudio@gmail.com",PLAY_BILLING_ENABLED:"0",PLAY_BILLING_TEST:"0"},
   d1_databases:[{binding:"DB",database_id:id,database_name:db.name}],triggers:{crons}}};
}
function cf(token){return async(path,{method="GET",body}={})=>{
 const r=await fetch("https://api.cloudflare.com/client/v4"+path,{method,headers:{authorization:"Bearer "+token,"content-type":"application/json"},...(body!==undefined?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(30000)});
 const data=await r.json();if(!r.ok||!data.success)throw Error("Cloudflare "+r.status+" API error "+(data.errors??[]).map(e=>e.code).join(",")+" at "+path.split("?")[0]);return data.result;
}}
function wrangler(bin,config,args,extraEnv={}){
 const r=spawnSync(bin,[...args,"--config",config],{stdio:"inherit",env:{...process.env,CI:"true",WRANGLER_SEND_METRICS:"false",...extraEnv}});
 if(r.error||r.status!==0)throw Error("Wrangler command failed: "+args[0]+" "+(args[1]??""));
}
const request=(method,path,token,body)=>fetch(ORIGIN+path,{method,headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(30000)});
async function productionSmoke(){
 const name="QA"+randomBytes(5).toString("hex"),kunci=randomBytes(32).toString("hex");
 let token;
 async function json(method,path,auth,body,expected=200){const r=await request(method,path,auth,body);assert.equal(r.status,expected,method+" "+path+" HTTP "+r.status);return r.json()}
 try{
  const a=await json("POST","/daftar",null,{nama:name,kunci},201);token=a.token;
  await json("POST","/online/profile",token,{nama:name},403);
  await json("POST","/online/terms",token,{version:1,accept:true});
  assert.equal((await json("GET","/online/safety",token)).accepted,true);
  await json("POST","/online/profile",token,{nama:name,manajer:name,playVersion:2,divisi:{m:Array.from({length:5},(_,i)=>({nama:"QA Player "+i,ovr:65})),b:Array.from({length:4},(_,i)=>({nama:"QA Player "+i,ovr:65}))}});
  await json("PUT","/simpan",token,{ver:0,data:'{"qa":true}',ket:"backend smoke"});
  assert.equal((await json("GET","/simpan",token)).data,'{"qa":true}');
  const login=await json("POST","/masuk",null,{nama:name,kunci});assert.equal(login.id,a.id);
  await json("POST","/keluar",login.token,{});
 }finally{
  if(token)await json("POST","/hapus",token,{kunci});
 }
 return {accountSync:true,terms:true,profile:true,deletion:true};
}
async function main(){
 if(process.env.GITHUB_REF!==BRANCH||process.env.EE_STAGING_GATE!=="verified")throw Error("Production requires an explicitly verified staging deployment");
 const token=process.env.CF_EE_API_TOKEN,account=process.env.CF_EE_ACCOUNT_ID,bin=process.env.WRANGLER_BIN;
 if(!token||!bin||!account||!/^[0-9a-f]{32}$/i.test(account))throw Error("Deployment credentials missing or invalid");
 process.env.CLOUDFLARE_API_TOKEN=token;process.env.CLOUDFLARE_ACCOUNT_ID=account;
 const api=cf(token),base="/accounts/"+account,prod=base+"/workers/scripts/"+PROD;
 const sub=await api(base+"/workers/subdomain");if(sub.subdomain!==SUBDOMAIN)throw Error("Wrong Cloudflare account");
 const settings=await api(prod+"/settings"),id=bindingId(settings),stageId=bindingId(await api(base+"/workers/scripts/"+STAGE+"/settings"));
 const dbPath=base+"/d1/database/"+id,db=await api(dbPath);
 const {previousCrons,existingModeration,config}=makeProdConfig({accountId:account,settings,db,stageDbId:stageId,subdomain:await api(prod+"/subdomain"),schedules:await api(prod+"/schedules")});
 const previousVersion=activeVersion(await api(prod+"/deployments"));
 assertAdditive(readFileSync("server/skema.sql","utf8"));
 const root=await request("GET","/");assert.equal(root.status,200);assert.equal((await root.json()).nama,"Esports Empire");
 // Do not disturb an in-progress match with a real manager.
 const q=async sql=>{const x=await api(dbPath+"/query",{method:"POST",body:{sql}});if(!Array.isArray(x)||x[0]?.success!==true||!Array.isArray(x[0].results))throw Error("D1 preflight query failed");return x[0].results};
 const names=(await q("SELECT name FROM sqlite_master WHERE type='table'")).map(x=>x.name);
 if(!["akun","simpan","sesi"].every(n=>names.includes(n)))throw Error("Expected account tables missing in production");
 if(names.includes("oa_event")&&names.includes("oa_entry")){
  const count=(await q("SELECT COUNT(*) AS n FROM oa_event e JOIN oa_entry p ON p.event=e.id WHERE e.status='running' AND p.akun IS NOT NULL"))[0]?.n;
  if(count!==0)throw Error("Real-player match active; defer production deploy until room finishes");
 }
 const bookmark=(await api(dbPath+"/time_travel/bookmark"))?.bookmark;
 if(typeof bookmark!=="string"||!/^[0-9a-f]{8}-(?:[0-9a-f]{8}-){2}[0-9a-f]{32}$/i.test(bookmark))throw Error("No verified D1 recovery bookmark");
 console.log("Production preflight passed: existing D1 verified; recovery bookmark recorded; old Worker version "+previousVersion);
 const temp=mkdtempSync(join(tmpdir(),"ee-prod-")),configPath=resolve(".ee-prod-"+randomBytes(6).toString("hex")+".json");
 const report={worker:PROD,previousVersion,backupBookmark:bookmark,productionBindingPreserved:false,smokePassed:false,rollback:"not-needed",commit:process.env.GITHUB_SHA};
 let attempted=false,uploaded=null;
 try{
  writeFileSync(configPath,JSON.stringify(config),{mode:0o600,flag:"wx"});
  // Preserve existing moderation credential. If absent, generate a separate unexposed key.
  const secretArgs=[];
  if(!existingModeration){const p=join(temp,"secret.json"),key=randomBytes(32).toString("hex");console.log("::add-mask::"+key);writeFileSync(p,JSON.stringify({MODERATION_KEY:key}),{mode:0o600,flag:"wx"});secretArgs.push("--secrets-file",p)}
  // Mask any pre-existing plain variables before Wrangler can emit output.
  for(const b of settings.bindings){if(b.type==="plain_text"&&typeof b.text==="string"&&b.text.length>=4)console.log("::add-mask::"+b.text.replaceAll("%","%25").replaceAll("\r","%0D").replaceAll("\n","%0A"))}
  wrangler(bin,configPath,["deploy","--dry-run","--outdir",join(temp,"bundle")]);
  if(activeVersion(await api(prod+"/deployments"))!==previousVersion||bindingId(await api(prod+"/settings"))!==id)throw Error("Production was changed concurrently");
  // Upload first without routing traffic or changing routes/domains.
  const output=join(temp,"upload.ndjson");
  wrangler(bin,configPath,["versions","upload","--keep-vars","--tag","ee-0.1.111","--message","Verified Online Arena staging",...secretArgs],{WRANGLER_OUTPUT_FILE_PATH:output});
  uploaded=uploadedVersion(readFileSync(output,"utf8"));
  if(uploaded===previousVersion||activeVersion(await api(prod+"/deployments"))!==previousVersion)throw Error("Production deployment changed during version upload");
  wrangler(bin,configPath,["d1","execute","DB","--remote","--yes","--file","server/skema.sql"]);
  if(activeVersion(await api(prod+"/deployments"))!==previousVersion)throw Error("Production changed during schema migration");
  // New tables are additive; rollback never restores D1 destructively.
  attempted=true;
  wrangler(bin,configPath,["versions","deploy",uploaded+"@100%","--yes","--message","Esports Empire Online Arena 0.1.111 + panel admin"]);
  await api(prod+"/schedules",{method:"PUT",body:config.triggers.crons.map(cron=>({cron}))});
  const actual=await api(prod+"/settings");
  if(bindingId(actual)!==id)throw Error("Production deployment D1 binding changed");
  for(const b of settings.bindings){if(!actual.bindings.some(x=>x.name===b.name&&x.type===b.type))throw Error("Existing production binding missing: "+b.name)}
  const currentVersion=activeVersion(await api(prod+"/deployments"));
  if(currentVersion!==uploaded)throw Error("Expected new Worker version not deployed");
  const deployedCrons=(await api(prod+"/schedules")).schedules?.map(x=>x.cron);
  if(!Array.isArray(deployedCrons)||!config.triggers.crons.every(x=>deployedCrons.includes(x)))throw Error("Production cron verification failed");
  report.version=currentVersion;report.productionBindingPreserved=true;
  const publicRoutes=await waitForPublicRoutes(ORIGIN);
  report.publicRoutes=publicRoutes;
  report.smoke=await productionSmoke();report.smokePassed=true;report.moderationKeyGenerated=!existingModeration;
  console.log("PASS production public routes, authenticated terms/profile, account save and deletion.");
 }catch(e){
  if(attempted){
   try{
    const current=activeVersion(await api(prod+"/deployments"));
    if(current!==previousVersion&&current!==uploaded)throw Error("A different deployment appeared; do not overwrite it");
    if(current===uploaded)wrangler(bin,configPath,["versions","deploy",previousVersion+"@100%","--yes","--message","Esports Empire failed post-deploy health check"]);
    await api(prod+"/schedules",{method:"PUT",body:previousCrons.map(cron=>({cron}))});
    report.rollback=activeVersion(await api(prod+"/deployments"))===previousVersion?"verified":"verify-manually";
   }catch{report.rollback="manual-required";console.error("Production rollback requires manual verification")}
  }
  throw e;
 }finally{
  writeFileSync("ee-production-result.json",JSON.stringify(report,null,2)+"\n");
  try{unlinkSync(configPath)}catch{}rmSync(temp,{recursive:true,force:true});
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)main().catch(e=>{console.error(e.message);process.exitCode=1});
