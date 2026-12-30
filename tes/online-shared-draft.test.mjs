import {test} from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync} from "node:fs";
import Sys from "../game/sys.js";
import Sim from "../game/sim.js";
// Actual Match source, only native rendering/time surfaces replaced. The browser
// counterpart (shared-draft-browser.py) verifies actual layout when Chromium exists.
function harness(){
 const els=new Map(),gradient={addColorStop(){}},canvas=new Proxy({},{
  get(_,k){if(k==="createLinearGradient"||k==="createRadialGradient")return()=>gradient;return()=>{}}
 });
 const node=id=>{if(!els.has(id))els.set(id,{
  id,innerHTML:"",hidden:id!=="mg",firstChild:{textContent:""},dataset:{},scrollTop:0,
  style:{setProperty(){},removeProperty(){}},classList:{toggle(){},remove(){},add(){}},
  events:{},remove(){},addEventListener(k,f){this.events[k]=f},getContext(){return canvas},
  querySelector(q){return q===".gd"?node("hero-grid"):null}
 });return els.get(id)};
 const ctx=vm.createContext({Sys,Sim,Image:class{},document:{getElementById:node,createElement:()=>node("canvas"),querySelectorAll:()=>[]},requestAnimationFrame(){},matchMedia:()=>({matches:false}),Snd:{play(){}},performance:{now:()=>1000}});
 vm.runInContext(readFileSync(new URL("../game/kill.js",import.meta.url),"utf8")+";\n"+readFileSync(new URL("../game/match.js",import.meta.url),"utf8")+";globalThis.match=Match;",ctx);
 return {node,match:ctx.match};
}
test("online draft uses original offline DOM, does not commit local picks and respects current server turn",()=>{
 const {node,match}=harness();assert.equal(typeof match.onlineDraft,"function");
 const players=Sys.RL.map((role,i)=>({nama:"Player "+role,ovr:65,role:i}));
 const live={phase:"draft",stage:1,deadline:15000,now:0,draft:0,draftTotal:20,draftAction:"ban",you:"u:1",options:Sys.HR,recommended:[Sys.HR[0]],selected:null,teams:{"u:1":{name:"Juragan",players},"u:2":{name:"Garuda",players}},pair:{keys:["u:1","u:2"],turn:"u:1",game:1,wins:[0,0],draftHistory:[],bans:[],picks:[[],[]]}};
 const calls=[],cfg={rounds:1,kind:"scrim",selected:"",auto:false,waiting:false,crest:()=>"<span>Logo</span>",select:h=>{calls.push(["select",h]);cfg.selected=h;match.onlineDraft(live,cfg)},confirm:h=>calls.push(["confirm",h]),back:()=>{},toggleAuto:()=>{}};
 assert.ok(match.onlineDraft(live,cfg));
 assert.equal(node("draft").hidden,false);assert.equal(node("mg").hidden,true);
 assert.match(node("h0").innerHTML,/Juragan/);assert.match(node("gd").innerHTML,/class="gdx"/);
 const click=(id,dataset={})=>node("draft").events.click({target:{closest:()=>({id,dataset,disabled:false})}});
 click("",{h:"0"});click("lock");
 assert.deepEqual(calls,[["select",Sys.HR[0]],["confirm",Sys.HR[0]]]);
 assert.doesNotMatch(node("b0").innerHTML,/\.webp/);
 live.draft=1;live.stage++;live.pair.turn="u:2";live.options=[];live.pair.draftHistory=[{side:0,action:"ban",hero:Sys.HR[0]}];cfg.selected="";
 assert.ok(match.onlineDraft(live,cfg));assert.match(node("b0").innerHTML,/\.webp/);assert.match(node("ft").innerHTML,/id="lock" disabled/);
 click("lock");assert.equal(calls.length,2);
 match.leaveOnlineDraft();assert.equal(node("mg").hidden,false);
});

test("offline draft still commits locally and the online adapter puts the current manager on the left",()=>{
 const {match,node}=harness(),players=Sys.RL.map((role,i)=>({nama:"P "+role,ovr:65,role:i}));
 const l={phase:"draft",stage:2,draft:1,draftTotal:20,deadline:15000,now:0,you:"u:2",options:Sys.HR.slice(1),recommended:[],selected:null,teams:{"u:1":{name:"Opponent",players},"u:2":{name:"My team",players}},pair:{keys:["u:1","u:2"],turn:"u:2",game:1,wins:[0,0],draftHistory:[{side:0,action:"ban",hero:Sys.HR[0]}]}};
 const cfg={roomId:"reverse",rounds:1,selected:"",crest:()=>"",auto:false};
 assert.ok(match.onlineDraft(l,cfg));assert.match(node("h0").innerHTML,/My team.*Opponent/s);assert.match(node("b1").innerHTML,/\.webp/);assert.doesNotMatch(node("b0").innerHTML,/\.webp/);
 match.leaveOnlineDraft();
 const T=[0,1].map(()=>({pl:players.map((p,i)=>({n:p.nama,role:i,mek:65,mak:65,lan:65,tf:65,sta:100,mor:75,age:22,kon:65,fr:72})),chem:65,coach:{tak:65,draft:65},alat:50}));
 match.start({names:["Offline One","Offline Two"],crest:["",""],T,need:1,resume:{hist:[],score:[0,0],koin:0},skin:{peta:0,fx:[0,0],rc:[-1,-1]}});
 const click=(id,dataset={})=>node("draft").events.click({target:{closest:()=>({id,dataset,disabled:false})}});
 click("",{h:"0"});click("lock");
 assert.match(node("b0").innerHTML,/\.webp/);assert.ok(match.playing());
});
