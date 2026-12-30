// Shared-engine checkpoint prototype. Do not connect to production until the
// scheduler, storage limits, authenticated commands and actual spectator UI pass.
import Sim from "../game/sim.js";
import Sys from "../game/sys.js";
import BR from "../game/br.js";
import {saveEngine,loadEngine} from "./engine-checkpoint.mjs";
export function startMatch(kind,{teams,seed,map}){
 if(!Number.isSafeInteger(seed))throw Error("Match seed required");
 if(kind==="m"){
  if(teams.length!==2||teams.some(t=>t.pl.length!==5||t.hs.length!==5||t.hs.some((h,i)=>Sys.H[h]?.role!==i)))throw Error("Invalid MOBA roster");
  const e=Sys.evaluate(...teams);
  const units=[e.a.U,e.b.U].map((u,i)=>u.map((p,j)=>({...p,id:Sys.HR.indexOf(teams[i].hs[j])})));
  const g=Sim.create(units,seed);g.tac=[1,1];g.tanya=0;g.ct=teams.map(t=>t.coach?.tak??45);
  return g;
 }
 if(kind==="b"){
  if(teams.length<4||teams.length>16||teams.some(t=>t.pl.length!==4)||!BR.URUT.includes(map))throw Error("Invalid Royale roster or map");
  return BR.create(teams,seed,map);
 }
 throw Error("Unknown engine");
}
export function isComplete(kind,g){
 if(kind==="m")return g.over>=0;
 if(kind==="b")return !!g.over;
 throw Error("Unknown engine");
}
export function advanceMatch(kind,g,steps){
 if(!Number.isInteger(steps)||steps<0||steps>200)throw Error("Invalid step budget");
 let n=0;
 while(n<steps&&!isComplete(kind,g)){
  if(kind==="m")Sim.step(g,.1);else BR.step(g,BR.LK);
  n++;
 }
 return n;
}
export const saveMatch=saveEngine;
export const restoreMatch=loadEngine;
