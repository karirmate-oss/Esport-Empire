import {test} from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync} from "node:fs";
const code=readFileSync(new URL("../game/tutor.js",import.meta.url),"utf8");
test("automatically opens once per new career/division, allows dismissal, does not force old career tutorial",()=>{
 let modal=null,saves=0;
 const document={getElementById:id=>modal?.id===id?modal:null,createElement:()=>({addEventListener(){},remove(){modal=null}}),body:{append:x=>{modal=x}}};
 const ctx=vm.createContext({window:{},document});
 vm.runInContext(code,ctx);const tutor=ctx.window.Tutor,save=()=>saves++;
 tutor.pertama({v:1},"m",save);
 assert.equal(modal,null);
 const career={v:1,tutorial:{}};
 tutor.pertama(career,"m",save);assert.match(modal.innerHTML,/Cara bermain/);assert.equal(saves,1);
 modal.remove();tutor.pertama(career,"m",save);assert.equal(modal,null);
 tutor.pertama(career,"r",save);assert.match(modal.innerHTML,/Tempat turun/);assert.equal(saves,2);
 modal.remove();tutor.pertama(career,"r",save);assert.equal(modal,null);
 assert.equal(JSON.stringify(career.tutorial),'{"m":true,"r":true}');
});
