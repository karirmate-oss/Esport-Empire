# Asal dan lisensi aset

Diperiksa 27 Desember 2026. Dokumen ini mencatat apa yang bisa dibuktikan dari isi repo, dan menandai yang masih perlu dipastikan pemilik proyek. Ini catatan kerja, bukan pendapat hukum.

Status: **Beres** = asal jelas dan boleh dipakai. **Gemini** = dibuat pemilik proyek dengan Gemini berbayar, mengikuti syarat di bawah.

Keterangan pemilik proyek (27 Desember 2026): semua gambar yang diberikan dibuat dengan AI, tidak ada yang diambil dari internet. Alatnya Google Gemini dengan akun berbayar.

Syarat yang berlaku: https://policies.google.com/terms (berlaku 30 Juli 2026). Google tidak mengklaim kepemilikan atas konten yang dihasilkan. Pemakaian komersial tidak disebut khusus di halaman itu. Hasil AI tidak boleh diakui sebagai buatan tangan manusia, dan tidak boleh dipakai melatih model AI. Google juga bisa menghasilkan gambar serupa untuk orang lain.

## Aset yang ikut masuk aplikasi

| Aset | Lokasi | Asal | Status |
|---|---|---|---|
| Font Plus Jakarta Sans | `game/font.woff2` | The Plus Jakarta Sans Project Authors, SIL Open Font License 1.1 | Beres. Teks lisensi di `game/OFL-PlusJakartaSans.txt` dan wajib tetap ikut di aplikasi |
| Musik, 9 berkas | `game/suara/` (menu, royale, draft, moba, moba2, perang, perang2, juara, kalah) | Lagu CC0 dari OpenGameArt, dipotong lewat `alat/musik.py`. Rincian di bagian Musik | Beres |
| Efek suara dan suasana | `game/suara/efek.js`, `game/suara/l_*.js` | Dibuat dari nol oleh `alat/suara.py`, tanpa rekaman | Beres |
| Ikon garis dan efek jurus | `game/app.js`, `game/motif.js`, `game/jurus.js` | Digambar lewat kode di proyek ini. Tidak ada yang sama dengan pustaka Material Design Icons, Lucide, atau Bootstrap Icons | Beres |
| Ikon aplikasi | `android/app/src/main/res/` | Gambar vektor di proyek ini | Beres |
| Hero (122 ikon, 122 kartu) | `game/h/`, sumber `hero-asli/` | Dibuat pemilik proyek dari prompt di `dokumen/` | Gemini |
| Wajah pemain dan staf | `game/g/p*`, `game/g/s*` | Diberikan pemilik proyek, dipotong lewat `alat/` | Gemini. Wajah tidak dibuat dari foto orang asli: belum dipastikan |
| Logo tim | `game/l/` | Dibuat pemilik proyek dari `alat/prompt_logo_tim.py`. Idenya dari arti nama, bukan logo klub asli | Gemini |
| Logo turnamen, trofi, ikon menu, kartu divisi, layar judul, latar | `game/g/` | Diberikan pemilik proyek, sebagian dari `alat/prompt_*.py` | Gemini |
| Arena, menara, monster, banner kill | `game/m/`, `game/k/` | Diberikan pemilik proyek, dipotong lewat `alat/` | Gemini |
| Pulau, bangunan, senjata, item PUBG | `game/b/`, sumber `aset/` | Diberikan pemilik proyek, sebagian dari `alat/prompt_divisi_br.py` | Gemini |
| Perlengkapan (79) dan ruang latihan (5) | `game/aset/` | Diberikan pemilik proyek | Gemini |
| Logo sponsor, 35 buah | `game/s/` | Digambar lewat kode di proyek ini, `alat/logo_sponsor.py` | Beres |
| Logo sponsor, 65 buah | `game/s/` | Diberikan pemilik proyek | Gemini |

Aplikasi Android tidak memakai pustaka pihak ketiga. Alat Python di `alat/` dan `tes/` tidak ikut masuk aplikasi.

## Musik

Semua berlisensi CC0 1.0: boleh dipakai di game komersial, boleh diubah, tidak wajib mencantumkan nama. Berkas diambil dari salinan `github.com/zuujis-cc0/opengameart-music-*`, dicatat 27 Desember 2026.

| Dipakai untuk | Judul | Pembuat | Halaman | Lisensi CC0 terlihat di |
|---|---|---|---|---|
| Menu | Chill lofi inspired [loop edit] | omfgdude, disunting qubodup | opengameart.org/content/chill-lofi-inspired-loop-edit | hasil pencarian halaman asli, salinan GitHub |
| Menu Royale Phone | Net Infiltration | vitalezzz | opengameart.org/content/net-infiltration | salinan GitHub |
| Draft | Tense Future Loop | gmason | opengameart.org/content/tense-future-loop | salinan GitHub, catatan dua proyek lain |
| Match Moba Phone, tenang dan war | Singularity | vitalezzz | opengameart.org/content/singularity-0 | hasil pencarian halaman asli, salinan GitHub |
| Match Royale Phone, tenang dan war | Gravity Turn | vitalezzz | opengameart.org/content/gravity-turn | salinan GitHub, catatan dua proyek lain |
| Juara | Victory Fanfare Short | cynicmusic | opengameart.org/content/victory-fanfare-short | hasil pencarian halaman asli, salinan GitHub |
| Kalah | Lose Game Short Music Clip | Robin Lamb | opengameart.org/content/lose-game-short-music-clip | salinan GitHub |

Sebelum terbit, buka ketujuh halaman itu dan simpan tangkapan layar bagian "License(s)" sebagai bukti.

## Nama

Sejak 0.1.63 semua nama game, turnamen, tim, sponsor, dan perlengkapan memakai nama karangan (`alat/nama_baru.py`). Yang masih perlu diperhatikan:

1. Singkatan turnamen (KML, KMPL, K-Series, dan lainnya) masih berpola mirip aslinya.
2. Istilah match seperti Lord, Turtle, Savage, dan Maniac lazim dipakai di Mobile Legends.
3. Nama karangan belum dicek satu per satu ke pangkalan data merek.

## Sebelum terbit

- [ ] Simpan bukti lisensi tujuh lagu dari halaman aslinya.
- [x] Tulis alat pembuat gambar dan jenis akunnya untuk tiap kelompok "Gemini".
- [x] Pastikan tidak ada gambar yang diambil dari internet. Kalau ada, catat sumber dan lisensinya di sini atau ganti.
- [x] Ganti nama game, turnamen, tim, sponsor, dan perlengkapan.
- [ ] Cek nama baru ke pangkalan data merek DJKI.
- [ ] Minta orang yang paham hukum merek memeriksa hasil akhirnya.

Setiap menambah aset baru, tambahkan asal dan lisensinya di tabel ini.
