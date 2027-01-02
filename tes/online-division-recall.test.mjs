import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import Sim from "../game/sim.js";
import {saveEngine,loadEngine} from "../server/engine-checkpoint.mjs";

const source=readFileSync(new URL("../game/app.js",import.meta.url),"utf8");
function match(side=0){
 const g=Sim.create(Array.from({length:2},(_,s)=>Array.from({length:5},(_,i)=>({hero:"Hero "+s+"/"+i,sk:1,mek:60,mak:60,kon:60}))),42);
 g.think=999;g.wave=999;g.nextObj=999;g.t=10;
 // Retain both bases for legitimate win checks, isolate combat from waves/turrets.
 g.T=g.T.filter(t=>t.base);g.H.forEach(h=>{h.dead=999;h.lh=true;h.gx=h.x;h.gy=h.y;h.mode="lane";h.mode2="";h.cd=h.c1=h.c2=99;h.ic=99});
 const h=g.H[side*5],a=g.H[(1-side)*5];Object.assign(h,{dead:0,x:49,y:50,gx:31,gy:68,hp:260,mode:"mundur",mode2:"heal",ket:"Mundur"});
 return {g,h,a};
}
const activate=(a,x,y)=>Object.assign(a,{dead:0,x,y,gx:x,gy:y,hp:930,mode:"lane",mode2:"",lh:true,cd:99,c1:99,c2:99});
test("recall freezes from the first simulation tick, cannot attack or walk, then returns to base",()=>{
 const {g,h}=match();
 for(let i=0;i<69;i++){Sim.step(g,.1);assert.deepEqual([h.x,h.y],[49,50]);assert.ok(h.rec>0);assert.equal(h.tg,null)}
 Sim.step(g,.1);assert.equal(h.rec,0);assert.deepEqual([h.x,h.y],Sim.MATA[h.s]);assert.equal(h.recallCompletedAt,g.t);
});
test("recall persists across strategy replanning and authoritative checkpoints",()=>{
 const {g,h}=match();Sim.step(g,.1);g.think=0;Sim.step(g,.1);
 assert.equal(h.ket,"Recall");assert.equal(h.rec,.2);assert.deepEqual([h.x,h.y],[49,50]);
 const c=loadEngine("m",saveEngine("m",g));assert.equal(c.recallRules,2);Sim.step(c,.1);assert.ok(c.H[0].rec>.2);assert.deepEqual([c.H[0].x,c.H[0].y],[49,50]);
});
for(const side of [0,1])test("enemy basic attack interrupts recall, side "+side+"; no instant restart",()=>{
 const {g,h,a}=match(side);Sim.step(g,.1);const hp=h.hp;activate(a,53,50);
 Sim.step(g,.1);assert.ok(h.hp<hp);assert.equal(h.rec,0);assert.equal(h.rcl,0);assert.ok(h.recBlockedUntil>g.t);assert.equal(h.ket,"Recall gagal");
 a.dead=999;Sim.step(g,.1);assert.equal(h.rec,0);
});
test("AoE crowd-control skill cancels recall even when a different hero takes the basic hit",()=>{
 const {g,h,a}=match();Sim.step(g,.1);
 // Enemy at distance 10: outside basic range of channeling hero, inside stun AOE.
 activate(a,59,50);const ally=g.H[1];activate(ally,58,50);
 ally.hp=30;ally.stun=99;h.lh=true;a.ult="stun";a.lv=4;a.cd=0;
 Sim.step(g,.1);assert.ok(h.stun>0||h.recBlockedUntil>g.t,"stun landed");assert.equal(h.rec,0);assert.equal(h.rcl,0);
});
test("AoE damaging skill cancels recall outside enemy basic attack range",()=>{
 const {g,h,a}=match();Sim.step(g,.1);activate(a,59,50);const ally=g.H[1];activate(ally,58,50);ally.stun=99;a.ult="aoe";a.lv=4;a.cd=0;const hp=h.hp;
 Sim.step(g,.1);assert.ok(h.hp<hp);assert.equal(h.rec,0);assert.equal(h.rcl,0);assert.ok(h.recBlockedUntil>g.t);
});
test("damage on the final channel tick prevents teleport regardless of iteration order",()=>{
 for(const flip of [true,false]){
  const {g,h,a}=match();h.rec=Sim.TL.recall-.05;h.rcl=1;g.flip=flip;
  activate(a,53,50);Sim.step(g,.1);
  assert.equal(h.rec,0);assert.notDeepEqual([h.x,h.y],Sim.MATA[h.s]);assert.equal(h.recallCompletedAt,undefined);
 }
});
test("enemy turret interrupts an active recall before the hero acts",()=>{
 const {g,h}=match();Sim.step(g,.1);g.T.push({s:1,l:1,x:49,y:50,hp:2000,max:2000,k:1});Sim.step(g,.1);
 assert.equal(h.rec,0);assert.ok(h.recBlockedUntil>g.t);assert.notDeepEqual([h.x,h.y],Sim.MATA[0]);
});
function ui(){
 const c={S:{dv:"",tab:"pusat"},G:{tier:0,wk:1},cur:()=>null,due:()=>null,offs:()=>[],wk:()=>1,mxE:e=>e.mx||3,diPusat:()=>["pusat","jadwal"].includes(c.S.tab),Cup:{DEF:{x:{s:"K-Series"}}},ico:()=>"",X:{},diB:f=>f(),penuh:()=>true,modal:(...args)=>c.dialog=args,maju:()=>{c.G.wk++},nanti:f=>f(),simN:(n,f)=>{c.G.pb.ev.m=3;f()},tfA:()=>[]};
 vm.createContext(c);vm.runInContext(source.slice(source.indexOf("const pendingB="),source.indexOf("const bar=")),c);
 const a=source.indexOf("nextm(){"),b=source.indexOf("mulai(d){",a);vm.runInContext("Object.assign(X,{"+source.slice(a,b)+"})",c);
 return c;
}
test("calendar control visible in both active divisions, not club hub or locked Royale",()=>{
 const c=ui(),v=()=>vm.runInContext("divisionTimeVisible()",c),html=()=>vm.runInContext("tmbP()",c);
 assert.equal(v(),false);c.X.pekan();assert.equal(c.G.wk,1);
 c.S.tab="home";assert.ok(v());assert.match(html(),/Pekan depan/);c.X.pekan();assert.equal(c.G.wk,2);
 c.S.dv="b";assert.equal(v(),false);c.G.pb={};assert.ok(v());assert.match(html(),/Pekan depan/);c.X.pekan();assert.equal(c.G.wk,3);assert.equal(c.S.dv,"b");
 assert.match(source,/\$\{divisionTimeVisible\(\)\?tmbP\(\):""\}/);
});
test("time advance cannot bypass eligible pending fixtures and routes to the right division",()=>{
 const c=ui();c.S.tab="home";c.G.pb={ev:{n:"Kampung Royale",m:0,mx:3}};
 c.X.pekan();assert.equal(c.G.wk,1);assert.match(c.dialog[0],/Royale/);c.dialog[2][1][1]();assert.equal(c.S.dv,"b");assert.equal(c.S.tab,"match");
 c.cur=()=>({id:"x"});c.X.pekan();assert.equal(c.S.dv,"");assert.equal(c.S.tab,"match");assert.equal(c.G.wk,1);
});
test("locked Royale has only Store cash path, no demo action or test grant",()=>{
 assert.doesNotMatch(source,/Coba satu match dulu|Match percobaan|data-a="pbc"|pbc\(\)|S\.brt/);
 const a=source.indexOf("const bukaB=");assert.match(source.slice(a,a+1800),/data-a="storecash"/);
 assert.match(source,/const siapB=\(\)=>\{if\(!G\.pb\?\.ev/);
});
test("all nine local and six league Royale events have distinct palettes and matching spectator themes",()=>{
 const c=vm.createContext({es:String,LQ:{1:{s:"KMPL"},2:{s:"KMNC"},3:{s:"Community"},4:{s:"KMGO"},5:{s:"KMWC"},6:{s:"KMGC"}}});
 const l=source.indexOf("const LKB="),r=source.indexOf("const ratB=",l);
 const a=source.indexOf("const BRLOCAL="),b=source.indexOf("const piala=",a);
 vm.runInContext(source.slice(l,r)+source.slice(a,b),c);
 assert.equal(vm.runInContext("new Set(LKB.map(x=>temaBR({n:x[0]}).join())).size",c),9);
 assert.equal(vm.runInContext("new Set(Object.keys(LQ).map(lq=>temaBR({lq}).join())).size",c),6);
 assert.ok(vm.runInContext("LKB.every(x=>temaBRSiar(x[0]+' Match 2').join()===temaBR({n:x[0]}).join())",c));
 assert.ok(vm.runInContext("Object.keys(LQ).every(lq=>temaBRSiar(LQ[lq].s+' Match 2').join()===temaBR({lq}).join())",c));
 assert.match(source,/BrUI\.start\(\{tema:temaBR\(e\),eventName:e\.n,eventMark:brMark\(e\)/);
 const br=readFileSync(new URL("../game/brui.js",import.meta.url),"utf8");
 assert.match(br,/setupEvent\(el,q\)/);assert.match(br,/setupEvent\(el,o\)/);
 assert.match(br,/eventName:cfg\.round,tema:onlineTheme\(cfg\.kind\)/);
 assert.doesNotMatch(br,/!ptS\(\)\?\.kelas&&q\.tema/);
});
test("native public build cannot activate private QA mode; signed AAB requires new version",()=>{
 const native=readFileSync(new URL("../android/app/src/main/java/id/esportsempire/game/MainActivity.java",import.meta.url),"utf8");
 assert.match(native,/BuildConfig\.COMMERCE_QA && getIntent\(\)\.getBooleanExtra\("uji", false\)/);
 assert.match(native,/isTestBuild\(\) \{ return BuildConfig\.COMMERCE_QA; \}/);
 const gradle=readFileSync(new URL("../android/app/build.gradle",import.meta.url),"utf8");
 assert.match(gradle,/commerceQa = !playRelease &&/);assert.match(gradle,/nomor <= 113/);
 const workflow=readFileSync(new URL("../.github/workflows/play-store-aab.yml",import.meta.url),"utf8");
 assert.doesNotMatch(workflow,/release\/play-0\.1\.111/);assert.match(workflow,/NO > 113/);
});
