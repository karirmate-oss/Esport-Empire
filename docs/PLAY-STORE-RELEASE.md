# Esports Empire — persiapan Google Play
Tanggal: 31 Desember 2026 • Triple K Studio • triplekastudio@gmail.com
Basis patch: `online/arena-checkpoint-03` commit `5afcdc0dfdeb4f6b13aa9b6e6b8b595d1ccf6a20`. Bukan main, bukan APK rilis.
Versi publik yang terakhir terverifikasi: 0.1.110; kandidat minimal 0.1.111, tetapi cek kode versi tertinggi di Play Console sebelum menetapkan NO.

## Isian Store Listing (draf)
- Nama: Esports Empire
- Developer display name: Triple K Studio (akun personal)
- Email bantuan: triplekastudio@gmail.com
- Kategori: Game / Simulation (konfirmasi di Console)
- Model: unduh gratis; pembelian produk digital satu kali setelah integrasi asli lolos pengujian. Tidak ada transaksi asli dalam patch ini.
- Bahasa utama: Indonesia.
- Deskripsi singkat (67 karakter): Kelola klub esports, susun strategi, dan rebut gelar MOBA & Royale.

### Deskripsi lengkap
Bangun organisasi esports dan pimpin klubmu menuju puncak kompetisi.

Rekrut pemain, kembangkan skuad, siapkan taktik, dan kelola perjalanan karier timmu di dua divisi kompetitif: MOBA dan Royale. Susun draft hero, tentukan strategi pertandingan, dan saksikan timmu beraksi melalui simulasi pertandingan. Pelajari hasil pertandingan, kelola jadwal, dan kumpulkan trofi sepanjang musim.

Online Arena memungkinkan pemain berkompetisi dengan organisasi lain melalui scrim dan turnamen online. Cocokkan strategi dengan kemampuan skuadmu, tinjau hasil, dan kembangkan klubmu dari musim ke musim. Koneksi internet diperlukan untuk fitur akun dan kompetisi online.

Esports Empire adalah game simulasi manajemen esports independen.

### Media yang harus dikirim
- Ikon aplikasi 512 × 512 PNG.
- Feature graphic 1024 × 500 PNG/JPG.
- Minimal 2 screenshot nyata; rekomendasi 6–8 screenshot landscape dari kandidat produksi: beranda, rekrut, kalender, draft MOBA, pertandingan MOBA, pertandingan Royale, hasil, Online Arena.
- Gunakan screenshot tanpa debug, akun pribadi, mockup fiktif, atau logo pihak ketiga. Ambil ulang setelah AAB ditandatangani; screenshot build preview sebelumnya bukan bukti build ini.
- Sumber: https://support.google.com/googleplay/android-developer/answer/9866151

## Deployment backend
1. Buat backup D1; jalankan perubahan aditif `server/skema.sql` pada database staging, kemudian production dengan konfigurasi deployment resmi repo. Jangan hapus tabel lama.
2. Set `REQUIRE_ONLINE_TERMS=1`, `SUPPORT_EMAIL=triplekastudio@gmail.com`, `MODERATION_KEY` secret acak minimal 32 karakter. Tetapkan jadwal cleanup dan maintenance pada Worker. Jaga kunci hanya di dashboard secret.
3. Verifikasi URL publik (rencana, belum ter-deploy oleh patch ini):
   - https://esports-empire.ilhamramdhani763-dc9.workers.dev/privacy
   - https://esports-empire.ilhamramdhani763-dc9.workers.dev/delete-account
   - https://esports-empire.ilhamramdhani763-dc9.workers.dev/community
4. Tes URL dari browser tanpa login, lalu penghapusan akun baru, blokir dua arah, lapor profil/room, moderasi admin dan reconnect dari dua HP sungguhan. Jangan menerapkan tindakan moderator ke pengguna asli selama pengujian.
5. Moderator: `GET /moderation/reports`, `POST /moderation/review` (id laporan, action dismiss/hide_room/suspend), `POST /moderation/unsuspend` (target). Bearer berupa secret server; jangan masukkan ke APK atau chat. Buat prosedur peninjauan manual dan tindak lanjut email. Belum ada dashboard admin.
6. Perhatikan perilaku penghapusan: match aktif yang berisi akun dihapus dibatalkan, replay terkait dihapus untuk perlindungan data; hasil yang sudah resmi milik peserta lain tetap ada dan referensi nama lawan dianonimkan sejauh dicakup tes. Privacy policy / Data Safety perlu menyesuaikan retensi backup Cloudflare yang sebenarnya.

## Signing dan AAB
- applicationId: id.esportsempire.game; minSdk 26; targetSdk 36 (Android 16). API 36 memenuhi persyaratan target untuk app baru pada 31 Agustus 2026.
- Aktifkan Play App Signing. Buat *upload key* milik Ilham/Triple K Studio, simpan backup offline dan password manager. APK uji sebelumnya menggunakan kunci publik repository; jangan gunakan untuk Play.
- Konfigurasi GitHub Secrets `PLAY_UPLOAD_KEYSTORE_BASE64`, `PLAY_UPLOAD_KEYSTORE_PASSWORD`, `PLAY_UPLOAD_KEY_ALIAS`, `PLAY_UPLOAD_CERT_SHA256` (sidik SHA-256 sertifikat upload, bukan sertifikat app signing Google; key password sama dengan store password pada workflow ini). Jangan kirim kunci/password via chat.
- Jalankan workflow manual Play Store AAB setelah merge dan tes. Workflow memverifikasi fingerprint, menolak kunci uji, menjalankan tes, membuat AAB dan checksum dalam artifact, tidak otomatis deploy atau publish.
- APK uji sebelumnya tidak bisa di-update langsung melalui Play Store karena signing berbeda. Sinkronkan karier ke akun terlebih dahulu, verifikasi login/restore, baru migrasi instalasi. Jangan hapus APK lama sebelum cadangan benar-benar terverifikasi.
- Upload AAB ke internal testing, gunakan Pre-launch report dan uji perangkat Android 8–16. Konfirmasi tampilan landscape, login, offline, reconnect, MOBA/Royale, turnamen harian, history/replay, hapus akun, akses review.
- Periksa library native dan page-size 16 KB melalui App Bundle Explorer jika ada library native. Pastikan listing, disclosure, signing certificate, log crash/ANR, dan kebijakan lengkap sebelum closed test.
- Untuk akun personal baru setelah 13 Nov 2023: closed testing minimal 12 tester yang opt-in terus-menerus 14 hari, lalu ajukan akses production. Bukan jaminan persetujuan.

## Data Safety: inventaris awal, wajib konfirmasi setelah billing terintegrasi
| Data | Penggunaan | Catatan |
|---|---|---|
| Username, ID akun, sidik sandi, sesi, recovery | Akun dan keamanan | Data ditransmisikan melalui HTTPS; password asli tidak dikirim |
| Karier, pengaturan, gameplay dan progres | Sinkronisasi dan fitur game | Data save pada D1 |
| Foto/game asset kustom yang dipilih | Kustomisasi | Pemilih gambar sistem; data dapat disinkronkan |
| Profil publik, room, undangan, komando, hasil/replay | Online Arena | Profil dan kompetisi ditampilkan ke pengguna lain |
| Sidik IP harian, rate limit, laporan dan blokir | Keamanan, moderasi | Tidak samakan hash IP dengan tidak adanya data |
| Purchase token, SKU, status, binding akun | Pembayaran | Hanya setelah integrasi aktif; token di server, bukan data kartu; marker anti-replay hash setelah penghapusan |
- Tidak ada SDK iklan pada baseline; jangan pilih "mengandung iklan" atau menjual Remove Ads jika memang tidak ada iklan. Jika nanti iklan ditambahkan, evaluasi ulang.
- Cloudflare memproses data sebagai penyedia layanan. Jawaban collection/sharing perlu diisi dari kondisi produksi dan kebijakan provider, termasuk jika ada log tambahan.
- Privacy policy dan halaman penghapusan harus publik, stabil, sesuai negara target. Formulir Data Safety, App Access, deklarasi iklan, target audience, dan rating IARC tidak boleh diisi dengan tebakan. Gameplay mengandung simulasi combat/gunfire/hero, nama/logo buatan pemain dan interaksi online; jawab sesuai konten aktual.
- Sediakan kredensial akun reviewer khusus yang tidak memakai akun pribadi, tanpa membagikan recovery code publik.
- Audit `LISENSI-ASET.md` dengan pemilik aset: pastikan gambar AI tidak mereplikasi logo/hero/map/turnamen nyata, cek wajah dan aset audio/CC0 beserta bukti sumber, semua nama brand dibuat berbeda. Belum ada persetujuan hukum/Google.

## Google Play Billing (permintaan Ilham: siapkan sekarang, aktif setelah verifikasi)
- Fondasi kode: `server/play-products.mjs` (12 produk one-time/non-consumable yang cocok dengan katalog lokal), `server/play-billing.mjs` (Google Publisher API OAuth, verifikasi receipt, token binding, penolakan pending/refund/consumed/akun salah, acknowledgment dan ledger idempoten, revoke dan cleanup).
- **Belum terhubung ke checkout Android atau endpoint HTTP.** Tidak ada Billing SDK terpasang pada patch ini; tidak ada charge nyata. Store rilis tetap ditutup. `PLAY_BILLING_ENABLED` tidak cukup untuk mengaktifkan Store. Sengaja tidak ada grant publik yang dapat dipanggil client sebelum QA.
- Buat produk in-app di Console menggunakan ID dan nama pada katalog. Harga IDR referensi; harga transaksi harus berasal dari ProductDetails Google Play, bukan angka hardcode.
- Paket Premium 49.000 dan Elite 79.000 versi uji mencakup Remove Ads sementara baseline tidak beriklan; jangan buat SKU tersebut sampai manfaat dan harga paket disepakati dan benar-benar tersedia. Menara Data termasuk pembelian Rimba Neon. Produk lainnya: 3 profile skin, 2 match skin, 6 recall, 1 Customization Pack. Produk non-consumable.
- Pekerjaan lanjutan sebelum monetisasi: integrasikan BillingClient (gunakan library yang didukung saat build, contoh v8.3.0), query ProductDetails/offer token, launchBillingFlow dengan obfuscated account binding, handle cancellation/pending, kirim purchase token lewat endpoint autentikasi, server cek dan ledger lalu acknowledge, ambil entitlements dari server (jangan sync flag pembelian dari save lokal), restorasi, handling race/timeout, RTDN/Voided Purchases untuk refund, dan rekonsiliasi kepemilikan pasca reinstall.
- Konfigurasi Google Play payments/merchant profile dan API service account via secret. Endpoint live harus rate-limited, validasi session/binding, tidak log purchase token, jalankan rekonsiliasi refund dengan notifikasi dan pemeriksaan Google API. Update privacy policy/Data Safety ketika pembelian tersedia.
- Internal test melalui license testers: sukses, pending, batal, declined, offline, redelivery, restore perangkat lain, pembelian ganda, refund/revoke, hapus akun; uji tanpa charge asli. Test mode harus terisolasi dari production. Pastikan tidak ada kepemilikan test yang masuk produksi. Baru aktifkan setelah seluruh skenario dan build Play Console terverifikasi.

## Referensi resmi
- https://support.google.com/googleplay/android-developer/answer/11926878
- https://support.google.com/googleplay/android-developer/answer/14151465
- https://support.google.com/googleplay/android-developer/answer/10144311
- https://support.google.com/googleplay/android-developer/answer/13327111
- https://developer.android.com/google/play/billing/integrate
- https://developer.android.com/google/play/billing/release-notes
- https://developers.google.com/android-publisher/api-ref/rest/v3/purchases.products/get
- https://developers.google.com/android-publisher/api-ref/rest/v3/purchases.products/acknowledge
