// Headless domain/markup regression using the real game bundle. No Android or DOM renderer.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..','game');
const noop=()=>{},canvas=new Proxy({},{get:(o,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='measureText'?()=>({width:10}):o[k]??noop}),node={style:{},addEventListener:noop,querySelector:()=>null,querySelectorAll:()=>[],getContext:()=>canvas};
const data=new Map();const ids=new Set([...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/id="([^"]+)"/g)].map(x=>x[1]));
const env={console,URLSearchParams,TextEncoder,TextDecoder,structuredClone,performance,innerWidth:1280,innerHeight:600,
  location:{protocol:'file:',search:'',hostname:''},navigator:{userAgent:'Node regression'},document:{createElement:()=>node,styleSheets:[],activeElement:null,getElementById:id=>ids.has(id)?node:null,addEventListener:noop,querySelector:()=>null,querySelectorAll:()=>[]},
  localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},
  addEventListener:noop,MutationObserver:class{observe(){}},Image:class{},Audio:class{},CanvasRenderingContext2D:class{},setTimeout:noop,setInterval:noop,clearTimeout:noop,clearInterval:noop,requestAnimationFrame:noop,cancelAnimationFrame:noop,matchMedia:()=>({matches:false})};
env.window=env;env.globalThis=env;
vm.createContext(env);vm.runInContext("Math.random=(()=>{let n=148;return()=>((n=Math.imul(1664525,n)+1013904223|0)>>>0)/4294967296})();",env);
const files=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]);
for(const f of files){
  let s=fs.readFileSync(path.join(root,f),'utf8');
  if(f==='app.js'){
    // Skip actual document drawing/audio bootstrap; all domain functions and actions remain unchanged.
    s=s.replace(/hot\?\.ready\?hot\.ready\(boot\):boot\(hot\?\.data\);/,'');
    s=s.replace('Snd.latar("menu");Snd.bangun();','');
    s=s.replace(/\n}\s*$/,'\nwindow.audit={X,V,get G(){return G},get S(){return S},setG(g){G=g},setS(s){S=s},hrB,HBU,ovr,pialaP,calGrid,calMoba,calRoyale,trophyGrid,bukaB,brV};\n}');
  }
  try{vm.runInContext(s,env,{filename:f});}catch(e){console.error(f,e);process.exit(1);}
}
const a=env.audit;
// Minimal real career via original creation actions.
a.X.rec();a.X.fill();a.X.begin();
const g=a.G,s=a.S;
const starter=a.bukaB(),prices=s.pbk.map(a.hrB);
assert.equal(prices.length,12);
assert.ok(new Set(prices).size>=3,prices);
assert.ok(prices.every(x=>Number.isFinite(x)&&x>=.2));
assert.equal((starter.match(/class="br-price"/g)||[]).length,12);
for(const p of s.pbk) assert.ok(starter.includes(p.n));
const preview=a.brV();
assert.equal((preview.match(/class="bxx br-player"/g)||[]).length,4);
g.br.pl[0].n="Rizal Muhammad";
assert.match(a.brV(),/title="Rizal Muhammad">Rizal Muhammad/);
const cal=a.calGrid(false);
assert.equal((cal.match(/class="cal-month/g)||[]).length,6);
assert.equal((cal.match(/class="cal-week /g)||[]).length,24);
assert.match(cal,/KICC/);assert.match(cal,/Kualifikasi Community/);assert.match(cal,/KMWC/);
// Trophy library includes six Royale competition types before the division is unlocked.
assert.equal(a.pialaP().filter(x=>x.d==='b').length,6);
g.tro.push(['Juara KMPL Indonesia Spring',1,1],['Juara KMPL Indonesia Fall',2,1,'b'],['Juara Community Championship Spring',1,1],['Juara Kampung Royale',1,1],['Juara KML',1,0]);
const wins=a.pialaP().filter(x=>x.q);
assert.equal(wins.find(x=>x.n==='KMPL').q,2);
assert.equal(wins.find(x=>x.n==='Community Championship').d,'b');
assert.equal(wins.find(x=>x.n==='Kampung Royale').d,'b');
assert.equal(wins.find(x=>x.n==='KML').d,'m');
assert.match(a.trophyGrid(),/Royale Phone/);
assert.match(a.trophyGrid(),/Belum diraih/);
// Opening real division must deduct the exact fees, not just display them.
g.uang=1;
s.pbp=[0,3,6,9];
a.X.pbo();assert.ok(!g.pb);assert.equal(g.uang,1);
g.uang=25;
const total=Math.round((a.HBU()+s.pbp.reduce((sum,i)=>sum+a.hrB(s.pbk[i]),0))*100)/100;
a.X.pbo();
assert.equal(g.pb.pl.length,4);
assert.ok(Math.abs(g.uang-(25-total))<1e-7,[g.uang,total]);
assert.equal((a.calGrid(false).match(/class="cal-week /g)||[]).length,24);
console.log(JSON.stringify({prices,total,remaining:g.uang,trophies:wins.map(x=>[x.n,x.d,x.q]),calendarWeeks:24},null,2));
