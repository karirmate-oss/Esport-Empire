# Menambah skin match atau recall

Semua didaftarkan di `game/katalog.js`. Sesudah paket ditulis, Store, Mix, pembelian, pemulihan, dan match membacanya sendiri. Berkas lain tidak perlu disentuh.

## Skin efek Moba

```js
{id:"bara",div:"m",n:"Bara Kawah",h:19000,k:"Untuk match Moba Phone",isi:["Efek jurus api"],
 efek:1,warna:["#ffd23a","#ff5a1f","#ff2a4d"],geser:17}
```

- `warna`: lantai, warna utama, puncak. Warna jurus, serangan, perisai, dan recall semuanya dihitung dari sini.
- `geser`: hero memakai susunan bentuk hero lain, supaya beda dari Rimba Neon, bukan cuma ganti warna. Setiap skin harus punya angka sendiri.
- `peta` (boleh kosong): nama gambar map di `game/m/`, tanpa `.webp`. `papan`: empat warna papan skor.
- `gbr` (boleh kosong): gambar contoh di Store. Kalau kosong, contohnya digambar langsung dari efeknya.
- Skin Moba yang punya `efek` wajib punya satu recall bawaan: `skin:"bara"` di daftar RECALL.

## Skin Royale

`div:"r"`. `efek:1` untuk tembakan, granat, asap, dan api. `peta:"_nama"` kalau ada map sendiri (folder `game/b/<map>_nama`), `benda:"nama_"` untuk peti dan kendaraan.

## Recall

```js
{id:7,n:"Kawah",h:9000,bentuk:3,benda:"api"}
```

- `id` angka baru, jangan pernah dipakai ulang atau diganti: pembelian pemain tersimpan dengan angka ini.
- `bentuk` 0 sampai 6 memakai gerak yang sudah ada, atau `gambar(alat){}` untuk gerak baru.
- `hias`: korona, petir, salju, daun, bara, atau bulu (sayap). Boleh kosong.
- `benda`: nama benda di `motif.js`. `warna`: tiga warna khas recall, atau kosongkan supaya ikut skin yang dipakai.

## Periksa

```
node alat/katalog_cek.js          # isian lengkap, berkas ada, id tidak bentrok (juga jalan otomatis di GitHub)
python3 tes/skin_hero.py <folder> # 122 hero: tidak ada efek kembar, warna sesuai tema, recall sama di semua hero
```

Produk baru juga harus didaftarkan di Play Console dengan id yang sama (`bara`, `recall_7`).
