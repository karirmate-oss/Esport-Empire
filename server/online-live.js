// Authoritative online manager simulation. Integer stages and a persisted deadline
// make reconnects and concurrent requests deterministic; only the server advances.
import { HEROES } from "./online-heroes.js";
import {makeMoba,setupBR,prepareSharedBR,validShared,sharedOptions,tickSharedMoba,tickSharedBR,sharedView} from "./online-shared-engine.mjs";
const HERO = Object.fromEntries(HEROES.map(h=>[h.name,h]));
const MAPS=["sawit","macet","tambang"];
const PTS=[500,300,200,200,100,100,100,100,50,50,50,50,25,25,25,25];
const BRPTS=[10,6,5,4,3,2,1,1];
const DRAFT_MS=15000, PREP_MS=15000, TICK_MS=8000, BREAK_MS=10000;
export const MOBA_TACTICS=["seimbang","serbu","objektif","bertahan","split"];
export const BR_TACTICS=["seimbang","serbu","zona","bertahan","mundur"];
export const BR_DROP=["utara","timur","selatan","barat","tengah"];
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const round=n=>Math.round(n*10)/10;
const rnd=(seed,stage,tag)=>{
 let n=(seed^Math.imul(stage+1,0x9e3779b1))>>>0;
 for(const c of tag)n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;
 return ()=>{n=(n+0x6D2B79F5)|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
};
const shuffle=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const next=(s,phase,at,ms)=>{s.phase=phase;s.stage++;s.deadline=at+(phase==="draft"&&s.draftFormat===2&&activePairs(s).every(p=>s.teams[p.keys[draftSide(s,p)]].account===null)?2000:ms);s.commands={};s.appliedCommands={};};
const log=(s,text)=>{s.feed.push({stage:s.stage,text});if(s.feed.length>20)s.feed.shift();};
const name=(s,key)=>s.teams[key].name;
const activePairs=s=>(s.pairs||[]).filter(p=>!p.winner);
function seedRound(s,keys){
  // Each bye is allocated exactly once; pair remaining clubs.
  const size=2**Math.ceil(Math.log2(keys.length)),byes=size-keys.length;
  s.byes=keys.slice(0,byes);
  s.pairs=[];
  for(let i=byes;i<keys.length;i+=2)s.pairs.push({keys:[keys[i],keys[i+1]],wins:[0,0],game:0,winner:null,books:[]});
  s.bracket=s.pairs.length*2+s.byes.length;
}
function resetMoba(s){
  for(const p of activePairs(s)){
    p.game++;p.bans=[];p.picks=[[],[]];p.draftHistory=[];delete p.engine;delete p.final;delete p.config;delete p.commandsLog;p.score=[0,1].map(()=>({kills:0,gold:2500,towers:0,objectives:0,base:100}));
    p.tactics=["seimbang","seimbang"];p.timeline=[];
    p.units=[0,1].map(side=>Array.from({length:5},(_,role)=>({role,x:side?88:12,y:side?12:88,hp:100,kills:0,deaths:0})));
  }
  s.draft=0;s.draftFormat=2;s.tick=0;
}
function resetBR(s){
  s.round++;s.tick=0;s.zone=50;s.map=s.event.peta==="rotasi"?MAPS[(s.round-1)%MAPS.length]:s.event.peta;
  s.squads=Object.fromEntries(Object.keys(s.teams).map(k=>[k,{alive:4,kill:0,x:50,y:50,pos:0,tactic:"seimbang",drop:"tengah"}]));
  s.timeline=[];s.remaining=Object.keys(s.teams).length;if(s.engineVersion===2)setupBR(s);
}
export function initLive(event,entries,start){
 const teams=Object.fromEntries(entries.map(e=>{
   const p=JSON.parse(e.profil),players=p.divisi[event.divisi];
   // Ranked fairness: all squads use normalized equal ratings. No editable
   // save/OVR affects tournament results; scrim uses the frozen career squad.
   const rating=event.jenis==="cup"?65:players.reduce((n,p)=>n+p.ovr,0)/players.length;
   return [e.peserta,{account:e.akun,name:p.nama,rating,logo:p.logo??0,warna:p.warna??0,...(p.logoImage?{logoImage:p.logoImage}:{}),players:players.map(x=>({nama:x.nama,role:x.role,ovr:event.jenis==="cup"?65:x.ovr,...(x.photo?{photo:x.photo}:{}),...(event.jenis!=="cup"&&x.stats?{stats:x.stats}:{})})),coach:event.jenis==="cup"?null:p.coach,detail:[],pos:0}];
 }));
 const s={v:1,engineVersion:event.engineVersion===2?2:1,event:{id:event.id,jenis:event.jenis,divisi:event.divisi,ronde:event.ronde,peta:event.peta},seed:event.seed,teams,phase:"",stage:0,deadline:start,commands:{},feed:[],replay:[],round:0,tick:0,done:false};
 if(event.divisi==="m"){seedRound(s,shuffle(Object.keys(teams),rnd(s.seed,0,"bracket")));resetMoba(s);next(s,"draft",start,DRAFT_MS);}
 else {resetBR(s);next(s,"prep",start,PREP_MS);}
 log(s,"Pertandingan dimulai");return s;
}
const turn=p=>p.game%2===1?0:1;
// Paritas dengan SEQ offline. Simpan format di state agar match lama tetap bisa selesai.
const DRAFT_SEQ=[..."010101"].map(x=>[+x,"ban"]).concat([..."011001"].map(x=>[+x,"pick"]),[..."1010"].map(x=>[+x,"ban"]),[..."1001"].map(x=>[+x,"pick"]));
const draftTotal=s=>s.draftFormat===2?20:12;
const draftStep=s=>s.draftFormat===2?DRAFT_SEQ[s.draft]:[s.draft%2,s.draft<2?"ban":"pick"];
const draftSide=(s,p)=>((draftStep(s)?.[0]??0)+turn(p))%2;
const isBan=s=>draftStep(s)?.[1]==="ban";
function options(s,p){
 const side=draftSide(s,p),used=new Set([...p.bans,...p.picks.flat()]);
 if(s.draftFormat!==2){const role=s.draft<2?null:Math.floor((s.draft-2)/2);return HEROES.filter(h=>!used.has(h.name)&&(role===null||h.role===role)).map(h=>h.name)}
 // Ban tidak boleh menghabiskan hero untuk role yang belum terisi di kedua tim.
 const need=Array.from({length:5},(_,r)=>p.picks.filter(team=>!team[r]).length);
 const available=Array.from({length:5},(_,r)=>HEROES.filter(h=>h.role===r&&!used.has(h.name)).length);
 return HEROES.filter(h=>!used.has(h.name)&&(isBan(s)?available[h.role]>need[h.role]:!p.picks[side][h.role])).map(h=>h.name);
}
const recommend=(s,p,list)=>{
 const side=draftSide(s,p),enemy=p.picks[1-side].filter(Boolean),ally=p.picks[side].filter(Boolean);
 const rank=h=>isBan(s)?HEROES.filter(x=>x.vs.includes(h)).length*-0.05+HERO[h].vs.filter(x=>ally.includes(x)).length:HERO[h].vs.filter(x=>enemy.includes(x)).length-HEROES.filter(x=>enemy.includes(x.name)&&x.vs.includes(h)).length;
 return [...list].sort((a,b)=>rank(b)-rank(a)||a.localeCompare(b)).slice(0,3)
};
export function lockDraft(s,now){
 if(s.engineVersion===2&&["ready","prep"].includes(s.phase)){
  const keys=s.event.divisi==="m"?activePairs(s).flatMap(p=>p.keys):Object.keys(s.teams);
  if(keys.every(k=>s.teams[k].account===null||!!s.commands[k]))s.deadline=Math.min(s.deadline,now+1000);
  return;
 }
 if(s.draftFormat!==2||s.phase!=="draft")return;
 if(activePairs(s).every(p=>{const key=p.keys[draftSide(s,p)];return s.teams[key].account===null||!!s.commands[key]}))s.deadline=Math.min(s.deadline,now+1000);
}
const pairFor=(s,key)=>activePairs(s).find(p=>p.keys.includes(key));
export function validCommand(s,key,cmd){
 if(s.done||!s.teams[key]||s.teams[key].account===null||typeof cmd!=="string")return false;
 if(s.engineVersion===2&&s.phase!=="draft")return validShared(s,key,cmd);
 if(s.event.divisi==="m"){
  const p=pairFor(s,key);if(!p)return false;
  if(s.phase==="draft")return p.keys[draftSide(s,p)]===key&&options(s,p).includes(cmd);
  if(s.phase==="match")return !p.gameOver&&MOBA_TACTICS.includes(cmd);
 } else {
  if(s.phase==="prep")return BR_DROP.includes(cmd);
  if(s.phase==="match")return s.squads[key].alive>0&&BR_TACTICS.includes(cmd);
 }
 return false;
}
const choice=(s,key,list,tag)=>s.commands[key]&&list.includes(s.commands[key])?s.commands[key]:list[Math.floor(rnd(s.seed,s.stage,tag)()*list.length)];
function draft(s){
 for(const p of activePairs(s)){
  const side=draftSide(s,p),k=p.keys[side],list=options(s,p),hero=choice(s,k,list,"draft/"+k);
  if(isBan(s))p.bans.push(hero);else if(s.draftFormat===2)p.picks[side][HERO[hero].role]=hero;else p.picks[side].push(hero);
  if(Array.isArray(p.draftHistory))p.draftHistory.push({side,action:isBan(s)?"ban":"pick",hero});
  log(s,name(s,k)+(isBan(s)?" ban ":" pick ")+hero);
 }
 s.draft++;
}
const edge=(a,b)=>{
 const wins={serbu:"split",split:"bertahan",bertahan:"serbu",objektif:"bertahan"};
 return (wins[a]===b?1:0)-(wins[b]===a?1:0);
};
function mobaTick(s,p){
 const random=rnd(s.seed,s.stage,p.keys.join("/"));
 const strength=p.keys.map((k,i)=>{
   const picks=p.picks[i],enemy=p.picks[1-i],counter=picks.reduce((n,h)=>n+HERO[h].vs.filter(x=>enemy.includes(x)).length,0);
   const curve=picks.reduce((n,h)=>n+HERO[h].curve,0);
   p.tactics[i]=s.commands[k]||p.tactics[i]||"seimbang";
   return s.teams[k].rating+counter*1.6+curve*(s.tick/6-1);
 });
 const bonus=edge(...p.tactics)*4,score=p.score;
 const probability=1/(1+Math.exp((strength[1]-strength[0]-bonus-(score[0].gold-score[1].gold)/1100)/18));
 const events=[];
 for(let i=0;i<2;i++)for(const u of p.units[i]){
   // One server tick represents ~90 simulated seconds: fallen heroes respawn.
   if(u.hp===0){u.x=i?88:12;u.y=i?12:88;}
   u.hp=clamp(75+Math.floor(random()*26),0,100);
 }
 for(let i=0;i<2;i++){
  const t=p.tactics[i],q=score[i],win=i===0?probability:1-probability;
  const k=Math.min(5,Math.floor((1+random()*4)*win+(t==="serbu"?.8:0)));
  const targets=shuffle(p.units[1-i],random).slice(0,k);
  for(const victim of targets){
   const actor=p.units[i][Math.floor(random()*5)];actor.kills++;victim.deaths++;victim.hp=0;
  }
  q.kills+=k;q.gold+=Math.floor(650+random()*400+k*180+(t==="bertahan"?140:0));
  if(k)events.push(name(s,p.keys[i])+" "+k+" kill");
  if(s.tick>=2&&q.towers<9&&random()<win*(t==="split"?1.15:.76)){
    q.towers++;q.gold+=300;events.push(name(s,p.keys[i])+" hancurkan turret");
  }
  if([3,6,9].includes(s.tick)&&random()<win*(t==="objektif"?1.45:.75)){
    q.objectives++;q.gold+=450;events.push(name(s,p.keys[i])+" ambil objektif");
  }
 }
 for(let i=0;i<2;i++)if(s.tick>=6&&score[i].towers>=2){
   const damage=clamp((score[i].towers*3+score[i].kills*.6)*(i===0?probability:1-probability),1,38);
   score[1-i].base=round(Math.max(0,score[1-i].base-damage));
 }
 for(let i=0;i<2;i++)for(const u of p.units[i]){
   const t=p.tactics[i],progress=clamp(.22+s.tick*.035+(score[i].towers-score[1-i].towers)*.025+(t==="serbu"?.08:t==="bertahan"?-.09:0),.1,.84);
   let x,y;if(u.role===0){x=12+progress*15;y=88-progress*76;}else if(u.role===3){x=12+progress*76;y=88-progress*15;}else{x=12+progress*76+(u.role===1?-7:u.role===4?6:0);y=88-progress*76+(u.role===1?-5:u.role===4?7:0);}
   if(t==="objektif"&&[1,2,4].includes(u.role)){x=50+(u.role-2)*4;y=50+(u.role-2)*3;}
   if(i===1){x=100-x;y=100-y;}
   u.x=round(clamp(x+(random()-.5)*5,3,97));u.y=round(clamp(y+(random()-.5)*5,3,97));
 }
 p.timeline.push({tick:s.tick,score:JSON.parse(JSON.stringify(score)),units:structuredClone(p.units),tactics:[...p.tactics],events});
 events.forEach(x=>log(s,x));
 if(score.some(q=>q.base<=0)||s.tick>=12){
  const power=q=>q.base*2+q.towers*15+q.objectives*9+q.kills*3+q.gold/500;
  const winner=score[0].base<=0&&score[1].base>0?1:score[1].base<=0&&score[0].base>0?0:power(score[0])===power(score[1])?(random()<.5?0:1):power(score[0])>power(score[1])?0:1;
  finishMobaGame(s,p,winner);
 }
}
function finishMobaGame(s,p,winner,extra={}){
  p.wins[winner]++;
  p.books.push({game:p.game,winner:p.keys[winner],bans:[...p.bans],picks:p.picks.map(a=>[...a]),score:p.score});
  s.replay.push({kind:"m",keys:[...p.keys],game:p.game,bans:[...p.bans],picks:p.picks.map(a=>[...a]),draftHistory:p.draftHistory?.map(x=>({...x})),wins:[...p.wins],winner:p.keys[winner],frames:p.timeline,...extra});
  p.gameOver=true;
  if(p.wins[winner]>=Math.ceil(s.event.ronde/2)){
   p.winner=p.keys[winner];const loser=p.keys[1-winner];
   const place=(s.pairs.length+s.byes.length)+1;
   s.teams[loser].pos=place;
   for(let i=0;i<2;i++)s.teams[p.keys[i]].detail.push({lawan:name(s,p.keys[1-i]),lawanKey:p.keys[1-i],skor:i===0?[...p.wins]:[p.wins[1],p.wins[0]],menang:i===winner,babak:s.bracket,games:p.books.map(g=>({game:g.game,winner:g.winner,bans:g.bans,picks:g.picks,score:g.score}))});
   log(s,name(s,p.winner)+" menang seri "+p.wins[winner]+"–"+p.wins[1-winner]);
  }
}

function prepareBR(s){
 const xy={utara:[50,18],timur:[82,50],selatan:[50,82],barat:[18,50],tengah:[50,50]};
 for(const [k,q] of Object.entries(s.squads)){
  q.drop=choice(s,k,BR_DROP,"drop/"+k);
  const r=rnd(s.seed,s.stage,k),p=xy[q.drop];q.x=round(clamp(p[0]+(r()-.5)*12,3,97));q.y=round(clamp(p[1]+(r()-.5)*12,3,97));
 }
}
function brTick(s){
 const R=rnd(s.seed,s.stage,"royale"),q=s.squads,keys=shuffle(Object.keys(q).filter(k=>q[k].alive),R),events=[];
 s.zone=round(Math.max(4,50-s.tick*4));
 const dead=(k,by)=>{if(!q[k].alive)return; q[k].alive--;if(by)q[by].kill++; if(!q[k].alive){q[k].pos=s.remaining--;events.push(name(s,k)+" tereliminasi"+(by?" oleh "+name(s,by):" di luar zona"));}};
 for(const k of keys){
  const a=q[k];a.tactic=s.commands[k]||a.tactic||"seimbang";
  const h=Math.hypot(a.x-50,a.y-50),move=a.tactic==="zona"?16:a.tactic==="mundur"?13:a.tactic==="bertahan"?5:9;
  if(h>0){const reach=Math.min(h,move);a.x=round(clamp(a.x+(50-a.x)/h*reach+(R()-.5)*4,0,100));a.y=round(clamp(a.y+(50-a.y)/h*reach+(R()-.5)*4,0,100));}
 }
 for(const k of keys){
  if(s.remaining<=1||!q[k].alive)continue;
  const a=q[k],enemy=keys.filter(j=>j!==k&&q[j].alive).sort((x,y)=>Math.hypot(a.x-q[x].x,a.y-q[x].y)-Math.hypot(a.x-q[y].x,a.y-q[y].y))[0];
  if(!enemy)break;
  const b=q[enemy],distance=Math.hypot(a.x-b.x,a.y-b.y);
  if(distance<20+s.tick*1.5&&R()<(a.tactic==="serbu"?.85:a.tactic==="bertahan"?.43:.62)){
   const chance=1/(1+Math.exp((s.teams[enemy].rating-s.teams[k].rating+(b.alive-a.alive)*3)/18));
   if(R()<chance){dead(enemy,k);}else{dead(k,enemy);}
  }
  if(s.remaining>1&&a.alive&&Math.hypot(a.x-50,a.y-50)>s.zone&&R()<(.2+s.tick*.035))dead(k,null);
 }
 if(s.tick>=12&&s.remaining>1){
  const alive=Object.keys(q).filter(k=>q[k].alive).map(k=>[k,q[k].alive*8+q[k].kill*2+s.teams[k].rating/5+R()*10]).sort((a,b)=>a[1]-b[1]);
  for(const [k] of alive.slice(0,-1))while(q[k].alive)dead(k,null);
 }
 s.timeline.push({tick:s.tick,zone:s.zone,squads:JSON.parse(JSON.stringify(q)),events});
 events.forEach(x=>log(s,x));
 if(s.remaining===1){
  const winner=Object.keys(q).find(k=>q[k].alive);q[winner].pos=1;
  for(const [key,a] of Object.entries(q)){const pp=BRPTS[a.pos-1]||0;s.teams[key].detail.push({ronde:s.round,peta:s.map,posisi:a.pos,kill:a.kill,pp,poin:a.kill+pp});}
  s.replay.push({kind:"b",round:s.round,map:s.map,winner,frames:s.timeline});
  log(s,name(s,winner)+" menang ronde "+s.round);return true;
 }
 return false;
}
function realMobaTick(s,p){
 const result=tickSharedMoba(s,p);if(result){const {winner,...extra}=result;finishMobaGame(s,p,winner,extra);}
}
function realBRTick(s){
 const r=tickSharedBR(s);if(!r)return false;
 for(const w of r.final){const k=r.config.keys[w.i];s.teams[k].detail.push({ronde:s.round,peta:s.map,posisi:w.pos,kill:w.kill,pp:w.pp,poin:w.poin});}
 s.replay.push({kind:"b",round:s.round,map:s.map,...r});log(s,name(s,r.winner)+" menang ronde "+s.round);return true;
}
export function matchToken(s,key){
 if(s.engineVersion!==2||s.phase!=="match")return null;
 if(s.event.divisi==="b")return "b/"+s.round;
 const p=pairFor(s,key);return p&&!p.gameOver?p.keys.join("/")+"/"+p.game:null;
}
function finish(s){
 if(s.event.divisi==="b"){
  const sum=(k,field)=>s.teams[k].detail.reduce((n,r)=>n+r[field],0);
  Object.keys(s.teams).sort((a,b)=>sum(b,"poin")-sum(a,"poin")||sum(b,"kill")-sum(a,"kill")||sum(a,"posisi")-sum(b,"posisi")||a.localeCompare(b)).forEach((k,i)=>s.teams[k].pos=i+1);
 }
 s.phase="done";s.done=true;s.deadline=0;s.commands={};s.stage++;
}
const SHARED_TICK_MS=2500,READY_MS=12000;
export function advanceLive(s,now,budget=20000){
 let count=0;
 const liveMs=s.engineVersion===2?SHARED_TICK_MS:TICK_MS;
 while(!s.done&&s.deadline<=now&&count<budget){
  count++;
  const at=s.deadline;
  if(s.phase==="draft"){
   draft(s);
   if(s.draft===draftTotal(s)&&s.engineVersion===2){
    for(const p of activePairs(s))makeMoba(s,p);
    next(s,"ready",at,READY_MS);
   }else next(s,s.draft===draftTotal(s)?"match":"draft",at,s.draft===draftTotal(s)?TICK_MS:DRAFT_MS);
  }else if(s.phase==="ready"){next(s,"match",at,liveMs);}
  else if(s.phase==="prep"){if(s.engineVersion===2)prepareSharedBR(s);else prepareBR(s);next(s,"match",at,liveMs);}
  else if(s.phase==="match"){
   s.tick++;
   if(s.event.divisi==="m"){
    for(const p of activePairs(s).filter(p=>!p.gameOver))(s.engineVersion===2?realMobaTick:mobaTick)(s,p);
    if(activePairs(s).every(p=>p.gameOver)){
      if(s.pairs.every(p=>p.winner)&&s.pairs.length+s.byes.length===1){
        s.teams[s.pairs[0].winner].pos=1;finish(s);
      }else next(s,"break",at,BREAK_MS);
    } else next(s,"match",at,liveMs);
   } else {
    const over=(s.engineVersion===2?realBRTick:brTick)(s);
    if(over&&s.round===s.event.ronde)finish(s);
    else next(s,over?"break":"match",at,over?BREAK_MS:liveMs);
   }
  }else if(s.phase==="break"){
   if(s.event.divisi==="m"){
    if(s.pairs.every(p=>p.winner))seedRound(s,[...s.byes,...s.pairs.map(p=>p.winner)]);
    for(const p of activePairs(s))p.gameOver=false;
    resetMoba(s);next(s,"draft",at,DRAFT_MS);
   }else{resetBR(s);next(s,"prep",at,PREP_MS);}
  }else throw Error("Invalid live phase");
 }
 return count;
}
export function liveResults(s){
 if(!s.done)throw Error("Match unfinished");
 return Object.entries(s.teams).map(([k,t])=>({peserta:k,akun:t.account,posisi:t.pos,poin:s.event.jenis==="cup"&&t.account!==null?PTS[t.pos-1]||0:0,detail:t.detail})).sort((a,b)=>a.posisi-b.posisi||a.peserta.localeCompare(b.peserta));
}
export function liveView(s,account,now){
 const key="u:"+account, yours=s.teams[key],p=pairFor(s,key)||s.pairs?.find(p=>p.keys.includes(key))||s.pairs?.[0];
 // Only this manager's queued command is returned; no opponent commands or seed.
 const optionsList=s.phase==="draft"&&pairFor(s,key)&&p&&p.keys[draftSide(s,p)]===key?options(s,p):s.engineVersion===2&&s.phase!=="draft"?sharedOptions(s,key,p):s.phase==="prep"&&yours?BR_DROP:
 s.phase==="match"&&yours?(s.event.divisi==="m"?(pairFor(s,key)&&!pairFor(s,key).gameOver?MOBA_TACTICS:[]):s.squads[key]?.alive?BR_TACTICS:[]):[];
 return {phase:s.phase,stage:s.stage,deadline:s.deadline,now,tick:s.tick,round:s.round,draft:s.draft,
  ...(s.engineVersion===2?sharedView(s,p,key):{}),
  draftTotal:draftTotal(s),draftAction:s.phase==="draft"?draftStep(s)?.[1]:null,heroRoles:s.phase==="draft"?Object.fromEntries(HEROES.map(h=>[h.name,h.role])):null,recommended:s.phase==="draft"&&p?recommend(s,p,optionsList):[],
  you:yours?key:null, selected:s.commands[key]??null,options:optionsList,feed:s.feed.slice(-8),
  teams:Object.fromEntries(Object.entries(s.teams).map(([k,t])=>[k,{name:t.name,logo:t.logo,warna:t.warna,...(t.logoImage?{logoImage:t.logoImage}:{}),players:t.players,coach:t.coach,pos:t.pos,points:t.detail.reduce((n,r)=>n+(r.poin||0),0)}])),
  pair:p?{keys:p.keys,wins:p.wins,game:p.game,winner:p.winner,bans:p.bans,bansBySide:[0,1].map(side=>{let i=0;return Array.from({length:s.draft},(_,step)=>s.draftFormat===2?DRAFT_SEQ[step]:[step%2,step<2?"ban":"pick"]).filter(q=>q?.[1]==="ban").flatMap(q=>{const h=p.bans[i++];return ((q[0]+turn(p))%2===side&&h)?[h]:[]})}),picks:p.picks,draftHistory:p.draftHistory,score:p.score,units:p.units,turn:p.keys[draftSide(s,p)],gameOver:!!p.gameOver}:null,
  bracket:s.bracket, matches:s.pairs?.map(p=>({keys:p.keys,wins:p.wins,winner:p.winner})),
  squads:s.squads,zone:s.zone,remaining:s.remaining,map:s.map,
 };
}

export function replayView(s){
 if(!s.done)return null;
 return {teams:Object.fromEntries(Object.entries(s.teams).map(([k,t])=>[k,{name:t.name,pos:t.pos}])),matches:s.replay};
}
