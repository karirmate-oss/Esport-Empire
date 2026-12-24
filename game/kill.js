// HUD notifikasi kill. Isi berasal dari kejadian nyata di sim.js (g.ev yang punya "kn"); berkas ini hanya menampilkan.
const Kill=(()=>{
const B=["slain","first","double","triple","maniac","savage","spree","mega","unstoppable","shutdown","turtle","lord"],MULTI=["slain","double","triple","maniac","savage","spree","mega","unstoppable"];
let el=null,q=[],cur=null,age=0,out=0,por=null,lewat=null;const IM={};
const src=b=>`k/${b}.webp`;
function pasang(root,potret,saatLewat){por=potret;lewat=saatLewat;el=root;el.innerHTML='<div class="knw"><i class="knp"></i><i class="knp r"></i><img class="knb" alt=""></div>';for(const b of B){const m=new Image;m.src=src(b);IM[b]=m}}
function reset(){q=[];cur=null;age=out=0;if(el)el.className=""}
// banner yang naik tingkat (Double jadi Triple) menggantikan pendahulunya; First Blood, Shut Down, Turtle, Lord tidak pernah digantikan
const naik=(a,e)=>a.k===e.k&&a.rantai!=null&&a.rantai===e.rantai&&e.multi>1&&MULTI.includes(a.kn);
function push(e){q=q.filter(a=>!naik(a,e));q.push({...e,umur:0});while(q.length>3){const i=q.findIndex(a=>a.kn==="slain");if(i<0)break;lewat?.(q.splice(i,1)[0])}}
const wajah=(n,p)=>{n.style.setProperty("--sisi",p.warna);n.style.backgroundImage=`url("${p.src}")`;n.dataset.id=p.id};
function tampil(e){cur=e;age=0;out=0;const[a,b]=el.querySelectorAll(".knp"),im=el.querySelector(".knb");wajah(a,por(e,0));wajah(b,por(e,1));im.src=src(e.kn);im.alt=e.kn;el.dataset.kn=e.kn;el.className="";void el.offsetWidth;el.className="on"+(["maniac","savage"].includes(e.kn)?" besar":"")}
// dt = detik nyata, tidak berjalan saat pertandingan dijeda
function tick(dt){if(!el)return;for(const a of q)a.umur+=dt;q=q.filter(a=>a.kn!=="slain"||a.umur<2.5||(lewat?.(a),false));
  if(!cur){if(q.length)tampil(q.shift());return}
  age+=dt;if(out){if((out-=dt)<=0){out=0;cur=null;el.className="";if(q.length)tampil(q.shift())}return}
  const n=q[0];if(n&&age>.45&&naik(cur,n)){tampil(q.shift());return}
  const lama=q.length>1?.85:q.length?1.2:["savage","maniac","lord"].includes(cur.kn)?2.6:1.9;if(age>=lama){out=.18;el.classList.add("off")}}
return{pasang,reset,push,tick,B,get antre(){return q.length},get kini(){return cur}}})();
if(typeof module!=="undefined")module.exports=Kill;
