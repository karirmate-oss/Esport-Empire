"""Tes APK di emulator: pasang, main sebentar, tombol back, tutup paksa, simpanan harus tetap ada."""
import os, re, subprocess as sp, sys, time
PK = "id.esportsempire.game"; os.makedirs("layar", exist_ok=True); n = 0
def adb(*a, t=60): return sp.run(["adb", *a], capture_output=True, timeout=t)
def sh(c, t=60): return adb("shell", c, t=t).stdout.decode(errors="replace")
def foto(nama):
    global n; n += 1
    open(f"layar/{n:02}-{nama}.png", "wb").write(adb("exec-out", "screencap", "-p").stdout)
def dump():
    sh("rm -f /sdcard/u.xml; uiautomator dump /sdcard/u.xml")
    return re.findall(r'text="([^"]*)"[^>]*?content-desc="([^"]*)"[^>]*?bounds="\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]"', sh("cat /sdcard/u.xml"))
def cari(teks, tunggu=40):
    akhir = time.time() + tunggu; L = []
    while time.time() < akhir:
        L = dump()
        for t, d, *b in L:
            if (t or d).strip().casefold().startswith(teks.casefold()): return [int(x) for x in b]
        for t, d, *b in L:  # popup layar penuh bawaan Android, muncul sekali
            if "Esports Empire" in t and "responding" in t: foto("macet"); sys.exit("Game macet")
            if t in ("Got it", "Wait"): a, b1, c, d1 = map(int, b); sh(f"input tap {(a+c)//2} {(b1+d1)//2}")
        time.sleep(1)
    foto("gagal"); print("Yang terlihat:", [t or d for t, d, *_ in L if t or d]); print(sh(f"logcat -d -b crash | tail -40; logcat -d | grep -iE 'chromium|AndroidRuntime|{PK}' | tail -60"))
    sys.exit(f"Tidak ketemu: {teks}")
def tidak_ada(teks):
    assert not any((t or d).strip().casefold().startswith(teks.casefold()) for t,d,*_ in dump()), f"Masih terlihat: {teks}"
def tekan(teks):
    a, b, c, d = cari(teks); sh(f"input tap {(a+c)//2} {(b+d)//2}"); time.sleep(1.5); print("tekan", teks)
def buka(): print(sh(f"am start -W -n {PK}/.MainActivity --ez uji true 2>&1")); time.sleep(4)

sh("settings put secure immersive_mode_confirmations confirmed")
print(adb("install", "-r", sys.argv[1], t=180).stdout.decode()); sh("logcat -c"); sh("settings put global hide_error_dialogs 1"); time.sleep(40)  # beri waktu emulator tenang dulu
# halaman masuk dan jalur ke server: username yang tidak ada harus dijawab server. Tidak ada akun yang dibuat
sh(f"am start -W -n {PK}/.MainActivity"); time.sleep(4); cari("Lupa password", 90); foto("masuk")
tekan("Username"); sh("input text tidak_ada_x"); time.sleep(1); sh("input keyevent 61"); time.sleep(1); sh("input text salah12345"); time.sleep(1); foto("masuk-keyboard"); sh("input keyevent 66"); time.sleep(3); foto("masuk-ditolak")
sh("input keyevent 111"); cari("Username atau password salah", 30); print("server akun menjawab lewat aplikasi: OK"); sh(f"am force-stop {PK}"); time.sleep(1)
buka(); cari("Karier baru", 90); foto("judul")
tekan("Karier baru"); foto("klub")
tekan("Lanjut pilih pemain"); tekan("Pilih otomatis"); foto("rekrut")
tekan("Mulai"); cari("Tujuan"); foto("tutorial-awal"); tekan("Tutup"); cari("Moba Phone, divisi aktif"); tidak_ada("Pekan depan"); foto("pusat"); tekan("Royale Phone, buka divisi"); cari("Tambah kas di Store"); tidak_ada("Tambah kas (uji)"); tidak_ada("Coba satu match dulu"); tidak_ada("Pekan depan"); foto("royale-terkunci"); tekan("Pusat"); tekan("Moba Phone, divisi aktif"); cari("Pekan depan"); cari("Retri"); foto("home")
tekan("Retri"); foto("retri"); tekan("Mulai"); time.sleep(3); foto("retri-main"); sh("input keyevent 4"); time.sleep(1); cari("Saran asisten"); print("back menutup retri: OK")
tekan("Liga"); foto("kalender")
sh("input keyevent 4"); time.sleep(1.5); cari("Saran asisten"); print("back ke Home divisi: OK"); sh("input keyevent 4"); time.sleep(1.5); cari("Moba Phone, divisi aktif"); tidak_ada("Pekan depan"); print("back ke Pusat: OK")
tekan("Moba Phone, divisi aktif"); tekan("Pekan depan"); foto("pekan-2")
sh(f"am force-stop {PK}"); time.sleep(1); buka()
tekan("Lanjutkan"); cari("Aman"); foto("setelah-ditutup"); print("simpanan tetap ada: OK")
tekan("Aman"); time.sleep(1); foto("target-dipilih"); print("target pemilik dipilih: OK")
tekan("Klub"); time.sleep(3); foto("menu"); tekan("Identitas klub"); time.sleep(3); foto("identitas"); cari("Logo klub")
# pemilih gambar bawaan Android harus terbuka saat tombol Upload ditekan
tekan("Upload"); cari("Customization Pack"); tekan("Lihat di Store"); tekan("Rp19.000"); tekan("Beli (uji)"); time.sleep(1); foto("store-fitur"); sh("input keyevent 4"); time.sleep(1.5); cari("Logo klub"); print("beli Customization Pack (uji): OK")
tekan("Upload"); time.sleep(5); foto("pemilih-gambar"); ak = sh("dumpsys activity activities | grep -E 'ResumedActivity|topResumed' | head -3"); print("pemilih gambar:", ak.strip()[:200])
if PK in ak.split("\n")[0]: sys.exit("Pemilih gambar tidak terbuka")
sh("input keyevent 4"); time.sleep(3); cari("Logo klub"); print("kembali dari pemilih gambar: OK")
sh("input keyevent 4"); time.sleep(1.5); tekan("Moba Phone, divisi aktif"); tekan("Menu"); time.sleep(1); tekan("Gear"); cari("Headset", 25); foto("gear"); tekan("Headset"); cari("Basic Wired"); foto("gear-headset")
tekan("Pusat"); time.sleep(1); tekan("Keuangan"); cari("Gaji pemain"); foto("keuangan")
tekan("Klub"); time.sleep(1); tekan("Lemari trofi"); cari("MOBA PHONE"); cari("ROYALE PHONE"); cari("Community Championship"); foto("trofi"); tekan("Pusat"); time.sleep(1); tekan("Moba Phone, divisi aktif"); time.sleep(1); tekan("Liga"); time.sleep(1); tekan("Top region"); cari("Region dan liga"); foto("peringkat"); tekan("Top dunia"); cari("Region dan liga"); awal = cari("Region dan liga"); a,b,c,d = awal; w,h = map(int, re.findall(r"(\d+)x(\d+)", sh("wm size"))[-1]); sh(f"input swipe {w//2} {int(h*.82)} {w//2} {int(h*.40)} 450"); time.sleep(1); assert cari("Region dan liga")==awal, "Header peringkat ikut bergeser"; foto("peringkat-dunia-scroll"); tekan("Antar region"); cari("Peringkat antar region"); foto("antar-region"); tekan("Skuad"); tekan("Scouting"); tidak_ada("Menolak"); foto("scouting-tanpa-tolak-otomatis")
tekan("Pusat"); time.sleep(1); tekan("Sponsor"); time.sleep(2); foto("sponsor"); sh("input keyevent 4"); time.sleep(1.5); cari("Moba Phone, divisi aktif"); tidak_ada("Pekan depan"); print("layar gear dan sponsor: OK")
sh("input keyevent 4"); time.sleep(2)
assert PK not in sh("dumpsys activity activities | grep -m1 -i topResumedActivity"), "back di Pusat harusnya mengecilkan aplikasi"
L = sh("logcat -d").splitlines()  # crash proses lain (mis. UiAutomation milik alat tes) tidak dihitung
salah = [x for i, x in enumerate(L) if ("FATAL EXCEPTION" in x and any(PK in y for y in L[i:i+4])) or ("chromium" in x and re.search(r"Uncaught|ERROR:CONSOLE", x))]
print("error:", salah); sys.exit(1 if salah else 0)


