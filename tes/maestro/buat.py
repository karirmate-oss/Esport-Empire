"""Membuat berkas alur Maestro dari daftar di bawah. pakai: python3 tes/maestro/buat.py (dari folder utama)"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))


def q(t):
    return json.dumps(t)


def tap(t):
    return f"- tapOn: {q(t)}"


def tunggu(t, ms=15000):
    return f"- extendedWaitUntil: {{ visible: {q(t)}, timeout: {ms} }}"


def foto(n):
    return f"- takeScreenshot: mae-{n}"


def tulis(berkas, nama, langkah):
    isi = ["appId: id.esportsempire.game", f"name: {nama}", "---", *langkah]
    with open(os.path.join(D, berkas), "w") as f:
        f.write("\n".join(isi) + "\n")


LANJUT = ["- launchApp: { clearState: false }", tunggu("Lanjutkan.*", 60000), tap("Lanjutkan.*"), tunggu("Pekan depan", 20000)]

tulis("01-karier-baru.yaml", "Karier baru sampai Home", [
    "- launchApp: { clearState: true }", tunggu("Karier baru.*", 90000), foto("01-judul"), tap("Karier baru.*"),
    '- assertVisible: "Lanjut pilih pemain"', tap("Garis"), foto("02-klub"), tap("Lanjut pilih pemain"),
    tap("Pilihkan otomatis"), foto("03-rekrut"), tap("Mulai karier"), tunggu("Pekan depan", 20000), foto("04-home")])

MENU = [("Jalan ke pro", "Cara main yang benar"), ("Lemari trofi", "Trofi lokal"), ("Riwayat", "Kabar klub"),
        ("Identitas klub", "Ke menu utama"), ("Pemilik", "Target musim.*"), ("Hero", "Cocok.*"),
        ("Taktik", "Kuasai Turtle.*"), ("Ruang Latihan", "Level 2.*"), ("Perlengkapan", "Headset.*"),
        ("Divisi", ".*Honor of Kings.*"), ("Keuangan", "Biaya rutin per pekan"), ("Sponsor", "Slot sponsor"),
        ("Medsos dan toko", "Produksi jersey")]
L = list(LANJUT)
for i, (t, c) in enumerate(MENU):
    L += [tap("Menu"), tap(t + ".*"), tunggu(c, 10000), foto(f"1{i:02}-menu")]
L += ["- back", tunggu("Lemari trofi.*", 8000), "- back", tunggu("Pekan depan", 8000)]
tulis("02-semua-menu.yaml", "Semua halaman Menu bisa dibuka dan kembali", L)

tulis("03-roster-liga.yaml", "Roster, pemain, Liga, dan profil klub", LANJUT + [
    tap("Roster"), tap("Profil"), tunggu("Upload foto"), tap("Scouting"), tunggu("Tanpa klub.*"), foto("31-scouting"),
    tap("Coach"), tap("Staf"), tunggu("Pelamar"), tap("Akademi"), foto("32-akademi"), tap("Liga"),
    tap("Peringkat lokal"), tunggu("Indonesia"), tap("Peringkat internasional"), tunggu("Undangan turnamen"),
    foto("33-internasional"), '- tapOn: { text: "Tier 1", index: 0 }', tunggu("Prestasi"), foto("34-profil-klub"),
    "- back", '- assertNotVisible: "Prestasi"'])

tulis("04-pekan-latihan.yaml", "Latihan, pekan depan, tutup paksa, simpanan tetap ada", LANJUT + [
    tap("Istirahat.*"), foto("41-latihan"), tap("Pekan depan"), "- waitForAnimationToEnd", foto("42-pekan"), "- killApp",
    "- launchApp: { clearState: false }", tunggu("Lanjutkan.*", 60000), tap("Lanjutkan.*"), foto("43-lanjut")])

CARI = ["- repeat:", "    times: 10", "    while:", '      notVisible: "Ikut"', "    commands:",
        '      - tapOn: "Pekan depan"', '      - tapOn: { text: "Aman", optional: true }']
tulis("05-turnamen-draft.yaml", "Ikut turnamen lokal, draft otomatis, live match", LANJUT[:3] + ['- tapOn: { text: "Aman", optional: true }', tunggu("Pekan depan", 20000)] + CARI + [
    '- tapOn: { text: "Ikut", index: 0 }', '- tapOn: { text: "Ikut", rightOf: "Batal" }', tap("Match"),
    tunggu("Masuk ke draft"), foto("51-match"), tap("Masuk ke draft"), tunggu("Otomatis"), foto("52-draft"), tap("Otomatis"),
    tunggu("Mulai Game", 420000), foto("53-draft-selesai"), tap("Mulai Game"), "- waitForAnimationToEnd", foto("54-rencana"),
    '- tapOn: { text: "Mulai Game", optional: true }', tunggu("Lewati", 30000), foto("55-live"), *[x for i in range(6) for x in ("- waitForAnimationToEnd: { timeout: 9000 }", foto(f"55-war{i}"))], tap("Lewati"), tunggu("Lanjut ke draft.*|Selesai", 60000), foto("56-hasil")])
