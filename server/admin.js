// Pencatatan pemain (online, waktu main, pembelian) dan jalur panel admin.
// Admin adalah akun game biasa yang id-nya ada di tabel `admin`. Tabel itu hanya diisi lewat D1, tidak ada jalur web untuk menambahnya.
import { halaman } from "./admin-halaman.js";
export const JEDA_ONLINE = 150e3;            // tanpa sinyal selama ini dianggap offline
const MIN_DETAK = 40e3, HARI = 864e5, WIB = 7 * 3600e3;
export const tanggal = t => new Date(t + WIB).toISOString().slice(0, 10);
const q = (db, sql, ...v) => db.prepare(sql).bind(...v);
const semua = async (db, sql, ...v) => (await q(db, sql, ...v).all()).results;

export const hapusAdmin = (db, akun) =>
  ["hadir", "harian", "beli", "blokir", "admin"].map(t => q(db, `DELETE FROM ${t} WHERE akun=?`, akun));

export const diblokir = (db, akun) => q(db, "SELECT alasan FROM blokir WHERE akun=?", akun).first();

// disimpan sebentar di memori supaya polling pertandingan tidak menambah pembacaan D1 tiap permintaan
const simpanan = new WeakMap(), UMUR_ATUR = 10e3;
export async function pengaturan(db, now = Date.now()) {
  const c = simpanan.get(db);
  if (c && now >= c.waktu && now - c.waktu < UMUR_ATUR) return c.o;
  const o = { umum: null, perbaikan: null };
  for (const r of await semua(db, "SELECT k,v,waktu FROM atur")) if (r.k in o && r.v) o[r.k] = { id: r.waktu, teks: r.v };
  simpanan.set(db, { waktu: now, o });
  return o;
}

// Sinyal "masih main" dari game. Lamanya dihitung server, jadi HP tidak bisa mengarang waktu bermain.
export async function detak(db, akun, pergi, now = Date.now()) {
  const h = await q(db, "SELECT terakhir,aktif FROM hadir WHERE akun=?", akun).first();
  const lewat = h && h.aktif ? now - h.terakhir : 0;
  if (pergi ? h?.aktif : !(h?.aktif && lewat < MIN_DETAK)) {
    const detik = lewat > 0 && lewat <= JEDA_ONLINE ? Math.round(lewat / 1000) : 0;
    await db.batch([
      q(db, `INSERT INTO hadir(akun,terakhir,aktif,total) VALUES(?1,?2,?3,?4)
        ON CONFLICT(akun) DO UPDATE SET terakhir=?2,aktif=?3,total=total+?4`, akun, now, pergi ? 0 : 1, detik),
      q(db, `INSERT INTO harian(tanggal,akun,detik) VALUES(?1,?2,?3)
        ON CONFLICT(tanggal,akun) DO UPDATE SET detik=detik+?3`, tanggal(now), akun, detik)
    ]);
  }
  return pengaturan(db);
}

// Belum ada Google Play: semua yang dikirim game adalah percobaan (uji=1), bukan uang masuk.
export async function catatBeli(db, akun, produk, harga, now = Date.now()) {
  await q(db, "INSERT INTO beli(akun,produk,harga,uji,waktu) VALUES(?,?,?,1,?)", akun, produk, harga, now).run();
}

const langsung = async (db, now) => ({
  now,
  online: await semua(db, `SELECT a.id,a.nama,h.terakhir,COALESCE(d.detik,0) AS hari_ini FROM hadir h
    JOIN akun a ON a.id=h.akun LEFT JOIN harian d ON d.akun=h.akun AND d.tanggal=?1
    WHERE h.terakhir>?2 AND h.aktif=1 ORDER BY h.terakhir DESC LIMIT 200`, tanggal(now), now - JEDA_ONLINE),
  jumlahOnline: (await q(db, "SELECT COUNT(*) AS n FROM hadir WHERE terakhir>? AND aktif=1", now - JEDA_ONLINE).first()).n,
  pendaftar: (await q(db, "SELECT COUNT(*) AS n FROM akun").first()).n
});

async function ringkasan(db, now) {
  const hari = Array.from({ length: 14 }, (_, i) => tanggal(now - (13 - i) * HARI)), awal = hari[0];
  const mulai = Date.parse(awal + "T00:00:00Z") - WIB;
  const baru = await semua(db, `SELECT date((dibuat+${WIB})/1000,'unixepoch') AS t,COUNT(*) AS n FROM akun WHERE dibuat>=? GROUP BY t`, mulai);
  const aktif = await semua(db, "SELECT tanggal AS t,COUNT(*) AS n,SUM(detik) AS detik FROM harian WHERE tanggal>=? GROUP BY tanggal", awal);
  // balik besoknya: dari yang daftar di hari itu, berapa yang aktif lagi keesokan harinya
  const balik = await semua(db, `SELECT date((a.dibuat+${WIB})/1000,'unixepoch') AS t,COUNT(*) AS n FROM akun a
    JOIN harian h ON h.akun=a.id AND h.tanggal=date((a.dibuat+${WIB})/1000,'unixepoch','+1 day')
    WHERE a.dibuat>=? GROUP BY t`, mulai);
  const per = L => Object.fromEntries(L.map(x => [x.t, x]));
  const B = per(baru), A = per(aktif), K = per(balik);
  const total = await q(db, "SELECT COALESCE(SUM(total),0) AS detik, COUNT(*) AS n FROM hadir WHERE total>0").first();
  return {
    hari: hari.map(t => ({ t, baru: B[t]?.n || 0, aktif: A[t]?.n || 0, detik: A[t]?.detik || 0, balik: K[t]?.n || 0 })),
    main: { detik: total.detik, pemain: total.n },
    beli: {
      jumlah: await semua(db, "SELECT uji,COUNT(*) AS n,COALESCE(SUM(harga),0) AS rp,COUNT(DISTINCT akun) AS orang FROM beli GROUP BY uji"),
      produk: await semua(db, "SELECT produk,uji,COUNT(*) AS n,SUM(harga) AS rp FROM beli GROUP BY produk,uji ORDER BY n DESC LIMIT 20"),
      terbaru: await semua(db, "SELECT a.nama,b.produk,b.harga,b.uji,b.waktu FROM beli b JOIN akun a ON a.id=b.akun ORDER BY b.waktu DESC LIMIT 20")
    },
    atur: await pengaturan(db),
    catatan: await semua(db, "SELECT waktu,admin,aksi,sasaran FROM catatan ORDER BY id DESC LIMIT 20")
  };
}

const pemain = (db, cari, now) => semua(db, `SELECT a.id,a.nama,a.dibuat,h.terakhir,
    CASE WHEN h.aktif=1 AND h.terakhir>?2 THEN 1 ELSE 0 END AS online,COALESCE(h.total,0) AS total,
    s.ket,CASE WHEN b.akun IS NULL THEN 0 ELSE 1 END AS blokir,CASE WHEN m.akun IS NULL THEN 0 ELSE 1 END AS admin,
    (SELECT COUNT(*) FROM beli x WHERE x.akun=a.id) AS beli
  FROM akun a LEFT JOIN hadir h ON h.akun=a.id LEFT JOIN simpan s ON s.akun=a.id
  LEFT JOIN blokir b ON b.akun=a.id LEFT JOIN admin m ON m.akun=a.id
  WHERE a.kunci_nama LIKE ?1 ESCAPE '\\' ORDER BY a.dibuat DESC LIMIT 50`,
  "%" + cari.toLowerCase().replace(/[^a-z0-9_]/g, "").replace(/_/g, "\\_") + "%", now - JEDA_ONLINE);

export const halamanAdmin = () => new Response(halaman, {
  headers: {
    "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff",
    "x-frame-options": "DENY", "referrer-policy": "no-referrer",
    "content-security-policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
  }
});

export async function adminRoute(r, db, akun, { body, Gagal, sidik, acak }, now = Date.now()) {
  if (!await q(db, "SELECT 1 AS y FROM admin WHERE akun=?", akun.id).first()) throw new Gagal("bukan_admin", 403);
  const url = new URL(r.url), jalur = r.method + " " + url.pathname;
  const tulis = (aksi, sasaran) => q(db, "INSERT INTO catatan(waktu,admin,aksi,sasaran) VALUES(?,?,?,?)", now, akun.nama, aksi, sasaran);
  const sasaran = async id => {
    const a = Number.isInteger(id) && await q(db, "SELECT id,nama FROM akun WHERE id=?", id).first();
    if (!a) throw new Gagal("tidak_ada", 404);
    if (await q(db, "SELECT 1 AS y FROM admin WHERE akun=?", a.id).first()) throw new Gagal("akun_admin", 403);
    return a;
  };
  if (jalur === "GET /admin/langsung") return langsung(db, now);
  if (jalur === "GET /admin/ringkasan") return ringkasan(db, now);
  if (jalur === "GET /admin/pemain") return { pemain: await pemain(db, url.searchParams.get("cari") || "", now) };
  if (jalur === "POST /admin/blokir") {
    const b = await body(r), a = await sasaran(b.akun);
    await db.batch(b.blokir ? [
      q(db, "INSERT INTO blokir(akun,alasan,waktu) VALUES(?1,?2,?3) ON CONFLICT(akun) DO UPDATE SET alasan=?2,waktu=?3", a.id, String(b.alasan || "").slice(0, 120), now),
      q(db, "DELETE FROM sesi WHERE akun=?", a.id), q(db, "UPDATE hadir SET aktif=0 WHERE akun=?", a.id), tulis("blokir", a.nama)
    ] : [q(db, "DELETE FROM blokir WHERE akun=?", a.id), tulis("buka blokir", a.nama)]);
    return { ok: 1 };
  }
  if (jalur === "POST /admin/sandi") {
    const b = await body(r), a = await sasaran(b.akun);
    if (typeof b.kunci !== "string" || !/^[0-9a-f]{64}$/.test(b.kunci)) throw new Gagal("kunci_salah");
    const g = acak(16);
    await db.batch([q(db, "UPDATE akun SET garam=?,sidik=? WHERE id=?", g, await sidik(g + b.kunci), a.id),
      q(db, "DELETE FROM sesi WHERE akun=?", a.id), tulis("reset sandi", a.nama)]);
    return { ok: 1 };
  }
  if (jalur === "POST /admin/atur") {
    const b = await body(r);
    if (!["umum", "perbaikan"].includes(b.k) || typeof b.v !== "string" || b.v.length > 300) throw new Gagal("isi_salah");
    await db.batch([q(db, "INSERT INTO atur(k,v,waktu) VALUES(?1,?2,?3) ON CONFLICT(k) DO UPDATE SET v=?2,waktu=?3", b.k, b.v.trim(), now),
      tulis(b.v.trim() ? "pasang " + b.k : "cabut " + b.k, "")]);
    simpanan.delete(db);
    return { ok: 1 };
  }
  throw new Gagal("tidak_ada", 404);
}
