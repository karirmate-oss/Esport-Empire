const Match=(()=>{

const $=i=>document.getElementById(i),RL=Sim.ROLE,CC=["#5b8be0","#d9707b"],TN=["",""];let O=null;
const HR=Sys.HR;
const N=HR.length,role=i=>Sys.H[HR[i]].role,RC=["#a9694f","#4b8571","#7c69ad","#a07c3c","#54789c"];
const ART=new Set(HR),pdk=a=>a.slice(0,5).join(", ")+(a.length>5?`, dan ${a.length-5} lainnya`:"")||"tidak ada";
const pic=(i,cls="im",big)=>ART.has(HR[i])?`<img class="${cls}" src="h/${HR[i].toLowerCase()}_${big?"kartu":"ikon"}.webp" alt="">`:`<div class="im ${cls}" style="background:linear-gradient(150deg,${RC[role(i)]},color-mix(in srgb,${RC[role(i)]} 70%,#262d42))">${HR[i].slice(0,2)}</div>`;
const IM=HR.map(n=>{if(!ART.has(n))return null;const m=new Image;m.src=`h/${n.toLowerCase()}_ikon.webp`;return m});
let PN=[[],[]];
const I=(d,k="mi1")=>`<svg class="${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const LG=s=>O.crest[s];
const SEQ=[..."010101"].map(s=>[+s,"b"]).concat([..."011001"].map(s=>[+s,"p"]),[..."1010"].map(s=>[+s,"b"]),[..."1001"].map(s=>[+s,"p"]));
// gl: tim yang ban lebih dulu, koin menentukan game 1 lalu bergantian. fl=1: tim 0 digambar merah di kanan.
// Klub pemain selalu biru di kiri supaya tidak tertukar dengan musuh; fl hanya dipakai saat menonton tim lain.
let fl=0,gl=0,koin=0;const SQ=i=>{const q=SEQ[i];return q&&[q[0]^gl,q[1]]},sisi=()=>{gl=(koin+score[0]+score[1])%2;fl=O.tonton?gl:0},KL=t=>CC[t^fl];
let remoteDraft=null,remoteGame=null;const mySide=()=>remoteGame?.side??0;
let score=[0,0],hist=[],sel=-1,auto=false,dur=15,left=15,ai=0,g=null,spd=1,phase="off",tac=1,man=false,pk="",pause=false;

const head=(id,mid,sub,a,b)=>{const dots=k=>`<span class="dt2">${Array.from({length:O.need},(_,i)=>`<i class="${i<score[k]?"y":""}"></i>`).join("")}</span>`,sd=(k,t=k^fl)=>`<div class="t ${k?"R":""}" style="--s2:var(--w${t})">${LG(t).replace(/(id="|#)(c\d+[abc])/g,"$1"+id+"$2")}<div class="tn"><div class="n"${k?"":' role="heading"'}>${TN[t]}${t||O.tonton?"":"<em class=ku>Kamu</em>"}</div><small>${k?b:a}</small></div>${dots(t)}</div>`;$(id).innerHTML=sd(0)+`<div class="c${O.logo?" has-logo":""}" id="${id}c"><div class="n">${mid}</div>${O.logo||""}<small>${sub}</small></div>`+sd(1)};
// kepala layar match: tiap angka punya gambar dan nama. Gambar turret sama dengan yang ada di peta.
const KOIN='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.500" fill="#8a6018"/><circle cx="12" cy="11.300" r="9.500" fill="#f2c85a"/><circle cx="12" cy="11.300" r="6.800" fill="#d39a2e"/><path d="M12 6.300l1.500 3.300 3.500.4-2.600 2.400.7 3.500L12 14.200l-3.100 1.700.7-3.500L7 10l3.500-.4z" fill="#fff0bd"/></svg>';let TWR=null;
// Broadcast scoreboard: a single horizontal strip. Competition identity, clock,
 // kill score, series and the probability indicator stay inside the header.
const hudEsc=v=>String(v??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const hudMarkup=({teams,logo,round,game,bo,time,prob})=>{
 const side=(o,k)=>`<div class="hud-team hud-${k?"right":"left"}">
   <div class="hud-crest">${o.crest}</div>
   <div class="hud-info"><div class="hud-name"><b>${o.name}</b>${o.me?'<small class="hud-you">Kamu</small>':""}</div>
     <div class="hud-stats">${o.stats.map(([icon,value,label])=>`<span title="${label}" aria-label="${label} ${String(value).replace(/<[^>]+>/g,"")}">${icon}<b>${value}</b></span>`).join("")}</div></div>
   <div class="hud-score"><strong aria-label="Kill ${o.kills}">${o.kills}</strong><div class="hud-series" aria-label="Menang game ${o.wins} dari ${o.need}">${Array.from({length:o.need},(_,i)=>`<i class="${i<o.wins?"won":""}"></i>`).join("")}</div></div>
 </div>`;
 const q=Number.isFinite(prob)?Math.max(0,Math.min(100,Math.round(prob))):50;
 return side(teams[0],0)+`<div class="hud-center"><div class="hud-event${logo?"":" no-logo"}">${logo?`<div class="hud-event-logo">${logo}</div>`:""}
   <div class="hud-event-meta"><span class="hud-round">${hudEsc(round||"Pertandingan")}</span><div class="hud-time-row"><b class="hud-time">${hudEsc(time)}</b><small>G${game} · BO${bo}</small></div></div></div>
   <div class="hud-odds" title="Perkiraan menang" aria-label="Peluang menang biru ${q}%, merah ${100-q}%"><span>${q}%</span><i><u style="width:${q}%"></u></i><span>${100-q}%</span></div></div>`+side(teams[1],1)
};
const papan=(p,ga,gb,tw)=>{
 TWR??=tower.map(t=>t.o.toDataURL());
 const side=k=>{
  const t=k^fl,G=t?gb:ga,L=G-(t?ga:gb);
  return {crest:LG(t).replace(/(id="|#)(c\d+[abc])/g,"$1h1$2"),name:TN[t],me:t===mySide()&&!O.tonton,
    stats:[[KOIN,kk(G)+(L>400?`<u>+${kk(L)}</u>`:""),"Gold"],[`<img src="${TWR[1^k]}" class="twr" alt="">`,tw(t),"Turret"],[`<img src="${OBJ.turtle}" alt="">`,g.turtle[t],"Turtle"],[`<img src="${OBJ.lord}" alt="">`,g.lord[t],"Lord"]],
    kills:g.kills[t],wins:score[t],need:O.need}
 };
 const h=$("h1");h.className="broadcast-hud";
 h.innerHTML=hudMarkup({teams:[side(0),side(1)],logo:O.logo,round:O.round,game:score[0]+score[1]+1,bo:O.need*2-1,time:mm(g.t),prob:(fl?1-p:p)*100})
};

const of=(s,t)=>hist.filter((_,i)=>SQ(i)[0]===s&&SQ(i)[1]===t);
const need=s=>{const v=of(s,"p").map(role);return[0,1,2,3,4].filter(r=>!v.includes(r))};
const nm=h=>HR[h],tm=s=>({pl:O.T[s].pl,hs:of(s,"p").map(nm),chem:O.T[s].chem,coach:O.T[s].coach});
let lane=-1;const rank=(s,t,dr)=>{const me=tm(s),en=tm(1-s),A=HR.map((_,i)=>i).filter(i=>!hist.includes(i)),n=need(t==="p"?s:1-s),o=A.filter(i=>n.includes(role(i))),z=o.length?o:A;return z.map(i=>[i,t==="p"?Sys.value(HR[i],me,en,dr):Sys.value(HR[i],en,me,dr)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])};
const choose=()=>{const[s,t]=SQ(hist.length),z=rank(s,t,O.T[s].coach?.draft??30),sisa=r=>HR.filter((_,i)=>role(i)===r&&!hist.includes(i)).length-need(0).includes(r)-need(1).includes(r);return t==="p"?z[0]:z.find(i=>sisa(role(i))>0)??z[0]};let rec=[],rT={},stx=null,ev=null,used=[],rp=[],pts0=null;
const lineup=s=>{const out=Array(5).fill(-1),rest=[];of(s,"p").forEach(h=>out[role(h)]<0?out[role(h)]=h:rest.push(h));return out.map(h=>h<0?{h:rest.shift(),off:1}:{h,off:0})};
const reset=()=>{left=dur;ai=1.2+Math.random()*2.6;sel=-1;const q=SQ(hist.length);const C=O&&!O.tonton&&q&&q[0]===0?rank(0,q[1],100):[];rT={};if(!C.length)rec=[];else if(O.saran){const sisa=r=>HR.filter((_,i)=>role(i)===r&&!hist.includes(i)).length-need(0).includes(r)-need(1).includes(r),L=O.saran(q[1],of(0,"p").map(nm),of(1,"p").map(nm),(q[1]==="b"?C.filter(i=>sisa(role(i))>0):C).map(nm));rec=L.map(x=>HR.indexOf(x.h));L.forEach((x,i)=>rT[rec[i]]=[x.o,x.t])}else rec=C.slice(0,3)};
const commit=h=>{if(hist.length>=20||!(h>=0)||hist.includes(h))return;hist.push(h);reset();keep();Snd.play(SQ(hist.length-1)[1]==="b"?"ban":"pick");draw()};
let tk=0;const clock=()=>{const e=$("h0c");if(remoteDraft)left=Math.max(0,(remoteDraft.deadline-performance.now())/1000);const fin=hist.length===20,v=Math.ceil(Math.max(0,left));e.firstChild.textContent=fin?"Siap":v;$("tb1").style.transform=`scaleX(${fin?0:Math.max(0,left/dur)})`;e.classList.toggle("low",!fin&&left<=5);if(!remoteDraft&&!fin&&v<=5&&v!==tk&&SQ(hist.length)[0]===0&&!auto)Snd.play("tick");tk=v};
function draw(){const n=hist.length,cur=SQ(n),done=n===20,mine=cur?.[0]===0;
 head("h0",0,`Game ${score[0]+score[1]+1}, BO${O.need*2-1}`,`Sisi biru${gl===fl?", ban duluan":""}`,`Sisi merah${gl===fl?"":", ban duluan"}`);
 for(const s of[0,1]){const b=of(s,"b"),p=lineup(s).map(x=>x.h);
  $("b"+(s^fl)).innerHTML=[0,1,2,3,4].map(i=>`<div class="bx ${cur&&cur[0]===s&&cur[1]==="b"&&i===b.length?"now":""}">${b[i]!==undefined?pic(b[i])+"<u></u>":""}</div>`).join("");
  $("c"+(s^fl)).innerHTML=[0,1,2,3,4].map(i=>`<div class="pk ${cur&&cur[0]===s&&cur[1]==="p"&&p[i]===undefined?"now":""}">${p[i]!==undefined?pic(p[i],"ph",1)+`<p><span class="n">${HR[p[i]]}</span><br>${PN[s][i]+", "+RL[i]}</p>`:`<div class="gh">${I(["M12 3l7 4v5c0 4-3 7-7 9-4-2-7-5-7-9V7z","M5 19C4 9 10 4 20 4c0 10-5 16-15 15z","M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z","M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z","M15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5z"][i])}</div><p><span class="n">${PN[s][i]}</span><br>${RL[i]}</p>`}</div>`).join("")}
 if(done){const L=[lineup(0),lineup(1)],t=k=>({...O.T[k],hs:L[k].map(x=>HR[x.h]),off:L[k].map(x=>x.off)}),A=t(0),B=t(1);stx=O.strat?O.strat(pk,A.hs,B.hs):null;if(stx){A.str=stx.a;B.str=stx.b}ev=Sys.evaluate(A,B);const P=Math.round(ev.p*100),fk=Object.entries(ev.pts).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
  $("gd").innerHTML=`<div class="an"><div class="an1">${RL.map((q,i)=>{const a=A.hs[i],b=B.hs[i],w=Sys.H[a].vs.includes(b)?1:Sys.H[b].vs.includes(a)?-1:0,na=Sys.net(a,B.hs),nb=Sys.net(b,A.hs),z=n=>n?`<small class="${n>0?"up":"dn"}">${n>0?"+":""}${n} counter</small>`:"<small>Netral</small>";const kr=[pic(L[0][i].h),a,na],kn=[pic(L[1][i].h),b,nb],[x,y]=fl?[kn,kr]:[kr,kn];return`<div>${x[0]}<span><b>${x[1]}</b>${z(x[2])}</span><em class="${w>0?"up":w<0?"dn":""}">${w>0?"Unggul":w<0?"Kalah":q}</em><span><b>${y[1]}</b>${z(y[2])}</span>${y[0]}</div>`}).join("")}</div><div class="an2"><div class="an3"><b>${fl?100-P:P}%</b><span>Peluang menang</span><b>${fl?P:100-P}%</b></div><div class="wb"><i style="width:${fl?100-P:P}%"></i></div>${fk.map(([k,v])=>`<div class="fk"><span>${Sys.NM[k]}</span><span class="dv2"><i class="${v>=0?"p":"m"}" style="width:${Math.min(50,Math.abs(v)*2)}%"></i></span><b class="${v>=.5?"up":v<=-.5?"dn":""}">${v>0?"+":""}${Math.round(v)}%</b></div>`).join("")}</div></div>`}
 else{const E=of(1,"p").map(nm),bn=cur[1]==="b";const me=tm(0),en=tm(1),nd=need(0),nl=x=>{const m=Sys.ms((bn?en:me).pl[Sys.H[x].role],x);return bn?m+(Sys.META[x]||0)*320:m/100*1.5+(Sys.META[x]||0)*12+Sys.net(x,E)*.34+(nd.includes(Sys.H[x].role)?0:-9)},V=HR.map((x,i)=>({x,i,u:hist.includes(i),z:rec.includes(i)?99-rec.indexOf(i):nl(x)})).filter(o=>lane<0||role(o.i)===lane).sort((a,b)=>a.u-b.u||b.z-a.z),lama=$("gd").querySelector(".gd"),top=lama&&lama.dataset.k===lane+"_"+hist.length?lama.scrollTop:0;
  $("gd").innerHTML=`<div class="gdx"><div class="ln">${["Semua",...RL].map((q,k)=>`<button data-l="${k-1}" aria-pressed="${lane===k-1}">${q}${k&&!nd.includes(k-1)?"<i>Terisi</i>":""}</button>`).join("")}</div><div class="gd" data-k="${lane}_${hist.length}">${V.map(({x,i,u})=>{const v=Sys.net(x,E),m=Sys.ms(O.T[bn?1:0].pl[role(i)],x);return`<button class="hr ${sel===i?"sel":""} ${rec.includes(i)?"rec":""}" data-h="${i}" aria-label="${x}, ${RL[role(i)]}" ${u||remoteDraft&&(!remoteDraft.options.has(x)||remoteDraft.locked)?"disabled":""}>${pic(i)}${u?"":`${Sys.META[x]>.02?`<u class="hmt">${Sys.META[x]>=.06?"S":"A"}</u>`:Sys.META[x]<-.02?`<u class="hmt lm">${Sys.META[x]<=-.06?"D":"C"}</u>`:""}<u class="hm1">${m}</u>${v&&!bn?`<u class="hc ${v>0?"up":"dn"}">${v>0?"+":""}${v}</u>`:""}`}${!u&&rec.includes(i)?`<em class="tnd ${bn?"b":""}">${bn?"Ban":"Pick"} ${rec.indexOf(i)+1}</em>`:""}<span>${x}</span></button>`}).join("")}</div></div>`;$("gd").querySelector(".gd").scrollTop=top}
 const sh=sel>=0&&!done?Sys.H[HR[sel]]:null;
 $("tb1").style.opacity=done?0:1;$("tip").innerHTML=done?`<b>Draft selesai.</b> ${ev.net?O.tonton?`${TN[ev.net>0?0:1]} unggul counter.`:ev.net>0?"Draft kamu unggul counter.":"Lawan unggul counter.":"Counter kedua tim seimbang."}${ev.a.cp.length?`<br><span class="dn">Kelemahan: ${ev.a.cp.join(", ").toLowerCase()}</span>`:ev.a.sy.length?`<br><span class="up">Kombinasi: ${ev.a.sy.map(x=>x.join(" + ")).join(", ")}</span>`:""}`:sh?`<b>${sh.n}</b>, ${sh.kls}. Kuat lawan ${pdk(sh.vs)}<br>${rT[sel]?`<span class="sm">${rT[sel][0]}: ${rT[sel][1]}</span>`:`Lemah lawan ${pdk(sh.weak)}`}`:`<b style="color:${KL(cur[0])}">${O.tonton?`Giliran ${TN[cur[0]]}`:mine?"Giliran kamu":"Giliran lawan"}: ${cur[1]==="b"?"ban":"pick"}</b>, langkah ${n+1} dari 20${mine&&rec.length?`<br><span class="sm">${rT[rec[0]]?`${rT[rec[0]][0]}: <b>${nm(rec[0])}</b> ${rT[rec[0]][1]}`:`Saran coach: ${rec.map(nm).join(", ")}`}</span>`:""}`;
 $("ft").innerHTML=O.tonton?`${done?`<button class="go" id="start">Tonton Game ${score[0]+score[1]+1}</button>`:`<button class="go" id="cpt">Lewati draft</button>`}<button id="klr">Berhenti menonton</button>`:done?`${O.pilihT?`<button id="tkt">Strategi: ${O.pilihT(lineup(0).map(x=>HR[x.h])).find(x=>x.k===pk)?.n}</button>`:""}<button class="go" id="start">Mulai Game</button>`:`<button class="go" id="lock" ${mine&&sel>=0?"":"disabled"}>${mine&&sel>=0?`${cur[1]==="b"?"Ban":"Pick"} ${HR[sel]}`:"Pilih hero"}</button><button id="auto" aria-pressed="${auto}">Otomatis</button>`;
 if(remoteDraft){
  const r=remoteDraft,ok=mine&&sel>=0&&r.options.has(HR[sel])&&!r.locked;
  $("ft").innerHTML=`<button class="go" id="lock" ${ok?"":"disabled"}>${ok?`${cur[1]==="b"?"Ban":"Pick"} ${HR[sel]}`:r.selected?"Menunggu server":mine?"Pilih hero":"Giliran lawan"}</button><button id="auto" aria-pressed="${auto}">Otomatis</button><button id="oa-exit">Kembali</button>`;
  if(done)$("ft").innerHTML=`<button class="go" id="start" ${r.locked?"disabled":""}>${r.selected?"Menunggu lawan":"Mulai Game"}</button><button id="oa-exit">Kembali</button>`;
  if(r.notice)$("tip").innerHTML+=`<br><span class="sm">${hudEsc(r.notice)}</span>`;
 }
 clock()}
$("draft").addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.disabled)return;
 if(remoteDraft){
  const r=remoteDraft;if(b.id==="oa-exit")return r.cfg.back?.();
  if(b.dataset.l!==undefined){lane=+b.dataset.l;draw();return}
  if(b.id==="auto")return r.cfg.toggleAuto?.();
  if(r.locked)return;
  if(b.id==="start")return r.cfg.ready?.();
  if(b.dataset.h!==undefined){const h=HR[+b.dataset.h];if(r.options.has(h))r.cfg.select?.(h);return}
  if(b.id==="lock"&&sel>=0&&r.options.has(HR[sel]))return r.cfg.confirm?.(HR[sel]);
  return;
 }
 if(b.dataset.pl){pk=b.dataset.pl;$("pln").remove();keep();draw();return}if(b.id==="ptt"){$("pln").remove();return}
 if(b.id==="cpt"){while(hist.length<20)commit(choose());return}if(b.id==="klr")return keluar();
 if(b.id==="tkt"){const L=O.pilihT(lineup(0).map(x=>HR[x.h])),m=document.createElement("div"),bs=[...L].sort((x,y)=>y.t-x.t)[0].k;m.id="pln";m.innerHTML=`<div><div class="hh"><h2>Strategi</h2><button id="ptt">Tutup</button></div><p class="sm">${O.sukaL()}</p>${L.map(x=>`<button data-pl="${x.k}" aria-pressed="${x.k===pk}">${I(x.ic)}<b>${x.n}${x.k===bs?" <em>Saran</em>":""}</b><span class="${x.c>.5?"up":x.c<-.5?"dn":""}">${x.k==="seimbang"?"Netral":x.c>.5?"Hero cocok":x.c<-.5?"Hero kurang cocok":"Hero biasa"}</span><span class="${x.h>0?"up":x.h<0?"dn":""}">${x.h>0?"Mengalahkan kesukaan lawan":x.h<0?"Rawan dibaca lawan":""}</span><span>Dikuasai ${x.m}</span></button>`).join("")}</div>`;$("draft").append(m);return}
 if(b.dataset.l){lane=+b.dataset.l;draw()}else if(b.dataset.h){sel=+b.dataset.h;draw()}else if(b.id==="lock"){if(SQ(hist.length)?.[0]===0)commit(sel)}
 else if(b.id==="auto"){auto=!auto;draw()}
 else if(b.id==="start"&&hist.length===20)play()});

// ---- gambar 2D di atas peta ----
let MW=840,PNW=190;/* map selebar layar di belakang panel, tinggi tetap; PNW lebar panel samping */const cv=$("cv"),c=cv.getContext("2d"),MH=420,HDR=58,BWH=42,PP=(x,y)=>{const q=fl?Arena(100-x,100-y):Arena(x,y);q[0]+=MW/2;return q};
// gambar potongan peta 2.5D, dimuat sekali
const GM={};for(const n of["arena","tb1","tb2","tb3","tb4","tm1","tm2","tm3","tm4","lord","kura","bara","beku","kadal","celeng","nb1","nb2","nb3","nb4","nm1","nm2","nm3","nm4"])(GM[n]=new Image).src=`m/${n}.webp`;
const mk=(w,h,f)=>{const o=document.createElement("canvas");o.width=w*4;o.height=h*4;const x=o.getContext("2d");x.scale(4,4);f(x);return{o,w,h}};
const poly=(x,f,...p)=>{x.fillStyle=f;x.beginPath();for(let i=0;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill()},el=(x,f,a,b,r,s)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,r,s??r,0,0,7);x.fill()};
const gr=(x,a,b,p,q,...s)=>{const z=x.createLinearGradient(a,b,p,q);s.forEach((v,i)=>z.addColorStop(i/(s.length-1),v));return z},glow=(x,f,a,b,r)=>{const z=x.createRadialGradient(a,b,0,a,b,r);z.addColorStop(0,f);z.addColorStop(1,f.slice(0,7)+"00");x.fillStyle=z;x.fillRect(a-r,b-r,r*2,r*2)};
const TC=[["#cfe0ff","#4f86ff","#1a3fc4"],["#ffd5dc","#ff5470","#a8142f"]];
const HC=["#8db4f5","#f09aa0"];
const tower=[0,1].map(s=>mk(22,28,x=>{x.lineJoin="round";const f=(c,g)=>{poly(x,c,11,1+g,15,7,11,12-g,7,7);poly(x,c,5-g,9,8,13,14,13,17+g,9,15,19,17,24+g,5,24+g,7,19)};x.strokeStyle="#081c2b";x.lineWidth=2.6;x.beginPath();for(const[a,b]of[[11,1],[15,7],[17,9],[15,19],[17,24],[5,24],[7,19],[5,9],[7,7]])x.lineTo(a,b);x.closePath();x.stroke();x.fillStyle="#081c2b";x.fill();f(HC[s],0);poly(x,"#ffffffb0",11,1,11,12,7,7)}));
// potret notifikasi kill: dari hero yang dipilih saat draft (h.id) atau objektif; Turtle dan Lord memakai potretnya
const OBJ={turtle:"k/p_turtle.webp",lord:"k/p_lord.webp"};for(const k in OBJ)(new Image).src=OBJ[k];
Kill.pasang($("kn"),(e,k)=>{if(k&&e.obj)return{id:e.obj,src:OBJ[e.obj],warna:e.obj==="lord"?"#f0d081":"#4fe0b0"};const h=g.H[k?e.v:e.k];return{id:HR[h.id],src:`h/${HR[h.id].toLowerCase()}_ikon.webp`,warna:KL(h.s)}},e=>{e.asal.teks=1});let ks=0;
const kabar=()=>{for(;ks<g.ev.length;ks++){const e=g.ev[ks];if(e.kn){Kill.push({...e,asal:e});const h=g.H[e.k];if(h)h._kl=ck}}};
const teduh=(x,y,r,a=.42)=>{c.fillStyle=`rgba(4,10,16,${a})`;c.beginPath();c.ellipse(x,y,r,r*.42,0,0,7);c.fill()};
// t tinggi gambar, kaki berdiri di (x,y), h dibalik ke kiri
const put=(n,x,y,t,h,ay=.94)=>{const m=GM[n];if(!m.naturalWidth)return 0;const w=m.naturalWidth/m.naturalHeight*t;if(h){c.save();c.translate(x,0);c.scale(-1,1);c.drawImage(m,-w/2,y-t*ay,w,t);c.restore()}else c.drawImage(m,x-w/2,y-t*ay,w,t);return w};
const bar=(x,y,w,f,col,H=4)=>{c.fillStyle="#101831";c.fillRect(x-w/2-1,y-1,w+2,H+2);c.fillStyle=col;c.fillRect(x-w/2,y,w*Math.max(0,f),H)};
// skin match: peta hanya di layar pemakainya, efek milik tim yang memakainya (fx[0] kita, fx[1] lawan) sehingga bisa dilihat kedua pihak
let SK={peta:0,fx:[0,0],rc:[-1,-1]};const ptS=()=>SK.peta&&KTE.skin(SK.peta)?.peta,petaM=()=>GM[ptS()]?.naturalWidth?GM[ptS()]:GM.arena,capS=id=>KTE.tema(id).cap,muatSk=()=>{for(const n of[...ptS()?[ptS()]:[],...SK.fx.some(Boolean)||SK.rc.some(v=>v>=0)?[0,1,2,3,4,5,6,7,8,9].map(i=>"fx"+i):[]])if(!GM[n])(GM[n]=new Image).src=`m/${n}.webp`};
// sprite skin diwarnai sesuai warna hero, dicetak sekali tiap pasangan
const CT={},cetak=(i,w)=>{const m=GM["fx"+i];if(!m?.naturalWidth)return null;const k=i+w;if(CT[k])return CT[k];const z=190/Math.max(m.naturalWidth,m.naturalHeight),o=document.createElement("canvas");o.width=m.naturalWidth*z|0;o.height=m.naturalHeight*z|0;const x=o.getContext("2d");x.drawImage(m,0,0,o.width,o.height);if(w){x.globalCompositeOperation="color";x.globalAlpha=.8;x.fillStyle=w;x.fillRect(0,0,o.width,o.height);x.globalAlpha=1;x.globalCompositeOperation="destination-in";x.drawImage(m,0,0,o.width,o.height)}return CT[k]=o};
const spr=(i,x,y,w,al=1,rot=0,kiri,wr="",gp=1,kx=null)=>{const c=kx||cv.getContext("2d");if(al<=0||w<1)return;const m=cetak(i,wr);if(!m)return;const h=w*m.height/m.width*gp,o=c.globalAlpha;c.save();c.globalAlpha=o*Math.min(1,al);c.translate(x,y);if(rot)c.rotate(rot);if(kiri)c.scale(-1,1);c.drawImage(m,-w/2,-h/2,w,h);c.restore()};
// tanda keluarnya jurus di kaki hero pemilik skin
const kakiSk=(f,q)=>{const p=q/.5,o=f.o,x=o.vx!=null&&!o.dead?o.vx:f.x,y=o.vx!=null&&!o.dead?o.vy:f.y;if(p<1)spr(f.i===2?8:2,x,y+(f.i===2?3:11),(f.i===2?62:44)*(.6+.5*Math.sqrt(p)),(1-p)*1.8,0,0,capS(f.sk))},SPT={},sprW=id=>SPT[id]??=(cp=>(i,x,y,w,a,r,k,kx)=>spr(i,x,y,w,a,r||0,k,cp,1,kx))(capS(id)),sprR=(v,id)=>SPT[v+"r"+id]??=(cp=>(i,x,y,w,a,r,k,kx)=>spr(i,x,y,w,a,r||0,k,cp,1,kx))(KTE.temaRc(v,id).cap);
const HALUS=!matchMedia("(prefers-reduced-motion:reduce)").matches;
let sp=[],fx=[],ck=0,goy=0,cam={x:MW/2,y:MH/2,z:1,on:0,off:0},lw=0,pdi=-1;const PNL=70,CMP=[["beku",21],["kadal",15],["bara",21],["celeng",14]],mati=[];
// akhir match: base retak, meledak, lalu layar menang atau kalah. tmt = {t detik berjalan, s pemenang, c sudah ditutup}
let tmt=null;for(const n of["menang","kalah"])(new Image).src=`g/${n}.webp`;const LEDAK=1.15,TAMPIL=1.75,TUTUP=5.2;
// TEMPO: detik game tiap detik nyata pada 1x. Saat tenang sedikit lebih cepat, saat war kembali pelan supaya bisa diikuti
const TEMPO=1.35;let rtm=1;const ritme=d=>{const w=g.cl[0]||g.cl[1]||g.H.some(h=>!h.dead&&h.tg?.role);rtm+=((w?1:1.5)-rtm)*Math.min(1,d*(w?7:1.2));return rtm};
// markas yang sedang diserang dan hampir hancur: kamera ke sana dan waktu melambat supaya tidak terlewat
const genting=()=>{const t=g.T.filter(t=>t.base&&t.hp>0&&t.hp<t.max*.45&&g.t-(t.kena??-9)<3).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];return t||null},laju=()=>{if(kq||$("kin")&&!$("kin").hidden)return .25;const t=genting();return!t?spd:t.hp<t.max*.13?.5:Math.min(spd,1)};
const tamat=cepat=>{kpz(null);Kill.reset();acc=0;const b=g.T.find(t=>t.base&&t.s!==g.over)||{x:50,y:50};{const[X,Y]=PP(b.x,b.y);tmt={t:cepat?LEDAK-.25:0,s:g.over,b,x:X,y:Y-14,p:[]}};if(cepat)cam.z=1.5,cam.x=tmt.x,cam.y=tmt.y;$("fd").innerHTML="";$("bg").classList.remove("on");document.querySelectorAll("#live .cl2").forEach(e=>e.remove());$("live").classList.add("tmt")};
const tamatUI=d=>{const m=tmt,a=m.t;m.t+=d;const lw=x=>a<x&&m.t>=x;if(HALUS&&m.t<LEDAK)goy=.12+m.t*.22;if(lw(LEDAK)){goy=.75;Snd.play("runtuh");const w=HC[(1-m.s)^fl];for(let i=0;i<46;i++){const q=Math.random()*6.283,v=26+Math.random()*92;m.p.push({x:Math.cos(q)*v,y:Math.sin(q)*v*.8-22,r:1.6+Math.random()*4.6,a:q,w:i%3?w:"#fff",l:.9+Math.random()*1.1})}}
 if(lw(TAMPIL)){const w=m.s,k=O.tonton?w:0,z=score.map((n,i)=>n+(i===w?1:0)),e=$("tmt");Snd.play(!O.tonton&&w?"lose":"win");e.className=!O.tonton&&w?"klh":"";e.style.setProperty("--s2",`var(--w${k})`);e.innerHTML=`<h1 class="tmi"><img src="g/${!O.tonton&&w?"kalah":"menang"}.webp" alt="${!O.tonton&&w?"Kalah":"Menang"}"></h1><div class="tmk">${LG(k)}<b>${TN[k]}</b><strong>${z[k]} - ${z[1-k]}</strong><span>Game ${z[0]+z[1]}, ${mm(g.t)}</span></div>`;e.hidden=false}
 if(m.t>=TUTUP)selesai()};
const selesai=()=>{if(!tmt)return;tmt=null;$("tmt").hidden=true;$("live").classList.remove("tmt");finish()};
const gambarTamat=()=>{const{t,x,y,p}=tmt,w=HC[(1-tmt.s)^fl];c.save();if(t<LEDAK){const q=t/LEDAK;c.globalCompositeOperation="lighter";glow(c,"#ffd98a"+(Math.round(60+q*180)).toString(16).padStart(2,"0"),x,y,16+q*30);c.strokeStyle="#fff";c.lineWidth=1.3;c.lineCap="round";for(let i=0;i<7;i++){const a=i*.9+.4,l=17*Math.min(1,Math.max(0,q*1.6-i*.09));if(l<=0)continue;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l*.5,y+Math.sin(a+.25)*l*.5);c.lineTo(x+Math.cos(a-.12)*l,y+Math.sin(a-.12)*l);c.stroke()}c.globalAlpha=q;for(let i=0;i<4;i++){const h=(t*1.4+i*.25)%1,a=i*1.7+t*2;el(c,"#ffe9b8",x+Math.cos(a)*(34*(1-h)),y+Math.sin(a)*(34*(1-h)),1.8)}}
 else{const u=t-LEDAK;c.globalCompositeOperation="lighter";if(u<.5)glow(c,"#fff3cf"+(Math.round(250*(1-u*2))).toString(16).padStart(2,"0"),x,y,30+u*190);for(const k of[0,.16,.34]){const q=(u-k)/1.1;if(q<0||q>1)continue;c.globalAlpha=(1-q)*.9;c.strokeStyle=k?w:"#ffe9b8";c.lineWidth=7*(1-q)+.6;c.beginPath();c.arc(x,y,12+q*(HALUS?120:60),0,7);c.stroke()}c.globalCompositeOperation="source-over";for(const f of p){const q=u/f.l;if(q>=1)continue;c.globalAlpha=1-q*q;const X=x+f.x*u*(1-q*.35),Y=y+f.y*u+34*u*u,a=f.a+u*7,s=f.r*(1-q*.5);poly(c,f.w,X+Math.cos(a)*s*1.6,Y+Math.sin(a)*s*1.6,X+Math.cos(a+2.2)*s,Y+Math.sin(a+2.2)*s,X+Math.cos(a+4)*s,Y+Math.sin(a+4)*s)}for(let i=0;i<5;i++){const q=((u*.42+i*.2)%1),r=7+q*15;c.globalAlpha=(1-q)*.34*Math.min(1,u*2);el(c,"#26313b",x+Math.sin(i*2.1+u)*10,y-q*38,r)}}c.restore()};
// batas kamera: tepi peta boleh masuk ke bawah papan skor, panel, dan tombol, jadi kejadian di pinggir tetap terlihat
const batasX=x=>{const h=MW/2,z=cam.z,L=(MW/2-483),a=L+(h-PNW)/z,b=MW-L-(h-PNW)/z;return cam.z<=1?MW/2:Math.max(Math.min(a,b),Math.min(Math.max(a,b),x))},batasY=(y,b=0)=>{const z=cam.z,m=Math.max(0,1-(z-1)/.5);return Math.max((MH/2-HDR)/z+HDR*m,Math.min(MH-(MH/2-BWH)/z-BWH*m+b,y))};
// kamera mendekat kalau ada war: minimal 2 lawan 2 dan total 5 hero berdekatan. Peta penuh saat 4x, saat memilih keputusan, atau kalau animasi dikurangi.
const kamera=()=>{const n=performance.now()/1000,d=Math.min(.1,n-lw);lw=n;if(goy>0)goy-=d;let w=null;
 const gt=tmt||genting();if(gt&&HALUS&&!pause&&(tmt||pdi<0||gt.hp<gt.max*.25)){const Z=tmt?(tmt.t>LEDAK?1.75:2.5):1.9,k=1-Math.exp(-d*(tmt?4.5:4)),[X,Y]=PP(tmt?tmt.b.x:gt.x,tmt?tmt.b.y:gt.y);cam.ik=0;cam.a=1;cam.on=1;cam.off=0;cam.tx=X;cam.ty=Y;cam.z+=(Z-cam.z)*k;cam.x=batasX(cam.x+(X-cam.x)*k);cam.y=batasY(cam.y+(Y-30/cam.z-cam.y)*k);return}
 // mengikuti satu pemain pilihan: tetap jalan saat jeda dan di semua kecepatan. Kalau gugur, kamera menunggu di tempat terakhir.
 const ik=pdi>=0&&!kq?g.H[pdi]:null;if(ik){const k=HALUS?1-Math.exp(-d*(spd>1?9:6)):1;if(!ik.dead&&ik.vx!=null){cam.tx=ik.vx;cam.ty=ik.vy}else if(!cam.ik){cam.tx=cam.x;cam.ty=cam.y}cam.ik=1;cam.a=0;cam.on=0;cam.z+=(2.2-cam.z)*k;const b=(g.H[pdi]?.s===mySide()&&!O.tonton?104:PNL)/cam.z;cam.x=batasX(cam.x+(cam.tx-cam.x)*k);cam.y=batasY(cam.y+(cam.ty+b/2-24/cam.z-cam.y)*k,b);return}
 cam.ik=0;if(HALUS&&spd<4&&!kq)for(const h of g.H){if(h.dead||h.vx==null||!h.tg?.role)continue;const L=g.H.filter(o=>!o.dead&&o.vx!=null&&Math.hypot(o.vx-h.vx,(o.vy-h.vy)*1.3)<62),a=L.filter(o=>!o.s).length,b=L.length-a;if(a>1&&b>1&&L.length>4&&(!w||L.length>w.n))w={n:L.length,x:L.reduce((t,o)=>t+o.vx,0)/L.length,y:L.reduce((t,o)=>t+o.vy,0)/L.length}}
 if(pause)return;if(w){cam.on+=d;cam.off=0;if(cam.on>.25){cam.tx=w.x;cam.ty=w.y;cam.a=1}}else{cam.off+=d;if(cam.off>1.1||kq||spd===4){cam.a=0;cam.on=0}}
 const Z=cam.a?1.8:1,k=1-Math.exp(-d*(cam.a?3.6:4.4));cam.z+=(Z-cam.z)*k;if(cam.z<1.004)cam.z=1;const X=cam.a?cam.tx:MW/2,Y=cam.a?cam.ty-40/cam.z:MH/2;cam.x=batasX(cam.x+(X-cam.x)*k);cam.y=batasY(cam.y+(Y-cam.y)*k);if(!HALUS&&!cam.a){cam.z=1;cam.x=MW/2;cam.y=MH/2}};
// wajah buram untuk hero yang bersembunyi di semak (dibuat sekali per hero supaya ringan)
const BR={},buram=(id,m)=>{if(BR[id])return BR[id];const a=document.createElement("canvas"),b=document.createElement("canvas");a.width=a.height=13;b.width=b.height=64;const u=a.getContext("2d"),v=b.getContext("2d");u.imageSmoothingQuality=v.imageSmoothingQuality="high";u.drawImage(m,0,0,13,13);v.drawImage(a,0,0,64,64);v.fillStyle="#2f7a6255";v.fillRect(0,0,64,64);return BR[id]=b};
// peta kecil saat kamera mendekat
const mini=()=>{const a=Math.min(1,(cam.z-1.15)/.4);if(a<=0)return;const F=224,FH=HDR,FW=F*2,FT=MH-FH-36,k=96/FW,SH=FT*k,x=MW-PNW-96-9,y=MH-BWH-SH-8-(cam.ik?(g.H[pdi]?.s===mySide()&&!O.tonton?92:54):0),q=(X,Y)=>[x+(X-MW/2+F)*k,y+(Y-FH)*k];c.save();c.globalAlpha=a*.94;c.fillStyle="#0b1620";c.fillRect(x-1.5,y-1.5,99,SH+3);const PT=petaM();if(PT.naturalWidth){const r=PT.naturalWidth/966,s=PT.naturalHeight/MH;c.drawImage(PT,(483-F)*r,FH*s,FW*r,FT*s,x,y,96,SH)}c.beginPath();c.rect(x,y,96,SH);c.clip();for(const t of g.T)if(t.hp>0){const[u,v]=q(...PP(t.x,t.y));c.fillStyle=HC[t.s^fl];c.fillRect(u-1.4,v-1.4,2.8,2.8)}if(g.obj){const[u,v]=q(...PP(g.obj.x,g.obj.y));el(c,"#f0d081",u,v,3)}for(const h of g.H)if(!h.dead){const[u,v]=q(...PP(h.x,h.y));if(h===g.H[pdi])el(c,"#ffe08a",u,v,4.4);el(c,h.s^fl?"#ff8b96":"#8fd4ff",u,v,2.6)}c.strokeStyle="#fff";c.lineWidth=1;const[u,v]=q(cam.x-MW/2/cam.z,cam.y-MH/2/cam.z);c.strokeRect(u,v,MW/cam.z*k,MH/cam.z*k);c.restore()};
// ---- efek: angka damage dan jurus sesuai kelas hero ----
const KC={Tank:"#9ed0ff",Fighter:"#ffb070",Assassin:"#d59bff",Marksman:"#ffe27a",Mage:"#8fb4ff",Support:"#8df0b4"};
const pasangJ=(h,i)=>{const n=HR[h.id];if(!Jurus.ada(n)?.[i])return;const t=h.tg,Z=t&&t.vx==null?PP(t.x,t.y):0,X=t?.vx??(Z?Z[0]:h.vx+20),Y=t?.vy??(Z?Z[1]:h.vy),dk=(s,r,x,y)=>g.H.filter(o=>o!==h&&o.s===s&&!o.dead&&o.vx!=null&&Math.hypot(o.vx-x,o.vy-y)<r).map(o=>[o.vx,o.vy]);
 fx.push({k:"jurus",sk:SK.fx[h.s],h:n,i,o:h,x:h.vx,y:h.vy,X,Y,a:Math.atan2(Y-h.vy,X-h.vx),j:Math.max(24,Math.hypot(X-h.vx,Y-h.vy)),L:dk(1-h.s,62,X,Y),K:dk(h.s,66,h.vx,h.vy),t:ck,l:Jurus.lama(n,i)*(spd>3?.78:1)*(SK.fx[h.s]?1.18:1)*(i<2?1-.28*ramai:1),c:KC[Sys.H[n].kls],u:"",r:Math.random()*6})};
// bunyi jurus mengikuti benda dan geraknya (data yang sama dengan gambarnya), jadi tombak, api, dan es tidak berbunyi sama
const KB={},pnX=x=>(x/MW-.5)*1.5;for(const[k,v]of Object.entries({j_api:"api roket mentari petasan lampion belerang lava cabai knalpot naga lentera",j_es:"es salju eskrim kristal prisma kaca cermin permata trisula permen meses",j_petir:"petir antena neon steker sirene lampu",
 j_air:"air ombak gelembung tetes kerang mutiara karang jamu botol kendi teko uap madu tabung mi",j_angin:"angin kipas awan baling bulu burung pita merak tirai benang surat halaman film debu pasir jampasir",j_batu:"batu marmer tanah bumi bata gapura lumpur pahat kapur",
 j_alam:"daun sulur lumut biji kelopak kembang duri rotan kayu jagung popcorn jeruk lebah rempah keripik",j_bilah:"golok pedang kerambit belati sabit kujang cakram gerigi kapak taring cakar gunting pena sekop penggaris",j_panah:"tombak panahan peluru jarum bendera",
 j_cahaya:"sinar mahkota bintang kompas timbangan palang lonceng cincin nada senar jarumjam stempel kalender giok",j_gelap:"bulan tinta yin topeng mata wayang jejak dadu",j_logam:"rantai gembok kunci baut perisai zirah cangkang sisik koin kaleng terompet jangkar"}))for(const b of v.split(" "))KB[b]=k;
const GB={kubah:"perisai",tembok:"perisai",pulih:"pulih",dash:"j_dorong",lompat:"j_dorong",terbang:"j_dorong",seruduk:"j_dorong"};let jtJ=6,tJ=0;
const bunyiJ=(h,i)=>{const J=Jurus.ada(HR[h.id])?.[i],n=performance.now(),p=pnX(h.vx),v=(spd>3?.5:spd>1?.75:1)*(cam.z>1.2?1:.85);jtJ=Math.min(6,jtJ+(n-tJ)*.008);tJ=n;
 // skill biasa dijatah sekitar 8 bunyi per detik supaya war tidak jadi bising. Ultimate selalu terdengar
 if(i<2&&jtJ<1)return;jtJ=Math.max(0,jtJ-1);const b=KB[J?.m]||"j_tumpul",a=GB[J?.k];if(i===2){Snd.play("pamungkas",{v,p});Snd.play(b,{v:v*1.1,p})}else if(a){Snd.play(a,{v,p});if(a==="j_dorong")Snd.play(b,{v:v*.6,p})}else Snd.play(b,{v:v*.9,p,r:.96+(h.id%5)*.02})};
const efek=d=>{for(const h of g.H){if(h.dead||h.vx==null||g.t<4){h._h=null;h._c=h.cast;continue}
  if(h._c!==h.cast){h._c=h.cast;if(h.cast>0){pasangJ(h,2);bunyiJ(h,2)}}
  // skill 1 dan 2 digambar saat benar-benar dipakai di simulasi
  for(const k of[0,1]){const b=k?h.b2:h.b1,n=k?"_b2":"_b1";if(h[n]===undefined)h[n]=b;if(h[n]!==b){h[n]=b;bunyiJ(h,k);if(HALUS||SK.fx[h.s])pasangJ(h,k)}}
  if(h._h!=null&&spd<4){const q=h._h-h.hp;if(q>0){h._d=(h._d||0)+q;if(q>h.max*.012){h._s=ck;if(h.tg?.role||q>h.max*.03)Snd.play("pukul",{p:pnX(h.vx),v:cam.z>1.2?1:.7,r:.93+Math.random()*.14})}}else if(-q>h.max*.1&&-q<h.max*.4)fx.push({k:"angka",x:h.vx,y:h.vy-14,t:ck,l:.9,c:"#8df0b4",s:10,n:"+"+Math.round(-q*2.3)});h._t=(h._t||0)+d;if(h._t>.42){if(h._d>16){const b=h._d>h.max*.13;fx.push({k:"angka",x:h.vx+(Math.random()-.5)*16,y:h.vy-12,t:ck,l:b?.95:.7,c:b?"#ffd76a":"#fff",s:b?12.5:8.5,n:Math.round(h._d*2.3)})}h._d=0;h._t=0}}h._h=h.hp}
 fx=fx.filter(f=>ck-f.t<f.l&&!(f.mt&&ck-f.mt>.3)).slice(-180)};
const garis=(...p)=>{c.beginPath();for(let i=0;i<p.length;i+=2)i?c.lineTo(p[i],p[i+1]):c.moveTo(p[i],p[i+1]);c.stroke()};
const JR={
mati(f,q){c.lineWidth=3*(1-q)+.4;c.beginPath();c.arc(f.x,f.y,10+q*24,0,7);c.stroke();for(let i=0;i<9;i++){const a=i*.698+.3,d=6+q*34;poly(c,f.c,f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,f.x+Math.cos(a+.16)*(d+8*(1-q)),f.y+Math.sin(a+.16)*(d+8*(1-q)),f.x+Math.cos(a-.2)*(d+4),f.y+Math.sin(a-.2)*(d+4))}}};
// jurus digambar di bawah hero, lalu ditempel lagi sangat tipis di atasnya. ramai 0..1 naik halus saat war:
// skill biasa mengecil, lebih singkat, dan meredup; pendar yang bertumpuk di satu tempat hanya dinyalakan sekali
let ramai=0;const LAP=[],ambilL=(f,sk)=>{let L=LAP.find(l=>l.sk===sk&&(!l.f||l.f._x||!fx.includes(l.f)));if(!L){const v=document.createElement("canvas");L={sk,cv:v,cx:v.getContext("2d")};LAP.push(L)}L.f=f;L.w=0;L.n=0;return L};
const jurusB=()=>{const J=fx.filter(f=>f.k==="jurus"&&ck>=f.t&&ck-f.t<f.l),n=J.length,z=c.getTransform().a;ramai+=(Math.max(0,Math.min(1,(n-2)/4))-ramai)*.08;
 // paling banyak enam skill biasa sekaligus, yang tertua menyingkir perlahan
 const B=J.filter(f=>f.i<2&&!f.mt);for(let i=0;i<B.length-6;i++)B[i].mt=ck;
 const lk=n<4?1:n<7?2:3;J.forEach((f,i)=>{const q=(ck-f.t)/f.l,u=f.i===2;if(Ciri.PB[f.sk?1:0][f.h][f.i].d&&f.o.vx!=null&&!f.o.dead){f.x=f.o.vx;f.y=f.o.vy}
  const L=f._L??=ambilL(f,f.sk?1:0);f.ram??=Ciri.PB[f.sk?1:0][f.h][f.i].d?1.12:u?1-.16*ramai:1-.32*ramai;let tp=0;for(const o of J)if(o!==f&&(o.i===2&&!u||(o.i===2)===u&&o.t>f.t)&&Math.hypot(o.X-f.X,o.Y-f.Y)<52)tp++;
  const a=Math.max(u?.8:.66,(u?1:1-.25*ramai)/(1+(u?.1:.2)*tp)),au=(tp?.12:1)*(1-.55*ramai);f._a=f._a==null?a:f._a+(a-f._a)*.14;f._u=f._u==null?au:f._u+(au-f._u)*.14;f._o=f.mt?Math.max(0,1-(ck-f.mt)/.3):1;
  if(!L.w||(L.n+i)%lk===0&&L.q!==q){L.z=z;L.mx=Math.round(620-230*ramai);L.ram=f.ram;L.q=q;Ciri.lukis(null,f,q,f.sk||0,f.sk?sprW(f.sk):null,1,L)}L.n++;
  if(f.sk&&ramai<.6)kakiSk(f,q);Ciri.tempel(c,f,q,f.sk||0,L,{a:f._a*f._o,aura:f._u,sinar:f._u*(1-ramai),kotak:1-ramai})})};
const gambarFx=dpn=>{for(const f of fx){if((f.k==="angka")!==dpn)continue;const q=(ck-f.t)/f.l;if(q<0||q>=1)continue;c.save();c.globalAlpha=Math.min(1,(1-q)*1.6);c.strokeStyle=c.fillStyle=f.c;c.lineCap="round";c.textAlign="center";c.textBaseline="middle";
  if(f.k==="angka"){c.font=`800 ${f.s*(1+.35*Math.max(0,1-q*6))}px PJ,sans-serif`;c.lineWidth=2.6;c.strokeStyle="#101c27";const y=f.y-q*17;c.strokeText(f.n,f.x,y);c.fillText(f.n,f.x,y)}else{if(f.k==="jurus"){if(f._L){c.globalAlpha=1;Ciri.tempel(c,f,q,f.sk||0,f._L,{a:f._a*f._o*Math.max(0,.42-.95*ramai),aura:0,sinar:0,kotak:0,atas:1})}}else{c.globalCompositeOperation="lighter";JR[f.k]?.(f,q);c.globalCompositeOperation="source-over"}}
  if(f.u){c.globalAlpha=Math.min(1,(1-q)*2);const k=1/Math.sqrt(cam.z),m=44*k;c.font=`700 ${10.5*k}px PJ,sans-serif`;const X=Math.max(m,Math.min(MW-m,f.x)),Y=Math.max(9,f.y-23-q*6);c.lineWidth=3*k;c.strokeStyle="#14212e";c.fillStyle=f.c;c.strokeText(f.u,X,Y);c.fillText(f.u,X,Y)}c.restore()}};
// ukuran hero di dunia: saat kamera dekat ikut membesar, tapi tidak sebesar petanya
const besar=()=>1/Math.pow(cam.z,.4);
const camp=()=>g.J.flat().filter(c=>c.hp>0&&c.up<=g.t);
// monster yang baru dikalahkan: rebah, pecah, lalu bolanya terbang ke hero yang mengambil
const lepas=[],BW=["#6fb6ff","#ffd76a","#ff6b4a","#ffd76a"];let mki=0;
const catatM=()=>{for(;mki<g.mk.length;mki++){const m=g.mk[mki],[x,y]=PP(m.x,m.y);if(spd<4||HALUS)lepas.push({...m,x,y,t:ck});if(g.H[m.h]?.s===mySide()&&!O.tonton&&m.curi){$("kpr").textContent=`${g.H[m.h].name} mencuri ${m.i%2?"monster hutan":m.i?"buff merah":"buff biru"}`;kabarK("y")}}for(let i=lepas.length;i--;)if(ck-lepas[i].t>1.5)lepas.splice(i,1)};
const gambarM=(m,kb)=>{const q=ck-m.t,[n,t]=CMP[m.i],h=g.H[m.h],w=BW[m.i];c.save();if(q<.6){const k=q/.6;c.globalAlpha=1-k;teduh(m.x,m.y,t*.42*(1-k));c.translate(m.x,m.y);c.scale(1+k*.25,1-k*.7);if(k<.35){c.shadowColor="#fff";c.shadowBlur=14}put(n,0,0,t,m.x<MW/2);c.restore();c.save();c.globalAlpha=1-k;for(let i=0;i<8;i++){const a=i*.785+m.t,d=5+k*17;el(c,w,m.x+Math.cos(a)*d,m.y-t*.4+Math.sin(a)*d*.7-k*4,1.9*(1-k)+.5)}}
 if(q>.35&&q<1.15&&h&&h.vx!=null&&!h.dead){const k=(q-.35)/.8,e=k*k*(3-2*k),X=m.x+(h.vx-m.x)*e,Y=m.y-t*.4+(h.vy-13*kb-m.y+t*.4)*e-Math.sin(k*3.14)*16;c.globalCompositeOperation="lighter";glow(c,w+"dd",X,Y,m.i%2?7:11);el(c,"#fff",X,Y,m.i%2?1.6:2.6);c.globalCompositeOperation="source-over"}
 if(q>.15){const k=(q-.15)/1.35;c.globalAlpha=Math.max(0,1-k*k);c.font=`800 ${8.5*kb}px PJ,sans-serif`;c.textAlign="center";c.lineWidth=2.4;c.strokeStyle="#101c27";c.fillStyle="#ffd76a";const T=`+${Math.round(m.g*2.3)}`;c.strokeText(T,m.x,m.y-t-4-k*10);c.fillText(T,m.x,m.y-t-4-k*10)}c.restore()};
function paint(){const k=cv.getBoundingClientRect(),lb=k.height?Math.round(MH*k.width/k.height):MW;if(lb!==MW){MW=lb;cam.x=MW/2;cam.y=MH/2;cam.z=1;PNW=$("s0").offsetWidth||PNW;g.H.forEach(h=>{h.vx=null;delete h._oaFrom});if(tmt){[tmt.x,tmt.y]=PP(tmt.b.x,tmt.b.y);tmt.y-=14}}const z=Math.min(2.25,k.width/MW*(devicePixelRatio||1)),w=Math.round(MW*z);if(cv.width!==w){cv.width=w;cv.height=Math.round(MH*z)}
 c.setTransform(z,0,0,z,0,0);c.fillStyle="#0c171a";c.fillRect(0,0,MW,MH);kamera();c.save();{const j=goy>0?goy*7:0;c.translate(MW/2+Math.sin(ck*71)*j,MH/2+Math.cos(ck*83)*j);c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y);const PT=petaM();if(PT.naturalWidth)c.drawImage(PT,MW/2-483,0,966,MH)}
 const T=performance.now()/1000,D=[],kb=besar(),wr=s=>HC[s^fl],tm=s=>s^fl?"tm":"tb",nm=s=>s^fl?"nm":"nb";
 Sim.SMK.forEach((b,i)=>{if((g.cek[0][i]||0)<=g.t)return;const[x,y]=PP(b[0],b[1]);c.strokeStyle="#c9ffe0b0";c.lineWidth=1.2;c.beginPath();c.ellipse(x,y,13,6.5,0,0,7);c.stroke()});
 catatM();for(const o of camp()){const[x,y]=PP(o.x,o.y),[m,t0]=CMP[o.i],ht=g.t-(o.hit??-9)<.6,t=t0*Math.min(1,.3+(g.t-o.up)*.6);D.push([y,()=>{teduh(x,y,t*.42);if(!(o.i%2)){c.strokeStyle=BW[o.i]+"aa";c.lineWidth=1.3;c.beginPath();c.ellipse(x,y,t*.55,t*.23,0,0,7);c.stroke()}put(m,x+(ht&&HALUS?Math.sin(T*34)*1.1:0),y-(HALUS?Math.abs(Math.sin(T*2+o.i))*.5:0),t,x<MW/2);if(o.hp<o.max-1)bar(x,y-t-3,20,o.hp/o.max,BW[o.i],2.4)}])}
 for(const m of lepas)D.push([m.y+1,()=>gambarM(m,kb)]);
 for(const t of g.T){const[x,y]=PP(t.x,t.y),v=x>MW/2;if(t.hp<=0&&!(tmt&&t===tmt.b&&tmt.t<LEDAK)){D.push([y-6,()=>put(tm(t.s)+3,x,y+3,t.base?38:18)]);continue}
  D.push([y,()=>{const h=t.base?48:29;teduh(x,y,t.base?20:8.5);if(t.base&&g.t-(t.kena??-9)<2){const q=(T*1.3)%1;c.strokeStyle="#ff8b6b";c.globalAlpha=1-q;c.lineWidth=2.4;c.beginPath();c.ellipse(x,y-6,22+q*18,12+q*10,0,0,7);c.stroke();c.globalAlpha=1}
   put(tm(t.s)+(t.base?4:t.hp<t.max*.5?2:1),x,y+(t.base?8:2),h);if(t.hp<t.max)bar(x,y-h+(t.base?6:-2),t.base?40:18,t.hp/t.max,t.base&&t.hp<t.max*.45?"#ffb36b":wr(t.s),t.base?4:2.5)}])}
 for(const m of g.W){if(m.x==null)continue;const f=m.s?-1:1;if(m.lord){const[x,y]=PP(m.x,m.y),a=PP(...Sim.pos(m.l,m.t+f*.02));D.push([y,()=>{teduh(x,y,13);c.strokeStyle=wr(m.s);c.lineWidth=1.8;c.beginPath();c.ellipse(x,y,15,6.6,0,0,7);c.stroke();put("lord",x,y+1+(HALUS?Math.sin(T*5)*.6:0),40,a[0]<x);bar(x,y-44,30,m.hp/m.max,wr(m.s),3.5)}]);continue}
  for(let i=0;i<3;i++){const[x,y]=PP(...Sim.pos(m.l,Math.max(0,Math.min(1,m.t-f*.017*(i-.5))))),a=PP(...Sim.pos(m.l,m.t+f*.03)),n=(i>1?3:1)+(((T*3.4+i*.4+m.l)|0)&1);D.push([y,()=>{teduh(x,y,4.6,.36);put(nm(m.s)+n,x,y+.8-(HALUS?Math.abs(Math.sin(T*8+i*2))*.9:0),15,a[0]<x-1)}])}}
 if(g.obj){const[x,y]=PP(g.obj.x,g.obj.y),L=g.obj.lord,h=L?46:38;D.push([y,()=>{teduh(x,y,L?17:19);put(L?"lord":"kura",x,y+3+(HALUS?Math.sin(T*2.4)*.5:0),h,x>MW/2);bar(x,y-h-2,36,g.obj.hp/g.obj.max,"#f0d081",3.5)}])}
 // jarak tampilan antar hero supaya wajah tidak bertumpuk
 const R=13*kb,A=g.H.filter(h=>!h.dead).map(h=>{const[x,y]=PP(h.x,h.y);return{h,x,y}});for(let q=0;q<5;q++)for(let i=0;i<A.length;i++)for(let j=0;j<i;j++){const a=A[i],b=A[j],dx=a.x-b.x||.1,dy=(a.y-b.y||.1)*1.12,d=Math.hypot(dx,dy),J=R*2+3;if(d<J){const af=g.recallRules===2&&a.h.rec>0,bf=g.recallRules===2&&b.h.rec>0;if(af&&bf)continue;const m=(J-d)/(af||bf?1:2)/d;if(!af){a.x+=dx*m;a.y+=dy*m}if(!bf){b.x-=dx*m;b.y-=dy*m}}}
 // markas yang sedang jebol tetap terlihat: hero digeser keluar darinya
 for(const t of g.T)if(t.base&&(tmt?t===tmt.b:t.hp<t.max*.6&&g.t-(t.kena??-9)<3)){const[X,Y]=PP(t.x,t.y),sx=X<MW/2?1:-1,sy=Y<MH/2?1:-1,N=A.filter(a=>!(g.recallRules===2&&a.h.rec>0)&&Math.hypot(a.x-X,a.y-Y)<48).sort((a,b)=>Math.atan2((a.y-Y)*sy,(a.x-X)*sx)-Math.atan2((b.y-Y)*sy,(b.x-X)*sx));N.forEach((a,i)=>{const n=N.length,w=n<2?.6:-.35+i*(2/(n-1)),r=n>6?(i%2?62:38):46;a.x=X+Math.cos(w)*r*sx;a.y=Y+Math.sin(w)*r*sy*.8+6})}
 for(const a of A){
  if(g.recallRules===2&&(a.h.rec>0||g.t-(a.h.recallCompletedAt??-99)<.35)){a.h.vx=a.x;a.h.vy=a.y}
  else if(remoteGame&&!remoteGame.cfg.replay&&Array.isArray(a.h._oaFrom)&&a.h.vx!=null){
   const elapsed=performance.now()-remoteGame.motionAt;
   a.h.vx=NetworkState.blend(a.h._oaFrom[0],a.x,elapsed,2200);
   a.h.vy=NetworkState.blend(a.h._oaFrom[1],a.y,elapsed,2200);
  }else{const p=a.h.vx==null||Math.hypot(a.h.vx-a.x,a.h.vy-a.y)>60;a.h.vx=p?a.x:a.h.vx+(a.x-a.h.vx)*.22;a.h.vy=p?a.y:a.h.vy+(a.y-a.h.vy)*.22;}
  a.h.vx=Math.min(MW-PNW-11,Math.max(PNW+11,a.h.vx));a.h.vy=Math.min(MH-BWH-2,Math.max(HDR+27,a.h.vy))
 }
 for(const h of g.H){if(h._md!==undefined&&!h._md&&h.dead&&h.vx!=null)mati.push({h,x:h.vx,y:h.vy,t:ck});h._md=!!h.dead}
 for(let i=mati.length;i--;)if(ck-mati[i].t>1.1)mati.splice(i,1);
 // hero: wajah bulat berdiri di atas tanah. gg abu-abu saat gugur
 const token=(h,x,y,gg)=>{if(!gg&&SK.fx[h.s]){const wr=capS(SK.fx[h.s]);const kb_=ck-(h._kl??-9);if(kb_<1.2)spr(7,x,y-R*1.6-kb_*12,R*3*(.8+kb_*.4),(1.2-kb_)*1.5,0,0,wr);}if(!gg&&SK.rc[h.s]>=0){if(h._rc>.9&&!h.rec&&(g.recallRules!==2||g.t-(h.recallCompletedAt??-99)<1))h._rk=ck;h._rc=h.rec/Sim.TL.recall;if(ck-(h._rk??-9)<.9)Ajian.tiba(c,HR[h.id],x,y,R,(ck-h._rk)/.9,null,SK.rc[h.s],SK.fx[h.s]);if(h.rec>0)Ajian.recall(c,HR[h.id],SK.rc[h.s],x,y,R,Math.min(1,h._rc),T,0,sprR(SK.rc[h.s],SK.fx[h.s]),SK.fx[h.s])}const r=R,w=h.s^fl?"#ff5466":"#4faaff",Y=y-r*1.14,sm=!gg&&h.bl>.02?h.bl:0,al=gg?1-gg:1-.45*sm;c.globalAlpha=al;teduh(x,y+r*.06,r*.92,.5);c.strokeStyle=w;c.lineWidth=1.5*kb;c.beginPath();c.ellipse(x,y+r*.04,r*.86,r*.34,0,0,7);c.stroke();if(!gg)[[h.bm,"#ff6b4a",0],[h.bb,"#6fb6ff",3.14]].forEach(([u,z,o])=>{if(u<=g.t)return;for(let i=0;i<3;i++){const a=T*2.6+o+i*.34;glow(c,z+["ff","aa","66"][i],x+Math.cos(a)*r*1.05,y+Math.sin(a)*r*.44,5*kb)}});
  poly(c,w,x-r*.36,Y+r*.98,x+r*.36,Y+r*.98,x,Y+r*1.36);if(h===g.H[pdi]&&!gg){c.strokeStyle="#ffe08a";c.lineWidth=2*kb;c.beginPath();c.arc(x,Y,r+4.6*kb,0,7);c.stroke()}
  el(c,"#081c2b",x,Y,r+2.6*kb);el(c,w,x,Y,r+1.7*kb);if(h.rec>0&&!gg){c.strokeStyle="#fff";c.lineWidth=2.4*kb;c.beginPath();c.arc(x,Y,r+4*kb,-1.57,-1.57+h.rec/Sim.TL.recall*6.28);c.stroke()}
  c.save();c.beginPath();c.arc(x,Y,r,0,7);c.clip();const m=IM[h.id];if(m?.complete&&m.naturalWidth)c.drawImage(sm>.5?buram(h.id,m):m,x-r,Y-r,r*2,r*2);else{c.fillStyle=gr(c,x-r,Y-r,x+r,Y+r,RC[role(h.id)],"#3d465f");c.fillRect(x-r,Y-r,r*2,r*2)}if(gg){c.fillStyle="#1c242ccc";c.fillRect(x-r,Y-r,r*2,r*2)}else if(HALUS&&ck-(h._s??-9)<.13){c.fillStyle="#ff3b3b55";c.fillRect(x-r,Y-r,r*2,r*2)}c.restore();
  if(gg){c.strokeStyle="#ff6b78";c.lineWidth=2.4*kb;c.lineCap="round";garis(x-r*.4,Y-r*.4,x+r*.4,Y+r*.4);garis(x+r*.4,Y-r*.4,x-r*.4,Y+r*.4);c.globalAlpha=1;return}
  KP.push([h,x,Y,r,w,al]);c.globalAlpha=1;if(h.rec>0&&SK.rc[h.s]>=0)Ajian.recall(c,HR[h.id],SK.rc[h.s],x,y,R,Math.min(1,h.rec/Sim.TL.recall),T,1,sprR(SK.rc[h.s],SK.fx[h.s]),SK.fx[h.s])},KP=[],kepala=([h,x,Y,r,w,al])=>{c.globalAlpha=al;bar(x,Y-r-6.4*kb,24*kb,h.hp/h.max,h.hp<h.max*.35?"#f0d081":"#86d6a4",3*kb);const v=4.7*kb,lx=x+r*.76,ly=Y+r*.7;el(c,w,lx,ly,v+.8*kb);el(c,"#081824",lx,ly,v);c.fillStyle="#fff";c.font=`800 ${6.6*kb}px PJ,sans-serif`;c.textAlign="center";c.textBaseline="middle";c.fillText(h.lv,lx,ly+.3*kb);c.globalAlpha=1};
 for(const{h}of A){{const di=h.sm>=0&&!h.tg?.role;h.bl=(h.bl||0)+((di?1:0)-(h.bl||0))*.14}let x=h.vx,y=h.vy;
  if(HALUS&&!pause){if(tmt&&tmt.t>LEDAK&&h.s===tmt.s)y-=Math.abs(Math.sin(tmt.t*7+h.i*.9))*7;else if(h.tg&&h.role!=="Mid"&&h.role!=="Gold"){const Z=h.tg.vx==null?PP(h.tg.x,h.tg.y):[h.tg.vx,h.tg.vy],a=(T*1.6+h.i*.23+h.s*.1)%1,q=a<.3?Math.sin(a/.3*3.14)*4.5*kb:0,u=Math.atan2(Z[1]-y,Z[0]-x);x+=Math.cos(u)*q;y+=Math.sin(u)*q}if(ck-(h._s??-9)<.13)x+=Math.sin(T*90)*.8}
  D.push([y+4,()=>token(h,x,y,0)])}
 for(const m of mati)D.push([m.y+4,()=>token(m.h,m.x,m.y,Math.min(.99,(ck-m.t)/1.1))]);
 jurusB();D.sort((a,b)=>a[0]-b[0]).forEach(d=>d[1]());
 const tg=R*1.14;c.save();c.translate(0,-tg);c.globalCompositeOperation="lighter";
 for(const t of g.T)if(t.hit&&t.hp>0&&t.hit.vx){const[x,y]=PP(t.x,t.y);if(t.hit.role&&!(ck-(t._b??-9)<1&&ck>=t._b)){t._b=ck;Snd.play("menara",{p:pnX(x),v:spd>1?.6:1})}c.strokeStyle=TC[t.s^fl][1];c.lineWidth=2.5;c.beginPath();c.moveTo(x,y-(t.base?28:22)+tg);c.lineTo(t.hit.vx,t.hit.vy);c.stroke();glow(c,TC[t.s^fl][1]+"cc",t.hit.vx,t.hit.vy,12)}
 for(const h of g.H){if(h.dead||!h.tg||h.vx==null)continue;const Z=h.tg.vx==null?PP(h.tg.x,h.tg.y):0,x=h.vx,y=h.vy,X=Z?Z[0]:h.tg.vx,Y=Z?Z[1]:h.tg.vy,a=(T*1.6+h.i*.23+h.s*.1)%1,far=h.role==="Mid"||h.role==="Gold",sk=SK.fx[h.s],tm=sk&&KTE.tema(sk),col=sk?tm.serang:(["#ff9a4d","#7dffb0","#c58bff","#ffe27a","#8fd0ff"])[h.i];
  if(far){const u=x+(X-x)*a,v=y+(Y-y)*a;if(sk){const G=c.createLinearGradient(x+(X-x)*Math.max(0,a-.25),y+(Y-y)*Math.max(0,a-.25),u,v);tm.warna.forEach((w,i)=>G.addColorStop(i/2,w));c.strokeStyle=G}else c.strokeStyle=col;c.lineWidth=2.4*kb;c.beginPath();c.moveTo(x+(X-x)*Math.max(0,a-.25),y+(Y-y)*Math.max(0,a-.25));c.lineTo(u,v);c.stroke();glow(c,col+"ee",u,v,7*kb)}
  else{const q=Math.atan2(Y-y,X-x),u=x+Math.cos(q)*R*1.25,v=y+Math.sin(q)*R*1.25;c.strokeStyle=col;c.globalAlpha=1-a;c.lineWidth=(3.5*(1-a)+.5)*kb;c.beginPath();c.arc(u,v,10*kb,q-1.5+a*2,q+a*2.4);c.stroke();c.globalAlpha=1}
  if(h.tg.role&&a>.8)glow(c,col+"aa",X,Y,16*kb)}
 c.globalCompositeOperation="source-over";
 for(const h of g.H)if(!h.dead&&h.vx!=null&&(h.stun>0||h.sh>0)){if(!(h.stun>0)&&SK.fx[h.s]){spr(4,h.vx,h.vy-2,R*3.5,.85,0,0,capS(SK.fx[h.s]));continue}c.strokeStyle=h.stun>0?"#ffe27a":"#bfe6ff";c.lineWidth=1.8*kb;c.setLineDash(h.stun>0?[3,4]:[]);c.beginPath();c.arc(h.vx,h.vy,R+4.4*kb,0,7);c.stroke();c.setLineDash([])}
 gambarFx(false);KP.forEach(kepala);gambarFx(true);c.restore();if(tmt)gambarTamat();c.restore();if(!tmt)mini()}
const mm=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,"0")}`,kd=n=>(n/1000).toFixed(1)+"k",kk=n=>kd(n*2.3);let hk="";
let wp=.5,panas=0;function hud(){detail();isT();for(;seen<g.ev.length;seen++){const e=g.ev[seen];if(e.ai||seen<=g.ev.length-4)continue;if(e.kn==="lord"||e.kn==="turtle"){Snd.play("obj")}else if(/TURRET|BASE/.test(e.txt)){Snd.play("runtuh",{v:.7})}else{Snd.play(e.big&&!e.kn?"obj":"kill");}}
 const PW=g.H.filter(h=>!h.dead&&h.tg?.role).length;panas+=((PW>=6?1:PW>=4?.8:PW>=2?.3:0)-panas)*(PW>=4?.5:.12);wp=Math.max(.03,Math.min(.97,Sys.live(g,ev.x)));papan(wp,Sim.total(g,0),Sim.total(g,1),s=>g.T.filter(t=>t.s!==s&&t.down&&!t.base).length);
 for(const s of[0,1]){const e=$("s"+(s^fl));if(e.dataset.k!==g.key){e.dataset.k=g.key;e.innerHTML=g.H.filter(h=>h.s===s).map(h=>`<div class="plr" data-i="${h.s*5+h.i}" role="button" tabindex="0" aria-label="${h.name}, ${h.hero}. Ikuti pemain ini"><div class="plf">${pic(h.id)}<em></em></div><div class="pln1"><b>${h.name}</b><small>${h.hero}</small></div><div class="plk"><b></b><small>KDA</small></div><div class="plg"><b></b><small>Gold</small></div><div class="plh"><i style="background:${HC[s^fl]}"></i></div></div>`).join("")}
  g.H.filter(h=>h.s===s).forEach((h,i)=>{const p=e.children[i];p.classList.toggle("dd",!!h.dead);const Q=q=>p.querySelector(q),ul=Q("em");Q(".pln1 small").textContent=h.role;Q(".plk b").textContent=`${h.k}/${h.d}/${h.a}`;Q(".plg b").textContent=kk(h.gold);Q(".plh i").style.width=h.hp/h.max*100+"%";ul.textContent=h.dead?Math.ceil(h.dead):h.lv;ul.className=h.dead?"x":""})}
 // call: muncul di samping foto pemain yang bicara, dengan arti kecil kalau bahasanya bukan Indonesia
 const CL=Call.langkah(g,ck);for(const s of[0,1]){const c=CL[s],e=$("s"+(s^fl)),lama=e.querySelector(".cl2"),kc=c?c.i+c.k:"";if((lama?.dataset.k||"")===kc)continue;lama?.remove();if(!c)continue;const[t,a]=Call.teks(c.k,O.ng?.[s]||"ID"),d=document.createElement("div");d.className="cl2";d.dataset.k=kc;d.innerHTML=`<span dir="auto">${t}</span>${a?`<small>${a}</small>`:""}`;e.querySelector(`.plr[data-i="${c.i}"]`)?.append(d)}
 $("fd").innerHTML=g.ev.filter(e=>!e.big&&g.t-e.t<5*spd&&(e.kn==null||e.teks)).slice(-1).map(e=>`<span style="background:${KL(e.s)}">${e.txt}</span>`).join("");
 const B=g.ev.filter(e=>e.big&&!e.kn).at(-1),on=B&&g.t-B.t<3.2*spd;$("bg").classList.toggle("on",!!on);if(on){$("bg").textContent=B.txt;$("bg").style.background=B.s<0?"linear-gradient(90deg,transparent,#262d42e0 25% 75%,transparent)":`linear-gradient(90deg,transparent,${KL(B.s)}ee 25% 75%,transparent)`}}
const fase=()=>{if(man||!O.gaya||!g)return;const n=O.gaya(pk)[g.t<300?0:g.t<600?1:2];if(n!==tac||g.tac[0]!==n){tac=n;g.tac[0]=n;ctl()}};
// ketuk baris pemain: level, barang, dan ketepatan skill
const detail=()=>{const e=$("pdt"),h=pdi<0||kq?null:g.H[pdi];e.hidden=!h;$("live").classList.toggle("ikut",!!h);document.querySelectorAll("#live .plr").forEach(p=>p.setAttribute("aria-pressed",+p.dataset.i===pdi));if(!h)return;const mk=h.s===mySide()&&!O.tonton,or=h.or&&h.or.u>g.t?h.or:null,H=`<div class="hh"><div class="pds"><b>${h.name}, ${h.hero}</b><small>${h.role}${h.dead?", gugur":h.sm>=0?", di semak":""}${h.bm>g.t?", buff merah":""}${h.bb>g.t?", buff biru":""}</small></div><span>Level ${h.lv}</span><button data-tp aria-label="Tutup">${I("M6 6l12 12M18 6 6 18")}</button></div>${mk?`<div class="prt">${PRL[h.i].map(k=>`<button data-sr="${k}" aria-pressed="${or?.k===k}">${h.i===1&&k==="farm"?"Farm hutan":PRN[k]}</button>`).join("")}</div>`:""}`;if(e._h!==H){e._h=H;e.innerHTML=H}};
const ikuti=i=>{pdi=pdi===i?-1:i;Snd.play("click");detail();if(pause)paint()};
$("live").addEventListener("click",e=>{const p=e.target.closest(".plr");if(e.target.closest("[data-tp]"))ikuti(pdi);else if(p)ikuti(+p.dataset.i)});
$("live").addEventListener("keydown",e=>{const p=e.target.closest(".plr");if(p&&(e.key==="Enter"||e.key===" ")){e.preventDefault();ikuti(+p.dataset.i)}});
// ketuk hero di peta: ikuti. Ketuk tempat kosong: kembali ke peta penuh
cv.addEventListener("click",e=>{if(!g||kq)return;const b=cv.getBoundingClientRect(),X=((e.clientX-b.left)/b.width*MW-MW/2)/cam.z+cam.x,Y=((e.clientY-b.top)/b.height*MH-MH/2)/cam.z+cam.y+14*besar();let q=-1,m=Math.max(17,28/cam.z);g.H.forEach((h,i)=>{if(h.dead||h.vx==null)return;const d=Math.hypot(h.vx-X,h.vy-Y);if(d<m){m=d;q=i}});if(q>=0){if(q!==pdi)ikuti(q)}else if(pdi>=0)ikuti(pdi)});
// menonton laga tim lain: berhenti kapan saja, sisa seri diselesaikan simulasi
const keluar=()=>{const p=ev?.p??.5;while(Math.max(...score)<O.need)score[Math.random()<p?0:1]++;show("off");const z=[...score];score=[0,0];used=[];rp=[];hist=[];O.end(z[0]>z[1],z,[],[])};
const isT=()=>{const e=$("kis"),d=g.od[mySide()];if(!e)return;const t=d?`${d.k==="pencar"?"Pencar":PIL[d.k][0]}|${Math.max(0,Math.ceil(d.u-g.t))}`:"Instruksi|";if(e._t!==t){e._t=t;const[n,k]=t.split("|");e.innerHTML=`<em>${n}</em>${k?`<i>${k}</i>`:""}`}e.parentNode.classList.toggle("on",d?.oleh==="kamu");e.parentNode.classList.toggle("ada",!!d)};
const ctl=()=>{if(remoteGame){$("tc").innerHTML=O.tonton?"":`<button data-kb="1" class="kbt"><span id="kis">Instruksi</span></button><div class="sg">${["Aman","Tekan","Objektif"].map((v,i)=>`<button data-t="${i}" aria-pressed="${g.tac[mySide()]===i}"${remoteGame.cfg.pending?" disabled":""}>${v}</button>`).join("")}</div>`;$("sp").innerHTML=`<span role="status">${remoteGame.cfg.replay?"REPLAY":remoteGame.cfg.notice?hudEsc(remoteGame.cfg.notice):remoteGame.cfg.pending?"Mengirim instruksi…":"ONLINE · Sinkron server"}</span><button data-q="1">Kembali</button>`;return}$("tc").innerHTML=O.tonton?[0,1].map(k=>`<button disabled class="rnt">${TN[k^fl]}<small>${["Main aman","Menekan","Objektif"][g.tac[k^fl]]}</small></button>`).join("")+`<button data-q="1">Berhenti</button>`:`<button data-kb="1" class="kbt" aria-expanded="${!$("kin").hidden}">${I("M5 21V4M5 4h11l-2 4 2 4H5")}<span id="kis">Instruksi</span></button><div class="sg" role="group" aria-label="Gaya main">${[...O.gaya?[[-1,"Auto"]]:[],[0,"Aman"],[1,"Tekan"],[2,"Objektif"]].map(([i,v])=>`<button data-t="${i}" class="${O.gaya&&!man&&i===tac?"ef":""}" aria-pressed="${O.gaya&&!man?i<0:tac===i}">${v}</button>`).join("")}</div>`;$("sp").innerHTML=`<div class="sg" role="group" aria-label="Kecepatan"><button data-p="1" class="jd" aria-pressed="${pause}" aria-label="${pause?"Lanjut":"Jeda"}">${I(pause?"M7 4l13 8-13 8z":"M7 4v16M17 4v16")}</button>${[1,2,4].map(v=>`<button data-s="${v}" aria-pressed="${spd===v}">${v}×</button>`).join("")}</div><button data-x="1" class="lwt">Lewati</button>`};
$("live").addEventListener("click",e=>{if(tmt){if(tmt.t>TAMPIL+.5)selesai();return}const d=e.target.closest("button")?.dataset;if(!d)return;if(remoteGame){const r=remoteGame;if(d.q)return r.cfg.back?.();if(d.kb&&!O.tonton)return baki($("kin").hidden);if(d.sr&&pdi>=0&&g.H[pdi]?.s===r.side&&!r.cfg.pending){Snd.play("pick");return r.cfg.command?.("player:"+g.H[pdi].i+":"+d.sr)}if(d.t!==undefined&&!O.tonton&&!r.cfg.pending){Snd.play("click");return r.cfg.command?.("tactic:"+d.t)}return}if(d.q)return keluar();if(d.x){g.tanya=0;kpz(null);while(g.over<0){Sim.step(g,.1);fase()}seen=ks=g.ev.length;hud();tamat(1);return}if(d.kb){if(!kq)baki($("kin").hidden);return}if(d.sr){const i=pdi,k=d.sr,r=Sim.suruh(g,i,k);Snd.play("pick");Call.jawab(g,i,r===2?"bentar":"siap",ck);detail();return}if(d.s)spd=+d.s;else if(d.p)pause=!pause;else if(d.n){man=false;fase()}else if(d.t){if(+d.t<0){man=false;fase()}else{man=true;tac=+d.t;g.tac[0]=tac}}ctl()});
// ---- momen keputusan: pertandingan melambat, manager memilih, kalau diam coach yang memutuskan ----
const JD={obj:()=>g.obj?.lord?"Lord muncul":"Turtle muncul",unggul:()=>"Menang jumlah orang",kritis:()=>"Tim terdesak",lordk:()=>"Lord ada di pihakmu",akhir:()=>"Late game, momen penentu"},
PIL={rebut:["Rebut","Semua kumpul di objektif"],tukar:["Tukar turret","Lepas objektif, serang turret"],aman:["Main aman","Mundur, jaga area sendiri"],push:["Hancurkan turret","Serang selagi unggul orang"],objektif:["Ambil objektif","Rotasi bareng ke objektif"],farm:["Kumpulkan gold","Tidak ambil risiko"],tahan:["Tahan turret","Yang masih hidup jaga turret"],curi:["Curi objektif","Jungler dan roamer nekat"],lepas:["Lepas turret","Tunggu teman hidup lagi"],ikut:["Ikuti Lord","Serbu bersama Lord"],pisah:["Split push","EXP menekan sisi lain"],sabar:["Main sabar","Hindari war, tunggu item"],war:["Cari war","Gas berlima sekarang"]};
Object.assign(PIL,{kumpul:["Kumpul","Dorong berlima, gold turun","M12 5v5M12 14v5M5 12h5M14 12h5M12 12h.01"],pencar:["Berpencar","Gold naik, lemah kalau diserang","M9 9 4 4M4 8V4h4M15 9l5-5M16 4h4v4M9 15l-5 5M4 16v4h4M15 15l5 5M20 16v4h-4"],culik:["Culik","Buru lawan yang sendirian","M12 3v4M12 17v4M3 12h4M17 12h4M12 8a4 4 0 1 0 .01 0"],hutan:["Curi hutan","Ambil monster lawan","M12 3l5 7h-3l4 6H6l4-6H7zM12 16v5"],visi:["Buka map","Cek semak, siap objektif","M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 9a3 3 0 1 0 .01 0"],tahan2:["Bertahan","Kuat di dekat turret","M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"],split:["Split push","EXP serang sisi lain","M12 21v-8M12 13 6 7M6 11V7h4M12 13l6-6M14 7h4v4"],serbu:["Serbu","Serang penuh, berisiko","M5 19 19 5M14 5h5v5M5 5l5 5M14 14l5 5"]});
// perintah khusus pemain, sesuai role
const PRN={farm:"Fokus farm",split:"Split push",ikut:"Ikut tim",aman:"Main aman",gank:"Cari gank",hutan:"Curi hutan",visi:"Buka map",temani:"Temani Gold"},PRL=[["farm","split","ikut","aman"],["farm","gank","hutan","ikut"],["farm","gank","ikut","aman"],["farm","ikut","split","aman"],["temani","visi","gank","ikut"]];
// ringkasan keadaan supaya manager bisa memilih instruksi yang cocok
const keadaan=()=>{const x=Sim.ciri(g,mySide()),L=[],n=Math.ceil(g.nextObj-g.t),ob=g.t>=475||g.nextObj>=475?"Lord":"Turtle";if(g.obj)L.push(`${g.obj.lord?"Lord":"Turtle"} sedang ada`);else if(n<45)L.push(`${ob} ${n} detik lagi`);if(x.dn>0)L.push(`unggul ${x.dn} orang`);else if(x.dn<0)L.push(`kalah ${-x.dn} orang`);if(x.iso)L.push("ada lawan sendirian");if(x.lw)L.push("Lord kita jalan");if(x.ll)L.push("Lord lawan datang");if(x.eg>.4)L.push("lawan dekat turret");if(x.ej)L.push("jungler lawan gugur");if(!L.length)L.push(x.r>.25?"tim lebih kuat":x.r<-.25?"lawan lebih kuat":"keadaan tenang");const t=L.slice(0,3).join(", ");return t[0].toUpperCase()+t.slice(1)};
let sro="";const baki=v=>{const e=$("kin");if(!v){e.hidden=true;return ctl()}sro=remoteGame?"":Sim.saranO(g,0);const d=g.od[mySide()];e.hidden=false;e.innerHTML=`<div class="kph"><b>Instruksi tim</b><span>${keadaan()}</span><button data-kt aria-label="Tutup">${I("M6 6l12 12M18 6 6 18")}</button></div><div class="kig">${Object.keys(Sim.PRT).map(k=>`<button data-ki="${k}" aria-pressed="${d?.k===k&&d.oleh==="kamu"}">${I(PIL[k][2])}<b>${PIL[k][0]}</b><small>${PIL[k][1]}</small>${k===sro?"<em>Saran coach</em>":""}</button>`).join("")}</div>`;ctl()};
const hasilT=h=>{const b=h.b,L=[];if(!b)return"";if(b.k>0)L.push(`${b.k} kill`);if(b.t>0)L.push(`${b.t} turret`);if(b.o>0)L.push("objektif didapat");if(b.m>3)L.push(`${b.m} monster`);if(b.d>0)L.push(`${b.d} gugur`);if(b.l>0)L.push(`kehilangan ${b.l} turret`);if(L.length<3&&Math.abs(b.g)>250)L.push(`gold ${b.g>0?"+":"-"}${kk(Math.abs(b.g))}`);return L.slice(0,3).join(", ")};
let kq=null,nk=0;const LMK=8;
const kpz=m=>{let e=$("kpz");if(!m){kq=null;e.hidden=true;return}const z=(100-g.ct[0])/100,sr=[...m.o].map(o=>[o.f+(Math.random()-.5)*1.5*z,o.k]).sort((a,b)=>b[0]-a[0])[0][1],hd=s=>g.H.filter(h=>h.s===s&&h.dead<=0).length,ul=g.H.filter(h=>h.s===0&&h.dead<=0&&h.cd<=0).length;kq={m,sr,l:LMK};e.hidden=false;e.innerHTML=`<div class="kph"><b>${JD[m.id]()}</b><span>${hd(0)} lawan ${hd(1)} hidup, ${ul} ultimate siap</span></div><div class="kpo">${m.o.map(o=>`<button data-k="${o.k}"><b>${PIL[o.k][0]}</b><small>${PIL[o.k][1]}</small>${o.k===sr?"<em>Saran coach</em>":""}</button>`).join("")}</div><i id="kpt"></i>`;Snd.play("putus")};
const pilih=(k,diam)=>{if(!kq||!g.mo[0])return kpz(null);Sim.putus(g,0,k);if(diam)g.dk[0].oleh="coach";$("kpr").textContent=`${diam?"Coach memilih":"Perintah"}: ${PIL[k][0]}`;kabarK("");kpz(null);Snd.play("pick")};
let kpw=0;const kabarK=c=>{const e=$("kpr");e.className="on "+c;kpw=2.6};
const momenUI=d=>{const m=g.mo[0];if(m&&(!kq||kq.m!==m)){$("kin").hidden=true;kpz(m)}else if(!m&&kq)kpz(null);if(kq){kq.l-=d;$("kpt").style.transform=`scaleX(${Math.max(0,kq.l/LMK)})`;if(kq.l<=0)pilih(kq.sr,1)}
  if(kpw>0&&(kpw-=d)<=0)$("kpr").className="";for(;nk<g.hs[0].length;nk++){const h=g.hs[0][nk];if(h.oleh!=="kamu")continue;if(h.prt){const z=hasilT(h);$("kpr").textContent=`${PIL[h.k][0]} ${h.ok>0?"berhasil":h.ok<0?"tidak berhasil":"selesai"}${z?`: ${z}`:""}`;kabarK(h.ok>0?"y":h.ok<0?"x":"");if(h.ok)Snd.play(h.ok>0?"coin":"click");kpw=3.4;continue}$("kpr").textContent=h.ok>0?`${PIL[h.k][0]} berhasil`:h.ok<0?`${PIL[h.k][0]} malah merugikan`:`${PIL[h.k][0]}, hasilnya seimbang`;kabarK(h.ok>0?"y":h.ok<0?"x":"")}};
$("kin").addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("button");if(!b)return;if(remoteGame){if(b.dataset.ki&&!remoteGame.cfg.pending){Snd.play("pick");remoteGame.cfg.command?.("team:"+b.dataset.ki)}baki(0);return}if(b.dataset.ki){const k=b.dataset.ki;Sim.perintah(g,0,k,"kamu");Snd.play("pick");$("kpr").textContent=`Instruksi: ${PIL[k][0]}`;kabarK("");const L=[4,1,2,0,3].map(i=>g.H[i]).filter(h=>!h.dead);if(L[0])Call.jawab(g,L[0].i,["kumpul","pencar","culik"].includes(k)?k:"siap",ck)}baki(0)});
$("kpz").addEventListener("click",e=>{const k=e.target.closest("button")?.dataset.k;if(k){e.stopPropagation();if(remoteGame){remoteGame.cfg.command?.("decision:"+k);kpz(null)}else pilih(k)}});
const show=p=>{phase=p;for(const i of["draft","live","end"])$(i).hidden=i!==p;$("mg").hidden=p!=="off"};
function play(sv){const id=[lineup(0),lineup(1)].map(l=>l.map(x=>x.h)),T=[ev.a.U,ev.b.U].map((u,k)=>u.map((x,i)=>({...x,id:id[k][i]})));used.push([0,1].map(k=>id[k].map(nm)));const seed=sv?.seed??(Math.random()*1e9|0),ot=sv?.ot??(O.T[1].coach&&Math.random()<O.T[1].coach.tak/200?2:Math.floor(Math.random()*3));keep({seed,ot,used:used.slice(0,-1)});acc=0;seen=0;ks=0;pdi=-1;Kill.reset();Call.reset();tmt=null;$("tmt").hidden=true;$("live").classList.remove("tmt");Snd.play("start");g=Sim.create(T,seed);g.key=String(Math.random());if(O.tonton)tac=Math.floor(Math.random()*3);g.tac=[tac,ot];g.tanya=O.tonton?0:1;g.ct=[O.T[0].coach?.tak??45,O.T[1].coach?.tak??45];kpz(null);$("kin").hidden=true;fx=[];mati.length=lepas.length=0;mki=0;cam={x:MW/2,y:MH/2,z:1,on:0,off:0};nk=0;if(stx){g.pl=[pk,stx.kb];g.ev.push({t:0,s:-1,txt:`${O.nmT(pk)} lawan ${O.nmT(stx.kb)}`.toUpperCase(),big:1})}man=!stx;fase();pause=false;ctl();show("live");hud();paint()}
const why=()=>{const w=g.over,sg=w?-1:1,f=Object.entries(ev.pts).map(([k,v])=>[Sys.NM[k],v*sg]).sort((a,b)=>b[1]-a[1]).filter(x=>x[1]>=1.5).slice(0,2).map(x=>x[0].toLowerCase()),o=[];if(g.lord[w]>g.lord[1-w])o.push(`${g.lord[w]} Lord`);if(g.turtle[w]>g.turtle[1-w])o.push(`${g.turtle[w]} Turtle`);if(g.kills[w]>g.kills[1-w]+2)o.push(`unggul ${g.kills[w]-g.kills[1-w]} kill`);const p=Math.round(ev.p*100),kj=(w?100-p:p)<45;if(O.tonton)return(kj?`${TN[w]} membuat kejutan. `:"")+(f.length||o.length?`Kunci kemenangan ${TN[w]}: ${[...f,...o].join(", ")}.`:"");return(kj?w?`Lawan membuat kejutan, peluang awalmu ${p}%. `:`Kejutan, peluang awalmu hanya ${p}%. `:`Peluang awalmu ${p}%. `)+(f.length||o.length?`Kuncinya ${[...f,...o].join(", ")}.`:"")};
const kpA=()=>{const L=g.hs[mySide()<0?0:mySide()].filter(h=>h.oleh==="kamu");if(!L.length)return"";const y=L.filter(h=>h.ok>0).length;return` <b class="${y*2>=L.length?"up":"dn"}">${y} dari ${L.length} instruksimu berhasil.</b>`};
function finish(){kpz(null);$("kpr").className="";Kill.reset();if(!remoteGame)score[g.over]++;const m=Sim.mvp(g),fin=Math.max(...score)===O.need,w=g.over,mn=g.t/60||1,H0=g.H.filter(h=>h.s===0),dt=H0.reduce((n,h)=>n+h.dmg,0)||1;rp.push(H0.map(h=>({r:Math.round(Math.max(3,Math.min(10,6+(h.k*.4+h.a*.2-h.d*.5)*Math.min(1.2,12/mn)*.8+(h.dmg/dt-.2)*3+(w?-.4:.5)))*10)/10,k:h.k,d:h.d,a:h.a,m:h===m?1:0})));if(!remoteGame&&O.usai)O.usai(!w,score[0]+score[1],rp.at(-1));
 const mx=Math.max(...g.H.map(h=>h.dmg)),tb=k=>{const T=g.H.filter(h=>h.s===k);return`<div class="et" style="--t:${KL(k)}"><div class="eh">${LG(k).replace(/(id="|#)(c\d+[abc])/g,"$1"+"e"+"$2")}<b>${TN[k]}</b><span>${g.kills[k]} kill</span><span>${kk(Sim.total(g,k))} gold</span><strong>${w===k?"Menang":"Kalah"}</strong></div>${T.map(h=>`<div class="er ${h===m?"mm":""}">${pic(h.id)}<span><b>${h.name}</b><small>${h.hero}</small></span><span>${h.k} / ${h.d} / ${h.a}</span><span>${kk(h.gold)}</span><span class="db"><i style="width:${h.dmg/mx*100}%"></i><b>${kd(h.dmg*2.3)}</b></span></div>`).join("")}</div>`};
 $("end").innerHTML=`<div class="mv">${pic(m.id,"im",1)}<div class="mvt">MVP</div><p><span class="n">${m.name}</span><small>${m.hero}, ${RL[m.i]}</small><span class="mvs"><b>${m.k}/${m.d}/${m.a}</b><b>${kk(m.gold)}</b><b>${kd(m.dmg*2.3)}</b><i>KDA</i><i>Gold</i><i>Damage</i></span></p></div><div class="rs"><div class="rh">${O.logo||""}<div><h1 style="color:${w?"#f3a9b0":"#a9c8fa"}">${O.tonton?`${TN[w]} menang`:w===mySide()?"Menang":"Kalah"}</h1><small>Game ${score[0]+score[1]}, ${mm(g.t)}</small></div><div class="big"><b style="color:${fl?"#f3a9b0":"#a9c8fa"}">${score[0]}</b><span>-</span><b style="color:${fl?"#a9c8fa":"#f3a9b0"}">${score[1]}</b></div><p>${why()}${kpA()}${!fin&&O.tilt?`<br><span class="dn">${O.tilt()}</span>`:""}</p></div>${tb(0)}${tb(1)}<div class="nxr">${!fin&&O.talk?`<span id="tlk">${O.arah.map(x=>`<button data-k="${x[0]}">${x[1]}</button>`).join("")}</span>`:""}<button class="go" id="nx">${fin?"Selesai":"Lanjut ke draft Game "+(score[0]+score[1]+1)}</button>${O.tonton&&!fin?`<button id="klr2">Berhenti menonton</button>`:""}</div></div>`;
 show("end");if(remoteGame){$("nx").textContent="Kembali ke Room";$("nx").onclick=()=>remoteGame?.cfg.back?.();if($("klr2"))$("klr2").hidden=true;return}if($("klr2"))$("klr2").onclick=keluar;if($("tlk"))$("tlk").onclick=e=>{const k=e.target.closest("button")?.dataset.k;if(!k)return;const q=O.talk(k,score);O.T[0].talk=q.v;Snd.play("click");$("tlk").textContent=q.t};$("nx").onclick=()=>{hist=[];pk=O.utama||"";if(!fin){sisi();reset();keep()}if(fin){show("off");const w=score[0]===O.need,z=[...score];score=[0,0];const u=used,p=rp;used=[];rp=[];O.end(w,z,u,p);return}reset();show("draft");draw()}}
let last=0,hd=0,acc=0,seen=0;
function tick(n){const d=Math.min(.1,(n-last)/1000||0);last=n;
 if(phase==="draft"){if(!remoteDraft&&hist.length<20){left-=d;if(SQ(hist.length)[0]||auto){ai-=d;if(ai<=0)commit(choose())}else if(left<=0)commit(sel>=0?sel:choose())}clock()}
 else if(phase==="live"&&remoteGame){ck+=d;efek(d);kabar();Kill.tick(d);paint();if((hd-=d)<=0){hd=.2;hud()}}
 else if(phase==="live"){if(tmt){ck+=d;tamatUI(d);if(tmt)efek(d)}else if(!pause){momenUI(d);ck+=d;acc+=d*TEMPO*laju()*ritme(d);while(acc>=.1&&g.over<0){acc-=.1;const al=g.H.map(h=>h.dead);Sim.step(g,.1);fase();g.H.forEach((h,i)=>{if(h.dead&&!al[i]){if(h.vx!=null)fx.push({k:"mati",x:h.vx,y:h.vy,t:ck,l:.8,c:h.s^fl?"#ee7884":"#6cc3ee"});if(cam.z>1.2)goy=.25;h.vx=null}})}efek(d);kabar();Kill.tick(d)}if(phase==="live"){paint();if(!tmt){if((hd-=d)<=0||g.over>=0){hd=.2;hud()}if(g.over>=0)tamat()}}}
 requestAnimationFrame(tick)}
requestAnimationFrame(tick);
const keep=x=>O.save?.({koin,score:[...score],hist:[...hist],used,rp,pk,seed:null,...x});
const start=o=>{remoteDraft=null;remoteGame=null;O=o; $("draft").style.setProperty("--cp-draft-art",o.latar?`url("${o.latar}")`:"none");SK={peta:0,fx:[0,0],rc:[-1,-1],...(o.skin||Mt.skin?.(o))};muatSk();const sp_=SK.peta&&KTE.skin(SK.peta);$("st").classList.toggle("skn",sp_?.kelas==="skn");["--ta","--tp","--td","--tb"].forEach((k,i)=>o.tema?$("st").style.setProperty(k,o.tema[i]):$("st").style.removeProperty(k));if(sp_?.papan)["--ta","--tp","--td","--tb"].forEach((k,i)=>$("st").style.setProperty(k,sp_.papan[i]));[0,1].forEach(i=>$("st").style.setProperty("--w"+i,o.warna?.[i]||"var(--tb,#3c5a9c)"));TN[0]=o.names[0];TN[1]=o.names[1];PN=o.T.map(t=>t.pl.map(p=>p.n));const v=o.resume;used=v?.used||[];rp=v?.rp||[];pk=v?.pk||O.utama||"";man=false;$("pln")?.remove();score=v?[...v.score]:[0,0];hist=v?[...v.hist]:[];auto=!!o.tonton;const ix=score[0]+score[1];koin=v?v.koin??ix%2:Math.random()<.5?1:0;sisi();reset();show("draft");draw();if(v?.seed!=null)play(v)};
// Online and offline use the same draw(), original #draft DOM, hero cards,
// scoreboard and role filters. Only the command/time owner changes.
function onlineDraft(l,cfg){
 const p=l?.pair;
 if(l?.draftTotal!==20||!["draft","ready"].includes(l.phase)||!p||!Array.isArray(p.draftHistory)||p.draftHistory.length!==l.draft||!p.keys.includes(l.you)||l.draft<0||l.draft>20)return false;
 const swap=p.keys.indexOf(l.you),keys=swap?[p.keys[1],p.keys[0]]:p.keys,teams=keys.map(k=>l.teams[k]);
 if(teams.some(t=>!Array.isArray(t?.players)||t.players.length!==5)||p.draftHistory.some(h=>!HR.includes(h.hero)))return false;
 const coin=(p.game%2===1?0:1)^swap;
 if(p.draftHistory.some((h,i)=>h.side!==(SEQ[i][0]^(p.game%2===1?0:1))||h.action!==(SEQ[i][1]==="b"?"ban":"pick")))return false;
 if(l.draft<20&&p.turn!==p.keys[SEQ[l.draft][0]^(p.game%2===1?0:1)])return false;
 const key=cfg.roomId+":"+p.keys.join("/")+"/"+p.game,first=!remoteDraft||remoteDraft.key!==key;
 const leader=remoteDraft?.stage!==l.stage;
 const options=new Set(l.options);
 remoteGame=null;remoteDraft={key,stage:l.stage,cfg,options,selected:l.selected,locked:!!cfg.waiting||!!l.selected,notice:cfg.notice,deadline:performance.now()+Math.max(0,l.deadline-l.now)};
 if(first){
   O={names:teams.map(t=>hudEsc(t.name)),crest:teams.map(t=>cfg.crest?.(t)||""),need:Math.ceil((cfg.rounds||1)/2),tonton:false,logo:cfg.logo||"",
   T:teams.map(t=>({pl:t.players.map((p,i)=>({n:hudEsc(p.nama),role:i,mek:p.ovr,mak:p.ovr,lan:p.ovr,tf:p.ovr,sta:100,mor:100,kon:65,age:21,fr:72,...p.stats})),chem:t.coach?.chem??65,coach:{draft:t.coach?.draft??65,tak:t.coach?.tak??65},alat:t.coach?.alat??50,kap:0}))};
   $( "draft").style.setProperty("--cp-draft-art",cfg.art||"none");
   ["--ta","--tp","--td","--tb"].forEach((k,i)=>cfg.tema?$("st").style.setProperty(k,cfg.tema[i]):$("st").style.removeProperty(k));
   [0,1].forEach(i=>$("st").style.setProperty("--w"+i,cfg.colors?.[i]||"var(--tb,#3c5a9c)"));
   $("st").classList.remove("skn");TN[0]=O.names[0];TN[1]=O.names[1];PN=O.T.map(t=>t.pl.map(p=>p.n));lane=-1;
 }
 if(leader)lane=-1;
 hist=p.draftHistory.map(h=>HR.indexOf(h.hero));score=keys.map(k=>p.wins[p.keys.indexOf(k)]);fl=0;gl=coin;koin=coin^((score[0]+score[1])%2);auto=!!cfg.auto;
 sel=HR.indexOf(cfg.selected||l.selected||"");if(sel>=0&&!options.has(HR[sel])&&!l.selected)sel=-1;
 rec=(l.recommended||[]).map(h=>HR.indexOf(h)).filter(i=>i>=0);rT={};dur=15;show("draft");draw();return true;
}
function leaveOnlineDraft(){if(!remoteDraft&&!remoteGame)return;remoteDraft=null;remoteGame=null;kpz(null);show("off")}
function onlineSetup(l,cfg){
 const p=l.pair,side=p.keys.indexOf(l.you),teams=p.keys.map(k=>l.teams[k]);
 O={names:teams.map(t=>hudEsc(t.name)),crest:teams.map(t=>cfg.crest?.(t)||""),need:Math.ceil((cfg.rounds||1)/2),tonton:side<0,logo:cfg.logo||"",round:cfg.round||"Online Arena",T:teams};
 TN[0]=O.names[0];TN[1]=O.names[1];score=[...p.wins];fl=side===1?1:0;ev={x:l.eval||0,p:Sys.sig(l.eval||0),pts:{}};
 SK={peta:0,fx:[0,0],rc:[-1,-1]};muatSk();$("st").classList.remove("skn");
 ["--ta","--tp","--td","--tb"].forEach((k,i)=>cfg.tema?$("st").style.setProperty(k,cfg.tema[i]):$("st").style.removeProperty(k));[0,1].forEach(i=>$("st").style.setProperty("--w"+i,cfg.colors?.[i]||"var(--tb,#3c5a9c)"));
 return side;
}
function onlineGame(l,cfg){
 if((!l.snapshot&&!l.state)||!l.pair)return false;
 const key=cfg.roomId+":"+l.matchId,first=remoteGame?.key!==key||phase!=="live";
 if(!first&&remoteGame.stage===l.stage&&remoteGame.revision===cfg.revision){
  const changed=remoteGame.cfg.pending!==cfg.pending||remoteGame.cfg.notice!==cfg.notice;
  remoteGame.cfg=cfg;if(changed)ctl();return true
 }
 const old=first?null:g,next=l.state||NetworkState.decode(l.snapshot,"m");remoteDraft=null;
 const sameStage=!first&&remoteGame.stage===l.stage;
 const side=first?onlineSetup(l,cfg):remoteGame.side;
 const motionAt=sameStage?remoteGame.motionAt:performance.now();
 remoteGame={key,side,cfg,stage:l.stage,revision:cfg.revision,motionAt};g=next;g.key=key;g.H.forEach((h,i)=>{
  h.name=hudEsc(h.name);if(old){const prev=old.H[i];for(const k of ["vx","vy","_h","_c","_d","_md","bl"])if(prev[k]!==undefined)h[k]=prev[k];
   if(!cfg.replay&&!prev.dead&&!h.dead&&Number.isFinite(prev.vx)&&Number.isFinite(prev.vy))h._oaFrom=sameStage?prev._oaFrom:[prev.vx,prev.vy];
   if(prev.dead&&!h.dead)h.vx=null;
  }
 });
 for(const e of g.ev)if(e.txt)e.txt=hudEsc(e.txt);
 if(first){acc=0;seen=ks=Math.max(0,g.ev.length-3);pdi=-1;Kill.reset();Call.reset();tmt=null;$("tmt").hidden=true;$("live").classList.remove("tmt");kpz(null);$("kin").hidden=true;fx=[];mati.length=lepas.length=0;mki=0;cam={x:MW/2,y:MH/2,z:1,on:0,off:0};nk=0;pause=false;spd=1;show("live");Snd.play("start")}
 score=[...l.pair.wins];ctl();const m=side>=0?g.mo?.[side]:null;if(m&&(!kq||kq.m.id!==m.id)){baki(0);kpz(m)}else if(!m&&kq)kpz(null);hud();paint();return true;
}
function onlineResult(l,cfg){
 if(!l.final||!l.pair)return false;
 const key=cfg.roomId+":"+l.matchId;if(remoteGame?.key===key&&phase==="end"){remoteGame.cfg=cfg;return true}
 remoteDraft=null;const side=onlineSetup(l,cfg);remoteGame={key,side,cfg};
 g=structuredClone(l.final);g.H.forEach(h=>h.name=hudEsc(h.name));finish();return true;
}
const Mt={skin:null,start,onlineDraft,onlineGame,onlineResult,leaveOnlineDraft,HR,pic,RL,role,seq:SEQ,playing:()=>phase!=="off"};return Mt
})();
