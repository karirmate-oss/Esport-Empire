CREATE TABLE IF NOT EXISTS akun(id INTEGER PRIMARY KEY AUTOINCREMENT,nama TEXT NOT NULL,kunci_nama TEXT NOT NULL UNIQUE,garam TEXT NOT NULL,sidik TEXT NOT NULL,pulih TEXT NOT NULL,dibuat INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sesi(sidik TEXT PRIMARY KEY,akun INTEGER NOT NULL,sampai INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sesi_akun ON sesi(akun);
CREATE TABLE IF NOT EXISTS simpan(akun INTEGER PRIMARY KEY,ver INTEGER NOT NULL,data TEXT NOT NULL,ket TEXT NOT NULL,waktu INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS coba(k TEXT PRIMARY KEY,n INTEGER NOT NULL,sampai INTEGER NOT NULL);

-- Online Arena. Each account owns a single public organization identity.
CREATE TABLE IF NOT EXISTS oa_org (
  akun INTEGER PRIMARY KEY,
  profil TEXT NOT NULL,
  hadir INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS oa_event (
  id TEXT PRIMARY KEY,
  jenis TEXT NOT NULL CHECK(jenis IN ('scrim','cup')),
  divisi TEXT NOT NULL CHECK(divisi IN ('m','b')),
  nama TEXT NOT NULL,
  host INTEGER,
  privat INTEGER NOT NULL DEFAULT 0,
  kode TEXT UNIQUE,
  minimum INTEGER NOT NULL,
  maksimum INTEGER NOT NULL,
  ronde INTEGER NOT NULL,
  peta TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('open','running','done','cancelled')),
  mulai INTEGER NOT NULL,
  dibuat INTEGER NOT NULL,
  seed INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS oa_event_status ON oa_event(status,jenis,mulai);
CREATE TABLE IF NOT EXISTS oa_entry (
  event TEXT NOT NULL REFERENCES oa_event(id) ON DELETE CASCADE,
  peserta TEXT NOT NULL,
  akun INTEGER,
  profil TEXT NOT NULL,
  gabung INTEGER NOT NULL,
  PRIMARY KEY(event,peserta),
  UNIQUE(event,akun)
);
CREATE INDEX IF NOT EXISTS oa_entry_akun ON oa_entry(akun,event);
CREATE TABLE IF NOT EXISTS oa_invite (
  event TEXT NOT NULL REFERENCES oa_event(id) ON DELETE CASCADE,
  akun INTEGER NOT NULL,
  pengirim INTEGER NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('pending','accepted','declined')),
  dibuat INTEGER NOT NULL,
  PRIMARY KEY(event,akun)
);
CREATE INDEX IF NOT EXISTS oa_invite_akun ON oa_invite(akun,status);
CREATE TABLE IF NOT EXISTS oa_result (
  event TEXT NOT NULL REFERENCES oa_event(id) ON DELETE CASCADE,
  peserta TEXT NOT NULL,
  akun INTEGER,
  posisi INTEGER NOT NULL,
  poin INTEGER NOT NULL CHECK(poin>=0),
  detail TEXT NOT NULL,
  PRIMARY KEY(event,peserta)
);
CREATE INDEX IF NOT EXISTS oa_result_akun ON oa_result(akun,event);

-- Durable live state. Revision and unique write token protect concurrent commands.
CREATE TABLE IF NOT EXISTS oa_live (
  event TEXT PRIMARY KEY REFERENCES oa_event(id) ON DELETE CASCADE,
  revision INTEGER NOT NULL,
  nonce TEXT NOT NULL,
  deadline INTEGER NOT NULL,
  payload TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS oa_live_deadline ON oa_live(deadline);

-- Online community safety. Apply additively before enabling production moderation.
CREATE TABLE IF NOT EXISTS oa_terms (
  akun INTEGER PRIMARY KEY,
  version INTEGER NOT NULL,
  accepted INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS oa_block (
  blocker INTEGER NOT NULL,
  target INTEGER NOT NULL,
  created INTEGER NOT NULL,
  PRIMARY KEY(blocker,target),
  CHECK(blocker<>target)
);
CREATE INDEX IF NOT EXISTS oa_block_target ON oa_block(target,blocker);
CREATE TABLE IF NOT EXISTS oa_report (
  id TEXT PRIMARY KEY,
  reporter INTEGER NOT NULL,
  target INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('profile','room')),
  subject TEXT NOT NULL,
  reason TEXT NOT NULL,
  evidence TEXT NOT NULL,
  created INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','dismissed','resolved')),
  UNIQUE(reporter,kind,subject)
);
CREATE INDEX IF NOT EXISTS oa_report_status ON oa_report(status,created);
CREATE TABLE IF NOT EXISTS oa_suspension (
  akun INTEGER PRIMARY KEY,
  created INTEGER NOT NULL,
  reason TEXT NOT NULL
);

-- Play Billing foundation: disabled until verified native checkout and refund handling.
CREATE TABLE IF NOT EXISTS play_purchase (
  token_hash TEXT PRIMARY KEY,
  akun INTEGER,
  sku TEXT NOT NULL,
  token TEXT,
  state TEXT NOT NULL CHECK(state IN ('verified','active','revoked')),
  updated INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS play_purchase_account ON play_purchase(akun,state);

-- Panel admin: kehadiran, waktu main, pembelian, blokir, pengumuman. Admin ditambahkan manual lewat D1.
CREATE TABLE IF NOT EXISTS hadir(akun INTEGER PRIMARY KEY,terakhir INTEGER NOT NULL,aktif INTEGER NOT NULL,total INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS hadir_terakhir ON hadir(terakhir);
CREATE TABLE IF NOT EXISTS harian(tanggal TEXT NOT NULL,akun INTEGER NOT NULL,detik INTEGER NOT NULL,PRIMARY KEY(tanggal,akun));
CREATE TABLE IF NOT EXISTS beli(id INTEGER PRIMARY KEY AUTOINCREMENT,akun INTEGER NOT NULL,produk TEXT NOT NULL,harga INTEGER NOT NULL,uji INTEGER NOT NULL,waktu INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS blokir(akun INTEGER PRIMARY KEY,alasan TEXT NOT NULL,waktu INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS admin(akun INTEGER PRIMARY KEY);
CREATE TABLE IF NOT EXISTS atur(k TEXT PRIMARY KEY,v TEXT NOT NULL,waktu INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS catatan(id INTEGER PRIMARY KEY AUTOINCREMENT,waktu INTEGER NOT NULL,admin TEXT NOT NULL,aksi TEXT NOT NULL,sasaran TEXT NOT NULL);

-- Verified Store credit ledger, not part of multiplayer OVR. Cash is assigned to one career.
CREATE TABLE IF NOT EXISTS store_credit (
 id TEXT PRIMARY KEY, akun INTEGER NOT NULL, amount INTEGER NOT NULL CHECK(amount IN (1,25,100,500)),
 source TEXT NOT NULL CHECK(source IN ('ad','play')), career TEXT, ready INTEGER NOT NULL CHECK(ready IN (0,1)),
 created INTEGER NOT NULL, ad_nonce TEXT UNIQUE
);
CREATE INDEX IF NOT EXISTS store_credit_account ON store_credit(akun,career,ready);
CREATE TABLE IF NOT EXISTS store_ad (
 nonce TEXT PRIMARY KEY, akun INTEGER NOT NULL, career TEXT NOT NULL, created INTEGER NOT NULL, expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS store_ad_account ON store_ad(akun,created);
