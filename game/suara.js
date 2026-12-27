// Suara dan musik. Musik: lagu CC0 yang diolah alat/musik.py. Efek dan suasana: dibuat dari nol oleh alat/suara.py. Sumber ada di LISENSI-ASET.md.
// Snd.play(nama) untuk efek, Suara.latar(nama) untuk musik, Suara.panas(0..1) untuk beralih dari versi tenang ke versi war.
const Suara=(()=>{
const baca=(k,d)=>{try{return localStorage.getItem(k)??d}catch{return d}},catat=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let efekOn=baca("ee-suara","1")!=="0",musikOn=baca("ee-musik","1")!=="0",A=null,bM,bE,bL,bJ,mati=false;
const B={},minta={},NM={click:"klik",pick:"pilih",tick:"detik",start:"mulai",obj:"sasaran",coin:"koin"};
// jeda paling pendek antar bunyi yang sama (detik) dan volumenya
const JD={klik:.04,pukul:.11,tebas:.09,ledakan:.1,sihir:.1,terjang:.1,setrum:.12,pulih:.2,perisai:.2,amuk:.25,pamungkas:.18,menara:.3,kill:.25,sorak:2.5,gempar:5,ar:.05,smg:.05,dmr:.08,snp:.12,sg:.12,pistol:.07,granat:.1,kilat:.1,molotov:.15,asap:.2,lempar:.12,knock:.15,zona:3},
 VL={klik:.32,pilih:.5,ban:.6,detik:.4,mulai:.6,kill:.7,sasaran:.7,runtuh:.8,koin:.5,putus:.6,tebas:.3,ledakan:.42,sihir:.34,terjang:.32,setrum:.32,pulih:.34,perisai:.34,amuk:.38,pamungkas:.55,pukul:.16,menara:.3,naga:.7,kura:.6,ar:.34,smg:.3,dmr:.4,snp:.55,sg:.5,pistol:.3,granat:.7,kilat:.6,molotov:.5,asap:.36,lempar:.3,knock:.55,bangkit:.5,zona:.45,sorak:.4,gempar:.6};
// volume seluruh efek terhadap musik
const VE=.58;let keluar=null;
const siap=()=>{if(A)return A;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;A=new C({latencyHint:"interactive"});const k=A.createDynamicsCompressor();k.threshold.value=-12;k.ratio.value=5;k.attack.value=.004;k.release.value=.18;k.connect(A.destination);keluar=k;const g=v=>{const n=A.createGain();n.gain.value=v;n.connect(k);return n};bM=g(musikOn?1:0);bE=g(efekOn?VE:0);bL=g(efekOn?1:0);bJ=g(1);muat("efek");return A};
// berkas dimuat sebagai skrip supaya jalan juga saat game dibuka langsung dari folder
const muat=k=>minta[k]??=new Promise((ok,no)=>{const s=document.createElement("script");s.src=`suara/${k}.js`;minta["_"+k]=ok;s.onerror=()=>{delete minta[k];no()};s.onload=()=>s.remove();document.head.append(s)});
const isi=async(k,m,b)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
 // musik dibuka pada 32 kHz supaya hemat memori
 const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;let d;try{d=await new O(1,1,k==="efek"?44100:32000).decodeAudioData(u.buffer)}catch{return}B[k]={...m,d};minta["_"+k]?.(B[k])};
const lepas=k=>{if(k==="efek")return;delete B[k];delete minta[k];delete minta["_"+k]};
let akhir={},hidup=0;
const play=(k,o={})=>{if(k==="win"||k==="juara")return tiup("juara",k==="win"?.8:1);if(k==="lose")return tiup("kalah",.9);k=NM[k]||k;if(!efekOn||document.hidden||mati)return;try{if(!siap())return;if(A.state==="suspended")A.resume();const e=B.efek,p=e?.peta[k];if(!p)return;const t=A.currentTime;if(t-(akhir[k]??-9)<(JD[k]||.03)||hidup>=18&&!["kill","sasaran","runtuh","granat","pamungkas"].includes(k))return;akhir[k]=t;const s=A.createBufferSource(),g=A.createGain();s.buffer=e.d;s.playbackRate.value=(o.r||1)*(o.tetap?1:.95+Math.random()*.1);g.gain.value=(VL[k]??.5)*(o.v??1);let u=g;if(o.jauh){const f=A.createBiquadFilter();f.type="lowpass";f.frequency.value=Math.max(420,5200*(1-o.jauh));g.connect(f);u=f}if(o.p&&A.createStereoPanner){const n=A.createStereoPanner();n.pan.value=Math.max(-.85,Math.min(.85,o.p));u.connect(n);u=n}s.connect(g);u.connect(bE);hidup++;s.onended=()=>{hidup--;s.disconnect();u.disconnect()};s.start(t+(o.t||0),p[0]+.02*0,p[1])}catch{}};
// ---- musik latar: satu lagu aktif, berganti dengan silang halus. Lagu match punya dua versi yang jalan bersamaan, disilang saat war ----
const LP={moba:1,perang:1},KR={menu:.6,royale:.64,draft:.5,moba:.52,perang:.62};let mk=null,kini=null,pn=0;
const padam=(x,d=1.1)=>{if(!x)return;const t=A.currentTime;x.g.gain.cancelScheduledValues(t);x.g.gain.setValueAtTime(x.g.gain.value,t);x.g.gain.linearRampToValueAtTime(0,t+d);setTimeout(()=>{for(const s of x.s)try{s.stop();s.disconnect()}catch{}x.g.disconnect();if(kini?.k!==x.k)for(const k of[x.k,x.k+"2"])lepas(k)},d*1000+80)};
const latar=k=>{if(k===mk)return;mk=k;if(!A||!musikOn)return;pasang()};
const pasang=async()=>{const k=mk;if(kini?.k===k&&k)return;const L=kini;kini=null;padam(L);if(!k||!musikOn)return;try{const D=await Promise.all([muat(k),LP[k]&&muat(k+"2")]);if(mk!==k||!musikOn||kini)return;const g=A.createGain(),t=A.currentTime+.06;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(KR[k]||.5,t+1.4);g.connect(bM);const x=kini={k,g,s:[]};D.forEach((m,i)=>{if(!m)return;const s=A.createBufferSource();s.buffer=m.d;s.loop=true;s.loopStart=.1;s.loopEnd=.1+m.L;let u=g;if(LP[k]){u=A.createGain();u.gain.value=i?pn:1-pn;x[i?"w":"c"]=u;u.connect(g)}s.connect(u);s.start(t,.1);x.s.push(s)})}catch{}};
const panas=v=>{pn=v;const w=kini?.w;if(w){const d=v>w.gain.value?.6:1.8;w.gain.setTargetAtTime(v,A.currentTime,d);kini.c.gain.setTargetAtTime(1-v,A.currentTime,d)}};
// tiupan juara dan kalah: musik latar mengalah sebentar
const tiup=async(k,v)=>{if(!efekOn&&!musikOn||document.hidden)return;try{if(!siap())return;const m=await muat(k),s=A.createBufferSource(),g=A.createGain(),t=A.currentTime;s.buffer=m.d;g.gain.value=v*.75;s.connect(g).connect(bJ);s.start();if(musikOn){bM.gain.cancelScheduledValues(t);bM.gain.setTargetAtTime(.12,t,.12);bM.gain.setTargetAtTime(1,t+m.d.duration-2.4,.9)}s.onended=()=>g.disconnect()}catch{}};
// ---- suasana: penonton arena, mesin pesawat, angin ----
const am={};let amK="",amV=0;
const suasana=async(k,v=.2)=>{if(k===amK&&Math.abs(v-amV)<.03)return;amK=k;amV=v;if(!A)return;const t=A.currentTime;for(const q in am)am[q].g.gain.setTargetAtTime(q===k?v:0,t,.5);if(!k||am[k])return;try{const m=await muat("l_"+k);if(am[k])return;const s=A.createBufferSource(),g=A.createGain();s.buffer=m.d;s.loop=true;s.loopStart=.1;s.loopEnd=.1+m.L;g.gain.value=0;s.connect(g).connect(bL);s.start();am[k]={s,g};g.gain.setTargetAtTime(amK===k?amV:0,A.currentTime,.5)}catch{}};
const bangun=()=>{const c=siap();if(!c)return;if(c.state==="suspended"&&!document.hidden)c.resume();if(musikOn&&mk&&!kini)pasang();const k=amK;if(k&&!am[k]){amK="";suasana(k,amV)}};
document.addEventListener("pointerdown",bangun,true);document.addEventListener("keydown",bangun,true);
// aplikasi ditinggal: semua suara berhenti, lanjut lagi saat kembali
document.addEventListener("visibilitychange",()=>{if(!A)return;document.hidden?A.suspend():A.resume()});
const atur=(j,v)=>{if(j==="musik"){musikOn=v;catat("ee-musik",v?"1":"0");if(!siap())return;bM.gain.cancelScheduledValues(0);bM.gain.setTargetAtTime(v?1:0,A.currentTime,.1);if(v)pasang();else{const L=kini;kini=null;padam(L,.3)}}else{efekOn=v;catat("ee-suara",v?"1":"0");if(!siap())return;bE.gain.setTargetAtTime(v?VE:0,A.currentTime,.05);bL.gain.setTargetAtTime(v?1:0,A.currentTime,.05)}};
return{play,isi,latar,panas,suasana,bangun,atur,get on(){return efekOn},get musik(){return musikOn},set(v){atur("efek",v)},_x:()=>({A,keluar,mk,kini,pn,B,am,hidup,akhir})}})();
const Snd=Suara;
