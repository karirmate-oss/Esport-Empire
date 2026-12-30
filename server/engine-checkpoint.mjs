// Prototype persistence for the actual offline engines, NOT a network game engine.
// Only deserialize server-owned checkpoints. Player-supplied snapshots are untrusted.
import Sim from "../game/sim.js";
import BR from "../game/br.js";
const VERSION=1;
const random=(kind,state)=>kind==="m"?Sim.rng(state):kind==="b"?BR.acak(state,true):(()=>{throw Error("Unknown engine")})();
export function saveEngine(kind,game){
 if(!["m","b"].includes(kind)||typeof game?.R?.state!=="function")throw Error("Unknown engine/random state");
 const seen=new Map(),nodes=[];
 function pack(v){
  if(v===null||typeof v==="string"||typeof v==="boolean")return v;
  if(typeof v==="number")return Number.isFinite(v)?Object.is(v,-0)?["num","-0"]:v:["num",String(v)];
  if(v===undefined)return ["undef"];
  if(typeof v==="function"){
   if(v!==game.R)throw Error("Unexpected engine function");
   return ["rng",game.R.state()];
  }
  if(typeof v!=="object")throw Error("Unsupported engine value");
  if(seen.has(v))return ["ref",seen.get(v)];
  const i=nodes.length;seen.set(v,i);nodes.push(null);
  if(v instanceof Set)nodes[i]=["set",[...v].map(pack)];
  else if(v instanceof Map)nodes[i]=["map",[...v].map(([k,x])=>[pack(k),pack(x)])];
  else if(Array.isArray(v))nodes[i]=["arr",v.length,Object.keys(v).map(k=>[k,pack(v[k])])];
  else if(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null)nodes[i]=["obj",Object.getPrototypeOf(v)===null,Object.keys(v).map(k=>[k,pack(v[k])])];
  else throw Error("Unsupported engine object: "+v.constructor?.name);
  return ["ref",i];
 }
 const root=pack(game);return JSON.stringify({v:VERSION,kind,root,nodes});
}
export function loadEngine(kind,serialized){
 const data=JSON.parse(serialized);
 if(data.v!==VERSION||data.kind!==kind||!["m","b"].includes(kind)||!Array.isArray(data.nodes))throw Error("Wrong engine checkpoint");
 const nodes=data.nodes,objects=nodes.map(n=>{
  if(n[0]==="arr")return new Array(n[1]);
  if(n[0]==="obj")return n[1]?Object.create(null):{};
  if(n[0]==="set")return new Set();
  if(n[0]==="map")return new Map();
  throw Error("Unknown engine node");
 });
 let R=null;
 function unpack(v){
  if(!Array.isArray(v))return v;
  if(v[0]==="undef")return undefined;
  if(v[0]==="num")return Number(v[1]);
  if(v[0]==="rng"){if(!Number.isInteger(v[1]))throw Error("Invalid RNG state");return R??=random(kind,v[1]);}
  if(v[0]==="ref"&&Number.isSafeInteger(v[1])&&v[1]>=0&&v[1]<objects.length)return objects[v[1]];
  throw Error("Unknown engine token");
 }
 for(let i=0;i<nodes.length;i++){
  const n=nodes[i],o=objects[i];
  if(n[0]==="set")for(const v of n[1])o.add(unpack(v));
  else if(n[0]==="map")for(const [k,v] of n[1])o.set(unpack(k),unpack(v));
  else for(const [k,v] of n[2])Object.defineProperty(o,k,{value:unpack(v),writable:true,enumerable:true,configurable:true});
 }
 return unpack(data.root);
}
