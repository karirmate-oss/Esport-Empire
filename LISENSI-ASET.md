# Asal dan lisensi aset

Diperiksa 27 Desember 2026. Dokumen ini mencatat apa yang bisa dibuktikan dari isi repo, dan menandai yang masih perlu dipastikan pemilik proyek. Ini catatan kerja, bukan pendapat hukum.

Status: **Beres** = asal jelas dan boleh dipakai. **Perlu bukti** = asal diketahui, bukti izinnya belum disimpan. **Perlu diganti** = berisiko kalau diterbitkan apa adanya.

## Aset yang ikut masuk aplikasi

| Aset | Lokasi | Asal | Status |
|---|---|---|---|
| Font Plus Jakarta Sans | `game/font.woff2` | The Plus Jakarta Sans Project Authors, SIL Open Font License 1.1 | Beres. Teks lisensi di `game/OFL-PlusJakartaSans.txt` dan wajib tetap ikut di aplikasi |
| Suara | `game/match.js` (`Snd`) | Dibuat langsung oleh kode, tanpa file rekaman | Beres |
| Ikon garis dan efek jurus | `game/app.js`, `game/motif.js`, `game/jurus.js` | Digambar lewat kode di proyek ini. Tidak ada yang sama dengan pustaka Material Design Icons, Lucide, atau Bootstrap Icons | Beres |
| Ikon aplikasi | `android/app/src/main/res/` | Gambar vektor di proyek ini | Beres |
| Hero (122 ikon, 122 kartu) | `game/h/`, sumber `hero-asli/` | Dibuat pemilik proyek dari prompt di `dokumen/` | Perlu bukti |
| Wajah pemain dan staf | `game/g/p*`, `game/g/s*` | Diberikan pemilik proyek, dipotong lewat `alat/` | Perlu bukti, termasuk kepastian tidak ada wajah orang asli |
| Logo tim | `game/l/` | Dibuat pemilik proyek dari `alat/prompt_logo_tim.py`. Idenya dari arti nama, bukan logo klub asli | Perlu bukti |
| Logo turnamen, trofi, ikon menu, kartu divisi, layar judul, latar | `game/g/` | Diberikan pemilik proyek, sebagian dari `alat/prompt_*.py` | Perlu bukti |
| Arena, menara, monster, banner kill | `game/m/`, `game/k/` | Diberikan pemilik proyek, dipotong lewat `alat/` | Perlu bukti |
| Pulau, bangunan, senjata, item PUBG | `game/b/`, sumber `aset/` | Diberikan pemilik proyek, sebagian dari `alat/prompt_divisi_br.py` | Perlu bukti |
| Perlengkapan (79) dan ruang latihan (5) | `game/aset/` | Diberikan pemilik proyek | Perlu bukti, dan nama produknya perlu diganti |
| Logo sponsor (100) | `game/s/` | Diberikan pemilik proyek | **Perlu diganti** untuk yang mirip merek asli |

Aplikasi Android tidak memakai pustaka pihak ketiga. Alat Python di `alat/` dan `tes/` tidak ikut masuk aplikasi.

## Risiko merek

Tulisan "tidak berafiliasi" di halaman Tentang tidak otomatis memberi izin memakai merek orang lain.

1. **Nama game dan turnamen asli**: Mobile Legends, PUBG Mobile, Free Fire, Honor of Kings, MPL, MDL, MICC, MSC, M-Series, PMPL, PMNC, PMGO, PMWC, PMGC, SEA Games, Asian Games, IESF. Perlu nama karangan, atau izin tertulis.
2. **Nama sponsor plesetan** di `alat/gear_data.py` masih sangat dekat dengan aslinya, misalnya DANA+, Bank BCA+, XL Axiora, Koka-Kola, Spryte, KFCrisp, Indomart. Beberapa logonya juga mirip, misalnya nomor 23 (huruf XL), 56, 58, dan 59. Perlu nama dan logo yang benar-benar baru.
3. **Nama perlengkapan plesetan**, misalnya Samsong Galaksi, Appel iFon, ASUZ RAG Phone. Ada juga yang masih memakai nama asli produk, misalnya INZONE Buds, Memo CX07, AeroActive Cooler.
4. **Nama tim plesetan** dari klub asli, misalnya Onik, Epos, Altar Egon, Bigen Vitamin, Roro Qon.

## Sebelum terbit

- [ ] Tulis alat pembuat gambar dan jenis akunnya untuk tiap kelompok "Perlu bukti", lalu simpan salinan syarat pemakaian komersialnya.
- [ ] Pastikan tidak ada gambar yang diambil dari internet. Kalau ada, catat sumber dan lisensinya di sini atau ganti.
- [ ] Ganti nama game dan turnamen asli.
- [ ] Ganti nama dan logo sponsor, nama perlengkapan, dan nama tim yang terlalu mirip.
- [ ] Minta orang yang paham hukum merek memeriksa hasil akhirnya.

Setiap menambah aset baru, tambahkan asal dan lisensinya di tabel ini.
