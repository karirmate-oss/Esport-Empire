// Cara bermain dan kamus istilah, satu jendela untuk semua divisi. Dibuka dari tombol "?" di bar atas.
(()=>{
const D={
m:{nm:"Moba Phone",
cara:[
["Tujuan","Bangun klub dari turnamen lokal sampai juara dunia. Kumpulkan uang, lolos KICC, lalu naik ke KDL dan KML."],
["1. Susun skuad","Isi lima posisi: EXP, Jungle, Mid, Gold, dan Roam. Rekrut pemain dan staf di menu Skuad."],
["2. Latihan","Latihan tim, individu, atau scrim tiap pekan. Kalau stamina turun, pilih Istirahat."],
["3. Siapkan match","Buka tab Match. Lihat perkiraan menang dan bagian yang merah, lalu beri arahan: Semangati, Tenangkan, atau Tuntut."],
["4. Draft","Tiap tim ban 5 hero dan pilih 5 hero, bergantian. Waktunya 15 detik tiap giliran. Utamakan hero yang dikuasai pemain dan yang meng-counter lawan."],
["5. Pertandingan","Pemain bergerak sendiri. Kamu memberi instruksi sesuai keadaan. Menang kalau base lawan hancur."],
["6. Kelola klub","Pantau Keuangan, Sponsor, dan Gear. Kas yang habis bisa membuat klub bangkrut atau gagal berkembang."]],
istilah:[
["Draft dan hero",[["Hero","Karakter yang dimainkan pemain di dalam match."],["Role / posisi","Tugas pemain: EXP (lane samping, kuat bertarung), Jungle (hutan, buff, Turtle dan Lord), Mid (lane tengah), Gold (penyerang utama di akhir game), Roam (membuka map dan melindungi tim)."],["Kelas","Jenis hero: Tank (tahan pukul), Fighter (petarung), Assassin (pembunuh cepat), Mage (damage sihir), Marksman (damage jarak jauh), Support (penolong)."],["Hero counter","Hero yang unggul melawan hero tertentu. Contoh: kalau lawan memilih Avelis, pilih Gardaka untuk meng-counter-nya. Daftar lengkap ada di Menu > Hero."],["Ban","Melarang hero dipakai oleh kedua tim di match itu."],["Pick","Memilih hero untuk timmu."],["Penguasaan","Seberapa mahir pemain memakai satu hero. Makin tinggi makin kuat."],["Meta","Hero yang sedang diperkuat atau diperlemah musim ini. S sangat kuat, A kuat, C melemah, D sangat melemah."],["Kombo","Dua hero yang lebih kuat kalau dipakai bersama."],["Ultimate","Jurus terkuat hero."]]],
["Di dalam match",[["Lane","Jalur menuju base lawan: atas, tengah, bawah."],["Minion","Pasukan kecil di lane. Turret baru bisa diserang kalau ada minion."],["Turret","Menara pertahanan."],["Base","Bangunan utama. Hancur berarti kalah."],["Turtle","Monster awal game yang memberi keuntungan untuk tim."],["Lord","Monster besar mulai sekitar menit 8. Ikut mendorong lane."],["Buff","Bonus kekuatan dari monster hutan."],["Gank","Menyergap lawan di lane."],["War / teamfight","Pertarungan banyak lawan banyak."],["Farm","Mengumpulkan gold dari minion dan monster."],["Split push","Mendorong lane sendirian saat lawan sibuk di tempat lain."],["KDA","Kill (mengalahkan), Death (gugur), Assist (membantu)."]]],
["Angka pemain",[["OVR","Nilai kemampuan keseluruhan pemain."],["MEK","Mekanik: kecepatan dan ketepatan."],["MAK","Makro: membaca map dan keputusan."],["LAN","Kemampuan di lane."],["WAR","Kemampuan saat war."],["KON","Konsistensi."],["Kekompakan","Seberapa nyambung pemain satu sama lain."],["Stamina dan mental","Kondisi pemain. Rendah berarti performa turun."],["BO1 / BO3","Satu game penentu, atau siapa dulu menang dua game."]]]]},
r:{nm:"Royale Phone",
cara:[
["Tujuan","Bawa squad dari turnamen Komunitas ke KMNC lalu KMPL. Kumpulkan poin dari posisi akhir dan kill."],
["1. Susun squad","Isi empat posisi: IGL, Fragger, Support, dan Scout. Cadangan berguna saat ada yang lelah."],
["2. Latihan","Latih aim, rotasi dan zona, atau utility. Sesi yang tidak dipakai hangus pekan depan."],
["3. Atur taktik","Pilih gaya main, formasi, cara menghadapi lawan, dan Tempat turun untuk tiap map."],
["4. Pertandingan","Regu bergerak sendiri. Kamu bisa memberi perintah: Ke zona, Tahan, Serbu, Mundur, Asap, atau Ambil peti."],
["5. Menang","Poin posisi 10, 6, 5, 4, 3, 2, 1, 1 ditambah 1 poin tiap kill. Bertahan sampai akhir sering lebih berharga daripada war di awal."]],
istilah:[
["Posisi",[["IGL","Pemimpin di dalam game. Meneruskan perintahmu ke regu."],["Fragger","Penembak utama, pencari kill."],["Support","Menolong teman dan melempar granat atau asap."],["Scout","Pengintai: mencari posisi lawan dan jalur aman."]]],
["Di dalam match",[["Zona","Lingkaran aman yang terus mengecil. Di luar zona, darah berkurang."],["Rotasi","Berpindah menuju zona aman."],["Tempat turun","Lokasi regu mendarat di awal."],["Loot","Mengambil senjata dan perlengkapan."],["Peti bantuan","Peti berisi perlengkapan bagus. Sering jadi rebutan."],["Knock","Pemain tumbang, masih bisa ditolong teman."],["Revive","Menolong teman yang tumbang."],["Asap","Granat asap untuk menutup pandangan lawan."],["Utility","Granat, asap, dan alat bantu lain."],["WWCD","Menang match: regu terakhir yang bertahan."]]],
["Angka dan taktik",[["AIM","Ketepatan menembak."],["GS (game sense)","Membaca zona dan posisi musuh."],["CQB","Duel jarak dekat di dalam gedung."],["UTL","Pemakaian utility dan menolong teman."],["KON","Konsistensi."],["Formasi","Rapat (untuk menyerbu), 3-1 dan 2-2 (menjaga dua arah), Sebar."],["Gaya main","Seimbang, Agresif, Bertahan, Main pinggir, Kejar zona, atau Menyebar."]]]]}};
let dv="m",tb="cara";
const isi=()=>{const d=D[dv];return tb==="cara"?`<dl>${d.cara.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`:d.istilah.map(([h,L])=>`<h3>${h}</h3><dl>${L.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`).join("")};
const gambar=m=>{const b=(k,v,n,on)=>`<button type="button" data-t="${k}" data-n="${v}" aria-pressed="${on}">${n}</button>`;
m.innerHTML=`<div role="dialog" aria-modal="true" aria-label="Cara bermain"><header><nav>${b("tb","cara","Cara bermain",tb==="cara")}${b("tb","istilah","Istilah",tb==="istilah")}</nav><nav>${b("dv","m",D.m.nm,dv==="m")}${b("dv","r",D.r.nm,dv==="r")}</nav><button type="button" data-t="tutup" aria-label="Tutup">✕</button></header><section>${isi()}</section></div>`};
window.Tutor={pertama(g,d,save){const div=d==="r"?"r":"m";if(!g?.tutorial||g.tutorial[div]||document.getElementById("tutor"))return false;this.buka(div);g.tutorial[div]=true;save();return true},buka(d){if(document.getElementById("tutor"))return;dv=d==="r"?"r":"m";tb="cara";const m=document.createElement("div");m.id="tutor";gambar(m);
m.addEventListener("click",e=>{const x=e.target.closest("[data-t]");e.stopPropagation();if(!x){if(e.target===m)m.remove();return}const t=x.dataset.t;if(t==="tutup")return m.remove();if(t==="tb")tb=x.dataset.n;else dv=x.dataset.n;gambar(m)});
document.body.append(m)}};
})();
