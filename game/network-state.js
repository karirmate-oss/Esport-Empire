// Read-only presentation projection of the server engine graph. No RNG or simulation.
const NetworkState=(()=>{
 function decode(data,kind){
  if(data?.v!==1||data.kind!==kind||!Array.isArray(data.nodes))throw Error("Invalid match snapshot");
  const objects=data.nodes.map(n=>{switch(n[0]){case "arr":return new Array(n[1]);case "obj":return n[1]?Object.create(null):{};case "set":return new Set();case "map":return new Map();default:throw Error("Invalid node")}});
  function value(v){if(!Array.isArray(v))return v;if(v[0]==="undef")return undefined;if(v[0]==="num")return Number(v[1]);if(v[0]==="ref"&&Number.isInteger(v[1])&&v[1]>=0&&v[1]<objects.length)return objects[v[1]];throw Error("Invalid public token")}
  data.nodes.forEach((n,i)=>{const o=objects[i];if(n[0]==="set")n[1].forEach(v=>o.add(value(v)));else if(n[0]==="map")n[1].forEach(([k,v])=>o.set(value(k),value(v)));else n[2].forEach(([k,v])=>Object.defineProperty(o,k,{value:value(v),enumerable:true,writable:true,configurable:true}))});
  return value(data.root);
 }
 // Display-only interpolation: never advance RNG, health, score or clock.
 const blend=(from,to,elapsed,duration)=>from+(to-from)*Math.max(0,Math.min(1,elapsed/Math.max(1,duration)));
 return {decode,blend};
})();
if(typeof module!=="undefined")module.exports=NetworkState;
