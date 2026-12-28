# Esports Empire

Game manajemen klub esports, mode landscape. Mulai dari turnamen warkop/RT sampai juara K-Series.
Divisi Moba Phone terbuka sejak awal, divisi Royale Phone bisa dibuka dari halaman Pusat klub.

Cara main: buka `game/index.html` di browser. Tidak perlu proses build.

| Folder | Isi |
|---|---|
| `game/app.js` | Klub, kalender, keuangan, menu |
| `game/comp.js` | Format turnamen |
| `game/match.js` | Draft, live match, hasil |
| `game/akun.js`, `server/` | Akun pemain dan karier yang ikut akun. Server Cloudflare Worker + D1, diuji dengan `server/tes.py` dan `tes/akun.py` |
| `game/katalog.js` | Daftar skin match dan recall, lihat `EFEK.md` |
| `game/suara.js`, `game/suara/` | Musik per layar dan efek suara. Dibuat lewat `alat/musik.py`, `alat/efek.py`, dan `alat/suara.py` |
| `game/jurus.js` | Efek visual jurus 122 hero saat war, hanya tampilan |
| `game/motif.js` | Bentuk gambar untuk efek jurus |
| `game/sim.js` | Simulasi 5 lawan 5 |
| `game/sys.js` | Data hero, counter, peluang menang |
| `game/br.js`, `game/brui.js`, `game/medan.js` | Match Royale Phone: mesin, tampilan, medan |
| `game/h/` | Ikon dan kartu hero |
| `hero-asli/` | Hasil potongan gambar hero, nama file memakai nama lama |
| `android/` | Aplikasi Android (pembungkus offline dari `game/`) |
| `tes/dunia.py`, `tes/rencana.js` | Uji dunia klub 40 musim dan keadilan rencana main |
| `tes/pembinaan.py` | Uji ratusan pemain muda: apakah pembinaan menentukan hasil |
| `tes/jurus.py`, `tes/maestro/` | Uji efek jurus, dan alur aplikasi di emulator dengan Maestro (cabang `uji/`) |
| `alat/` | Script pemotong gambar, emblem, map, PDF prompt |
| `tes/` | Tes otomatis (Python + Playwright), jalankan dari folder utama |

APK dibuat otomatis oleh GitHub Actions setiap ada perubahan, hasilnya di halaman Releases.
`android/uji.keystore` hanya untuk versi uji. Rilis Play Store harus memakai kunci lain yang tidak disimpan di repo.

Gambar hero lengkap: 122 hero, masing-masing punya ikon dan kartu di `game/h/`.

Asal dan lisensi aset, serta hal yang harus dibereskan sebelum terbit di Play Store: [LISENSI-ASET.md](LISENSI-ASET.md).

## AI pertandingan
Tiap pemain memutuskan sendiri (`putuskan` di `game/sim.js`): farming, hutan, objektif, cek semak, menyergap, gank, bantu, atau dorong. Nilai tiap pilihan bergantung pada role, makro, HP, level, ult, jarak, dan apa yang terlihat (vision dan semak). Kekompakan menentukan seberapa cepat panggilan tim diikuti. Level, gold, dan barang memengaruhi damage dan HP; skill 1-2 dan ultimate punya cooldown dan bisa meleset sesuai mekanik.
Ketuk pemain di panel atau hero di peta supaya kamera mengikutinya.
Turnamen antarnegara (`NAT` di `game/app.js`) mengikuti jadwal asli: Southeast Esport Fest dan Esport K Cup tahun ganjil, Asia Esport Fest empat tahun sekali, KESF tiap Desember. Musim 1 = awal 2026. Tidak ada batas pemain asing di klub.
Uji timnas dan siaran langsung: `tes/timnas.py`.
Akhir match: `tes/akhir.js` (siapa yang menghancurkan markas, Lord ke berapa, berapa yang bertahan), `tes/akhir.py` (tampilan), `tes/adil.js` (pengaruh kemampuan).
Logo tim: `alat/potong_logo_tim.py`, `tes/logo_tim.py`. Revisi kata: `alat/ganti_kata.py`. Kesadaran peta hero: `tes/sadar_peta.js`.
Call pemain (`game/call.js`, 17 negara, hanya tampilan): `tes/call.py`. Terjemahan perlu dicek penutur asli sebelum rilis Play Store.
Uji turnamen: `tes/turnamen.py` (logo dan warna 25 turnamen di semua layar).
Uji: `tes/lord.js` (tempo), `tes/imbang.js` (keseimbangan hero), `tes/peluang.js` (peluang menang), `tes/rencana.js`, `tes/sentuh.py` (area sentuh, saran, peringkat, draft).
Liga: juara naik langsung, juru kunci turun langsung. Playoff promosi satu BO5: peringkat 8 KML lawan runner-up KDL, peringkat 15 KDL lawan runner-up KICC (pekan 18 musim ganjil, pekan 14 musim genap). Uji: `tes/promosi.py x`.
Meta tiap musim, region, latihan, scrim, scouting: `tes/latihan.py <folder> [lebar tinggi]`, `tes/scouting.py <folder> [lebar tinggi]`.
Tingkat kesulitan: `tes/kesulitan.py <musim> <karier>` memainkan karier otomatis (coach saja, tanpa gear) dan mencetak persentase menang per selisih OVR. Kecocokan pemain, bahasa, gear, dan "Biar coach" ikut menentukan peluang.
Ikon bergambar: `alat/prompt_ikon.py` (prompt), `alat/potong_ikon.py` (potong jadi `game/g/i_*.webp`).
Keuangan: semua skala uang per kelas ada di `UK` (game/app.js), ukur dengan `SPON=1 python3 tes/kesulitan.py <musim> <karier>`. Turret: `TL.thp`, `tdm`, `tdk`, `tum` (game/sim.js), uji `node tes/turret.js 100`. Nama hero yang berubah ada di `NMH`; `alat/hero_data.py` masih memakai nama lama. Nama game, turnamen, tim, sponsor, dan perlengkapan karangan ada di `alat/nama_baru.py`, dipasang `alat/pasang_nama.py`, simpanan lama diganti lewat `NMB`; uji `tes/nama_baru.py <folder game lama>`. Logo sponsor buatan kode: `alat/logo_sponsor.py`.
Daftar turnamen (Liga, Turnamen): kompetisi yang tidak diikuti pemain dimainkan antar AI (`mainAI`), uji `tes/daftar_turnamen.py <folder>`.
Format kompetisi: KICC dan KDL liga satu putaran (16 tim), KML dua putaran, turnamen lain fase grup 4 tim. Sistem gugur hanya di playoff dan turnamen lokal. Uji `node tes/liga.js`.
Pusat klub (`T.pusat`) adalah halaman utama: kartu 4 divisi, jadwal gabungan, urusan klub, dan tombol Pekan depan. `diPusat()` menentukan rel kiri, `KSB` daftar menu milik klub. Uji `tes/pusat_layar.py <folder>`; `tes/alur.py` menyesuaikan klik tes lama dengan alur ini.
Halaman Tim (`T.roster`): tab Pemain, Latihan (`latihV`), Scouting, Coach dan staf (`coachV`), Akademi. Fokus individu ada di panel pemain (`fokV`), perubahan atribut dicatat `catatP`. Uji `tes/tim_layar.py <folder>`.
Keseimbangan kasta: `BNT` (sebaran kekuatan klub), `sebar`, `tolk`, klausul degradasi di `promDeg`. Ukur dengan `tes/karier_cepat.py <karier> <musim> <kasta awal> pasif|aktif|main`.
Battle royale: mesin `game/br.js`, tampilan `game/brui.js`, medan `game/medan.js` (dari `alat/aset_br.py`). Uji `node tes/br.js`, `tes/br_layar.py <folder>`.
Negosiasi bertahap ada di `game/app.js` bagian "negosiasi bertahap" (`G.tf`). Uji: `tes/nego_layar.py <folder>`, `tes/batas_transfer.py`.
Regenerasi (umur, pensiun, angkatan baru, bursa antarklub) ada di bagian "regenerasi" `game/app.js`. Uji: `tes/regenerasi.py [musim]`, `tes/pensiun_layar.py <folder>`.
Divisi Royale: `G.pb`, dijalankan lewat `diB()` (menukar isi `G`) di bagian "divisi Royale Phone" `game/app.js`. Uji: `tes/pubg_layar.py <folder>`, `tes/pubg_karier.py <karier> <musim>`.
Liga Royale: 6 region, masing-masing 104 tim (24 KMPL, 32 KMNC, 48 Community), dan turnamen dunia KMGO, KMWC, KMGC. Uji: `tes/liga_pubg.py <folder> <musim> <OVR naik>`, `tes/menu_pubg.py <folder>`, `tes/simpanan_pubg.py <folder game lama>`.
