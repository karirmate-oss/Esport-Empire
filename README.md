# Esports Empire

Game manajemen klub esports, mode landscape. Mulai dari turnamen warkop/RT sampai juara M-Series.
Divisi Mobile Legends terbuka. Honor of Kings, PUBG Mobile, dan Free Fire masih terkunci.

Cara main: buka `game/index.html` di browser. Tidak perlu proses build.

| Folder | Isi |
|---|---|
| `game/app.js` | Klub, kalender, keuangan, menu |
| `game/comp.js` | Format turnamen |
| `game/match.js` | Draft, live match, hasil, suara |
| `game/jurus.js` | Efek visual jurus 122 hero saat war, hanya tampilan |
| `game/sim.js` | Simulasi 5 lawan 5 |
| `game/sys.js` | Data hero, counter, peluang menang |
| `game/h/` | Ikon dan kartu hero |
| `hero-asli/` | Hasil potongan gambar hero |
| `android/` | Aplikasi Android (pembungkus offline dari `game/`) |
| `tes/dunia.py`, `tes/rencana.js` | Uji dunia klub 40 musim dan keadilan rencana main |
| `tes/pembinaan.py` | Uji ratusan pemain muda: apakah pembinaan menentukan hasil |
| `tes/jurus.py`, `tes/maestro/` | Uji efek jurus, dan alur aplikasi di emulator dengan Maestro (cabang `uji/`) |
| `alat/` | Script pemotong gambar, emblem, map, PDF prompt |
| `tes/` | Tes otomatis (Python + Playwright), jalankan dari folder utama |

APK dibuat otomatis oleh GitHub Actions setiap ada perubahan, hasilnya di halaman Releases.
`android/uji.keystore` hanya untuk versi uji. Rilis Play Store harus memakai kunci lain yang tidak disimpan di repo.

Belum ada: gambar 6 hero EXP dari Lembar 2 (Badak, Pakito, Lupa-Lupa, Mistar, Jahit, Jamus), sementara memakai lambang.

## AI pertandingan
Tiap pemain memutuskan sendiri (`putuskan` di `game/sim.js`): farming, hutan, objektif, cek semak, menyergap, gank, bantu, atau dorong. Nilai tiap pilihan bergantung pada role, makro, HP, level, ult, jarak, dan apa yang terlihat (vision dan semak). Kekompakan menentukan seberapa cepat panggilan tim diikuti. Level, gold, dan barang memengaruhi damage dan HP; skill 1-2 dan ultimate punya cooldown dan bisa meleset sesuai mekanik.
Ketuk pemain di panel atau hero di peta supaya kamera mengikutinya.
Turnamen antarnegara (`NAT` di `game/app.js`) mengikuti jadwal asli: SEA Games dan Esports Nations Cup tahun ganjil, Asian Games empat tahun sekali, IESF tiap Desember. Musim 1 = awal 2026. Tidak ada batas pemain asing di klub.
Uji timnas dan siaran langsung: `tes/timnas.py`.
Akhir match: `tes/akhir.js` (siapa yang menghancurkan markas, Lord ke berapa, berapa yang bertahan), `tes/akhir.py` (tampilan), `tes/adil.js` (pengaruh kemampuan).
Logo tim: `alat/potong_logo_tim.py`, `tes/logo_tim.py`. Revisi kata: `alat/ganti_kata.py`. Kesadaran peta hero: `tes/sadar_peta.js`.
Call pemain (`game/call.js`, 17 negara, hanya tampilan): `tes/call.py`. Terjemahan perlu dicek penutur asli sebelum rilis Play Store.
Uji turnamen: `tes/turnamen.py` (logo dan warna 25 turnamen di semua layar).
Uji: `tes/lord.js` (tempo), `tes/imbang.js` (keseimbangan hero), `tes/peluang.js` (peluang menang), `tes/rencana.js`, `tes/sentuh.py` (area sentuh, saran, peringkat, draft).
Liga: juara naik langsung, juru kunci turun langsung. Playoff promosi satu BO5: peringkat 8 MPL lawan runner-up MDL, peringkat 15 MDL lawan runner-up MICC (pekan 18 musim ganjil, pekan 14 musim genap). Uji: `tes/promosi.py x`.
Meta tiap musim, region, latihan, scrim, scouting: `tes/latihan.py <folder> [lebar tinggi]`, `tes/scouting.py <folder> [lebar tinggi]`.
Tingkat kesulitan: `tes/kesulitan.py <musim> <karier>` memainkan karier otomatis (coach saja, tanpa gear) dan mencetak persentase menang per selisih OVR. Kecocokan pemain, bahasa, gear, dan "Biar coach" ikut menentukan peluang.
Ikon bergambar: `alat/prompt_ikon.py` (prompt), `alat/potong_ikon.py` (potong jadi `game/g/i_*.webp`).
Keuangan: semua skala uang per kelas ada di `UK` (game/app.js), ukur dengan `SPON=1 python3 tes/kesulitan.py <musim> <karier>`. Turret: `TL.thp`, `tdm`, `tdk`, `tum` (game/sim.js), uji `node tes/turret.js 100`. Nama hero yang berubah ada di `NMH`; `alat/hero_data.py` masih memakai nama lama.
Daftar turnamen (Liga, Turnamen): kompetisi yang tidak diikuti pemain dimainkan antar AI (`mainAI`), uji `tes/daftar_turnamen.py <folder>`.
Format kompetisi: MICC dan MDL liga satu putaran (16 tim), MPL dua putaran, turnamen lain fase grup 4 tim. Sistem gugur hanya di playoff dan turnamen lokal. Uji `node tes/liga.js`.
Pusat klub (`T.pusat`) adalah halaman utama: kartu 4 divisi, jadwal gabungan, urusan klub, dan tombol Pekan depan. `diPusat()` menentukan rel kiri, `KSB` daftar menu milik klub. Uji `tes/pusat_layar.py <folder>`; `tes/alur.py` menyesuaikan klik tes lama dengan alur ini.
Halaman Tim (`T.roster`): tab Pemain, Latihan (`latihV`), Scouting, Coach dan staf (`coachV`), Akademi. Fokus individu ada di panel pemain (`fokV`), perubahan atribut dicatat `catatP`. Uji `tes/tim_layar.py <folder>`.
Keseimbangan kasta: `BNT` (sebaran kekuatan klub), `sebar`, `tolk`, klausul degradasi di `promDeg`. Ukur dengan `tes/karier_cepat.py <karier> <musim> <kasta awal> pasif|aktif|main`.
Battle royale: mesin `game/br.js`, tampilan `game/brui.js`, medan `game/medan.js` (dari `alat/aset_br.py`). Uji `node tes/br.js`, `tes/br_layar.py <folder>`.
Negosiasi bertahap ada di `game/app.js` bagian "negosiasi bertahap" (`G.tf`). Uji: `tes/nego_layar.py <folder>`, `tes/batas_transfer.py`.
Regenerasi (umur, pensiun, angkatan baru, bursa antarklub) ada di bagian "regenerasi" `game/app.js`. Uji: `tes/regenerasi.py [musim]`, `tes/pensiun_layar.py <folder>`.
Divisi PUBG: `G.pb`, dijalankan lewat `diB()` (menukar isi `G`) di bagian "divisi PUBG Mobile" `game/app.js`. Uji: `tes/pubg_layar.py <folder>`, `tes/pubg_karier.py <karier> <musim>`.
