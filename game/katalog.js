// KATALOG EFEK: satu-satunya tempat mendaftarkan skin match dan recall.
// Paket yang ditulis di sini otomatis muncul di Store dan Mix, bisa dibeli, dan jalan di match kalau dipilih. Cara menambah: lihat EFEK.md
const KTE=(()=>{
// div "m" Moba, "r" Royale. warna: [lantai, warna utama, puncak]
const SKIN=[
{id:"moba",div:"m",n:"Rimba Neon",h:19000,elite:1,k:"Untuk match Moba Phone",isi:["Tema map dan papan skor neon","Efek jurus baru, beda tiap hero","1 recall: Menara Data"],gbr:"g/pms_moba.webp",
 efek:1,peta:"arena_neon",kelas:"skn",warna:["#19e6ff","#8a3dff","#ff5fe6"],
 // warna yang disetel tangan; skin lain boleh mengosongkannya, nanti dihitung dari `warna`
 rinci:{nada:[["#19e6ff","#8f35ff","#ff4be6"],["#1ff5cf","#8a2fff","#e04bff"],["#19e6ff","#b02fff","#ff4fd0"],["#22d8ff","#7f38ff","#ff58dc"],["#35ffd9","#9c2fff","#ff58d0"],["#19e6ff","#a63cff","#f04bff"]],terang:"#f3ecff",wn:["#9a5cff","#1d1140",["#a06cff","#f3ecff","#2a1760"]],wr:["#7a4bff","#f3ecff","#1d1140","#ff6fe6",["#8d62ff","#f3ecff","#2a1760"]],nr:["#19e6ff","#7a35ff","#e04bff"],serang:"#a052ff",cap:""}},
{id:"royale",div:"r",n:"Alien Invasion",h:19000,elite:1,k:"Untuk semua map Royale Phone",isi:["Dunia alien baru di ketiga map","Senjata dan granat plasma","Kabut hidup, api plasma, zona heksagon","Kendaraan dan kapal alien"],gbr:"g/pms_royale.webp",
 efek:1,peta:"_x",benda:"x_",latar:"#181a3e",kelas:"skx",warna:["#46e8ff","#60ff96","#ff46d6"],
 rinci:{rgb:{c:"70,232,255",m:"255,70,214",h:"96,255,150",p:"232,250,255",u:"150,96,255",b:"120,170,255",c1:"235,253,255",c2:"190,248,255",c3:"225,252,255",k0:"176,226,224",k1:"188,206,236",k2:"170,236,206",g0:"70,128,140",g1:"88,104,150",g2:"62,132,116",g3:"30,60,76",q0:"70,220,255",q1:"255,80,205",q2:"30,90,200",q3:"120,20,150",q4:"255,214,250",a0:"190,36,200",a1:"255,92,190",a2:"84,226,255",a3:"240,254,255",z0:"8,40,78",z1:"60,170,235",z2:"120,240,255",z3:"80,190,240",z4:"110,226,255",hx:"130,235,255",s0:"12,34,48",s1:"42,12,51"}}}
];
// recall: skin = bawaan skin itu (tidak dijual terpisah), h = harga kalau dijual sendiri.
// bentuk 0..6 memakai salah satu gerak yang sudah ada, atau gambar:(alat)=>{} untuk gerak baru. benda: yang melayang di atas kepala (motif.js)
// warna boleh dikosongkan: recall ikut warna skin efek yang sedang dipakai. hias: korona, petir, salju, daun, bara, atau bulu (sayap)
const RECALL=[
{id:0,n:"Menara Data",skin:"moba",bentuk:0,benda:"bintang"},
{id:1,n:"Gerhana",h:9000,bentuk:1,benda:"bulan",warna:["#ffd27a","#ff7a1a","#ffb648"],hias:"korona"},
{id:2,n:"Segel Ganda",h:9000,bentuk:2,benda:"kompas",warna:["#8fd4ff","#2468ff","#7db4ff"],hias:"petir"},
{id:3,n:"Pusaran",h:9000,bentuk:3,benda:"cincin",warna:["#f2fdff","#7fdcf0","#ffffff"],hias:"salju"},
{id:4,n:"Taman Kristal",h:9000,bentuk:4,benda:"giok",warna:["#dcff8a","#22c86e","#9dffb8"],hias:"daun"},
{id:5,n:"Limas Laser",h:9000,bentuk:5,benda:"palusidang",warna:["#ffb27a","#ff2436","#ff6a4a"],hias:"bara"},
{id:6,n:"Gerbang Langit",h:9000,bentuk:6,benda:"mahkota",warna:["#fff6cf","#f3c22c","#fff0a0"],hias:"bulu"}
];
// ---- dari sini ke bawah mesin katalog, tidak perlu diubah saat menambah efek
const ang=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hx=a=>"#"+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,"0")).join(""),mix=(a,b,k)=>{const p=ang(a),q=ang(b);return hx(p.map((v,i)=>v+(q[i]-v)*k))},rgb=h=>ang(h).join(",");
// geser warna sedikit di roda warna, supaya tiap hero punya nada sendiri tanpa keluar dari tema
const putar=(h,d)=>{const[r,g,b]=ang(h).map(v=>v/255),M=Math.max(r,g,b),m=Math.min(r,g,b),e=M-m,l=(M+m)/2,s=e?e/(1-Math.abs(2*l-1)):0;let u=e?M===r?((g-b)/e+6)%6:M===g?(b-r)/e+2:(r-g)/e+4:0;u=((u*60+d)%360+360)%360;const f=n=>{const k=(n+u/30)%12;return(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1)))*255};return hx([f(0),f(8),f(4)])};
const T={},P="#ffffff",H="#000000",cari=(L,id)=>L.find(x=>x.id===id),skin=id=>cari(SKIN,id),recall=id=>cari(RECALL,id);
const susun=(kunci,s)=>{const[a,b,c]=s.warna,r=s.rinci||{},t=r.terang||mix(b,P,.88);return{kunci,warna:s.warna,geser:s.geser||0,tukar:s.tukar||{},terang:t,
 nada:r.nada||[[0,0,0],[6,-5,-7],[-6,5,7],[4,7,-4],[-4,-8,5],[8,3,9]].map(d=>[putar(a,d[0]),putar(b,d[1]),putar(c,d[2])]),
 wn:r.wn||[mix(b,P,.12),mix(b,H,.78),[mix(b,P,.18),t,mix(b,H,.68)]],wr:r.wr||[mix(b,P,.06),t,mix(b,H,.78),mix(c,P,.1),[mix(b,P,.15),t,mix(b,H,.68)]],nr:r.nr||[a,b,c],serang:r.serang||mix(b,P,.12),cap:r.cap??b,
 rgb:r.rgb||(()=>{const o=(x,k,z=P)=>rgb(mix(x,z,k));return{c:rgb(a),m:rgb(c),h:rgb(b),p:o(a,.9),u:o(b,.2),b:o(a,.35),c1:o(a,.92),c2:o(a,.72),c3:o(a,.88),k0:o(a,.6),k1:o(c,.65),k2:o(b,.6),g0:o(a,.5,"#30343c"),g1:o(c,.55,"#30343c"),g2:o(b,.55,"#30343c"),g3:o(a,.78,"#10141c"),q0:rgb(a),q1:rgb(c),q2:o(a,.5,H),q3:o(c,.55,H),q4:o(c,.8),a0:o(c,.3,H),a1:rgb(c),a2:rgb(a),a3:o(a,.92),z0:o(a,.75,H),z1:o(a,.2,H),z2:o(a,.3),z3:o(a,.1,H),z4:o(a,.2),hx:o(a,.35),s0:o(a,.84,"#06080c"),s1:o(c,.84,"#06080c")}})()}};
// tema warna sebuah skin. Recall dengan `warna` sendiri punya tema sendiri
const tema=id=>{const s=id&&skin(id)||SKIN[0];return T[s.id]??=susun(s.id,s)},temaRc=(v,id)=>{const r=recall(v);return r?.warna?T["rc"+v]??=susun("rc"+v,r):tema(id)};
return{SKIN,RECALL,skin,recall,tema,temaRc,mix,rgb}})();
