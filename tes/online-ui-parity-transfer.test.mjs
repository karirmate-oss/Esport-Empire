import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const app=readFileSync(new URL("../game/app.js",import.meta.url),"utf8");
const css=readFileSync(new URL("../game/competitive-pro.css",import.meta.url),"utf8");
const section=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i+a.length);assert.ok(i>=0&&j>i, a);return app.slice(i,j)};
const run=(c,s)=>vm.runInContext(s,c);
function transfer(royale=false){
 const p={id:77,n:"Bintang",kb:"Elite",gaji:4,val:20,role:0,age:22,mor:75,a:7,o:86};
 const t={n:"Elite",t:1,k:50,pl:[p],cd:[]};
 const G={tier:0,rep:2,pl:[{id:1,role:0,o:48}],tro:[],mus:1,tf:[]};
 const c=vm.createContext({G,p,t,SWB:royale,klub:()=>t,inti:()=>G.pl,avg:L=>Math.round(L.reduce((n,p)=>n+p.o,0)/Math.max(1,L.length)),ovr:p=>p.o,
  idPlayer:p=>p.n,jt:String,gjP:x=>x,R:()=>.1,bpj:()=>5,cadK:()=>false,bintK:()=>false,ktL:()=>2,
  hgK:()=>1.2,bul:x=>Math.round(x*10)/10,btk:(a,b,c)=>Math.max(a,Math.min(b,c)),
  siapA:(n,st,tx)=>({st,tx}),akhN:(n,tx)=>({st:"rejected",tx}),pindahK:()=>{}});
 run(c,section("const minta=","const AKS=")+section("const minS=","const tarik="));
 run(c,"const "+section("butuhP=(n,d,pr)","\nconst taw2="));
 run(c,section("const jwbK=","const gabN="));
 return c;
}
for(const royale of [false,true]){
 const title=royale?"Royale":"Moba";
 test(title+": a low-reputation team may negotiate, especially with better wages and bonuses",()=>{
  const c=transfer(royale),score=run(c,"minS(p).s");
  assert.ok(score>=5&&score<55);
  assert.equal(run(c,'jwbP({p,j:"b",cf:2,b:2,d:2,pr:1,x:1,g:8,sb:3}).st'),"ok");
  assert.notEqual(run(c,'jwbP({p,j:"b",cf:.5,b:1,d:2,x:1,g:2,sb:2}).st'),"ok");
  c.G.rep=85;c.G.tier=2;c.G.pl[0].o=90;
  assert.ok(run(c,"minS(p).s")>score);
  assert.equal(run(c,'jwbP({p,j:"b",cf:1.35,b:2,d:2,pr:1,x:1,g:5.4,sb:3}).st'),"ok");
 });
 test(title+": loan and club offer use amount and actual negotiation outcome",()=>{
  const c=transfer(royale);c.R=()=>.5;
  assert.equal(run(c,'jwbK({p,kb:"Elite",j:"l",o:2.5,sb:3}).st'),"rejected");
  assert.equal(run(c,'(()=>{const n={p,kb:"Elite",j:"l",o:15,sb:3};return jwbK(n).st+":"+n.h})()'),"ok:15");
  assert.equal(run(c,'jwbK({p,kb:"Elite",j:"b",o:60,sb:3}).st'),"m");
  assert.equal(run(c,'jwbK({p,kb:"Elite",j:"b",o:10,sb:3}).st'),"kj");
 });
}
test("scouting no longer blocks players before offers; shared actions route both divisions",()=>{
 assert.doesNotMatch(app,/\btolk(?:S)?\(/);
 const roster=section("roster(){if(S.sub","liga(){const tk");
 assert.doesNotMatch(roster,/Menolak|MENOLAK|Tidak mau turun kasta/);
 assert.match(roster,/Minat tinggi/);assert.match(roster,/minS\(x\)\.s>=55/);
 assert.match(app,/AKB=new Set\("[^"]*\bbuy pinjam\b/);
 assert.match(app,/tfO=id=>tfB\(\)\.find/);
 assert.match(app,/pinjam\(\)\{[^\n]*stepN\("f","Biaya pinjam"/);
});
function rankings(){
 const m=Array.from({length:125},(_,i)=>({n:"Moba "+i,ng:"ID",p:2000-i,o:87,t:1,l:i,c:1}));
 const b=Array.from({length:125},(_,i)=>["Royale "+i,2000-i,86,1,"ID",0]);
 const c=vm.createContext({S:{},G:{name:"Juragan",tier:0,pl:[]},LIS:["Indonesia","MYSG"],LIG:["Indonesia","MYSG"],RGN:[["ID"],["MY"]],
  rkL:r=>r===1?[]:m,dfR:r=>r===1?[]:b,ksN:()=>"KMPL",klsN:()=>"KML",lgr:()=>0,rgi:()=>0,avg:()=>0,inti:()=>[],es:String,crest:()=>"<svg></svg>",crQ:()=>"<svg></svg>",bdr:()=>"<img>",ob:o=>`<b>${o}</b>`,pro:()=>false});
 run(c,section("const leagueTabs=","// ---- profil klub:"));
 return c;
}
test("league navigation has same seven labels and order, with division-specific actions",()=>{
 const c=rankings(),m=run(c,'leagueTabs("d",false)'),b=run(c,'leagueTabs("d",true)');
 assert.equal(m.replaceAll('data-a="lv"','data-a="lqv"'),b);
 assert.equal((m.match(/<button/g)||[]).length,7);assert.match(m,/Top region/);assert.match(m,/Antar region/);
 assert.match(app,/hd=leagueTabs\(tk,false\)/);assert.match(app,/leagueTabs\(v,true\)/);
});
test("scrollable rows and header are structurally separated in both ranking views, including 125 clubs",()=>{
 const c=rankings();
 for(const royale of [false,true]){
  const html=run(c,`sharedRankPanel(rankRows(${royale},null),"Peringkat",${royale})`);
  assert.match(html,/rank-header rank-grid[^]*Region dan liga[^]*<\/div><div class="rank-scroll"/);
  assert.equal((html.match(/rank-row rank-grid/g)||[]).length,100);assert.match(html,/Tampilkan semua 125 tim/);
  assert.match(html,new RegExp(royale?'Royale 0':'Moba 0'));assert.match(html,new RegExp(royale?'KMPL':'KML'));
  c.S.rka=1;assert.equal((run(c,`sharedRankPanel(rankRows(${royale},null),"Peringkat",${royale})`).match(/rank-row rank-grid/g)||[]).length,125);c.S.rka=0;
 }
 assert.match(css,/\.rank-scroll\{[^}]*overflow-y:auto/);assert.match(css,/\.rank-header\{[^}]*background:#e3eaf4/);assert.match(css,/\.rank-region span\{[^}]*color:#43536d/);
 assert.match(css,/\.pbt>p\.qth\{[^}]*background:#e3eaf4!important/);
});
test("region comparison works for empty regions, uses both division-specific datasets",()=>{
 const c=rankings();for(const royale of [false,true]){
  const html=run(c,`divisionRegionView(${royale})`);
  assert.match(html,/Peringkat antar region/);assert.match(html,/MYSG/);assert.doesNotMatch(html,/NaN/);
  assert.match(html,new RegExp(royale?'Royale 0':'Moba 0'));
 }
});
test("home lineup and training share markup while preserving the right division and role count",()=>{
 const c=vm.createContext({G:{ses:2,rn:"",pl:[],kpt:0},RL:["A","B","C","D","E"],slot5:()=>[null,null,null,null,null],inti:()=>[],avg:()=>0,ob:String,ikL:k=>`<i>${k}</i>`,absw:()=>1});
 run(c,section("const homeLineup=","const T={"));
 assert.match(run(c,"homeLineup(false)"),/--roles:5/);
 c.RL.pop();c.slot5=()=>[null,null,null,null];assert.match(run(c,"homeLineup(true)"),/--roles:4/);
 const m=run(c,"homeTraining(false)"),b=run(c,"homeTraining(true)");
 assert.match(m,/data-a="train" data-v="ist"/);assert.match(b,/data-a="trb" data-v="ist"/);
 assert.match(m,/data-a="retri"/);assert.doesNotMatch(b,/data-a="retri"/);
 assert.equal((m.match(/data-a="kelat"/g)||[]).length,(b.match(/data-a="kelat"/g)||[]).length);
 assert.match(app,/diB\(\(\)=>homeLineup\(true\)\+homeTraining\(true\)\)/);
 assert.match(app,/\$\{homeLineup\(\)\}\$\{homeTraining\(false/);
 assert.equal((app.match(/mg4 mg8 division-menu/g)||[]).length,2);
});
