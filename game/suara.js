// Suara dan musik. Musik: lagu CC0 yang diolah alat/musik.py. Efek dan suasana: rekaman CC0 yang diolah alat/efek.py; bunyi tombol dari alat/suara.py. Sumber ada di LISENSI-ASET.md.
// Snd.play(nama) untuk efek, Suara.latar(nama) untuk musik.
const Suara=(()=>{
const baca=(k,d)=>{try{return localStorage.getItem(k)??d}catch{return d}},catat=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let efekOn=baca("ee-suara","1")!=="0",musikOn=baca("ee-musik","1")!=="0",A=null,bM,bE,bL,bJ,mati=false;
const B={},minta={},NM={click:"klik",pick:"pilih",tick:"detik",start:"mulai",obj:"sasaran",coin:"koin"};
// jeda paling pendek antar bunyi yang sama (detik) dan volumenya
const JD={klik:.04,pukul:.16,pulih:.3,perisai:.25,pamungkas:.35,menara:.35,kill:.3,sorak:3,gempar:5,ar:.09,smg:.075,dmr:.12,snp:.2,sg:.2,pistol:.1,granat:.12,kilat:.3,molotov:.3,asap:.4,lempar:.2,knock:.2,zona:3},
 VL={klik:.3,pilih:.32,ban:.5,detik:.35,koin:.25,putus:.28,mulai:.75,kill:.8,sasaran:.72,runtuh:.95,pukul:.24,menara:.42,naga:.9,kura:.8,sorak:.38,gempar:.55,pulih:.42,perisai:.48,pamungkas:1.05,j_dorong:.42,ar:.62,smg:.5,dmr:.7,snp:.95,sg:.85,pistol:.48,granat:1.25,kilat:.95,molotov:.95,asap:.55,lempar:.2,knock:.7,bangkit:.35,zona:.5};
// volume seluruh efek terhadap musik
const VE=1;let keluar=null;
const siap=()=>{if(A)return A;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;A=new C({latencyHint:"interactive"});const k=A.createDynamicsCompressor();k.threshold.value=-12;k.ratio.value=5;k.attack.value=.004;k.release.value=.18;k.connect(A.destination);keluar=k;const g=v=>{const n=A.createGain();n.gain.value=v;n.connect(k);return n};bM=g(musikOn?1:0);bE=g(efekOn?VE:0);bL=g(efekOn?1:0);bJ=g(1);muat("efek");return A};
// berkas dimuat sebagai skrip supaya jalan juga saat game dibuka langsung dari folder
const muat=k=>minta[k]??=new Promise((ok,no)=>{const s=document.createElement("script");s.src=`suara/${k}.js`;minta["_"+k]=ok;s.onerror=()=>{delete minta[k];no()};s.onload=()=>s.remove();document.head.append(s)});
const isi=async(k,m,b)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
 // musik dibuka pada 32 kHz supaya hemat memori
 const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;let d;try{d=await new O(1,1,k==="efek"?44100:32000).decodeAudioData(u.buffer)}catch{return}B[k]={...m,d};minta["_"+k]?.(B[k])};
const lepas=k=>{if(k==="efek")return;delete B[k];delete minta[k];delete minta["_"+k]};
let akhir={},urut={},hidup=0;
const play=(k,o={})=>{if(k==="win"||k==="juara")return tiup("juara",k==="win"?.8:1);if(k==="lose")return tiup("kalah",.9);k=NM[k]||k;if(!efekOn||document.hidden||mati)return;try{if(!siap())return;if(A.state==="suspended")A.resume();const e=B.efek,V=e&&(o.jauh>.3&&e.peta[k+"_j"]||e.peta[k]);if(!V)return;let n0=Math.floor(Math.random()*V.length);if(V.length>1&&n0===urut[k])n0=(n0+1)%V.length;const p=V[n0];const t=A.currentTime;if(t-(akhir[k]??-9)<(JD[k]||.03)||hidup>=18&&!["kill","sasaran","runtuh","granat","pamungkas"].includes(k))return;akhir[k]=t;urut[k]=n0;const s=A.createBufferSource(),g=A.createGain();s.buffer=e.d;s.playbackRate.value=(o.r||1)*(o.tetap?1:.97+Math.random()*.06);g.gain.value=(VL[k]??.52)*(o.v??1);let u=g;if(o.jauh){const f=A.createBiquadFilter();f.type="lowpass";f.frequency.value=Math.max(700,9000*(1-o.jauh));g.connect(f);u=f}if(o.p&&A.createStereoPanner){const n=A.createStereoPanner();n.pan.value=Math.max(-.85,Math.min(.85,o.p));u.connect(n);u=n}s.connect(g);u.connect(bE);hidup++;s.onended=()=>{hidup--;s.disconnect();u.disconnect()};s.start(t+(o.t||0),p[0]+.02*0,p[1])}catch{}};
// ---- musik latar: hanya di luar match. Satu lagu aktif, berganti dengan silang halus. latar("") = tanpa musik ----
const KR={menu:.6,royale:.64,draft:.5};let mk=null,kini=null;
const padam=(x,d=1.1)=>{if(!x)return;const t=A.currentTime;x.g.gain.cancelScheduledValues(t);x.g.gain.setValueAtTime(x.g.gain.value,t);x.g.gain.linearRampToValueAtTime(0,t+d);setTimeout(()=>{try{x.s.stop();x.s.disconnect()}catch{}x.g.disconnect();if(kini?.k!==x.k)lepas(x.k)},d*1000+80)};
const latar=k=>{if(k===mk)return;mk=k;if(!A||!musikOn)return;pasang()};
const pasang=async()=>{const k=mk;if(kini?.k===k&&k)return;const L=kini;kini=null;padam(L);if(!k||!musikOn)return;try{const m=await muat(k);if(mk!==k||!musikOn||kini)return;const g=A.createGain(),t=A.currentTime+.06,s=A.createBufferSource();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(KR[k]||.5,t+1.4);g.connect(bM);s.buffer=m.d;s.loop=true;s.loopStart=.1;s.loopEnd=.1+m.L;s.connect(g);s.start(t,.1);kini={k,g,s}}catch{}};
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
return{play,isi,latar,suasana,bangun,atur,get on(){return efekOn},get musik(){return musikOn},set(v){atur("efek",v)},_x:()=>({A,keluar,mk,kini,B,am,hidup,akhir})}})();
const Snd=Suara;
