# Checkpoint aktivasi Online Arena (30 Des 2026)

## Keadaan
- APK terbaru 0.1.108 (main 911d242). Kode Online Arena sudah digabung.
- PRODUKSI SUDAH AKTIF (30 Des sore): skema terpasang, Worker `esports-empire` ter-deploy, uji scrim Moba sampai fase draft lolos.
- Perubahan produksi berikutnya tetap minta persetujuan pemilik.

## Selesai
- Titik pulih database produksi (D1 Time Travel, `6319a740-c37f-4751-ad46-237b180a41eb`):
  `00000021-00000000-00005151-4fcc52dd4ed9923e625a97c5bd5b9fd2`
  (saat itu 1 akun, 1 simpanan; paket gratis hanya menyimpan riwayat 7 hari).
- Database uji `esports-empire-staging` dibuat (`ef7d35a4-679c-4f19-9b0e-2cc1d757fe77`).
- Branch `online/staging`: `server/wrangler.staging.toml` dan workflow `online-staging.yml`
  (pasang skema, deploy Worker uji, jalankan `server/tes.py`).

- Secret `CLOUDFLARE_API_TOKEN` terpasang (masa berlaku 30 hari bila pemilik memilih itu).
- Server uji aktif: https://esports-empire-staging.ilhamramdhani763-dc9.workers.dev ; `server/tes.py` lolos semua.

- Titik pulih tepat sebelum aktivasi: `00000022-00000000-00005151-d48ee21c0d096f81f7225c38dc6f85f9`.
- Branch `online/produksi` (workflow "Online Produksi": uji di server uji, lalu deploy produksi).

## Berikutnya
1. Pemilik mencoba APK biasa (0.1.108) di dua HP: scrim Moba dan Royale sampai selesai.
2. Belum diuji di server hidup: Royale, turnamen harian, match sampai tuntas.

Rincian: `server/ONLINE-ARENA.md`.
