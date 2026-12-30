import assert from "node:assert/strict";
import {test} from "node:test";
import vm from "node:vm";
import {readFileSync} from "node:fs";
import Sys from "../game/sys.js";
import Sim from "../game/sim.js";
import BR from "../game/br.js";
import {initLive,advanceLive,liveView,replayView} from "../server/online-live.js";
const entries=(d,n)=>Array.from({length:n},(_,i)=>({akun:i+1,peserta:"u:"+(i+1),profil:JSON.stringify({nama:"Club "+i,divisi:{[d]:Array.from({length:d==="m"?5:4},(_,j)=>({nama:"Player "+j,ovr:65,role:j}))}})}));
const state=(d,n)=>initLive({id:"test",divisi:d,jenis:"scrim",ronde:1,seed:127,peta:d==="m"?"arena":"sawit",engineVersion:2},entries(d,n),0);
function harness(){
 const els=new Map(),gradient={addColorStop(){}},frames=[],canvas=new Proxy({globalAlpha:1},{get(t,k){if(k==="createLinearGradient"||k==="createRadialGradient")return()=>gradient;if(k==="getTransform")return()=>({a:1,b:0,c:0,d:1,e:0,f:0});if(k==="measureText")return()=>({width:60});return Reflect.has(t,k)?t[k]:()=>{}}});
 let counter=0;const node=id=>{if(!els.has(id)){let html="",children=[];els.set(id,{
 id,hidden:false,firstChild:{textContent:""},dataset:{},scrollTop:0,clientWidth:1200,clientHeight:600,offsetWidth:150,
 style:{setProperty(){},removeProperty(){}},classList:{toggle(){},remove(){},add(){},contains(){return false}},
 parentNode:{classList:{toggle(){}}},events:{},remove(){},append(){},setAttribute(){},addEventListener(k,f){(this.events[k]??=[]).push(f)},getContext(){return canvas},getBoundingClientRect(){return {width:1200,height:600,left:0,top:0}},toDataURL(){return "data:image/png;base64,AA"},
 get innerHTML(){return html},set innerHTML(v){html=v;if(id==="s0"||id==="s1")children=Array.from({length:5},(_,i)=>node(id+"-player"+i))},get children(){return children},
 querySelector(q){if(q===".cl2")return null;return node(id+"-"+q)},querySelectorAll(){return []}
 })}return els.get(id)};
 const ctx=vm.createContext({Sys,Sim,BR,CanvasRenderingContext2D:class{},Image:class{naturalWidth=1;naturalHeight=1;complete=true},document:{getElementById:node,createElement:()=>node("new"+counter++),querySelectorAll:()=>[]},requestAnimationFrame(f){frames.push(f);return frames.length},cancelAnimationFrame(){},matchMedia:()=>({matches:false}),devicePixelRatio:1,window:{devicePixelRatio:1},Snd:{play(){},suasana(){}},performance:{now:()=>1000},structuredClone});
 const files=["network-state","kill","katalog","alien","motif","jurus","ajian","ciri","call","arena","match","brui"];
 vm.runInContext(files.map(f=>readFileSync(new URL("../game/"+f+".js",import.meta.url),"utf8")).join("\n;")+"\n;globalThis.match=Match;globalThis.br=BrUI;",ctx);
 return {node,match:ctx.match,br:ctx.br,frames};
}
const advance=s=>advanceLive(s,s.deadline,1);
const cfg={roomId:"test",rounds:1,round:"Scrim",crest:()=>"",face:()=>'<svg viewBox="0 0 80 80"></svg>',back(){},command(){}};
test("MOBA actual draft, live canvas and final scoreboard render from server snapshot",()=>{
 const h=harness(),s=state("m",2);for(let i=0;i<20;i++)advance(s);
 const ready=liveView(s,1,s.deadline-1);assert.ok(h.match.onlineDraft(ready,cfg));assert.match(h.node("ft").innerHTML,/Mulai Game/);
 advance(s);advance(s);assert.ok(h.match.onlineGame(liveView(s,1,s.deadline-1),cfg));assert.equal(h.node("live").hidden,false);assert.match(h.node("h1").innerHTML,/Club/);
 for(let i=0;i<3000&&!s.done;i++)advance(s);
 const r=replayView(s).matches[0],l={...ready,final:r.final,eval:r.eval,matchId:"result",pair:{...ready.pair,wins:r.wins}};
 assert.ok(h.match.onlineResult(l,cfg));assert.match(h.node("end").innerHTML,/MVP/);assert.match(h.node("end").innerHTML,/Player/);
});
test("Royale actual live canvas and result screen render server squads rather than local simulation",()=>{
 const h=harness(),s=state("b",4);advance(s);advance(s);
 const l=liveView(s,1,s.deadline-1);assert.ok(h.br.onlineGame(l,cfg));assert.equal(h.br._g().W.length,4);const t=h.br._g().t;assert.ok(h.br.onlineGame(l,cfg));assert.equal(h.br._g().t,t);
 for(let i=0;i<3000&&!s.done;i++)advance(s);const r=replayView(s).matches[0];assert.ok(h.br.onlineResult({...l,matchId:"result",final:r.final,time:r.time},cfg));
});
