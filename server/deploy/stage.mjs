// Run ONLY on the dedicated staging branch. No writes to the production Worker or D1.
import {writeFileSync,unlinkSync,mkdtempSync,rmSync,readdirSync,readFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
import {spawnSync} from "node:child_process";
import {randomBytes} from "node:crypto";
import {pathToFileURL} from "node:url";
import {smoke,remoteRequest,realWait} from "./staging-smoke.mjs";
export const PROD="esports-empire", STAGE="esports-empire-staging-01111", SUBDOMAIN="ilhamramdhani763-dc9";
const isUUID=s=>typeof s==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
export function bindingId(settings){
 const bindings=settings?.bindings;
 if(!Array.isArray(bindings))throw Error("No verified Worker bindings");
 const db=bindings.filter(x=>x.name==="DB"&&x.type==="d1");
 if(db.length!==1||!isUUID(db[0].id??db[0].database_id))throw Error("Expected unique D1 binding DB");
 return db[0].id??db[0].database_id;
}
export function makeStageConfig({accountId,productionSettings,stagingDb}){
 if(!/^[0-9a-f]{32}$/i.test(accountId))throw Error("Invalid Cloudflare account ID");
 if(stagingDb.name!==STAGE||!isUUID(stagingDb.uuid)||stagingDb.uuid===bindingId(productionSettings))throw Error("Refusing non-isolated staging database");
 if(!/^\d{4}-\d{2}-\d{2}$/.test(productionSettings.compatibility_date??""))throw Error("Production compatibility date unavailable");
 return {name:STAGE,account_id:accountId,main:"server/akun.js",compatibility_date:productionSettings.compatibility_date,
  compatibility_flags:productionSettings.compatibility_flags??[],workers_dev:true,preview_urls:false,
  vars:{REQUIRE_ONLINE_TERMS:"1",SUPPORT_EMAIL:"triplekastudio@gmail.com",PLAY_BILLING_ENABLED:"0",PLAY_BILLING_TEST:"0"},
  d1_databases:[{binding:"DB",database_name:STAGE,database_id:stagingDb.uuid}],triggers:{crons:["* * * * *"]}};
}
export async function discoverStage(api,accountId){
 const base="/accounts/"+accountId;
 const sub=await api(base+"/workers/subdomain");
 if(sub.subdomain!==SUBDOMAIN)throw Error("Cloudflare account subdomain does not match Esports Empire production");
 const settings=await api(base+"/workers/scripts/"+PROD+"/settings");
 const prodId=bindingId(settings);
 const existing=await api(base+"/d1/database?name="+encodeURIComponent(STAGE));
 if(!Array.isArray(existing))throw Error("Unexpected D1 listing");
 const matches=existing.filter(x=>x.name===STAGE);
 if(matches.length>1)throw Error("Ambiguous staging DB");
 let db=matches[0];
 const previous=await api(base+"/workers/scripts/"+STAGE+"/settings",{optional404:true});
 if(previous&&(!db||bindingId(previous)!==db.uuid||bindingId(previous)===prodId))throw Error("Existing staging Worker DB binding differs");
 if(!db)db=await api(base+"/d1/database",{method:"POST",body:{name:STAGE}});
 const config=makeStageConfig({accountId,productionSettings:settings,stagingDb:db});
 return {config,db,prodId};
}
export async function waitForPublicRoutes(origin,{get=fetch,sleep=ms=>new Promise(r=>setTimeout(r,ms)),attempts=30}={}){
 const paths=["/","/privacy","/community","/delete-account","/delete-account.js"];
 let status=[];
 for(let i=0;i<attempts;i++){
  status=await Promise.all(paths.map(async p=>{
   try{const r=await get(origin+p,{headers:{"cache-control":"no-cache"},signal:AbortSignal.timeout(5000)});
    const ct=r.headers.get("content-type")||"";
    const expected=p==="/"?ct.includes("application/json"):p.endsWith(".js")?/(javascript|ecmascript)/.test(ct):ct.includes("text/html");
    const body=await r.text();
    const kind=r.ok?"ok":body.includes('"galat":"tidak_ada"')?"worker-route-not-found":ct.includes("text/html")?"edge-html":"other";
    return {path:p,status:r.status,expected,kind};
   }catch{return {path:p,status:0,expected:false,kind:"unreachable"}}
  }));
  if(status.every(r=>r.status===200&&r.expected))return status;
  if(i<attempts-1)await sleep(2000);
 }
 throw Error("Staging propagation check failed: "+JSON.stringify(status));
}
function apiClient(token){
 return async(path,{method="GET",body,optional404=false}={})=>{
  const r=await fetch("https://api.cloudflare.com/client/v4"+path,{method,headers:{authorization:"Bearer "+token,"content-type":"application/json"},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(30000)});
  if(optional404&&r.status===404)return null;
  const data=await r.json();
  if(!r.ok||!data.success)throw Error("Cloudflare API "+r.status+" "+(data.errors??[]).map(x=>x.code).join(",")+" at "+path.split("?")[0]);
  return data.result;
 };
}
function wrangler(bin,config,args){
 const r=spawnSync(bin,[...args,"--config",config],{stdio:"inherit",env:{...process.env,CI:"true",WRANGLER_SEND_METRICS:"false"}});
 if(r.error||r.status!==0)throw Error("Wrangler command failed: "+args[0]+" "+(args[1]??""));
}
async function main(){
 const token=process.env.CF_EE_API_TOKEN,account=process.env.CF_EE_ACCOUNT_ID,bin=process.env.WRANGLER_BIN;
 if(!token||!account||!bin)throw Error("Configure CF_EE_API_TOKEN, CF_EE_ACCOUNT_ID and WRANGLER_BIN; do not print secrets");
 if(process.env.GITHUB_REF!=="refs/heads/deploy/ee-backend-stage-0.1.111")throw Error("Unexpected deployment branch; refuse all writes");
 if(!/^[0-9a-f]{32}$/i.test(account))throw Error("Invalid Cloudflare account ID");
 // Wrangler uses these names. Never pass the token as a command-line argument.
 process.env.CLOUDFLARE_API_TOKEN=token;process.env.CLOUDFLARE_ACCOUNT_ID=account;
 const api=apiClient(token);
 const {config,db}=await discoverStage(api,account);
 const rootConfig=resolve(".ee-wrangler-stage-"+randomBytes(6).toString("hex")+".json");
 const temp=mkdtempSync(join(tmpdir(),"ee-stage-"));
 const secretFile=join(temp,"secret.json"),key=randomBytes(32).toString("hex");
 try{
  writeFileSync(rootConfig,JSON.stringify(config),{mode:0o600,flag:"wx"});
  writeFileSync(secretFile,JSON.stringify({MODERATION_KEY:key}),{mode:0o600,flag:"wx"});
  if(process.env.GITHUB_ACTIONS==="true")console.log("::add-mask::"+key);
  // Bundle all CJS/ESM engine dependencies before applying the isolated schema.
  wrangler(bin,rootConfig,["deploy","--dry-run","--outdir",join(temp,"bundle")]);
  const bundle=join(temp,"bundle");
  const code=readdirSync(bundle).filter(n=>n.endsWith(".js")).map(n=>readFileSync(join(bundle,n),"utf8")).join("\n");
  if(!code.includes("/delete-account")||!code.includes("/delete-account.js")||!code.includes("/online/safety"))throw Error("Bundled entry missing expected public or safety routes");
  wrangler(bin,rootConfig,["d1","execute","DB","--remote","--yes","--file","server/skema.sql"]);
  wrangler(bin,rootConfig,["deploy","--secrets-file",secretFile]);
  const actual=await api("/accounts/"+account+"/workers/scripts/"+STAGE+"/settings");
  if(bindingId(actual)!==db.uuid)throw Error("Actual deployed binding mismatch");
  const origin="https://"+STAGE+"."+SUBDOMAIN+".workers.dev";
  const publicRoutes=await waitForPublicRoutes(origin);
  console.log("PASS staged public route propagation: "+JSON.stringify(publicRoutes));
  const result=await smoke({request:remoteRequest(origin),waitUntil:realWait,moderationKey:key});
  const report={...result,worker:STAGE,origin,commit:process.env.GITHUB_SHA,productionModified:false};
  writeFileSync("ee-staging-result.json",JSON.stringify(report,null,2)+"\n");
  console.log(JSON.stringify(report));
 }finally{
  try{unlinkSync(rootConfig)}catch{}
  rmSync(temp,{recursive:true,force:true});
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)main().catch(e=>{console.error(e.message);process.exitCode=1});
