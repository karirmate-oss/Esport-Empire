// Data hero, sifat pemain, dan perhitungan kekuatan tim. Dipakai draft, simulasi, dan layar analisis.
const Sys=(()=>{
const RL=["EXP","Jungle","Mid","Gold","Roam"];
// kelas: [pengali darah, pengali damage, jenis]
const CL={Tank:[1.3,.84],Fighter:[1.12,1],Assassin:[.94,1.14],Mage:[.92,1.12],Marksman:[.9,1.12],Support:[1.08,.9]};
const UL={burst:"Damage besar ke satu target",dash:"Mengejar dan menghabisi target yang sekarat",aoe:"Damage ke semua lawan di sekitar",stun:"Membuat lawan di sekitar tidak bisa bergerak",heal:"Memulihkan darah tim",shield:"Melindungi tim dari damage",rage:"Menaikkan damage diri sendiri",slow:"Melemahkan damage lawan di sekitar"};
// nama, kelas, damage (F fisik, M sihir), kurva (-1 kuat di awal, 1 kuat di akhir), ultimate, [skill 1, skill 2, ultimate], kuat lawan
const D=[
["Badak","Tank","F",-.2,"stun",["Cula Baja","Kulit Tebal","Seruduk Bumi"],["Gusi","Sunsun","Paket"]],
["Paket","Fighter","F",-.5,"dash",["Lempar Peti","Sepatu Roket","Kirim Kilat"],["Raja","Klint","Nanas"]],
["Lampu","Fighter","M",0,"aoe",["Tusuk Sinar","Lentera Jaga","Cahaya Penuh"],["Hansip","Nolen","Tamu"]],
["Raja","Fighter","F",.4,"rage",["Tombak Pusaka","Wibawa","Titah Raja"],["Badak","Jauh","Gatot"]],
["Jauh","Fighter","F",.1,"slow",["Sapuan Angin","Langkah Jauh","Seribu Langkah"],["Rujak","Paket","Lampu"]],
["Tamu","Fighter","M",-.3,"rage",["Gada Kembar","Topeng Kayu","Topeng Murka"],["Raja","Kurma","Bakso"]],
["Hansip","Assassin","F",-.4,"burst",["Pentung Kilat","Patroli","Ronda Malam"],["Lunak","Melis","Cicil"]],
["Aman","Fighter","F",.2,"shield",["Tebas Kunci","Gerbang","Gembok Rapat"],["Hansip","Gusi","Joyo"]],
["Gusi","Assassin","F",-.2,"dash",["Gigit","Menghilang","Senyum Terakhir"],["Granjer","Hanab","Kagu"]],
["Nolen","Assassin","F",.3,"burst",["Jarum Menit","Putar Balik","Detik Nol"],["Granjer","Sikelop","Aman"]],
["Joyo","Assassin","M",0,"aoe",["Bilah Wayang","Bayangan","Pagelaran Terakhir"],["Nolen","Esteh","Popol"]],
["Sunsun","Fighter","F",.4,"rage",["Cakram Fajar","Lompat Terik","Matahari Kembar"],["Aman","Joyo","Hansip"]],
["Nanas","Mage","M",-.3,"burst",["Duri","Sisik Pelindung","Duri Emas"],["Sunsun","Tamu","Gusi"]],
["Lunak","Mage","M",.1,"slow",["Bola Air","Kabut","Samudra Awan"],["Sunsun","Gerobak","Brodi"]],
["Sikelop","Mage","M",.2,"aoe",["Tembakan Lensa","Fokus","Mata Badai"],["Lunak","Lampu","Rujak"]],
["Kagu","Mage","M",0,"stun",["Hempas Bulu","Terbang Rendah","Badai Bulu"],["Hansip","Klint","Nanas"]],
["Gorden","Mage","M",.3,"aoe",["Tangan Bayangan","Lipatan","Tirai Merah"],["Kagu","Sikelop","Aman"]],
["Cicil","Mage","M",.9,"rage",["Koin Tajam","Bunga Harian","Jatuh Tempo"],["Bakso","Gatot","Gorden"]],
["Brodi","Marksman","F",-.2,"burst",["Peluru Api","Gas Pol","Knalpot Naga"],["Melis","Paket","Tamu"]],
["Klint","Marksman","F",.5,"rage",["Tembak Tempa","Gema","Lonceng Perang"],["Gatot","Bakso","Brodi"]],
["Granjer","Marksman","F",.8,"aoe",["Tembak Biji","Akar","Musim Panen"],["Kurma","Klint","Gerobak"]],
["Melis","Marksman","F",.4,"slow",["Panah Madu","Kawanan","Sarang Madu"],["Raja","Badak","Popol"]],
["Popol","Marksman","M",0,"aoe",["Jagung Panas","Lompat Letup","Letupan Besar"],["Esteh","Nanas","Rujak"]],
["Hanab","Marksman","M",.7,"stun",["Kembang Api","Percik","Malam Tahun Baru"],["Melis","Jauh","Gorden"]],
["Bakso","Tank","F",0,"stun",["Bola Besi","Uap Panas","Kuah Mendidih"],["Nolen","Popol","Joyo"]],
["Gerobak","Tank","F",-.2,"stun",["Roda Kiri","Dorong","Roda Api"],["Hanab","Cicil","Klint"]],
["Kurma","Tank","F",.2,"shield",["Tebas Pasir","Perisai Surya","Oase Abadi"],["Nanas","Sikelop","Hanab"]],
["Gatot","Tank","M",.1,"slow",["Hantam Batu","Retak","Gapura Runtuh"],["Badak","Paket","Lampu"]],
["Esteh","Support","M",.3,"heal",["Serpihan Es","Embun","Es Abadi"],["Rujak","Cicil","Gerobak"]],
["Rujak","Fighter","F",-.3,"stun",["Palu Pedas","Lompat Sambal","Ulekan Api"],["Kurma","Bakso","Kagu"]]];
const SYN=[["Esteh","Granjer"],["Gerobak","Paket"],["Gatot","Hanab"],["Kurma","Cicil"],["Bakso","Gorden"],["Rujak","Sikelop"],["Kagu","Brodi"],["Lunak","Melis"],["Badak","Popol"],["Raja","Esteh"],["Jauh","Hansip"],["Aman","Nanas"],["Lampu","Joyo"],["Tamu","Gerobak"],["Sunsun","Kurma"],["Nolen","Gatot"],["Gusi","Bakso"],["Klint","Rujak"]];
const BAL={"Sunsun":1.058,"Joyo":1.028,"Cicil":1.043,"Hansip":0.943,"Badak":1.042,"Lampu":0.965,"Lunak":0.964};
const H={},HR=D.map(d=>d[0]);D.forEach((d,i)=>{H[d[0]]={n:d[0],kls:d[1],dm:d[2],cv:d[3],ult:d[4],sk:d[5],vs:d[6],role:Math.floor(i/6),weak:[]}});HR.forEach(a=>H[a].vs.forEach(b=>H[b].weak.push(a)));
const TR={clutch:["Clutch","Lebih kuat setelah menit 10"],agresif:["Agresif","Damage naik di awal, lebih mudah gugur"],tenang:["Tenang","Permainannya jarang naik turun"],kapten:["Kapten","Menambah kekompakan tim"],rajin:["Rajin","Hasil latihan lebih besar"]};
// usia: muda gugup sampai banyak bertanding, puncak 19-24, lalu menurun. belajar: kecepatan berkembang
const usia=a=>a>=29?.95:a>=28?.96:a>=27?.972:a>=26?.984:a>=25?.993:1,gugup=p=>Math.max(0,.04*(1-((p.xp??((p.age??20)-15)*12)+(p.mp||0))/55)),umur=p=>usia(p.age??21)*(1-gugup(p)),belajar=a=>a<=17?1.35:a<=20?1.15:a<=23?1:a<=25?.6:a<=27?.3:.12;
const ovr=p=>Math.round(p.mek*.3+p.mak*.25+p.lan*.2+p.tf*.25),ms=(p,h)=>p.ms?.[h]??(H[h]?.role===p.role?35:15),ln=Math.log;
const net=(a,bs)=>bs.reduce((n,b)=>n+(H[a].vs.includes(b)?1:0)-(H[b].vs.includes(a)?1:0),0),syn=hs=>SYN.filter(s=>hs.includes(s[0])&&hs.includes(s[1]));
const comp=hs=>{const k=hs.map(h=>H[h]),o=[];if(!k.some(h=>h.kls==="Tank"))o.push("Tidak ada tank");if(k.every(h=>h.dm==="F")||k.filter(h=>h.dm==="M").length>=5)o.push("Damage satu jenis");if(!k.some(h=>["stun","slow"].includes(h.ult)))o.push("Kurang pengunci lawan");return o};
// T: {pl, hs, off, chem, coach}
const side=(T,E)=>{const hs=T.hs,sy=syn(hs),cp=comp(hs),F={pemain:0,usia:0,kondisi:0,kuasa:0,counter:0,susunan:0,kompak:0,coach:0,taktik:0},kap=T.kap??(T.pl.some(p=>p.tr==="kapten")?6:0);
 const U=T.pl.map((p,i)=>{const h=H[hs[i]],o=ovr(p),f={pemain:ln(1+(o-52)*.018),usia:ln(umur(p)),kondisi:ln(.88+.12*p.sta/100)+ln(.97+.05*p.mor/100)+(T.talk||0)+ln(1-.055*(p.tl||0)/100),kuasa:ln(.93+.12*ms(p,h.n)/100)+(T.off?.[i]?ln(.84):0),counter:E?Math.max(-.2,Math.min(.2,E.hs.reduce((n,x)=>n+(h.vs.includes(x)?.075:0)-(h.weak.includes(x)?.075:0),0))):0,susunan:sy.filter(s=>s.includes(h.n)).length*.03-cp.length*.03,kompak:ln(1+(Math.min(100,T.chem+kap)-50)*.0008),coach:ln(1+((T.coach?.tak??40)-50)*.0014),taktik:T.str||0};let t=0;for(const k in f){F[k]+=f[k]/5;t+=f[k]}
  const c=CL[h.kls],b=BAL[h.n]||1;return{name:p.n,hero:h.n,sk:Math.exp(t),hm:c[0]*b,dm:c[1]*b,cv:h.cv,ult:h.ult,un:h.sk[2],vs:h.vs,lan:1+(p.lan-o)*.008,tf:1+(p.tf-o)*.008,far:1+(p.mak-52)*.006,kon:p.kon,tr:p.tr}});return{U,F,sy,cp}};
const W={f:5.9};
const sig=x=>1/(1+Math.exp(-x));
const evaluate=(A,B)=>{const a=side(A,B),b=side(B,A),c=A.hs.reduce((n,h)=>n+net(h,B.hs),0),L={};for(const k in a.F)L[k]=(a.F[k]-b.F[k])*W.f;const x=Object.values(L).reduce((n,v)=>n+v,0),p=sig(x),pts={};const d=Math.abs(x)>1e-6?(p-.5)/x:.25;for(const k in L)pts[k]=L[k]*d*100;return{a,b,p,x,pts,net:c}};
const NM={pemain:"Kemampuan pemain",usia:"Usia pemain",counter:"Counter hero",kuasa:"Penguasaan hero",susunan:"Susunan hero",kondisi:"Stamina dan mental",kompak:"Kekompakan",coach:"Taktik coach",taktik:"Rencana main"};
// nilai hero untuk draft; coach yang bagus menilai lebih akurat
const value=(h,T,E,dr,R=Math.random)=>{const r=H[h].role,p=T.pl[r];return ms(p,h)/100*1.5+net(h,E.hs)*.34+(syn([...T.hs,h]).length-syn(T.hs).length)*.35+(R()-.5)*(1-dr/100)*2.4};
const live=(g,x0)=>{const L={t:.08,o:.2,k:.06},tw=s=>g.T.filter(t=>t.s!==s&&t.down).length,q=Math.min(1,g.t/700);if(g.over>=0)return g.over?0:1;return sig(x0*(1-q*.75)*1.2+L.t*(tw(0)-tw(1))+L.o*((g.lord[0]-g.lord[1])*2+g.turtle[0]-g.turtle[1])+L.k*(g.H.filter(h=>h.s===1&&h.dead).length-g.H.filter(h=>h.s===0&&h.dead).length))};
return{belajar,umur,RL,H,HR,CL,UL,TR,SYN,NM,ovr,ms,net,syn,comp,side,evaluate,value,live,sig}})();
if(typeof module!=="undefined")module.exports=Sys;
