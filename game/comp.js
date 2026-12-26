// Mesin kompetisi: MICC, MDL, MCT SEA, Wild Card, MPL, MSC, M-Series. Tim 0 selalu klub pemain.
const Cup=(()=>{
const w=m=>({w:m}),l=m=>({l:m});
const DEF={
l4:{lok:1,N:4,st:[{k:"se",n:4,bo:[1,3],nm:"Sistem gugur"}],win:[[0,0]]},
l8:{lok:1,N:8,st:[{k:"se",n:8,bo:[1,1,3],nm:"Sistem gugur"}],win:[[0,0,0]]},
l16:{lok:1,N:16,st:[{k:"se",n:16,bo:[1,1,1,3],nm:"Sistem gugur"}],win:[[0,0,0,0]]},
micc:{n:"Kualifikasi MICC",s:"MICC",lo:42,hi:62,N:16,rep:2,st:[{k:"rr",one:1,n:16,bo:[3],nm:"Reguler",q:4},{k:"se",n:4,bo:[5,5],nm:"Playoff"}],win:[.6,[6,15]],champ:0},
mdl:{n:"MDL Indonesia",s:"MDL",lo:54,hi:74,N:16,rep:3,st:[{k:"rr",one:1,n:16,bo:[3],nm:"Reguler",q:8},{k:"se",n:8,bo:[5,5,7],nm:"Playoff"}],win:[3,[10,20,40]],champ:60},
mct:{n:"MCT SEA",s:"MCT",lo:62,hi:72,N:8,rep:5,intl:1,st:[{k:"rr",one:1,gr:2,n:8,bo:[3],nm:"Fase grup",q:4},{k:"se",n:4,bo:[5,5],nm:"Playoff"}],win:[10,[45,90]],champ:60},
wc:{n:"Wild Card M-Series",s:"Wild Card",lo:66,hi:76,N:8,rep:5,intl:1,st:[{k:"rr",one:1,gr:2,n:8,bo:[3],nm:"Fase grup",q:4},{k:"se",n:4,bo:[5,5],nm:"Playoff"}],win:[12,[50,90]],champ:0},
mpl:{n:"MPL Indonesia",s:"MPL",lo:69,hi:88,N:9,rep:3,st:[{k:"rr",n:9,bo:[3],nm:"Reguler",q:6},{k:"m6",n:6,bo:[5,5,5,7,7],nm:"Playoff"}],win:[16,[60,80,100,140,280]],champ:500},
msc:{n:"MSC",s:"MSC",lo:74,hi:87,N:16,rep:8,intl:1,st:[{k:"rr",one:1,gr:4,n:16,bo:[3],nm:"Fase grup",q:8},{k:"se",n:8,bo:[5,5,7],nm:"Playoff"}],win:[45,[110,170,300]],champ:300},
pom:{n:"Playoff Promosi MPL",s:"Playoff MPL",lo:38,hi:94,N:2,rep:4,lb:"Penentuan",st:[{k:"se",n:2,bo:[5],nm:"Penentuan"}],win:[[25]],champ:0},
pod:{n:"Playoff Promosi MDL",s:"Playoff MDL",lo:38,hi:94,N:2,rep:2,lb:"Penentuan",st:[{k:"se",n:2,bo:[5],nm:"Penentuan"}],win:[[8]],champ:0},
ni:{n:"Nusantara Invitational",s:"Nusantara",lo:50,hi:62,N:8,rep:2,st:[{k:"rr",one:1,gr:2,n:8,bo:[3],nm:"Fase grup",q:4},{k:"se",n:4,bo:[3,5],nm:"Playoff"}],win:[3,[12,25]],champ:15},
ai:{n:"Asia Invitational",s:"Asia Inv",lo:64,hi:76,N:8,rep:5,intl:1,st:[{k:"rr",one:1,gr:2,n:8,bo:[3],nm:"Fase grup",q:4},{k:"se",n:4,bo:[5,5],nm:"Playoff"}],win:[10,[40,80]],champ:80},
we:{n:"World Elite Cup",s:"World Elite",lo:78,hi:90,N:8,rep:9,intl:1,st:[{k:"rr",one:1,gr:2,n:8,bo:[3],nm:"Fase grup",q:4},{k:"se",n:4,bo:[5,7],nm:"Playoff"}],win:[30,[140,260]],champ:300},
m:{n:"M-Series",s:"M-Series",lo:76,hi:90,N:16,rep:12,intl:1,st:[{k:"rr",one:1,gr:4,n:16,bo:[3],nm:"Fase grup",q:8},{k:"de",n:8,bo:[5,5,5,5,5,7],nm:"Playoff"}],win:[50,[130,160,180,200,240,500]],champ:800}};
const se=(S,bo)=>{const M=[],R=Math.log2(S.length),nm=["Final","Semifinal","Perempat final","16 besar"];let p=S.map(t=>({t}));for(let r=0;r<R;r++){const n=[];for(let i=0;i<p.length;i+=2){n.push(w(M.length));M.push({r,a:p[i],b:p[i+1],bo:bo[r],lb:nm[R-r-1]})}p=n}return M};
const bk=[0,7,3,4,1,6,2,5];
const G8=(s,o,bo)=>[{r:0,a:{t:s[0]},b:{t:s[1]},lb:"Upper ronde 1"},{r:0,a:{t:s[2]},b:{t:s[3]},lb:"Upper ronde 1"},{r:0,a:{t:s[4]},b:{t:s[5]},lb:"Upper ronde 1"},{r:0,a:{t:s[6]},b:{t:s[7]},lb:"Upper ronde 1"},{r:1,a:w(o),b:w(o+1),lb:"Upper decider",qw:1},{r:1,a:w(o+2),b:w(o+3),lb:"Upper decider",qw:1},{r:1,a:l(o),b:l(o+1),lb:"Lower ronde 1"},{r:1,a:l(o+2),b:l(o+3),lb:"Lower ronde 1"},{r:2,a:w(o+6),b:l(o+5),lb:"Lower decider",qw:1},{r:2,a:w(o+7),b:l(o+4),lb:"Lower decider",qw:1}].map(m=>({...m,bo:bo[m.r]}));
const DE=(s,bo)=>[[0,{t:s[0]},{t:s[1]},"Upper ronde 1"],[0,{t:s[2]},{t:s[3]},"Upper ronde 1"],[0,{t:s[4]},{t:s[5]},"Upper ronde 1"],[0,{t:s[6]},{t:s[7]},"Upper ronde 1"],[1,w(0),w(1),"Upper semifinal"],[1,w(2),w(3),"Upper semifinal"],[1,l(0),l(1),"Lower ronde 1"],[1,l(2),l(3),"Lower ronde 1"],[2,w(6),l(5),"Lower ronde 2"],[2,w(7),l(4),"Lower ronde 2"],[3,w(4),w(5),"Upper final"],[3,w(8),w(9),"Lower semifinal"],[4,l(10),w(11),"Lower final"],[5,w(10),w(12),"Grand final"]].map(m=>({r:m[0],a:m[1],b:m[2],lb:m[3],bo:bo[m[0]]}));
const M6=(s,bo)=>[[0,{t:s[2]},{t:s[5]},"Ronde 1"],[0,{t:s[3]},{t:s[4]},"Ronde 1"],[1,{t:s[0]},w(1),"Upper semifinal"],[1,{t:s[1]},w(0),"Upper semifinal"],[2,w(2),w(3),"Upper final"],[2,l(2),l(3),"Lower semifinal"],[3,l(4),w(5),"Lower final"],[4,w(4),w(6),"Grand final"]].map(m=>({r:m[0],a:m[1],b:m[2],lb:m[3],bo:bo[m[0]]}));
const shuf=(a,R)=>a.map(x=>[R(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const ref=(sg,x)=>x.t!=null?x.t:x.w!=null?(sg.ms[x.w].w??null):(sg.ms[x.l].w==null?null:sg.ms[x.l].w===ref(sg,sg.ms[x.l].a)?ref(sg,sg.ms[x.l].b):ref(sg,sg.ms[x.l].a));
const stage=(c,S,R)=>{const d=DEF[c.id].st[c.st],k=d.k;if(k==="se"){const s=c.st===0?shuf(S,R):S.length===8?bk.map(i=>S[i]):S.length===4?[0,3,1,2].map(i=>S[i]):S;const ms=se(s,d.bo);if(DEF[c.id].lb)ms[0].lb=DEF[c.id].lb;return{k,ms,rd:0}}
 if(k==="gs"){const s=shuf(S,R);return{k,ms:[...G8(s.slice(0,8),0,d.bo),...G8(s.slice(8),10,d.bo)],rd:0}}if(k==="de")return{k,ms:DE(bk.map(i=>S[i]),d.bo),rd:0};if(k==="m6")return{k,ms:M6(S,d.bo),rd:0};
 const tb=S.map(t=>({t,w:0,l:0,d:0}));if(k==="sw"){const g={k,tb,rd:0,hs:[]};swp(c,g,R);return g}
 const put=o=>{if(o.length%2)o.push(-1);const n=o.length,sch=[];for(let r=0;r<n-1;r++){const q=[];for(let i=0;i<n/2;i++)if(o[i]>=0&&o[n-1-i]>=0)q.push([o[i],o[n-1-i]]);sch.push(q);o.splice(1,0,o.pop())}return sch},o=shuf(S,R);
 if(d.gr){const z=o.length/d.gr,A=Array.from({length:d.gr},(_,i)=>o.slice(i*z,i*z+z)),sch=[];A.forEach((q,i)=>{q.forEach(t=>tb.find(x=>x.t===t).g=i);put([...q]).forEach((m,r)=>(sch[r]??=[]).push(...m))});return{k,gr:d.gr,tb,rd:0,sch,hs:[]}}
 const sch=put(o);return{k,tb,rd:0,sch:d.one?sch:[...sch,...sch.map(q=>q.map(x=>[x[1],x[0]]))],hs:[]}};
const swp=(c,g,R)=>{const d=DEF[c.id].st[c.st],A=shuf(g.tb.filter(x=>x.w<3&&x.l<3),R).sort((a,b)=>b.w-a.w||a.l-b.l);g.cr=[];for(let i=0;i+1<A.length;i+=2)g.cr.push({a:A[i].t,b:A[i+1].t,bo:A[i].w===2||A[i].l===2?d.bo[1]??d.bo[0]:d.bo[0]})};
const rank=g=>[...g.tb].sort((a,b)=>b.w-a.w||a.l-b.l||b.d-a.d);
const ai=(c,a,b,bo,R)=>{const p=1/(1+Math.exp((c.teams[b].o-c.teams[a].o)/5)),n=(bo+1)/2,win=R()<p,lo=Math.floor(R()*n);return win?[n,lo]:[lo,n]};
const put=(m,z,a,b)=>{m.z=z;m.w=z[0]>z[1]?a:b};
const add=(g,a,b,z)=>{const x=g.tb.find(q=>q.t===a),y=g.tb.find(q=>q.t===b),W=z[0]>z[1];(W?x:y).w++;(W?y:x).l++;x.d+=z[0]-z[1];y.d+=z[1]-z[0]};
const list=c=>{const g=c.sg;if(g.ms)return g.ms.filter(m=>m.r===g.rd).map(m=>({m,a:ref(g,m.a),b:ref(g,m.b),bo:m.bo,lb:m.lb}));if(g.k==="sw")return g.cr.map(m=>({m,a:m.a,b:m.b,bo:m.bo,lb:`Swiss ronde ${g.rd+1}`}));return(g.sch[g.rd]||[]).map((m,i)=>({m:null,a:m[0],b:m[1],bo:3,lb:g.gr?`Fase grup, match ${g.rd+1}`:`Pekan ${Math.floor(g.rd/2)+1}`}))};
const cur=c=>{if(c.end)return null;const x=list(c).find(x=>x.a===0||x.b===0);return x?{op:x.a===0?x.b:x.a,bo:x.bo,lb:x.lb,flip:x.b===0}:null};
const set=(c,x,z)=>{const g=c.sg;if(g.ms)put(x.m,z,x.a,x.b);else{add(g,x.a,x.b,z);(g.now??=[]).push([x.a,x.b,z])}};
const round=(c,R)=>{const g=c.sg;for(const x of list(c)){const did=g.ms?x.m.w!=null:(g.now||[]).some(q=>q[0]===x.a&&q[1]===x.b);if(!did)set(c,x,ai(c,x.a,x.b,x.bo,R))}if(!g.ms){g.hs.push(g.now||[]);g.now=[]}g.rd++;if(g.k==="sw"&&g.tb.some(x=>x.w<3&&x.l<3))swp(c,g,R);else if(g.k==="sw")g.cr=[]};
const over=g=>g.ms?g.rd>Math.max(...g.ms.map(m=>m.r)):g.k==="sw"?!g.cr.length:g.rd>=g.sch.length;
const top=c=>{const g=c.sg,d=DEF[c.id].st[c.st];if(g.gr){const A=Array.from({length:g.gr},(_,i)=>rank(g).filter(x=>x.g===i));return[0,1].flatMap(n=>A.map(q=>q[n].t))}if(!g.ms)return rank(g).slice(0,d.q).map(x=>x.t);if(g.k==="gs")return g.ms.filter(m=>m.qw).map(m=>m.w);const f=g.ms.at(-1),a=ref(g,f.a),b=ref(g,f.b);return[f.w,f.w===a?b:a]};
const adv=(c,R)=>{for(let i=0;i<200;i++){if(!over(c.sg)){if(cur(c))return;round(c,R);continue}
  const q=top(c),L=DEF[c.id].st;(c.old??=[])[c.st]=c.sg;if(c.st+1<L.length&&!["se","de","m6"].includes(c.sg.k)){if(!q.includes(0)&&c.out==null)c.out={st:c.st};c.st++;const S=c.sg.k==="gs"?[q[0],q[7],q[4],q[3],q[1],q[6],q[5],q[2]]:q;c.sg=stage(c,S,R);continue}
  c.end={ch:q[0],ru:q[1],me:q[0]===0?"juara":q[1]===0?"final":"kalah"};return}};
const play=(c,z,R=Math.random)=>{const x=list(c).find(x=>x.a===0||x.b===0),lb=x.lb,ru=c.sg.rd;set(c,x,x.a===0?z:[z[1],z[0]]);const g0=c.sg,s0=c.st;round(c,R);adv(c,R);
  const alive=!c.end&&!!cur(c);if(!alive&&!c.fin)c.fin=lb;return{lb,st:s0,ru}};
const make=(id,teams,R=Math.random)=>{const c={id,teams,st:0};c.sg=stage(c,teams.map((_,i)=>i),R);adv(c,R);return c};
const prize=(id,st,ru)=>{const p=DEF[id].win[st];return Array.isArray(p)?p[ru]:p};
const rec=c=>{const x=c.sg.tb?.find(x=>x.t===0);return x?`${x.w}-${x.l}`:""};
return{DEF,make,cur,play,prize,rank,ref,rec,list}})();
if(typeof module!=="undefined")module.exports=Cup;
