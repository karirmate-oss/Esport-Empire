# Checkpoint aktivasi Online Arena (30 Des 2026)

## Keadaan
- APK terbaru 0.1.108 (main 911d242). Kode Online Arena sudah digabung.
- Produksi BELUM diaktifkan: Worker `esports-empire` terakhir diubah 28 Des, database belum punya tabel `oa_*`.
- Jangan sentuh produksi tanpa persetujuan pemilik.

## Selesai
- Titik pulih database produksi (D1 Time Travel, `6319a740-c37f-4751-ad46-237b180a41eb`):
  `00000021-00000000-00005151-4fcc52dd4ed9923e625a97c5bd5b9fd2`
  (saat itu 1 akun, 1 simpanan; paket gratis hanya menyimpan riwayat 7 hari).
- Database uji `esports-empire-staging` dibuat (`ef7d35a4-679c-4f19-9b0e-2cc1d757fe77`), masih kosong.
- Branch `online/staging`: `server/wrangler.staging.toml` dan workflow `online-staging.yml`
  (pasang skema, deploy Worker uji, jalankan `server/tes.py`).

## Berikutnya
1. Pemilik memasang secret GitHub `CLOUDFLARE_API_TOKEN` (templat "Edit Cloudflare Workers" + izin D1 Edit).
2. Jalankan workflow "Online Staging" (Actions > Re-run, atau push ke branch ini).
3. APK uji yang mengarah ke server uji (`SRV` di `game/akun.js`), coba di dua HP.
4. Lolos dan disetujui: titik pulih baru, skema ke produksi, deploy Worker `esports-empire`
   (modul: akun.js, online-arena.js, online-live.js, online-heroes.js), cek login akun lama.

Rincian: `server/ONLINE-ARENA.md`.
