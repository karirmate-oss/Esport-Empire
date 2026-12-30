import assert from "node:assert/strict";
import {test} from "node:test";
import {initLive,advanceLive,validCommand,liveView} from "../server/online-live.js";
import {HEROES} from "../server/online-heroes.js";
const order=[..."01010101100110101001"],types=[...Array(6).fill("ban"),...Array(6).fill("pick"),...Array(4).fill("ban"),...Array(4).fill("pick")];
const entries=[1,2].map(i=>({peserta:"u:"+i,akun:i,profil:JSON.stringify({nama:"Team "+i,logo:i+5,warna:i,divisi:{m:Array.from({length:5},(_,r)=>({nama:"Player "+i+"-"+r,role:r,ovr:61+r}))}})}));
test("authoritative online draft exposes every confirmed pick in offline order, including non-role-order picks",()=>{
 const state=initLive({id:"p",divisi:"m",jenis:"scrim",ronde:1,seed:42,peta:"arena"},entries,0);
 const pair=state.pairs[0],history=[];
 for(let i=0;i<20;i++){
   const view=liveView(state,state.teams[pair.keys[Number(order[i])]].account,state.deadline-1);
   assert.deepEqual(view.pair.draftHistory,history);
   assert.equal(view.draftTotal,20);assert.equal(view.draftAction,types[i]);assert.equal(view.pair.turn,pair.keys[Number(order[i])]);
   const candidate=view.options.at(-1);assert.ok(HEROES.some(h=>h.name===candidate));
   const k=pair.keys[Number(order[i])];assert.ok(validCommand(state,k,candidate));state.commands[k]=candidate;
   history.push({side:Number(order[i]),action:types[i],hero:candidate});
   advanceLive(state,state.deadline);
 }
 const v=liveView(state,1,state.deadline-1);
 assert.equal(v.phase,"match");assert.deepEqual(v.pair.draftHistory,history);
 assert.deepEqual(v.teams["u:1"].players.map(x=>x.nama),["Player 1-0","Player 1-1","Player 1-2","Player 1-3","Player 1-4"]);
 assert.equal(v.teams["u:1"].logo,6);
});
