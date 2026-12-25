"""Daftar revisi kata: lama -> baru. Dijalankan sekali; disimpan sebagai catatan gaya bahasa game."""
import glob
G='''"Sehat":g.k>=30?"Goyang":"Krisis"|"Aman":g.k>=30?"Pas-pasan":"Krisis"
"Ketajaman"|"Performa"
Ketajaman turun 9|Performa turun 9
`Ketajaman ${|`Performa ${
Tajam +|Performa +
Tahan tilt|Mental
"Konsisten"|"Konsistensi"
Daftar scouting diperbarui, termasuk talenta mulai 15 tahun.|Daftar scouting sudah baru. Ada talenta muda mulai umur 15 tahun.
Semua pemain bertambah satu tahun.|Umur semua pemain naik satu tahun.
Karier tetap bisa dilanjutkan untuk mempertahankan gelar.|Karier masih bisa lanjut buat mempertahankan gelar.
Bisa langsung kamu lihat di jersey dan papan skor.|Langsung kelihatan di jersey dan papan skor.
Pilihkan otomatis|Pilih otomatis
Kabar burung, pekan depan|Rumor pekan depan
Pakai waktunya untuk latihan|Pakai waktunya buat latihan
Pemain darurat datang|Pemain pengganti datang
Cari pemain darurat?|Cari pemain pengganti?
Pengurus mencari pemain dari komunitas untuk posisi|Kita cari pemain dari komunitas untuk posisi
tapi kemampuannya rendah dan dia baru datang pekan depan|tapi skill-nya rendah dan baru datang pekan depan
lulus akademi tanpa kontrak dan pergi|keluar dari akademi karena tidak dikontrak
Pembinaan bisa diatur setelah dia bergabung.|Program latihannya bisa diatur setelah dia bergabung.
Pembinaan seimbang|Latihan seimbang
Uang pembinaan untuk keluarga|Uang saku untuk keluarga
Serahkan coach|Biar coach
Pelatih relawan|Coach relawan
Tim mengangguk setuju.|Tim kompak setuju.
Tim mendengarkan datar.|Reaksi tim biasa saja.
terbakar semangat|makin semangat
malah tegang|malah grogi
Pemain agresif terbakar, yang tenang terganggu.|Pemain agresif makin panas, yang tenang jadi terganggu.
Kebiasaan lawan belum terbaca. Naikkan coach atau analis.|Gaya main lawan belum terbaca. Cari coach atau analis yang lebih bagus.
Pemandu bakat|Scout
Biarkan reda|Biarkan saja
Suasana dingin.|Suasana tim jadi canggung.
Uang masuk, tapi reputasi klub tercoreng.|Uang masuk, tapi nama klub jadi jelek.
Mau diolah jadi apa?|Mau dijadikan konten apa?
Warga mengeluh gaming house ribut tiap malam. Pengurus lingkungan minta izin tempat usaha diurus.|Warga protes gaming house ribut tiap malam. Pak RT minta izin usahanya diurus.
rekan setimnya tidak enak hati|teman setimnya jadi tidak enak
Brand minuman daerah menawar|Brand minuman lokal menawarkan
untuk syuting seharian|buat syuting seharian
stamina terpakai|stamina berkurang
Dana target pemilik|Bonus target dari pemilik
Target pemilik tercapai, dana|Target pemilik tercapai, bonus
Dana kalau tercapai|Bonus kalau tercapai
Kamu diberhentikan|Kamu dipecat
jadi bahan ejekan|jadi bahan ledekan
Semua prima|Semua bagus
"Prima"|"Bagus"
sudah dipegang|sudah diisi
kedaluwarsa|hangus
terbuka untuk bertahan|mau bertahan kalau cocok
Sabar agen|Kesabaran agen
buntu. Coba lagi empat pekan lagi.|gagal. Coba lagi empat pekan lagi.
tidak ada pemain yang tampil buruk|semua pemain tampil bagus
Lawan kita|Vs kita
tim kampung|tim komunitas
Pengetahuan lawan +|Info lawan +
Pengetahuan analisis|Data analisis
Pengetahuan tim analisis|Data tim analisis
Pengetahuan ${|Info lawan ${
Konten heboh|Konten viral
Cicilan utang menunggak|Cicilan utang telat dibayar
Gaji staf menunggak|Gaji staf telat dibayar
menunggak gaji pemain|telat bayar gaji pemain
Jago, waktu sempit|Jago, tapi sudah senior
Sponsor bebas dilamar.|Kirim proposal ke sponsor mana saja.
"Lamar"|"Kirim"
Cara main yang benar|Tips main
"Puncak"|"Usia emas"
"Matang"|"Senior"
"Digembleng"|"Latihan keras"
"Diberi ruang"|"Bebas berkembang"
"Pesat"|"Cepat"
"Mandek"|"Mentok"
) mandek, potensinya turun|) mentok, potensinya turun
Potensinya sudah tidak bergeser lagi.|Potensinya sudah tetap.
Anak didik|Pemain akademi
anak didik|pemain akademi
membina mereka|melatih mereka
"Rutin bermain"|"Sering main"
"Jarang bermain"|"Jarang main"
Coach pandai melatih|Coach jago melatih
Coach kurang bisa melatih|Coach kurang jago melatih
dinilai berbahaya|hero berbahaya
Lawan yang goyah|Lawan yang mulai tilt
tim malah goyah|performa malah turun
Pelajaran dicatat|Catatan disimpan
tidak boleh membela negara|tidak boleh main untuk timnas
Klik pemain untuk|Ketuk pemain untuk
"Sambut mereka"|"Oke"
Lord berjalan di pihakmu|Lord ada di pihakmu
Yang hidup bertahan|Yang masih hidup jaga turret
Belok ke sungai bersama|Rotasi bareng ke objektif
"Tahan diri"|"Main sabar"
Mundur, jaga wilayah|Mundur, jaga area sendiri
Berlima serang sekarang|Gas berlima sekarang
Penentuan akhir game|Late game, momen penentu
Unggul jumlah|Menang jumlah orang
merugikan tim|malah merugikan
memeriksa semak|cek semak
ikut perebutan|ikut rebutan
Upper penentuan|Upper decider
Lower penentuan|Lower decider
Singapura dan Gurun|Singapura dan Timur Tengah
dan perlengkapan |dan gear 
"Perlengkapan"|"Gear"
Servis perlengkapan|Servis gear
Perlengkapannya sudah dibagikan|Gear-nya sudah dibagikan
"Rencana main"|"Strategi"
Rencana main|Strategi
Rencana kesukaan|Strategi favorit
Rencana utama|Strategi utama
penguasaan rencana|penguasaan strategi
Penguasaan rencana main|Penguasaan strategi
Penguasaan rencana|Penguasaan strategi
melatih rencana|melatih strategi
lawan rencana apa pun|lawan strategi apa pun'''
if __name__=='__main__':
    F=[f for f in glob.glob('game/*.js') if not f.endswith(('jurus.js','logo.js','data.js'))]+['game/index.html'];T={f:open(f).read() for f in F};K=0
    for l in G.split('\n'):
        a,b=l.split('|',1) if l.count('|')==1 else l.rsplit('|',1);n=sum(t.count(a) for t in T.values());K+=n
        if not n:print('TIDAK ADA:',a)
        for f in F:T[f]=T[f].replace(a,b)
    for f in F:open(f,'w').write(T[f])
    print(K,'tempat diganti')
