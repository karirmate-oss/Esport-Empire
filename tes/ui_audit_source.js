// All route/template smoke audit. Real game data and functions; no layout engine.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..','game');
const noop=()=>{},canvas=new Proxy({},{get:(o,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='measureText'?()=>({width:10}):o[k]??noop}),node={style:{setProperty:noop,removeProperty:noop},addEventListener:noop,querySelector:()=>null,querySelectorAll:()=>[],getContext:()=>canvas};
const nodes=new Map();
const el=id=>{if(!nodes.has(id))nodes.set(id,{...node,id,style:{setProperty:noop,removeProperty:noop},classList:{toggle:noop,add:noop,remove:noop},get innerHTML(){return this._html||""},set innerHTML(x){this._html=x;this.firstChild={textContent:""}},firstChild:{textContent:""},dataset:{},remove:noop,querySelector:s=>s===".gd"?{dataset:{},scrollTop:0}:null});return nodes.get(id)};
const data=new Map();const ids=new Set([...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/id="([^"]+)"/g)].map(x=>x[1]));
const env={console,URLSearchParams,TextEncoder,TextDecoder,structuredClone,performance,innerWidth:1280,innerHeight:600,
  location:{protocol:'file:',search:'',hostname:''},navigator:{userAgent:'Node regression'},document:{createElement:()=>node,styleSheets:[],activeElement:null,getElementById:id=>ids.has(id)||id==="h0c"||id==="h1c"?el(id):null,addEventListener:noop,querySelector:()=>null,querySelectorAll:()=>[]},
  localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},
  addEventListener:noop,MutationObserver:class{observe(){}},Image:class{},Audio:class{},CanvasRenderingContext2D:class{},setTimeout:noop,setInterval:noop,clearTimeout:noop,clearInterval:noop,requestAnimationFrame:noop,cancelAnimationFrame:noop,matchMedia:()=>({matches:false})};
env.window=env;env.globalThis=env;
vm.createContext(env);vm.runInContext("Math.random=(()=>{let n=148;return()=>((n=Math.imul(1664525,n)+1013904223|0)>>>0)/4294967296})();",env);
const files=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]);
for(const f of files){
  let s=fs.readFileSync(path.join(root,f),'utf8');
  if(f==='match.js'){
    // Test the actual scoreboard renderer with controlled game counters.
    s=s.replace('const Mt={skin:null,start,HR,pic,RL,role,seq:SEQ,playing:()=>phase!=="off"};',
      'window.hudFixture=({flip=0}={})=>{fl=flip;g={t:36,turtle:[1,0],lord:[0,1],kills:[3,7]};score=[1,0];O.need=2;TWR=["tower-blue","tower-red"];papan(.63,5300,4200,t=>t?2:4);return $("h1").innerHTML};\nconst Mt={skin:null,start,HR,pic,RL,role,seq:SEQ,playing:()=>phase!=="off"};');
  }
  if(f==='app.js'){
    // Skip actual document drawing/audio bootstrap; all domain functions and actions remain unchanged.
    s=s.replace(/hot\?\.ready\?hot\.ready\(boot\):boot\(hot\?\.data\);/,'');
    s=s.replace('Snd.latar("menu");Snd.bangun();','');
    s=s.replace(/\n}\s*$/,'\nwindow.audit={X,V,T,M,MP,TBP,Match,TMR,BRCP,LKB,LQ,opsiM,opp,newCup,lgo,mulB,temaBR,brMark,pasMeta,namaiLiga,isi,get G(){return G},get S(){return S},setG(g){G=g},setS(s){S=s},hrB,HBU,ovr,pialaP,calGrid,calMoba,calRoyale,trophyGrid,bukaB,brV};\n}');
  }
  try{vm.runInContext(s,env,{filename:f});}catch(e){console.error(f,e);process.exit(1);}
}
const a=env.audit,report=[],failures=[],warnings=[];
const out=process.argv[2]?path.resolve(process.argv[2]):null;if(out)fs.mkdirSync(out,{recursive:true});
const safe=n=>n.replace(/[^a-zA-Z0-9_-]/g,"_");
function check(label,render){
 try{
  const html=render();
  assert.equal(typeof html,"string");assert.ok(html.length>50,label+" empty");
  const bad=[...html.matchAll(/(?:>\s*|["'=])(?:undefined|NaN|\[object Object\])(?:\s*<|["';%])/g)].map(m=>m[0]);
  const missing=[...new Set([...html.matchAll(/data-a="([^"]+)"/g)].map(m=>m[1]))].filter(k=>typeof a.X[k]!=="function");
  if(bad.length)warnings.push({label,type:"invalid values",values:[...new Set(bad)]});
  if(missing.length)failures.push({label,error:"Unimplemented actions: "+missing.join(", ")});
  if(out)fs.writeFileSync(path.join(out,safe(label)+".html"),html);
  report.push({label,buttons:(html.match(/<button\b/g)||[]).length,length:html.length});
 }catch(e){failures.push({label,error:String(e),line:e.stack?.split("\n")[1]?.trim()})}
}
check("opening",()=>a.V.title());check("career-create",()=>a.V.create());check("takeover",()=>a.V.take());
check("account",()=>a.V.akun());
a.X.rec();check("initial-recruit",()=>a.V.recruit());a.X.fill();a.X.begin();
const base={G:structuredClone(a.G),S:structuredClone(a.S)};
const restore=(fixture=base,extra={})=>{a.setG(structuredClone(fixture.G));a.setS({...structuredClone(fixture.S),v:"shell",dv:"",tab:"pusat",sub:"",sel:null,...extra});a.namaiLiga();a.pasMeta();if(a.G.line)a.isi()};
const shell=(label,fields,fixture=base)=>check(label,()=>{restore(fixture,fields);return a.V.shell()});
for(const tab of ["pusat","jadwal","home","roster","liga","match","menu"]) shell("moba-"+tab,{tab});
for(const sub of ["tr","co","lt","ak","ng"])shell("moba-roster-"+sub,{tab:"roster",sub});
for(const dt of ["","f","h","s","r"])shell("moba-player-"+(dt||"attributes"),{tab:"roster",dt,sel:base.G.pl[0].id});
for(const lv of ["k","t","r","d"])shell("moba-league-"+lv,{tab:"liga",lv});
for(const sub of Object.keys(a.M))shell("moba-menu-"+sub,{tab:"menu",sub});
for(const pft of ["a","p","s","k","o"])check("profile-"+pft,()=>{restore(base,{v:"profil",pft});return a.V.profil()});
for(const tkt of ["s","m","r","x","f","p"])check("store-"+tkt,()=>{restore(base,{v:"toko",tkt});return a.V.toko()});
shell("royale-not-open",{dv:"b",tab:"home"});restore(base,{dv:"b",tab:"home"});a.bukaB();a.X.pbc();check("royale-trial-setup",()=>a.V.shell());
restore(base,{dv:"b",tab:"home"});a.bukaB();a.G.uang=25;a.S.pbp=[0,3,6,9];a.X.pbo();
const royale={G:structuredClone(a.G),S:structuredClone(a.S)};
for(const tab of ["home","roster","liga","match","menu"])shell("royale-"+tab,{dv:"b",tab},royale);
for(const sub of ["tr","co","lt","ak","ng"])shell("royale-roster-"+sub,{dv:"b",tab:"roster",sub},royale);
for(const dt of ["","f","s","r"])shell("royale-player-"+(dt||"attributes"),{dv:"b",tab:"roster",dt,sel:royale.G.pb.pl[0].id},royale);
for(const lq of ["k","t","c","p","r","g","d"])shell("royale-league-"+lq,{dv:"b",tab:"liga",lq},royale);
for(const sub of Object.keys(a.MP))shell("royale-menu-"+sub,{dv:"b",tab:"menu",sub},royale);
shell("all-divisions-calendar",{tab:"jadwal"},royale);
restore(royale,{dv:"b",tab:"match"});a.mulB(a.G.pb.lok.find(x=>!x.kl)||a.G.pb.lok[0]);const activeRoyale={G:structuredClone(a.G),S:structuredClone(a.S)};
shell("royale-active-home",{dv:"b",tab:"home"},activeRoyale);shell("royale-active-match",{dv:"b",tab:"match",brp:0},activeRoyale);shell("royale-active-setup",{dv:"b",tab:"match",brp:1},activeRoyale);
restore(base,{tab:"home"});a.G.wk=7;a.G.reg.micc=1;a.newCup("micc");
const activeMoba={G:structuredClone(a.G),S:structuredClone(a.S)};
for(const tab of ["home","liga","match"])shell("moba-active-"+tab,{tab},activeMoba);
for(const k of Object.keys(a.TMR))check("draft-theme-"+k,()=>{
 restore(activeMoba,{tab:"match"});a.Match.start({...a.opsiM(a.opp()),tema:a.TMR[k],logo:a.lgo(k),skin:{peta:0,fx:[0,0],rc:[-1,-1]},save:noop,end:noop});
 const header=el("h0").innerHTML;assert.match(header,/class="c has-logo" id="h0c"/);assert.match(header,new RegExp("t_"+k+"\\.webp"));
 assert.ok(fs.existsSync(path.join(root,"g","t_"+k+".webp")),"Moba emblem "+k);
 return header+el("tip").innerHTML+el("gd").innerHTML+el("ft").innerHTML;
});
// Live HUD: real match renderer, same 29 tournament identities, no dangling center elements.
for(const k of Object.keys(a.TMR))check("live-hud-"+k,()=>{
 restore(activeMoba,{tab:"match"});
 a.Match.start({...a.opsiM(a.opp()),tema:a.TMR[k],logo:a.lgo(k),round:"Perempat Final",skin:{peta:0,fx:[0,0],rc:[-1,-1]},save:noop,end:noop});
 const html=env.hudFixture();
 assert.equal(el("h1").className,"broadcast-hud");
 assert.match(html,/class="hud-center"/);
 assert.match(html,/class="hud-event-logo"/);
 assert.match(html,new RegExp("t_"+k+"\\.webp"));
 assert.match(html,/class="hud-time">0:36</);
 assert.match(html,/class="hud-round">Perempat Final</);
 assert.match(html,/Peluang menang biru 63%, merah 37%/);
 for(const key of ["Gold","Turret","Turtle","Lord"])assert.equal((html.match(new RegExp('title="'+key+'"','g'))||[]).length,2);
 assert.match(html,/aria-label="Kill 3"/);assert.match(html,/aria-label="Kill 7"/);
 assert.doesNotMatch(html,/class="pm[ctj]/);
 const flip=env.hudFixture({flip:1});assert.match(flip,/Peluang menang biru 37%, merah 63%/);
 assert.ok(flip.indexOf('aria-label="Kill 7"')<flip.indexOf('aria-label="Kill 3"'));
 return html;
});
// Verify every Royale league + local cup has a distinct, existing emblem and palette.
const events=[{kl:1},...Object.keys(a.LQ).map(k=>({lq:+k})),...a.LKB.map(t=>({n:t[0],s:t[1]}))];
const badges=events.map(e=>a.brMark(e)),palettes=events.map(e=>JSON.stringify(a.temaBR(e)));
assert.equal(events.length,16);assert.equal(new Set(badges).size,16);assert.equal(new Set(palettes).size,16);
for(const [i,e] of events.entries()){
 check("royale-theme-"+i,()=>{
  const badge=a.brMark(e);
  for(const m of badge.matchAll(/src="([^"]+)"/g))assert.ok(fs.existsSync(path.join(root,m[1])),m[1]);
  return badge+"<span>"+(e.n||a.LQ[e.lq]?.n||"Kualifikasi Community")+"</span>";
 });
}
// Header CSS and all known Moba theme/logo identities, without assuming any pixels.
const css=fs.readFileSync(path.join(root,"competitive-pro.css"),"utf8");
assert.match(css,/#st #draft #h0>\.t,#st #draft #h0>\.t\.R,#st #draft #h0>\.c\s*\{[^}]*clip-path:none!important;\s*margin:0!important;/);
const result={method:"Source-template smoke test (not visual UI)",rendered:report.length,report,failures,warnings};
if(out)fs.writeFileSync(path.join(out,"source-audit.json"),JSON.stringify(result,null,2));
console.log(JSON.stringify({rendered:report.length,failures,warnings},null,2));if(failures.length)process.exitCode=1;
