import test from "node:test";
import assert from "node:assert/strict";
import worker from "../server/akun.js";
import { localD1 } from "./online-d1.mjs";

const DB = localD1(), kunci = "a".repeat(64), baru = "b".repeat(64);
let jam = Date.parse("2026-12-31T05:00:00Z");
const asli = Date.now; Date.now = () => jam;
const api = async (path, body, token, method) => {
  const r = await worker.fetch(new Request("http://x" + path, { method: method || (body ? "POST" : "GET"),
    headers: { "content-type": "application/json", ...(token ? { authorization: "Bearer " + token } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) }), { DB });
  return { s: r.status, o: r.headers.get("content-type").includes("json") ? await r.json() : await r.text(), h: r.headers };
};
const daftar = async nama => (await api("/daftar", { nama, kunci })).o.token;
const id = nama => DB.sqlite.prepare("SELECT id FROM akun WHERE nama=?").get(nama).id;
test.after(() => { Date.now = asli; });

test("panel admin: hanya admin, online, waktu main, beli, blokir, reset, pengumuman", async () => {
  const bos = await daftar("Pengelola"), budi = await daftar("Budi_01");
  DB.sqlite.prepare("INSERT INTO admin(akun) VALUES(?)").run(id("Pengelola"));

  assert.equal((await api("/admin/langsung")).s, 401);
  assert.equal((await api("/admin/langsung", null, budi)).s, 403);
  assert.equal((await api("/admin/atur", { k: "umum", v: "x" }, budi)).s, 403);
  const hal = await api("/admin");
  assert.equal(hal.s, 200); assert.match(hal.h.get("content-security-policy"), /default-src 'none'/);
  new Function(hal.o.split("<script>")[1].split("</script>")[0]);

  // waktu main dihitung server; sinyal terlalu rapat tidak ditulis; jeda panjang tidak dihitung
  await api("/detak", {}, budi);
  for (let i = 0; i < 3; i++) { jam += 60e3; await api("/detak", {}, budi); }
  jam += 5e3; await api("/detak", {}, budi);
  jam += 3600e3; await api("/detak", {}, budi);
  jam += 30e3; await api("/detak", { pergi: 1 }, budi);
  let l = (await api("/admin/langsung", null, bos)).o;
  assert.equal(l.jumlahOnline, 0); assert.equal(l.pendaftar, 2);
  await api("/detak", {}, budi);
  l = (await api("/admin/langsung", null, bos)).o;
  assert.equal(l.jumlahOnline, 1); assert.equal(l.online[0].nama, "Budi_01"); assert.equal(l.online[0].hari_ini, 210);
  jam += 151e3; assert.equal((await api("/admin/langsung", null, bos)).o.jumlahOnline, 0);

  assert.equal((await api("/beli", { produk: "premium_x", harga: 49000 }, budi)).s, 200);
  assert.equal((await api("/beli", { produk: "<b>", harga: 1 }, budi)).s, 400);
  const r = (await api("/admin/ringkasan", null, bos)).o;
  assert.deepEqual(r.beli.jumlah, [{ uji: 1, n: 1, rp: 49000, orang: 1 }]);
  assert.equal(r.hari.length, 14); assert.equal(r.hari[13].baru, 2); assert.equal(r.hari[13].aktif, 1); assert.equal(r.hari[13].detik, 210);

  const cari = (await api("/admin/pemain?cari=budi_", null, bos)).o.pemain;
  assert.equal(cari.length, 1); assert.equal(cari[0].beli, 1);

  assert.equal((await api("/admin/blokir", { akun: id("Pengelola"), blokir: true }, bos)).s, 403);
  assert.equal((await api("/admin/blokir", { akun: id("Budi_01"), blokir: true }, bos)).s, 200);
  assert.equal((await api("/detak", {}, budi)).s, 401);
  assert.equal((await api("/masuk", { nama: "Budi_01", kunci })).o.galat, "diblokir");
  await api("/admin/blokir", { akun: id("Budi_01"), blokir: false }, bos);
  assert.equal((await api("/masuk", { nama: "Budi_01", kunci })).s, 200);

  assert.equal((await api("/admin/sandi", { akun: id("Budi_01"), kunci: baru }, bos)).s, 200);
  assert.equal((await api("/masuk", { nama: "Budi_01", kunci })).s, 401);
  const lagi = (await api("/masuk", { nama: "Budi_01", kunci: baru })).o.token;

  await api("/admin/atur", { k: "umum", v: "Halo semua" }, bos);
  await api("/admin/atur", { k: "perbaikan", v: "Sebentar" }, bos);
  const d = (await api("/detak", {}, lagi)).o;
  assert.equal(d.umum.teks, "Halo semua"); assert.equal(d.perbaikan.teks, "Sebentar");
  assert.equal((await api("/online/ringkas", null, lagi)).o.galat, "perbaikan");
  await api("/admin/atur", { k: "perbaikan", v: "" }, bos);
  assert.notEqual((await api("/online/ringkas", null, lagi)).o.galat, "perbaikan");

  assert.equal((await api("/hapus", { kunci: baru }, lagi)).s, 200);
  for (const t of ["hadir", "harian", "beli"]) assert.equal(DB.sqlite.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n, 0, t);
});
