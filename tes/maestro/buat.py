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

DIV = [tap("Mobile Legends, divisi aktif.*"), tunggu("Ke Pusat|Istirahat.*", 15000)]

tulis("01-karier-baru.yaml", "Karier baru sampai Home", [
    "- launchApp: { clearState: true }", tunggu("Karier baru.*", 90000), foto("01-judul"), tap("Karier baru.*"),
    '- assertVisible: "Lanjut pilih pemain"', tap("Garis"), foto("02-klub"), tap("Lanjut pilih pemain"),
    tap("Pilih otomatis"), foto("03-rekrut"), tap("Mulai karier"), tunggu("Pekan depan", 20000), foto("04-home")])

KLUB = [("Lemari trofi", "Trofi lokal"), ("Riwayat", "Kabar klub"), ("Identitas klub", "Ke menu utama"), ("Pemilik", "Target musim.*"),
        ("Ruang Latihan", "Level 2.*"), ("Keuangan", "Rutin tiap pekan"), ("Sponsor", "Slot sponsor")]
MENU = [("Jalan ke pro", "Tips main"), ("Hero", "Cocok.*"), ("Taktik", "Kuasai Turtle.*"), ("Gear", "Headset.*"),
        ("Meta musim ini", ".*Kesiapan.*")]
L = list(LANJUT) + [tap("Free Fire, terkunci"), tunggu("Mengerti", 8000), tap("Mengerti"), tap("Kalender"), tunggu("Kalender semua divisi", 8000), foto("20-kalender"), tap("Klub")]
for i, (t, c) in enumerate(KLUB):
    L += [tap(t), tunggu(c, 10000), foto(f"2{i + 1}-klub")]
L += ["- back", tunggu("Pekan depan", 8000), *DIV]
for i, (t, c) in enumerate(MENU):
    L += [tap("Menu"), tap(t + ".*"), tunggu(c, 10000), foto(f"1{i:02}-menu")]
L += ["- back", tunggu("Jalan ke pro.*", 8000), "- back", tunggu("Istirahat.*", 8000), "- back", tunggu("Pekan depan", 8000)]
tulis("02-semua-menu.yaml", "Semua halaman Menu bisa dibuka dan kembali", L)

tulis("03-roster-liga.yaml", "Roster, pemain, Liga, dan profil klub", LANJUT + DIV + [
    tap("Tim"), tap("Profil"), tunggu("Upload foto"), tap("Latihan"), tunggu("Fokus semua pemain"), foto("30-latihan"),
    tap("Scouting"), tunggu(".*pantauan tersisa"), foto("31-scouting"),
    tap("Coach dan staf"), tunggu("Pelamar.*"), foto("33-staf"), tap("Klub lain.*"), foto("35-staf-klub"), tap("Scouting"), tap("Status"), tap("Tanpa klub"), foto("36-bebas"), '- tapOn: { text: "Nego", index: 1, optional: true }', "- waitForAnimationToEnd: { timeout: 3000 }", foto("37-kontrak"), '- tapOn: { text: "Kirim tawaran", optional: true }', "- waitForAnimationToEnd: { timeout: 3000 }", foto("38-nego"), tap("Akademi"), foto("32-akademi"), tap("Liga"),
    tap("Top region"), tunggu("Indonesia"), tap("Top dunia"), tunggu("Undangan turnamen"),
    foto("33-internasional"), '- tapOn: { text: "MPL", index: 0 }', tunggu("Prestasi"), foto("34-profil-klub"),
    "- back", '- assertNotVisible: "Prestasi"'])

tulis("04-pekan-latihan.yaml", "Latihan, pekan depan, tutup paksa, simpanan tetap ada", LANJUT + DIV + [
    tap("Istirahat.*"), foto("41-latihan"), tap("Pusat"), tap("Pekan depan"), "- waitForAnimationToEnd", foto("42-pekan"), "- killApp",
    "- launchApp: { clearState: false }", tunggu("Lanjutkan.*", 60000), tap("Lanjutkan.*"), foto("43-lanjut")])

CARI = ["- repeat:", "    times: 10", "    while:", '      notVisible: ".*turnamen lokal.*"', "    commands:",
        '      - tapOn: { text: "Pekan depan", optional: true }', '      - tapOn: { text: "Aman|Biarkan|Biarkan saja|Abaikan|Meme kocak|Pakai dulu|Tetap latihan|Tolak|Kirim video|Nanti|Lanjut", optional: true }']
tulis("05-turnamen-draft.yaml", "Ikut turnamen lokal sampai draft", LANJUT[:3] + ['- tapOn: { text: "Aman|Biarkan|Biarkan saja|Abaikan|Meme kocak|Pakai dulu|Tetap latihan|Tolak|Kirim video|Nanti|Lanjut", optional: true }', '- tapOn: { text: "Lanjut", optional: true }', tunggu("Pekan depan", 20000)] + CARI + DIV + [
    '- tapOn: { text: "Rp.*", rightOf: { text: ".*tim, OVR.*", index: 0 } }', '- tapOn: { text: "Ikut", rightOf: "Batal" }',
    "- runFlow:", '    when: { visible: "Ya sudah" }', "    commands:", '      - tapOn: "Ya sudah"', '      - tapOn: { text: "Pusat", optional: true }', *["      " + x for x in CARI + DIV],
    '      - tapOn: { text: "Rp.*", rightOf: { text: ".*tim, OVR.*", index: 0 } }', '      - tapOn: { text: "Ikut", rightOf: "Batal" }', tap("Match"),
    tunggu("Masuk ke draft"), foto("51-match"), tap("Masuk ke draft"), tunggu("Otomatis"), foto("52-draft")])

tulis("06-pubg.yaml", "Match percobaan PUBG Mobile sampai terjun", LANJUT[:3] + ['- tapOn: { text: "Pusat", optional: true }', tap("PUBG Mobile, buka divisi"), tunggu("Coba satu match dulu"), foto("69-pubg-buka"), tap("Coba satu match dulu"), tunggu("Terjun"), foto("70-pubg-siap"), tap("Pusat Kota|Kota Tandan|Terminal Induk"), tap("Terjun")])
