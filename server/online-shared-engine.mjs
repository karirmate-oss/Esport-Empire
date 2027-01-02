// Authoritative online adapters for the exact original offline engines.
import Sim from "../game/sim.js";
import Sys from "../game/sys.js";
import BR from "../game/br.js";
import {startMatch,advanceMatch,saveMatch,restoreMatch} from "./engine-runner.mjs";
const hash=(seed,tag)=>{let h=seed>>>0;for(const c of tag)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const stat=(x,d)=>Number.isFinite(x)?x:d;
function mobaRoster(t,picks){
 return {hs:picks,pl:t.players.map((p,i)=>{
  const a=p.stats||{},n=p.ovr;
  return {n:p.nama,role:i,mek:stat(a.mek,n),mak:stat(a.mak,n),lan:stat(a.lan,n),tf:stat(a.tf,n),sta:stat(a.sta,100),mor:stat(a.mor,75),kon:stat(a.kon,n),fr:stat(a.fr,72),age:stat(a.age,22),ms:a.ms||{},tr:a.tr||""};
 }),chem:t.coach?.chem??65,alat:t.coach?.alat??50,coach:{tak:t.coach?.tak??65,draft:t.coach?.draft??65}};
}
const roles=["igl","frag","sup","sct"];
function brRoster(t,key){
 return {n:t.name,me:0,kom:t.coach?.chem??65,gaya:"seimbang",pl:t.players.map((p,i)=>({n:p.nama,id:key+":"+i,rl:BR.ROLE[p.stats?.rl]?p.stats.rl:roles[i],pf:85,aim:p.ovr,gs:p.ovr,clo:p.ovr,utl:p.ovr,kon:p.ovr,...p.stats}))};
}
export function makeMoba(s,p){
 const teams=p.keys.map((k,i)=>mobaRoster(s.teams[k],p.picks[i])),seed=hash(s.seed,p.keys.join("/")+"/"+p.game);
 const config={teams,seed,recallRules:2};const g=startMatch("m",config);
 // Both human managers are allowed to respond to tactical decision events. NPC defaults.
 g.tanyaSides=p.keys.map(k=>s.teams[k].account!==null);config.tanyaSides=[...g.tanyaSides];
 p.config=config;p.engine=saveMatch("m",g);p.steps=0;p.commandsLog=[];p.final=null;p.eval=Sys.evaluate(...teams).x;
}
export function setupBR(s){
 const keys=Object.keys(s.teams),teams=keys.map(k=>brRoster(s.teams[k],k)),seed=hash(s.seed,"royale/"+s.round),map=s.map;
 const g=startMatch("b",{teams,seed,map});
 s.brConfig={keys,teams,seed,map};s.flightPath=g.psw;s.dropHot=g.hot;s.brEngine=null;s.brSteps=0;s.brCommands=[];s.brFinal=null;
}
export const dropSites=s=>BR.tpt(s.map);
const dropCommand=(s,value)=>{const m=/^drop:(\d{1,2}):([a-z]+)$/.exec(value);return m&&Number(m[1])<dropSites(s).length&&BR.GAYA.includes(m[2])?{drop:Number(m[1]),gaya:m[2]}:null};
export function prepareSharedBR(s){
 const c=s.brConfig;
 c.teams=c.teams.map((t,i)=>{const cmd=dropCommand(s,s.commands[c.keys[i]]||"");return cmd?{...t,gaya:cmd.gaya,turun:cmd.drop}:t});
 s.brEngine=saveMatch("b",startMatch("b",c));
}
const mobaCommands=["tactic:0","tactic:1","tactic:2",...Object.keys(Sim.PRT).map(k=>"team:"+k),...Array.from({length:5},(_,i)=>Object.keys(Sim.SRH).map(k=>"player:"+i+":"+k)).flat()];
const royaleCommands=["zona","tahan","serbu","mundur","asap","peti"];
export function validShared(s,key,value){
 if(s.event.divisi==="b"){
  if(s.phase==="prep")return !!dropCommand(s,value);
  return s.phase==="match"&&royaleCommands.includes(value)&&s.squads[key]?.alive>0;
 }
 const p=s.pairs?.find(p=>p.keys.includes(key)&&!p.winner);
 if(!p)return false;
 if(s.phase==="ready")return value==="ready";
 if(s.phase!=="match"||p.gameOver)return false;
 if(mobaCommands.includes(value))return true;
 if(value.startsWith("decision:")){
  const g=restoreMatch("m",p.engine),side=p.keys.indexOf(key);
  return !!g.mo[side]?.o.some(o=>o.k===value.slice(9));
 }
 return false;
}
export function sharedOptions(s,key,p){
 if(!s.teams[key])return [];
 if(s.event.divisi==="b"){
   if(s.phase==="prep")return dropSites(s).flatMap((_,i)=>BR.GAYA.map(k=>"drop:"+i+":"+k));
   return s.phase==="match"&&s.squads[key]?.alive?royaleCommands:[];
 }
 if(!p||p.winner||p.gameOver||!p.keys.includes(key))return [];
 if(s.phase==="ready")return ["ready"];
 if(s.phase==="match")return mobaCommands;
 return [];
}
function applyMoba(g,side,value){
 const [type,i,k]=value.split(":");
 if(type==="tactic"&&["0","1","2"].includes(i)){g.tac[side]=+i;return true}
 if(type==="team")return !!Sim.perintah(g,side,i,"kamu");
 if(type==="player"&&/^[0-4]$/.test(i))return !!Sim.suruh(g,side*5+Number(i),k);
 if(type==="decision"&&g.mo[side]?.o.some(o=>o.k===i)){Sim.putus(g,side,i);return true}
 return false;
}
// Commit live manager input against the same authoritative engine checkpoint,
// without advancing the simulation clock. The replay records the exact order
// at the current step; duplicate delivery in the same stage is a no-op.
export function applySharedCommand(s,key,value){
 if(s.event.divisi==="m"){
  const p=s.pairs?.find(p=>p.keys.includes(key)&&!p.winner&&!p.gameOver);
  if(!p?.engine)return false;
  const side=p.keys.indexOf(key),g=restoreMatch("m",p.engine);
  if(!applyMoba(g,side,value))return false;
  p.engine=saveMatch("m",g);p.commandsLog.push({step:p.steps,side,value});return true;
 }
 const side=s.brConfig?.keys.indexOf(key)??-1;
 if(side<0||!s.brEngine)return false;
 const g=restoreMatch("b",s.brEngine);
 if(!royaleCommands.includes(value)||!BR.perintah(g,g.W[side],value))return false;
 s.brEngine=saveMatch("b",g);s.brCommands.push({step:s.brSteps,side,value});return true;
}
export function tickSharedMoba(s,p){
 const g=restoreMatch("m",p.engine);
 for(let side=0;side<2;side++){
  const value=s.commands[p.keys[side]];
  if(value&&!s.appliedCommands?.[p.keys[side]]&&applyMoba(g,side,value))p.commandsLog.push({step:p.steps,side,value});
 }
 p.steps+=advanceMatch("m",g,60);
 p.score=[0,1].map(side=>({kills:g.kills[side],gold:Math.round(Sim.total(g,side)),towers:g.T.filter(t=>t.s!==side&&!t.base&&t.down).length,objectives:g.turtle[side]+g.lord[side],base:Math.max(0,Math.round(g.T.find(t=>t.base&&t.s===side).hp/g.T.find(t=>t.base&&t.s===side).max*100))}));
 p.units=[0,1].map(side=>g.H.filter(h=>h.s===side).map(h=>({role:h.i,x:h.x,y:h.y,hp:h.dead?0:Math.max(0,100*h.hp/h.max),kills:h.k,deaths:h.d})));
 p.engine=saveMatch("m",g);
 if(g.over<0)return null;
 const final={t:g.t,over:g.over,kills:g.kills,turtle:g.turtle,lord:g.lord,hs:g.hs,
 H:g.H.map(h=>({id:h.id,name:h.name,hero:h.hero,s:h.s,i:h.i,k:h.k,d:h.d,a:h.a,gold:h.gold,dmg:h.dmg}))};
 p.final=final;
 // Retain replay seed/config only on the private server until event completion.
 return {winner:g.over,engineVersion:2,config:p.config,commands:p.commandsLog,steps:p.steps,final,eval:p.eval};
}
export function tickSharedBR(s){
 const g=restoreMatch("b",s.brEngine);
 for(let i=0;i<s.brConfig.keys.length;i++){const k=s.brConfig.keys[i],value=s.commands[k];if(value&&!s.appliedCommands?.[k]&&royaleCommands.includes(value)&&BR.perintah(g,g.W[i],value))s.brCommands.push({step:s.brSteps,side:i,value})}
 s.brSteps+=advanceMatch("b",g,32);
 s.remaining=g.W.filter(w=>!w.pos||w.pos===1).length;s.zone=g.cz.r/10;
 for(let i=0;i<g.W.length;i++){
  const w=g.W[i],q=s.squads[s.brConfig.keys[i]];q.alive=w.P.filter(p=>p.st!=="d").length;q.kill=w.kill;q.x=w.x/10;q.y=w.y/10;q.pos=w.pos;
 }
 s.brEngine=saveMatch("b",g);
 if(!g.over)return null;
 const full=BR.hasil(g),final=full.map(w=>({i:w.i,n:w.n,pos:w.pos,kill:w.kill,pp:w.pp,poin:w.poin,dm:w.dm,kc:w.kc,as:w.as,rv:w.rv,sv:w.sv,P:w.P.map(p=>({id:p.id,n:p.n,rl:p.rl,st:p.st,k:p.k,kc:p.kc,dm:p.dm,as:p.as,rvv:p.rvv,sv:p.sv,rt:p.rt}))}));
 s.brFinal=final;
 return {engineVersion:2,config:s.brConfig,commands:s.brCommands,steps:s.brSteps,final,winner:s.brConfig.keys[final[0].i],time:g.t};
}
export function publicSnapshot(serialized){
 if(!serialized)return null;
 const data=JSON.parse(serialized);
 // Replace every internal PRNG token before sending to a viewer.
 const strip=v=>{if(Array.isArray(v)){if(v[0]==="rng"&&v.length===2)return ["undef"];return v.map(strip)}if(v&&typeof v==="object")return Object.fromEntries(Object.entries(v).map(([k,o])=>[k,strip(o)]));return v};
 return strip(data);
}
export function sharedView(s,p,key){
 const m=s.event.divisi==="m",prep=s.phase==="prep";
 return {engineVersion:2,matchId:m&&p?p.keys.join("/")+"/"+p.game:"b/"+s.round,
  snapshot:s.phase==="match"?publicSnapshot(m?p?.engine:s.brEngine):null,
  final:m?p?.final:s.brFinal, eval:m?p?.eval:undefined,
  dropSites:!m&&prep?dropSites(s):undefined,flightPath:!m&&prep?s.flightPath:undefined,dropHot:!m&&prep?s.dropHot:undefined,teamKeys:!m?s.brConfig?.keys:undefined};
}
