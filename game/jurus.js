// Efek visual jurus saat war. Tiap hero punya warna sendiri dari gambarnya, dan tiap jurus punya pasangan gerak dan benda yang tidak dipakai hero lain.
// Format: [warna utama terang gelap, skill 1, skill 2, ultimate]. Tiap jurus: "gerak benda jumlah". Benda ada di motif.js.
// Semua digambar sendiri dengan kode, tanpa gambar dari game lain.
const Jurus=(()=>{
const T={
Rhogar:["#e5452f #ffd2bd #5d6069","tembok cula 3","kubah zirah","seruduk batu"],
Jettan:["#ff8a2b #ffe9c4 #33373f","bola peti","dash api","terbang roket"],
Luxara:["#f2b62c #fff6cc #6b4a22","laser tombak","aura lentera","ledak sinar"],
Rhaevan:["#e9b93a #fff4c2 #24211f","hujan tombak 4","gelombang mahkota","segel mahkota"],
Kaelan:["#5aa9e0 #e2f6ff #27446b","sabet angin 2","lompat angin","jalan jejak"],
Varnok:["#2fd97a #d9ffe4 #5a2a1c","pulang gada 2","dash topeng","aura topeng"],
Darekin:["#e8743a #ffe0bd #7a2f1c","kerucut debu 3","zona kompas 8","tornado debu"],
Sembara:["#f0a63a #fff0c8 #5b3a20","tinju tangan 3","kubah tetes","pulih tangan 8"],
Daxel:["#a05cf0 #f3e2ff #6a4a1c","bola dadu 2","dash dadu","jatuh dadu 6"],
Frostris:["#6fd0f5 #f0fcff #7a2438","tombak trisula","kubah es","hantam es 2"],
Neritha:["#2fc0a4 #defff6 #1f6a63","jalur karang","kubah kerang","pusar mutiara"],
Sajiro:["#3f93ff #dff0ff #2b2f38","tinju wajan 1","kerucut api 4","putar wajan 3"],
Traver:["#ffe27a #fffbe2 #34383d","jalur ban","jaring lumpur","laser lampu"],
Marmok:["#d9dde4 #ffffff #8a7a5e","tombak pahat","ledak marmer","jatuh pahat 1"],
Rangga:["#e0362e #ffc9b0 #4a4f57","kait rantai","gelombang kepalan 1","aura kepalan"],
Kernak:["#b9783c #ffe0b0 #4f3118","hantam gada 1","kubah cangkang","jatuh gada 1"],
Golano:["#ff7a26 #fff0c0 #1f7a3a","bola sepak","dash sepak","panah sepak 3"],
Panjiara:["#e23440 #ffffff #8a2028","tombak bendera","aura bendera","segel bendera"],
Orlienne:["#ff8fa0 #ffeadf #a85a4a","pulang cincin","lompat cincin","ikat cincin"],
Ragatan:["#cf9440 #ffe9ba #5f3d1a","sabet rotan 2","jaring rotan","pusar rotan"],
Niagor:["#f5c13a #fff3c0 #2a6fb0","sabet peti 1","kawanan koin 6","ledak koin"],
Auremar:["#f0b32c #fff2bd #6b4418","tebas golok 2","gelombang singa 1","seruduk singa"],
Rhex:["#ff5a2a #ffd79a #7a1c1c","tinju kepalan 3","kubah kepalan","aura api"],
Vandra:["#a869f2 #ecdcff #4a6288","hantam martil 1","jatuh martil 1","jalan martil"],
Chordar:["#f28a34 #ffe6bf #6a3818","bilah kapak 1","dash nada","zona nada 8"],
Inkwren:["#8a4fd6 #e3cfff #1d1730","tebas pena 2","jaring tinta","segel pena"],
Lunetha:["#b9c7da #ffffff #45598a","kait bulan","tebas bulan 2","jatuh bulan 1"],
Medran:["#4fd67c #effff2 #b9c4c0","sabet pedang 2","pulih botol 4","zona palang 6"],
Ferrik:["#6fcf5a #eaffde #525c55","sedot baut","kipas baut 5","terbang baut"],
Zhenvar:["#cfd4de #ffffff #15171f","tombak yin","panah yin 1","pusar yin"],
Gardaka:["#38dd5c #e2ffd9 #22402c","petir pentung 2","dash pentung","putar pentung 4"],
Locken:["#7fd0ff #ffffff #7d8896","tebas kunci 2","gerbang gembok","ikat gembok"],
Vexin:["#e2418f #ffe0ee #2c1a2b","bilah taring 2","asap taring","kipas belati 7"],
Veyra:["#9b6bff #efe3ff #4a3a78","panah jarumjam 1","gerbang jarumjam","waktu jarumjam"],
Ragawira:["#d9a53c #fff0c0 #5c3f1c","kawanan wayang 4","dash wayang","zona wayang 8"],
Surania:["#ff9a26 #fff2b8 #8a4412","pulang cakram","lompat cakram","putar cakram 2"],
Farren:["#f04a34 #ffe9a0 #8a2a1c","jatuh kapak 1","laser air","zona sirene 6"],
Revik:["#d8303a #ffb3a8 #1f1c20","putar gerigi 3","asap gerigi","tebas gerigi 6"],
Axler:["#ff7d35 #f4fbff #66727e","bilah roda 1","dash roda","jalan roda"],
Swaran:["#7fd06a #f0ffe2 #4f5f2c","panah nada 3","gelombang nada 2","aura nada"],
Voltian:["#3fa0ff #e5f6ff #2a4a78","tinju petir 3","dash petir","petir kepalan 5"],
Nayara:["#ff5b34 #ffe7a6 #a8761c","sabet kipas 1","ikat pita","putar kipas 5"],
Sundari:["#e24a7a #ffdfe8 #7a1f3f","bilah kujang 2","lompat kujang","tebas kujang 5"],
Scravik:["#e0a83a #fff3cc #5a5f66","hantam kaleng 1","kubah kaleng","tornado kaleng"],
Relayn:["#4fd0b8 #e0fff6 #44562f","tombak antena","gelombang antena 2","zona antena 6"],
Senjari:["#ff8238 #ffe0b0 #6a2a4a","sabet sabit 2","jalur sabit","jatuh mentari 1"],
Zephren:["#a5d8f5 #ffffff #5f86b0","tebas angin 3","asap angin","putar pedang 6"],
Jinvar:["#2fc46a #e2ffe6 #1d5a3a","tombak giok","kubah sisik","petir giok 4"],
Shizhan:["#f0442f #ffe48a #8f1c1c","lompat barong 1","ledak petasan","jalan barong"],
Vantessa:["#6fc3ea #f2fcff #3f6080","pulang baling","sedot baling","tornado baling"],
Dashen:["#4cf03c #eaffdf #20301f","bola paket","dash neon","jalan neon"],
Vortan:["#4f9fd8 #e6fbff #22335e","bilah belati 2","kawanan gelembung 5","pusar gelembung"],
Nyxar:["#4a90ff #dcebff #14161e","tebas kerambit 2","klon kerambit 2","celah kerambit"],
Mayuryn:["#1fc4a8 #dcfff2 #1f4fa8","panah merak 3","kipas merak 7","hujan merak 8"],
Verdan:["#f5cf5a #fffbe0 #2a2a2f","jatuh palusidang 1","zona timbangan 4","segel palusidang"],
Saffira:["#ffab1f #fff0b5 #9a4a12","sabet rempah 1","kerucut rempah 3","aura rempah"],
Glazren:["#8fdcff #ffffff #6f8fb8","bilah kaca 3","segitiga kaca","pantul kaca 5"],
Acrielle:["#ff4a3a #ffe9a8 #8a1f28","putar lampion 2","lompat lampion 1","hujan lampion 6"],
Sparka:["#2fa8ff #dff6ff #10131c","panah belati 2","asap petir","pantul petir 5"],
Frostel:["#e23c3c #f4fbff #1f7a44","bilah lonceng 2","seruduk lonceng","zona salju 8"],
Nalindra:["#d8d02c #fdffc4 #4f8a2a","jalur duri","kubah duri","hujan duri 9"],
Nairu:["#58b8f0 #f2fcff #3c78b8","bola tetes 1","asap awan","gelombang awan 3"],
Orvex:["#4a9cff #e6f7ff #8a5230","bola mata 2","laser mata","pusar mata"],
Avelis:["#b8c0cc #ffffff #5a626e","kipas bulu 5","terbang bulu","tornado bulu"],
Vespern:["#d8202e #ffb8b0 #3a1018","kait cakar","kubah tirai","tembok tirai"],
Auric:["#f0c040 #fff6c8 #1f5a3c","bilah koin 3","pantul koin 4","jatuh koin 8"],
Lyrisse:["#b58cff #f8f0ff #5d4a9a","panah senar 3","hantam nada 1","aura senar"],
Borelia:["#3fe0a0 #e9d8ff #6a3aa8","pulang pita","tembok pita","hujan es 7"],
Chaelin:["#ffb070 #fff3e0 #b03a2c","kawanan burung 3","jatuh teko 1","laser teko"],
Aromir:["#edc355 #fffbe6 #9a7428","bola botol 1","asap botol","zona botol 6"],
Prismelle:["#4fd8d0 #ffffff #6a7fc8","pantul prisma 4","segitiga prisma","laser prisma 5"],
Sablier:["#d8aa5c #fff2d0 #6e4b28","kawanan pasir 8","gerbang jampasir","waktu jampasir"],
Reagena:["#9f4fe8 #b8ff9a #3f7a4a","bola tabung 2","hujan tabung 3","ledak tabung"],
Moyan:["#3c4048 #ffffff #101216","sabet tinta 2","gerbang tinta","terbang naga"],
Nyflora:["#c06cff #ffe6ff #4f2a80","kipas kelopak 5","asap kelopak","bunga kelopak 9"],
Gustar:["#a9bccb #f6fcff #6e5a44","sedot angin","kerucut uap 4","tornado angin"],
Sigella:["#f03a4f #fff0ea #7a1626","kartu surat 4","panah panahan 1","hujan surat 8"],
Lyrafyr:["#3f8fff #e3f3ff #c8702a","bola api 1","kipas senar 4","putar nada 6"],
Facetia:["#1fd6cc #e4fffc #17757a","laser kristal","segitiga kristal","jatuh kristal 1"],
Archivon:["#ffd257 #ffffff #b08a3a","panah kunci 1","segel kunci","kawanan halaman 12"],
Astranea:["#6f8cff #fff6c8 #232f78","ikat bintang","jaring bintang","rasi bintang 12"],
Fulgra:["#ffd21f #fffbd0 #2c2a24","petir steker 1","jaring steker","tornado petir"],
Brasson:["#b04fe6 #ffe79a #5a2a80","panah terompet 1","kipas nada 5","kerucut terompet 4"],
Citrano:["#ff9d2e #f2ffc0 #4f9a2c","ledak jeruk","sedot jeruk","gelombang jeruk 3"],
Ignarro:["#4f8cff #ffd9a0 #1c1e24","panah peluru 1","dash knalpot","kerucut knalpot 4"],
Kessra:["#f0b04a #fff2cc #8a4a28","panah lonceng 1","zona lonceng 4","gelombang lonceng 3"],
Gantara:["#8fce4a #f4ffd2 #5a5a24","panah biji 6","akar daun 5","kipas biji 7"],
Vespra:["#ffbb26 #fff3b4 #6a3c12","panah madu 1","kawanan lebah 7","zona madu 6"],
Jagran:["#ffc63c #ffffff #d0392f","bola jagung 1","lompat jagung 1","ledak popcorn"],
Pyrella:["#ff4f7f #ffe89a #243a7a","panah kembang 1","kipas kembang 5","hujan kembang 8"],
Cadensa:["#ff4fa8 #ffe4f4 #6f2a70","gelombang drum 1","dash drum","hantam drum 4"],
Timbrak:["#d8492f #ffdca0 #4a2a1a","pulang kapak","tebas kapak 2","jatuh kayu 3"],
Rulessa:["#9cc8f2 #ffffff #2c4478","panah penggaris 1","asap kapur","segitiga penggaris"],
Misara:["#f5d060 #fffbd8 #5f8a4a","ikat mi","zona mangkuk 5","jatuh mangkuk 1"],
Murkwyn:["#8fdc2c #eaffb8 #35461f","asap lumut","jalur lumut","laser lumut"],
Magmorn:["#ff5a1f #ffd88a #221a1c","panah lava 3","kipas lava 5","ledak lava"],
Cirra:["#5fb0ff #ffffff #2c62b0","bola awan 1","lompat petir 1","hujan awan 8"],
Bramor:["#ff8f1f #ffeaa8 #5a4030","pulang bolabesi","zona uap 5","ledak bolabesi"],
Rodaq:["#f0531f #ffd860 #4c2a24","bola roda 1","seruduk perisai","putar roda 2"],
Sahram:["#e8c05a #e0fff8 #1f8f92","sabet pasir 2","kubah mentari","pulih tetes 8"],
Terrakon:["#3fa4ff #dff4ff #5f5a50","hantam batu 1","jalur batu","jatuh gapura 2"],
Embunia:["#4fd8b0 #f2fffb #1f6f56","kipas es 5","pulih salju 6","segel es"],
Ravasha:["#f5381f #ffd070 #4a1c18","hantam ulekan 1","lompat cabai 1","jatuh ulekan 1"],
Sylvara:["#6fc83a #edffc8 #4a3a1f","akar sulur 6","kubah daun","jalur sulur"],
Orban:["#3f8cff #e2f0ff #7a5a34","jatuh bumi 1","pusar bumi","hujan batu 7"],
Sulvok:["#d8d02a #ffffc0 #5a4a1c","bola belerang 2","kubah belerang","asap belerang"],
Gildan:["#f5b82a #fff4c0 #7d8490","tinju keripik 1","kipas keripik 6","ledak keripik"],
Cinzara:["#b4d2ec #ffffff #54687f","tebas gunting 2","ikat film","celah film"],
Caprion:["#4f74c8 #fff0d0 #1f2c54","jatuh stempel 1","kipas surat 5","segel stempel"],
Crystor:["#ff77b8 #fff0f8 #c0406f","hantam permen 1","kubah permen","pulih permen 8"],
Tenar:["#e8d8b0 #ffffff #8d8472","tombak jarum","jaring benang","kubah benang"],
Brinegar:["#2f8fc8 #e2f8ff #3f4a58","kait jangkar","tembok karang 3","seruduk ombak"],
Miralyn:["#d4e2f6 #ffffff #4a5fae","sabet cermin 1","kubah cermin","pantul cermin 5"],
Bastor:["#d8663f #ffdcc0 #6f3a2a","tinju palukotak 1","tembok bata 3","hujan bata 8"],
Railan:["#f0b84f #fff0c8 #2a2c33","jalan rel","gelombang uap 2","seruduk lokomotif"],
Lumessa:["#ff9fc0 #fff6d8 #c05a7c","bola lentera 1","pulih palang 5","kubah lentera"],
Nirmala:["#4fc86a #e8ffd8 #1f5a38","kerucut jamu 3","bola kendi 1","ikat jamu"],
Delvar:["#c88a48 #ffe9bf #5a4028","bola tanah 1","gerbang sekop","hujan permata 8"],
Giltara:["#f7d768 #ffffff #b08c3a","kubah koin","pulih timbangan 4","hujan koin 10"],
Equinar:["#e8923a #fff0b8 #3f8a4a","kawanan daun 7","bunga daun 8","waktu kalender"],
Nivaro:["#7fd4ff #fff6ea #b07a50","bola eskrim 1","hujan meses 9","tornado eskrim"],
Samudra:["#2f9ae0 #e6fbff #7a4a28","gelombang ombak 2","pulih ombak 6","hantam genderang 3"]};
const PI=Math.PI,Q=v=>Math.max(0,Math.min(1,v)),keluar=v=>1-(1-v)*(1-v),cos=Math.cos,sin=Math.sin;
let c,A,B,D,S,MM,V,WR;
const ln=(...p)=>{c.beginPath();for(let i=0;i<p.length;i+=2)i?c.lineTo(p[i],p[i+1]):c.moveTo(p[i],p[i+1]);c.stroke()};
const isi=(col,...p)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<p.length;i+=2)i?c.lineTo(p[i],p[i+1]):c.moveTo(p[i],p[i+1]);c.closePath();c.fill()};
const bul=(x,y,r,w,col)=>{if(r<=0)return;c.lineWidth=w;c.strokeStyle=col||A;c.beginPath();c.arc(x,y,r,0,7);c.stroke()};
const tit=(x,y,r,col)=>{if(r<=0)return;c.fillStyle=col||A;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
// cahaya bulat dicetak sekali tiap warna, lalu ditempel
const CH={},cahaya=()=>{const k=A+B;if(CH[k])return CH[k];const o=document.createElement("canvas");o.width=o.height=64;const x=o.getContext("2d"),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,B);g.addColorStop(.35,A);g.addColorStop(1,A+"00");x.fillStyle=g;x.fillRect(0,0,64,64);return CH[k]=o};
const sinar=(x,y,r,a=1)=>{if(r<=0)return;const o=c.globalAlpha,m=c.globalCompositeOperation;c.globalAlpha=o*a;c.globalCompositeOperation="lighter";c.drawImage(cahaya(),x-r,y-r,r*2,r*2);c.globalCompositeOperation=m;c.globalAlpha=o};
// benda khas jurus ini. s jari-jari, a arah hadap, sp putaran
const M=(x,y,s,a=0,sp=0,al=1)=>{if(s<=.4||al<=0)return;const k=Motif.K[MM].arah,g=Motif.ambil(MM,WR),o=c.globalAlpha;c.save();c.globalAlpha=o*al;c.translate(x,y);if(k===1){c.rotate(a);if(cos(a)<0)c.scale(1,-1)}else c.rotate(k===2?sp:sin(sp)*.14);const w=s*2.7;c.drawImage(g,-w/2,-w/2,w,w);c.restore()};
const sab=(x,y,r,a,p,w)=>{c.fillStyle=A;c.beginPath();c.arc(x,y,r,a-p,a+p);c.quadraticCurveTo(x+cos(a)*(r-w*2.4),y+sin(a)*(r-w*2.4),x+cos(a-p)*r,y+sin(a-p)*r);c.fill();c.lineWidth=1.4;c.strokeStyle=B;c.beginPath();c.arc(x,y,r,a-p,a+p);c.stroke()};
const kilat=(x,y,X,Y,seed,w=2.4)=>{const L=Math.hypot(X-x,Y-y)||1,nx=-(Y-y)/L,ny=(X-x)/L,p=[x,y];for(let i=1;i<6;i++){const k=i/6,o=sin(seed*13.7+i*41.3)*L*.11;p.push(x+(X-x)*k+nx*o,y+(Y-y)*k+ny*o)}p.push(X,Y);c.lineWidth=w*2.4;c.strokeStyle=A;ln(...p);c.lineWidth=w*.8;c.strokeStyle=B;ln(...p)};
// enam gaya benturan, dipilih tetap per hero dan jurus
const kena=(x,y,q,r,n=7,s=0)=>{if(q<=0||q>=1)return;const R=r*keluar(q),w=1-q;sinar(x,y,r*w*.95);
 if(V===0){bul(x,y,R,2.6*w+.3);for(let i=0;i<n;i++){const a=s+i*2*PI/n;c.lineWidth=2*w+.3;c.strokeStyle=B;ln(x+cos(a)*R*.7,y+sin(a)*R*.7,x+cos(a)*R*1.15,y+sin(a)*R*1.15)}}
 else if(V===1){bul(x,y,R,3*w+.3);bul(x,y,R*.62,1.6*w+.2,B)}
 else if(V===2){for(let i=0;i<n;i++){const a=s+i*2*PI/n,d=R*(.75+.4*(i%2)),z=3.4*w*S;isi(i%2?A:B,x+cos(a)*(d+z*1.6),y+sin(a)*(d+z*1.6),x+cos(a+1.57)*z*.6+cos(a)*d,y+sin(a+1.57)*z*.6+sin(a)*d,x+cos(a)*(d-z),y+sin(a)*(d-z),x+cos(a-1.57)*z*.6+cos(a)*d,y+sin(a-1.57)*z*.6+sin(a)*d)}}
 else if(V===3){const p=[];for(let j=0;j<16;j++){const a=s+j*.3927,z=(j%2?R*1.1:R*.45);p.push(x+cos(a)*z,y+sin(a)*z)}const o=c.globalAlpha;c.globalAlpha=o*w*.75;isi(A,...p);c.globalAlpha=o;bul(x,y,R*.5,1.6*w,B)}
 else if(V===4){for(const k of[1,.66]){c.lineWidth=(k===1?3:1.5)*w+.3;c.strokeStyle=k===1?A:B;c.beginPath();c.ellipse(x,y+r*.18,R*1.15*k,R*.5*k,0,0,7);c.stroke()}for(let i=0;i<n;i++){const a=s+i*2*PI/n;tit(x+cos(a)*R*.8,y+r*.18+sin(a)*R*.35-sin(q*PI)*r*.55,2.2*w*S,i%2?A:B)}}
 else for(let i=0;i<n;i++){const a=s+i*2*PI/n+q*1.4;c.lineWidth=3*w+.3;c.strokeStyle=i%2?B:A;c.beginPath();c.arc(x,y,R*(i%2?.8:1.05),a,a+.55);c.stroke()}
 if(r>19*S)for(let i=0;i<3;i++){const a=s+i*2.094+.5,d=R*1.05;M(x+cos(a)*d,y+sin(a)*d-sin(q*PI)*6,4.4*S*(1-q*.45),a,s+q*6,w)}};
const rantai=(x,y,X,Y)=>{const L=Math.hypot(X-x,Y-y),n=Math.max(2,L/6|0),a=Math.atan2(Y-y,X-x);c.strokeStyle=B;c.lineWidth=1.3;for(let i=0;i<n;i++){const k=(i+.5)/n;c.beginPath();c.ellipse(x+(X-x)*k,y+(Y-y)*k,3.6,i%2?1:2,a,0,7);c.stroke()}};
const retak=(x,y,r,q,s,n=7)=>{c.strokeStyle=A;for(let i=0;i<n;i++){const a=s+i*2*PI/n,R=r*Q(q*3.5)*(.75+.25*sin(i*7+s));c.lineWidth=3*(1-q)+.6;ln(x+cos(a)*7,y+sin(a)*7,x+cos(a+.2)*R*.55,y+sin(a+.2)*R*.55,x+cos(a-.05)*R,y+sin(a-.05)*R)}};
const hantu=(x,y,r,a)=>{const o=c.globalAlpha;c.globalAlpha=o*a;tit(x,y,r,A);bul(x,y,r,1.6,B);c.globalAlpha=o};
// f: asal x,y  sasaran X,Y  sudut a  jarak j  acak r  L: posisi lawan di sekitar  K: posisi teman di sekitar
const G={
bola(f,q,n){for(let i=0;i<n;i++){const z=Q(q*2.4-i*.3),o=(i-(n-1)/2)*9,h=V%2?sin(z*PI)*9:0,px=-sin(f.a)*o*sin(z*PI),py=cos(f.a)*o*sin(z*PI),x=f.x+(f.X-f.x)*z+px,y=f.y+(f.Y-f.y)*z+py-h;if(z>0&&z<1){for(let k=1;k<5;k++)hantu(x-cos(f.a)*k*4,y-sin(f.a)*k*4,(5-k)*S,.3/k);sinar(x,y,14*S,.8);M(x,y,9*S,f.a,q*14+i)}else if(z>=1)kena(f.X+o*.5,f.Y,(q*2.4-i*.3-1)/1.3,27*S,8,f.r)}},
panah(f,q,n){for(let i=0;i<n;i++){const z=q*3-i*(1.4/n);if(z<=0)continue;const o=(i-(n-1)/2)*4.6,x0=f.x-sin(f.a)*o,y0=f.y+cos(f.a)*o,X=f.X-sin(f.a)*o,Y=f.Y+cos(f.a)*o;if(z<1){const x=x0+(X-x0)*z,y=y0+(Y-y0)*z,g=n===1?28:18;c.lineWidth=(n===1?4.5:2.8)*S;c.strokeStyle=A;ln(x-cos(f.a)*g,y-sin(f.a)*g,x,y);c.lineWidth=1.4*S;c.strokeStyle=B;ln(x-cos(f.a)*g*.7,y-sin(f.a)*g*.7,x,y);M(x,y,(n===1?9.5:6.4)*S,f.a,q*16+i)}else kena(X,Y,z-1,(n===1?25:13)*S,5,f.r+i)}},
bilah(f,q,n){for(let i=0;i<n;i++){const z=Q(q*2.2-i*(.8/n)),b=f.a+(i-(n-1)/2)*.3,w=sin(z*PI)*(i-(n-1)/2)*11,x=f.x+(f.X-f.x)*z+cos(b+1.57)*w,y=f.y+(f.Y-f.y)*z+sin(b+1.57)*w,s=q*24+i;if(z>0&&z<1){for(let k=1;k<4;k++)sab(x-cos(f.a)*k*4,y-sin(f.a)*k*4,(8-k)*S,s-k*.6,.8,2);const o=Motif.K[MM].arah;M(x,y,9*S,o===1?s:f.a,s)}else if(z>=1)kena(f.X,f.Y,(q*2.2-i*.8/n-1)/1.1,21*S,5,s)}},
kartu(f,q,n){for(let i=0;i<n;i++){const z=Q(q*2.6-i*.26),x=f.x+(f.X-f.x)*z,y=f.y+(f.Y-f.y)*z-sin(z*PI)*(8+i*3);if(z>0&&z<1){sinar(x,y,9*S,.5);M(x,y,7.6*S,f.a,sin(q*14+i)*.7)}else if(z>=1)kena(f.X,f.Y,(q*2.6-i*.26-1)/1.2,16*S,5,i)}},
pulang(f,q,n){const J=f.j+22;for(let i=0;i<n;i++){const s=(n>1?(i?1:-1):V%2?1:-1)*16,P=b=>{const Z=sin(b*PI),w=s*sin(b*2*PI);return[f.x+cos(f.a)*J*Z-sin(f.a)*w,f.y+sin(f.a)*J*Z+cos(f.a)*w]};for(let k=5;k--;){const[x,y]=P(Math.max(0,q-k*.03));hantu(x,y,(6-k)*S,.16)}const[x,y]=P(q);sinar(x,y,14*S,.6);M(x,y,11*S,q*26,q*26);if(q>.42&&q<.95)kena(f.X,f.Y,(q-.42)/.53,20*S,6,f.r)}},
kipas(f,q,n){for(let i=0;i<n;i++){const b=f.a+(i-(n-1)/2)*(n>6?.19:.24),z=Q(q*2.2),d=12+z*(f.j+26),x=f.x+cos(b)*d,y=f.y+sin(b)*d;if(z<1){c.lineWidth=2.6*S;c.strokeStyle=A;ln(x-cos(b)*17,y-sin(b)*17,x,y);M(x,y,7*S,b,q*18+i)}else kena(x,y,(q*2.2-1)/1.2,13*S,5,i)}},
hujan(f,q,n){const o=c.globalAlpha;c.globalAlpha=o*.55*(1-q);bul(f.X,f.Y,31*S,1.4);c.globalAlpha=o;for(let i=0;i<n;i++){const z=q*2.6-i*(1.35/n);if(z<=0)continue;const a=f.r+i*2.4,d=(i%3)*11*S,X=f.X+cos(a)*d,Y=f.Y+sin(a)*d*.8,m=V%2?1:-1;if(z<1){const x=X+m*30*(1-z),y=Y-66*(1-z);c.lineWidth=2.6*S;c.strokeStyle=A;ln(x+m*10,y-22,x,y);M(x,y,7.4*S,Math.atan2(66,-m*30),q*12+i)}else kena(X,Y,(z-1)/1.1,18*S,6,a)}},
jatuh(f,q,n){for(let i=0;i<n;i++){const z=q*2.6-i*(1.2/n),a=f.r+i*2.4,d=n>1?8+(i%3)*9:0,X=f.X+cos(a)*d,Y=f.Y+sin(a)*d*.8,k=(n>2?7.4:n>1?11:17)*S;if(z<=0)continue;const u=Q(z),y=Y-(n>2?52:70)*(1-u*u);if(z<1){const m=c.globalAlpha;c.globalAlpha=m*.35*u;c.fillStyle="#04080c";c.beginPath();c.ellipse(X,Y+3,k*u,k*.4*u,0,0,7);c.fill();c.globalAlpha=m;sinar(X,y,k*1.3,.6)}else{if(n<3)retak(X,Y,k*1.7,(z-1)/1.6,a,7);kena(X,Y,(z-1)/1.4,(n>2?15:32)*S,7,a)}M(X,y-k*.5*(z<1?1:.7),k,1.57,n>2?a+q*8:(1-u)*2.4,z<1?1:1-(z-1)/1.6)}},
petir(f,q,n){for(let i=0;i<n;i++){const z=q*1.5-i*(.8/n);if(z<=0||z>.6)continue;const a=f.r+i*2.4,d=n>1?(i%4)*8*S:0,X=f.X+cos(a)*d,Y=f.Y+sin(a)*d,m=c.globalAlpha;c.globalAlpha=m*(z<.14||z>.22&&z<.36?1:.45);kilat(X+sin(a)*14,Y-78,X,Y,f.r+i+Math.floor(q*18),2.2*S);sinar(X,Y,17*S);c.globalAlpha=m;M(X,Y-7-z*14,8*S,-1.57,q*10,1-z);kena(X,Y,z/.6,18*S,5,a)}},
pantul(f,q,n){const P=[[f.x,f.y],[f.X,f.Y],...f.L.filter(p=>Math.hypot(p[0]-f.X,p[1]-f.Y)>6).slice(0,n-1)];while(P.length<n)P.push([f.X+cos(f.r+P.length*2.3)*26,f.Y+sin(f.r+P.length*2.3)*26]);for(let i=1;i<P.length;i++){const z=q*P.length*1.1-i+1;if(z<=0||z>1.9)continue;const k=Q(z*2),m=c.globalAlpha,[a,b]=P[i-1],[X,Y]=P[i],x=a+(X-a)*k,y=b+(Y-b)*k;c.globalAlpha=m*Q(1.9-z);if(MM==="petir")kilat(a,b,x,y,f.r+i+Math.floor(q*14),1.7*S);else{c.lineWidth=3.4*S;c.strokeStyle=A;ln(a,b,x,y);c.lineWidth=1.2*S;c.strokeStyle=B;ln(a,b,x,y)}c.globalAlpha=m;if(k<1)M(x,y,8*S,Math.atan2(Y-b,X-a),q*20);else kena(X,Y,(z-.5)/1.4,18*S,6,i)}},
laser(f,q,n){for(let i=0;i<n;i++){const z=Q(q*7-i*1.6),t=Q((1-q)*3),b=f.a+(n>1?(i-(n-1)/2)*.16:0),L=(f.j+58)*z,x=f.x+cos(b)*14,y=f.y+sin(b)*14,X=x+cos(b)*L,Y=y+sin(b)*L,w=n>1?["#ff6b6b","#ffd84a","#58d68a","#6aa8ff","#b77bff"][i%5]:A;if(z<=0)continue;const g=(1+sin(q*60)*.14)*t*S/(n>1?1.7:1);c.lineWidth=15*g;c.strokeStyle=w+"55";ln(x,y,X,Y);c.lineWidth=8*g;c.strokeStyle=w;ln(x,y,X,Y);c.lineWidth=3*g;c.strokeStyle=B;ln(x,y,X,Y);sinar(f.X,f.Y,20*g);if(n<2)for(let k=0;k<4;k++){const u=(q*2.6+k/4)%1;M(x+cos(b)*L*u,y+sin(b)*L*u,6.4*S,b,q*14+k,t*Q((1-u)*4))}}M(f.x+cos(f.a)*15,f.y+sin(f.a)*15,8.5*S,f.a,q*6,Q((1-q)*3))},
tombak(f,q){const z=Q(q*1.8),L=f.j+80,d=L*z,x=f.x+cos(f.a)*d,y=f.y+sin(f.a)*d,m=c.globalAlpha;c.lineWidth=6*(1-q)*S+.5;c.strokeStyle=A+"88";ln(f.x,f.y,x,y);c.lineWidth=2*(1-q)+.3;c.strokeStyle=B;ln(f.x+cos(f.a)*d*.4,f.y+sin(f.a)*d*.4,x,y);sinar(x,y,17*S,.7);c.globalAlpha=m*Q((1-q)*3);M(x,y,15*S,f.a,q*16);c.globalAlpha=m;if(d>f.j)kena(f.X,f.Y,(d-f.j)/80,28*S,8,f.r)},
kait(f,q,n){for(let i=0;i<n;i++){const b=f.a+(i-(n-1)/2)*.45,z=q<.35?q/.35:Q(1-(q-.45)/.45),d=13+(f.j+2)*z,x=f.x+cos(b)*d,y=f.y+sin(b)*d;c.lineWidth=2.4*S;c.strokeStyle=A;ln(f.x+cos(b)*13,f.y+sin(b)*13,x,y);rantai(f.x+cos(b)*13,f.y+sin(b)*13,x,y);sinar(x,y,11*S,.6);M(x,y,11*S,b,q*8);if(q>.33)kena(f.X,f.Y,(q-.33)/.45,19*S,6,f.r)}},
ikat(f,q){const P=f.L.length?f.L:[[f.X,f.Y]],z=Q(q*4);for(const[X,Y]of P){const x=f.x+(X-f.x)*z,y=f.y+(Y-f.y)*z,w=sin(q*30)*3;c.lineWidth=3.6*S;c.strokeStyle=A;c.beginPath();c.moveTo(f.x,f.y);c.quadraticCurveTo((f.x+x)/2+w*3,(f.y+y)/2-w*3,x,y);c.stroke();c.lineWidth=1.2;c.strokeStyle=B;c.stroke();if(z>=1){bul(X,Y,18+sin(q*20),1.8);for(let i=0;i<3;i++){const a=q*7+i*2.094;M(X+cos(a)*18,Y+sin(a)*13,6.6*S,a+1.57,a,Q((1-q)*4))}}else M(x,y,8*S,Math.atan2(Y-f.y,X-f.x),q*20)}},
jaring(f,q){const r=31*S*keluar(Q(q*3));c.strokeStyle=A;c.lineWidth=1.7;const n=V%2?8:6,t=2*PI/n;for(let i=0;i<n;i++)ln(f.X,f.Y,f.X+cos(f.r+i*t)*r,f.Y+sin(f.r+i*t)*r);for(const k of[.35,.68,1]){c.beginPath();for(let i=0;i<=n;i++)c.lineTo(f.X+cos(f.r+i*t)*r*k,f.Y+sin(f.r+i*t)*r*k);c.stroke()}for(let i=0;i<n;i+=2)M(f.X+cos(f.r+i*t)*r,f.Y+sin(f.r+i*t)*r,6*S,f.r+i*t,f.r+i*t+q*3);sinar(f.X,f.Y,r*.7,.4);M(f.X,f.Y,9*S*Q(q*4),f.a,q*3)},
hantam(f,q,n){M(f.x+cos(f.a)*13,f.y+sin(f.a)*13-26*(1-Q(q*6)),13*S,1.57,(1-Q(q*6))*2,1-q);for(let i=0;i<n;i++){const z=(q-.12)*1.15*(1+(n-1)*.55)-i*.55;if(z<=0||z>=1)continue;const r=(31+i*7)*S,R=8+r*keluar(z);sinar(f.x,f.y,r*(1-z)*1.1,.7);c.lineWidth=5*(1-z)+.4;c.strokeStyle=A;c.beginPath();c.ellipse(f.x,f.y+5,R*1.1,R*.72,0,0,7);c.stroke();retak(f.x,f.y+4,r,z,f.r+i,V%2?7:9);for(let k=0;k<5;k++){const a=f.r+k*1.257+i;M(f.x+cos(a)*R,f.y+sin(a)*R*.75-sin(z*PI)*13,5.4*S*(1-z*.4),a,k+z*7,1-z)}}},
jalur(f,q,n){const L=f.j+34,m=8;for(let i=0;i<m;i++){const z=q*2.4-i*.12;if(z<=0)continue;const d=16+L*i/m,o=sin(i*5+f.r)*5,x=f.x+cos(f.a)*d-sin(f.a)*o,y=f.y+sin(f.a)*d+cos(f.a)*o,u=Q(z*5)*(1-Q(z-1));c.fillStyle=A+"55";c.beginPath();c.ellipse(x,y+4,8*u*S,3.4*u*S,0,0,7);c.fill();M(x,y+3-6*u*S,(6.4+i*.45)*S*u,Motif.K[MM].arah===1?-1.57+sin(i*3)*.3:f.a,f.r+i+q*2)}},
gelombang(f,q,n){for(let i=0;i<n;i++){const z=q*1.35-i*.2;if(z<=0||z>=1)continue;const d=10+(f.j+44)*z,w=.85-z*.25;for(let k=0;k<3;k++){c.lineWidth=(7-k*2)*(1-z*.6)*S;c.strokeStyle=k===2?B:A;const m=c.globalAlpha;c.globalAlpha=m*(k?.95:.4);c.beginPath();c.arc(f.x,f.y,d-k*2.5,f.a-w,f.a+w);c.stroke();c.globalAlpha=m}const u=n>1?1:2;for(let k=-u;k<=u;k++){const b=f.a+k*w*(n>1?.7:.42);M(f.x+cos(b)*(d+5),f.y+sin(b)*(d+5),(n>1?6:7.6)*S*(1-z*.35),b,k+q*7)}}},
kerucut(f,q,n){const w=.5,L=(f.j+30)*S;c.fillStyle=A+"30";c.beginPath();c.moveTo(f.x,f.y);c.arc(f.x,f.y,L*Q(q*3.5),f.a-w,f.a+w);c.closePath();c.fill();for(let i=0;i<n;i++){const z=(q*1.7+i/n)%1;c.lineWidth=3.4*(1-z)+.7;c.strokeStyle=i%2?B:A;c.beginPath();c.arc(f.x,f.y,12+L*z,f.a-w*(.5+z*.5),f.a+w*(.5+z*.5));c.stroke()}for(let i=0;i<8;i++){const z=(q*2+i*.37)%1,b=f.a+sin(i*9+f.r)*w*.85;M(f.x+cos(b)*(12+L*z),f.y+sin(b)*(12+L*z),(3.6+z*3.4)*S,b,i+q*8,Q((1-z)*3)*Q((1-q)*5))}},
sabet(f,q,n){for(let i=0;i<n;i++){const z=q*(1+(n-1)*.4)-i*.4;if(z<=0||z>=1)continue;const s=(i+V)%2?-1:1,m=c.globalAlpha,b=f.a+s*(-1.25+keluar(z)*2.3),r=(26+i*4)*S,x=f.x+cos(f.a)*8*z,y=f.y+sin(f.a)*8*z;c.globalAlpha=m*(1-z*z);sab(x,y,r,b-s*.55,.95,7*(1-z)+2);c.globalAlpha=m*Q((1-z)*3);M(x+cos(b)*r*.86,y+sin(b)*r*.86,10.5*S,b,b);c.globalAlpha=m;if(z>.3)kena(f.X,f.Y,(z-.3)/.7,18*S,5,i)}},
tebas(f,q,n){for(let i=0;i<n;i++){const z=q*(1+n*.16)*1.4-i*(.95/Math.max(2,n));if(z<=0||z>=1)continue;const a=f.r+i*2.05,L=31*S*Q(z*5),w=5*(1-z),k=-L+2*L*Q(z*3.2);isi(A,f.X-cos(a)*L,f.Y-sin(a)*L,f.X-sin(a)*w,f.Y+cos(a)*w,f.X+cos(a)*L,f.Y+sin(a)*L,f.X+sin(a)*w,f.Y-cos(a)*w);c.lineWidth=1.5*(1-z)+.2;c.strokeStyle=B;ln(f.X-cos(a)*L,f.Y-sin(a)*L,f.X+cos(a)*L,f.Y+sin(a)*L);M(f.X+cos(a)*k,f.Y+sin(a)*k,8.6*S,a,a+z*5,Q((1-z)*2.4))}},
putar(f,q,n){const R=(n>4?28:25)*S,s=V%2?1:-1;for(let i=0;i<n;i++){const a=f.r+s*q*15+i*2*PI/n;const m=c.globalAlpha;c.globalAlpha=m*.6;sab(f.x,f.y,R,a-s*.35,Math.min(.62,2/n),(n>4?4:7)*S);c.globalAlpha=m;M(f.x+cos(a)*R,f.y+sin(a)*R,(n>4?7:n>2?8.5:11.5)*S,a+s*1.57,a*1.6,Q((1-q)*5))}bul(f.x,f.y,R*.72,1.1)},
dash(f,q){const z=keluar(Q(q*2.4)),J=f.j+10,m=c.globalAlpha;for(let i=6;i>0;i--){const k=Math.max(0,z-i*.11);M(f.x+cos(f.a)*J*k+sin(i*4)*3,f.y+sin(f.a)*J*k+cos(i*4)*3,(8.5-i*.7)*S,f.a,i+q*9,.5*(1-q)*(1-i/8))}c.strokeStyle=A;for(const o of[-7,0,7]){c.lineWidth=(o?2.2:4.5)*(1-q)*S;const s=Math.max(0,z-.75)*J;ln(f.x+cos(f.a)*s-sin(f.a)*o,f.y+sin(f.a)*s+cos(f.a)*o,f.x+cos(f.a)*J*z-sin(f.a)*o*.4,f.y+sin(f.a)*J*z+cos(f.a)*o*.4)}M(f.x+cos(f.a)*J*z,f.y+sin(f.a)*J*z,11*S,f.a,q*14,Q((1-q)*2.4));if(z>.8)kena(f.X,f.Y,(q-.24)/.6,18*S,5,f.r)},
seruduk(f,q){const z=Q(q*1.7),J=f.j+18,x=f.x+cos(f.a)*J*z,y=f.y+sin(f.a)*J*z;for(let i=1;i<7;i++){const k=Math.max(0,z-i*.1);tit(f.x+cos(f.a)*J*k+sin(i*7+f.r)*5,f.y+sin(f.a)*J*k+cos(i*5)*5,(4+i)*(1-q)*S,D+"77")}c.lineWidth=5*S*(1-q)+.6;c.strokeStyle=A;c.beginPath();c.arc(x,y,21*S,f.a-1.1,f.a+1.1);c.stroke();c.lineWidth=2;c.strokeStyle=B;c.beginPath();c.arc(x,y,25*S,f.a-.8,f.a+.8);c.stroke();sinar(x,y,20*S,.5*(1-q));M(x+cos(f.a)*6,y+sin(f.a)*6+(z<1?sin(q*40)*1.4:0),17*S,f.a,sin(q*30)*.3,Q((1-q)*3));if(z>=1)kena(x,y,(q*1.7-1)/.7,33*S,9,f.r)},
terbang(f,q){const z=Q(q*1.5),P=b=>[f.x+(f.X-f.x)*b,f.y+(f.Y-f.y)*b-sin(b*PI)*48],[x,y]=P(z),[u,v]=P(Math.max(0,z-.05)),a=Math.atan2(y-v,x-u);for(let k=1;k<7;k++){const[X,Y]=P(Math.max(0,z-k*.05));hantu(X,Y,(7-k)*S,.24)}if(z<1){sinar(x,y,20*S,.8);M(x,y,16*S,a,q*20);bul(f.X,f.Y,16+sin(q*24)*2,1.6)}else kena(f.X,f.Y,(q*1.5-1)/.5,39*S,10,f.r)},
lompat(f,q,n){const z=Q(q*2.1),P=b=>[f.x+(f.X-f.x)*b,f.y+(f.Y-f.y)*b-sin(b*PI)*32],[x,y]=P(z);if(z<1){for(let k=1;k<5;k++){const[X,Y]=P(Math.max(0,z-k*.08));M(X,Y,(10-k*1.4)*S,f.a,q*8,.32-k*.05)}sinar(x,y,15*S,.6);M(x,y,12*S,f.a,q*10);bul(f.X,f.Y,20*(1-z)+9,1.6)}else{const w=(q*2.1-1)/1.1;retak(f.X,f.Y,33*S,w,f.r,8);kena(f.X,f.Y,w,33*S,9,f.r);for(let i=0;i<5;i++){const a=f.r+i*1.257;M(f.X+cos(a)*28*S*keluar(w),f.Y+sin(a)*22*S*keluar(w)-sin(w*PI)*10,6*S,a,a+w*6,1-w)}}},
pusar(f,q){const R=35*S*Q(q*4)*Q((1-q)*4),s=V%2?1:-1;sinar(f.X,f.Y,R*.7,.7);for(let k=0;k<4;k++){c.lineWidth=2.6;c.strokeStyle=k%2?B:A;c.beginPath();for(let i=0;i<=16;i++){const t=i/16,a=s*(f.r+q*11+k*1.571+t*3.6);c.lineTo(f.X+cos(a)*R*t,f.Y+sin(a)*R*t)}c.stroke()}for(let i=0;i<7;i++){const t=1-(q*1.7+i/7)%1,a=s*(f.r+q*11+i*.9+t*3.6);M(f.X+cos(a)*R*t,f.Y+sin(a)*R*t,(3+t*4)*S,a+1.57*s,a*2)}M(f.X,f.Y,8*S*Q(q*4)*Q((1-q)*4),f.a,s*q*14)},
sedot(f,q){const R=48*S;for(let i=0;i<14;i++){const z=(q*1.8+i*.29)%1,a=f.r+i*.449+z*1.4,d=R*(1-z)+8;if(i%2){c.lineWidth=2.6*z+.4;c.strokeStyle=A;ln(f.x+cos(a)*d,f.y+sin(a)*d,f.x+cos(a+.1)*(d+9),f.y+sin(a+.1)*(d+9))}else M(f.x+cos(a)*d,f.y+sin(a)*d,(3+(1-z)*4)*S,a+PI,a+q*9,Q(z*4))}bul(f.x,f.y,R*(1-Q(q*1.4))+10,3);if(q>.62)kena(f.x,f.y,(q-.62)/.38,40*S,10,f.r)},
tornado(f,q){const z=Q(q*1.3),x=f.x+(f.X-f.x)*(.35+z*.8),y=f.y+(f.Y-f.y)*(.35+z*.8),u=Q(q*4)*Q((1-q)*5),h=50*S*u;c.fillStyle=A+"40";c.beginPath();c.ellipse(x,y+9,20*S*u,7*S*u,0,0,7);c.fill();for(let i=0;i<8;i++){const t=i/7,w=(5+t*18)*S*u,o=sin(q*24+i*.9)*3.4;c.lineWidth=3.2-t;c.strokeStyle=i%2?A:B;c.beginPath();c.ellipse(x+o,y+8-h*t,w,w*.34,0,q*20+i,q*20+i+4.7);c.stroke()}for(let i=0;i<7;i++){const a=q*13+i*.9,t=(i/7+q*.8)%1;M(x+cos(a)*(8+t*17)*S,y+6-h*t+sin(a)*4,(4.4+t*2.4)*S*u,a+1.57,a*1.5)}},
zona(f,q,n){const R=37*S*keluar(Q(q*4)),m=c.globalAlpha,s=V%2?1:-1;c.globalAlpha=m*.26;tit(f.X,f.Y,R,A);c.globalAlpha=m;bul(f.X,f.Y,R,2.4);if(V>2)c.setLineDash([5,4]);bul(f.X,f.Y,R*.7,1.1,B);c.setLineDash([]);for(let i=0;i<n;i++){const a=f.r+s*q*2.2+i*2*PI/n,z=(q*2.2+i*.31)%1;M(f.X+cos(a)*R*.86,f.Y+sin(a)*R*.86,(n>6?6:7.4)*S,a+1.57*s,a);if(i%2)M(f.X+cos(a*2)*R*.45,f.Y+sin(a*2)*R*.45-z*20,4.4*S,-1.57,a+z*3,1-z)}},
segel(f,q){const R=33*S*keluar(Q(q*4)),n=3+V%4;bul(f.X,f.Y,R,2);bul(f.X,f.Y,R*.84,1,B);c.lineWidth=1.7;c.strokeStyle=A;for(const s of[0,PI/n]){c.beginPath();for(let i=0;i<=n;i++){const a=f.r+q*1.8+s+i*2*PI/n;c.lineTo(f.X+cos(a)*R*.84,f.Y+sin(a)*R*.84)}c.stroke()}for(let i=0;i<n;i++){const a=f.r+q*1.8+i*2*PI/n;M(f.X+cos(a)*R,f.Y+sin(a)*R,5*S,a,a)}M(f.X,f.Y-2,14*S*Q(q*5)*(1+sin(q*20)*.05),-1.57,q*1.5,Q((1-q)*3));if(q>.5)kena(f.X,f.Y,(q-.5)*2,37*S,12,f.r)},
segitiga(f,q){const P=[0,1,2,0].map(i=>[f.X+cos(f.r+i*2.094)*29*S,f.Y+sin(f.r+i*2.094)*29*S]),z=q*4.2;for(let i=0;i<3;i++){const k=Q(z-i);if(k<=0)continue;const x=P[i][0]+(P[i+1][0]-P[i][0])*k,y=P[i][1]+(P[i+1][1]-P[i][1])*k;c.lineWidth=5*(1-q)+1;c.strokeStyle=A;ln(...P[i],x,y);c.lineWidth=1.4;c.strokeStyle=B;ln(...P[i],x,y);M(...P[i],7.4*S,f.r+i*2.094,q*5+i);if(k<1)M(x,y,8*S,Math.atan2(P[i+1][1]-P[i][1],P[i+1][0]-P[i][0]),q*16)}if(z>3)kena(f.X,f.Y,(z-3)/1.2,27*S,6,f.r)},
rasi(f,q,n){const P=[];for(let i=0;i<n;i++){const a=f.r+i*2.399,d=9+Math.sqrt(i/n)*40*S;P.push([f.X+cos(a)*d,f.Y+sin(a)*d])}c.lineWidth=1.1;c.strokeStyle=A;for(let i=1;i<n;i++)if(q*n*1.7>i)ln(...P[i-1],...P[i]);P.forEach(([x,y],i)=>{const z=q*1.9-i/n;if(z<=0)return;sinar(x,y,10*S,.8);M(x,y,5.6*S*Q(z*5),0,i+q*3);if(z<.7)kena(x,y,z/.7,12*S,4,i)})},
kubah(f,q){const r=(20+sin(q*9))*Q(q*6)*(S>1?1.35:1.12),P=S>1&&f.K.length?[[f.x,f.y],...f.K]:[[f.x,f.y]],n=5+V;for(const[x,y]of P){const m=c.globalAlpha;c.globalAlpha=m*.26;tit(x,y,r,A);c.globalAlpha=m;c.lineWidth=2.6;c.strokeStyle=A;c.beginPath();for(let i=0;i<=n;i++)c.lineTo(x+cos(i*2*PI/n+.52)*r,y+sin(i*2*PI/n+.52)*r);c.stroke();c.lineWidth=2;c.strokeStyle=B;c.beginPath();c.arc(x,y,r*.86,-2.4+q*5,-1.5+q*5);c.stroke();for(let i=0;i<4;i++){const a=q*(V%2?5:-5)+i*1.571;M(x+cos(a)*r,y+sin(a)*r*.86,6.6*S,a,a,Q((1-q)*4))}}},
pulih(f,q,n){const P=[[f.x,f.y],...f.K];for(const[x,y]of P){bul(x,y,13+keluar(q)*15*S,2.6*(1-q)+.3);sinar(x,y,17*(1-q),.5);const m=Math.max(3,Math.ceil(n/P.length));for(let i=0;i<m;i++){const z=(q*1.3+i/m)%1;M(x+sin(i*4.1+f.r)*14,y+8-z*36,6.4*S*(1-z*.35),-1.57,i+z*2,Q(z*5)*Q((1-z)*3))}isi(B,x-1.4,y-30-q*6,x+1.4,y-30-q*6,x+1.4,y-22-q*6,x-1.4,y-22-q*6);isi(B,x-4,y-27.4-q*6,x+4,y-27.4-q*6,x+4,y-24.6-q*6,x-4,y-24.6-q*6)}},
aura(f,q){sinar(f.x,f.y,30*S,.45);bul(f.x,f.y,18+sin(q*22)*2,2.2);for(let i=0;i<10;i++){const z=(q*2.2+i*.23)%1,a=i*.628;M(f.x+cos(a)*(18-z*5),f.y+sin(a)*12-z*28,(6-z*2.4)*S,Motif.K[MM].arah===1?-1.57:0,i+q*5,Q(z*5)*Q((1-z)*2.5)*Q((1-q)*5))}M(f.x,f.y-24-sin(q*PI)*8,10*S,-1.57,sin(q*9)*.4,Q(q*5)*Q((1-q)*3))},
asap(f,q){for(let i=0;i<11;i++){const a=f.r+i*.571,d=6+keluar(q)*25*S,m=c.globalAlpha;c.globalAlpha=m*.42;tit(f.x+cos(a)*d,f.y+sin(a)*d*.75-q*7,(9+i%3*2)*(1-q*.45)*S,i%3?A:i%2?B:D);c.globalAlpha=m}for(let i=0;i<5;i++){const a=f.r+i*1.257+q*2,d=6+keluar(q)*28*S;M(f.x+cos(a)*d,f.y+sin(a)*d*.8-q*12,6.6*S,a,a+q*3,1-q)}},
tembok(f,q){const z=Q(q*5)*Q((1-q)*5),d=f.j*.62,x=f.x+cos(f.a)*d,y=f.y+sin(f.a)*d,n=3+V%2,g=15*S;c.lineWidth=5*S*z;c.strokeStyle=D;ln(x-sin(f.a)*g*(n-1)/2*1.2,y+cos(f.a)*g*(n-1)/2*1.2+7,x+sin(f.a)*g*(n-1)/2*1.2,y-cos(f.a)*g*(n-1)/2*1.2+7);for(let i=0;i<n;i++){const o=(i-(n-1)/2)*g;M(x-sin(f.a)*o,y+cos(f.a)*o+4-9*z*S,11.5*S*z,Motif.K[MM].arah===1?-1.57:0,0)}},
akar(f,q,n){const P=f.L.length>1&&S>1?f.L:[[f.X,f.Y]],z=Q(q*2.6);for(const[X,Y]of P)for(let i=0;i<Math.ceil(n/P.length)+2;i++){const a=f.r+i*1.1,R=24*S;c.lineWidth=3.6*(1-q*.5);c.strokeStyle=D;c.beginPath();const g=t=>{const b=a+t*1.5+sin(t*7+i)*.25;return[X+cos(b)*R*(1-t*.62),Y+sin(b)*R*(1-t*.62)]};for(let k=0;k<=8;k++)c.lineTo(...g(k/8*z));c.stroke();c.lineWidth=1.5;c.strokeStyle=A;c.stroke();M(...g(z),5.6*S,a+z*1.5+2,a+q*3,Q((1-q)*4))}},
bunga(f,q,n){const R=32*S*keluar(Q(q*2.6)),s=Motif.K[MM].arah;for(let i=0;i<n;i++){const a=f.r+q*.9+i*2*PI/n;M(f.X+cos(a)*R*.66,f.Y+sin(a)*R*.66,8.6*S*Q(q*4),a,s?a:0,Q((1-q)*3))}sinar(f.X,f.Y,13*S);if(q>.55)for(let i=0;i<n;i++){const z=(q-.55)/.45,a=f.r+i*2*PI/n+.3;tit(f.X+cos(a)*(R+z*22),f.Y+sin(a)*(R+z*22)+z*6,2.8*(1-z),i%2?A:B)}},
tinju(f,q,n){for(let i=0;i<n;i++){const z=n>1?q*1.7-i*(.9/n):q*.9;if(z<=0||z>=.8)continue;const k=z/.8,o=n>1?10:0,X=f.X+cos(f.r+i*2.4)*o,Y=f.Y+sin(f.r+i*2.4)*o,R=(n>1?19:35)*S*keluar(k),p=[],u=Q(k*4);for(let j=0;j<16;j++){const a=f.r+i+j*.3927,r=j%2?R:R*.42;p.push(X+cos(a)*r,Y+sin(a)*r)}const m=c.globalAlpha;c.globalAlpha=m*(1-k);isi(A,...p);isi(B,...p.map((v,j)=>j%2?Y+(v-Y)*.5:X+(v-X)*.5));c.globalAlpha=m;M(X-cos(f.a)*26*(1-u),Y-sin(f.a)*26*(1-u),(n>1?10:16)*S,f.a,k*2,1-k)}},
klon(f,q,n){const z=Q(q*2.2);for(let i=0;i<n;i++){const a=f.r+i*2*PI/n+q*2.5,d=30*S*(1-z*.55),x=f.X+cos(a)*d,y=f.Y+sin(a)*d;hantu(x,y,(n===1?15:11)*S,.5*(1-q));M(x,y,9*S,a+PI,a,1-q);if(z>=1)sab(x,y,15*S,a+PI,.85,5*(1-q)+1)}if(z>=1)kena(f.X,f.Y,(q*2.2-1)/1.2,26*S,8,f.r)},
ledak(f,q){if(q<.24){const z=q/.24;bul(f.X,f.Y,30*(1-z)*S+5,2.4);sinar(f.X,f.Y,12*z);M(f.X,f.Y,(8+8*z)*S,f.a,z*4)}else{const z=(q-.24)/.76;kena(f.X,f.Y,z,37*S,11,f.r);for(let i=0;i<9;i++){const a=f.r+i*.698+.2,d=35*S*keluar(z)*(.75+(i%3)*.17);M(f.X+cos(a)*d,f.Y+sin(a)*d-sin(z*PI)*8,7*S*(1-z*.35),a,a+z*8,Q((1-z)*2))}}},
celah(f,q){const z=Q(q*5)*Q((1-q)*3),L=33*S*z,b=f.a+1.2;for(const k of[1,.5])isi(k===1?A:"#0c0a16",f.X-cos(b)*L,f.Y-sin(b)*L,f.X-sin(b)*8*k*z,f.Y+cos(b)*8*k*z,f.X+cos(b)*L,f.Y+sin(b)*L,f.X+sin(b)*8*k*z,f.Y-cos(b)*8*k*z);c.lineWidth=1.4;c.strokeStyle=B;ln(f.X-cos(b)*L,f.Y-sin(b)*L,f.X+cos(b)*L,f.Y+sin(b)*L);for(let i=0;i<8;i++){const t=(q*2+i*.3)%1,a=f.r+i*.785;M(f.X+cos(a)*30*(1-t),f.Y+sin(a)*30*(1-t),5*S*(1-t*.5),a+PI,a+t*4,Q(t*4)*z)}},
kawanan(f,q,n){for(let i=0;i<n;i++){const z=Q(q*2-i*(.75/n)),o=sin(i*2.7+f.r)*30,k=sin(z*PI),x=f.x+(f.X-f.x)*z-sin(f.a)*o*k,y=f.y+(f.Y-f.y)*z+cos(f.a)*o*k-k*9;if(z>0&&z<1){const s=(n<4?8.6:n<7?7:5.8)*S;sinar(x,y,s*1.5,.45);M(x,y,s,f.a+Math.atan(o*cos(z*PI)*.05),i+q*13)}else if(z>=1){const v=(q*2-i*.75/n-1)/.7;if(v<1)kena(f.X+cos(i*2.4)*8,f.Y+sin(i*2.4)*8,v,(n<4?20:11)*S,4,i)}}},
gerbang(f,q){for(const[x,y,s]of[[f.x,f.y,1],[f.X,f.Y,-1]]){const r=18*S*Q(q*5)*Q((1-q)*4);c.lineWidth=3.4;c.strokeStyle=A;c.beginPath();c.ellipse(x,y+9,r*1.15,r*.48,0,0,7);c.stroke();c.lineWidth=1.3;c.strokeStyle=B;c.beginPath();c.ellipse(x,y+9,r*.75,r*.3,0,q*9*s,q*9*s+4.4);c.stroke();for(let i=0;i<5;i++){const z=(q*2+i/5)%1,t=s>0?z:1-z;M(x+sin(i*2.4)*r*.7,y+6-t*32,5*S*(1-z*.4),-1.57,i+z*4,Q((1-z)*3)*Q((1-q)*4))}M(x,y-6,11*S*Q(q*5)*Q((1-q)*4),-1.57,q*7*s)}},
jalan(f,q){const L=f.j+50,z=Q(q*2.4),nx=-sin(f.a),ny=cos(f.a),m=c.globalAlpha,X=f.x+cos(f.a)*L*z,Y=f.y+sin(f.a)*L*z;c.globalAlpha=m*.32*Q((1-q)*3);isi(A,f.x+nx*10,f.y+ny*10,X+nx*12,Y+ny*12,X-nx*12,Y-ny*12,f.x-nx*10,f.y-ny*10);c.globalAlpha=m;c.lineWidth=1.8;c.strokeStyle=B;for(const s of[-1,1])ln(f.x+nx*10*s,f.y+ny*10*s,X+nx*12*s,Y+ny*12*s);for(let i=0;i<7;i++){const t=(i+.4)/7;if(t>z)break;M(f.x+cos(f.a)*L*t+nx*sin(i*5)*4,f.y+sin(f.a)*L*t+ny*sin(i*5)*4,8*S*Q((z-t)*8),f.a,i+q*6,Q((1-q)*3))}if(z>=1)kena(f.X,f.Y,(q-.42)/.58,24*S,8,f.r)},
waktu(f,q){const R=52*S*keluar(Q(q*3)),m=c.globalAlpha;c.globalAlpha=m*.2;tit(f.x,f.y,R,A);c.globalAlpha=m;bul(f.x,f.y,R,2.6);bul(f.x,f.y,R*.9,.9,B);for(let i=0;i<12;i++){const a=i*.5236;c.lineWidth=i%3?1.2:2.6;c.strokeStyle=B;ln(f.x+cos(a)*R*.8,f.y+sin(a)*R*.8,f.x+cos(a)*R*.9,f.y+sin(a)*R*.9);if(i%3===0)M(f.x+cos(a)*R,f.y+sin(a)*R,8*S,a,a+q*2)}const h=q<.5?q*9:4.5;c.lineWidth=2.6;c.strokeStyle=A;ln(f.x,f.y,f.x+cos(h-1.57)*R*.72,f.y+sin(h-1.57)*R*.72);c.lineWidth=3.4;ln(f.x,f.y,f.x+cos(h/6-1.57)*R*.46,f.y+sin(h/6-1.57)*R*.46);for(const[x,y]of f.L){c.setLineDash([3,3]);bul(x,y,18,2,B);c.setLineDash([])}}};
const urai={},WH={};for(const h in T){WH[h]=T[h][0].split(" ");let v=0;for(const x of h)v=v*31+x.charCodeAt(0)>>>0;urai[h]=T[h].slice(1).map((s,i)=>{const[k,m,n]=s.split(" ");return{k,m,n:+(n||1),v:(v+i*7)%6}})}
const ada=h=>urai[h]||null;
// dampak skill 1 dan 2 di pertandingan. Terpisah dari tampilan supaya mengubah efek tidak mengubah keseimbangan hero
const JNS=["luka","sebar","gerak","ikat","tarik","perisai","sembuh","buff","hilang"],DK={};"Rhogar32 Jettan02 Luxara02 Rhaevan11 Kaelan02 Varnok02 Gardaka11 Locken07 Vexin00 Veyra02 Ragawira02 Surania00 Nalindra00 Nairu10 Orvex01 Avelis01 Vespern01 Auric00 Ignarro12 Kessra03 Gantara02 Vespra23 Jagran21 Pyrella50 Bramor20 Rodaq13 Sahram22 Terrakon11 Embunia61 Ravasha11 Sylvara12 Orban12 Darekin11 Sulvok13 Gildan00 Cinzara12 Caprion41 Crystor13 Tenar01 Brinegar01 Miralyn25 Bastor16 Railan12 Sembara05 Daxel02 Frostris51 Farren22 Neritha60 Sajiro71 Traver10 Marmok05 Revik00 Axler21 Rangga40 Swaran20 Kernak21 Golano01 Panjiara05 Voltian02 Orlienne02 Ragatan12 Nayara20 Sundari02 Niagor02 Scravik11 Auremar00 Rhex02 Vandra40 Chordar41 Inkwren11 Relayn02 Lunetha41 Senjari04 Medran02 Zephren02 Ferrik10 Zhenvar20 Jinvar00 Shizhan20 Vantessa14 Dashen02 Vortan00 Nyxar10 Mayuryn02 Verdan11 Saffira71 Glazren20 Acrielle20 Sparka10 Frostel28 Lyrisse10 Cadensa02 Timbrak02 Rulessa80 Misara01 Murkwyn20 Magmorn02 Cirra01 Borelia01 Chaelin05 Aromir10 Prismelle04 Sablier02 Reagena02 Moyan11 Nyflora01 Gustar01 Sigella12 Lyrafyr01 Facetia11 Archivon03 Astranea10 Fulgra01 Brasson00 Citrano00 Lumessa03 Nirmala10 Delvar03 Giltara01 Equinar12 Nivaro11 Samudra06".split(" ").forEach(x=>DK[x.slice(0,-2)]=[JNS[+x.at(-2)],JNS[+x.at(-1)]]);
const jenis=h=>[...DK[h]];
// lama tampil tiap jurus dalam detik: ultimate lebih lama daripada skill biasa
const lama=(h,i)=>i===2?1.3:.9;
const gambar=(cx,f,q)=>{const j=urai[f.h]?.[f.i];if(!j)return;c=cx;WR=WH[f.h];[A,B,D]=WR;MM=j.m;V=j.v;S=f.i===2?1.25:.95;c.lineCap="round";c.lineJoin="round";G[j.k](f,q,j.n)};
// gerak dasar k dengan benda, warna, dan ukuran bebas, dipakai ciri.js
const inti=(cx,f,q,k,n,v,w,m,s)=>{c=cx;WR=w;[A,B,D]=w;MM=m;V=v;S=s;c.lineCap="round";c.lineJoin="round";G[k](f,q,n)};
return{T,G,WH,ada,jenis,lama,gambar,inti}})();
if(typeof module!=="undefined")module.exports=Jurus;
