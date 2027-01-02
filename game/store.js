// Store contract. Values are virtual career cash in millions, never real-money balances.
globalThis.EEStore=(()=>{
 const cash=Object.freeze({ee_cash_25:25,ee_cash_100:100,ee_cash_500:500});
 const skins=["arsip","sorot","dinding"],base=["kustom","iklan","moba","royale",...skins];
 const ids=Object.freeze([...base.map(x=>"ee_"+x),...Array.from({length:6},(_,i)=>"ee_recall_"+(i+1)),...["premium","elite"].flatMap(x=>skins.map(s=>"ee_"+x+"_"+s)),...Object.keys(cash)]);
 const grants=Object.freeze([...base,"premium","elite",...Array.from({length:6},(_,i)=>"rc"+(i+1))]);
 const sku=id=>"ee_"+id;
 const qa=()=>globalThis.EE?.isCommerceQa?.()===true;
 const state={billing:false,ads:false,binding:"",prices:{},status:"",busy:false};
 const permitted=()=>state.billing&&!!state.binding;
 const entitlement=(xs)=>Object.fromEntries((Array.isArray(xs)?xs:[]).filter(x=>grants.includes(x)).map(x=>[x,1]));
 // A grant is bound to a specific career. Replaying an already applied grant cannot increase cash.
 function applyCredits(career,credits){
  if(!career||typeof career.storeCareer!=="string")return [];
  const seen=new Set(Array.isArray(career.storeReceipts)?career.storeReceipts:[]),applied=[];
  for(const c of Array.isArray(credits)?credits:[]){
   if(typeof c.id!=="string"||!/^([a-f0-9]{64})$/.test(c.id)||c.career!==career.storeCareer||![1,25,100,500].includes(c.amount)||seen.has(c.id))continue;
   seen.add(c.id);applied.push({id:c.id,amount:c.amount});
  }
  career.storeReceipts=[...seen];
  return applied;
 }
 return {cash,ids,skins,sku,qa,state,entitlement,permitted,applyCredits};
})();
