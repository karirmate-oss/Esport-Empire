# Jalankan semua alur di emulator. Satu alur gagal tidak menghentikan yang lain.
adb shell settings put secure immersive_mode_confirmations confirmed
adb shell settings put global hide_error_dialogs 1
adb install -r game.apk
sleep 40
adb logcat -c
gagal=0
# Sebelum pengujian APK, ukur clipping DOM dengan viewport yang sama.
# Browser web hanya untuk geometri; foto APK tetap dibuat oleh Maestro/ADB.
if (
  set -e
  python3 -m venv /tmp/ee-layout-venv
  /tmp/ee-layout-venv/bin/python -m pip -q install playwright==1.52.0
  if ! command -v google-chrome >/dev/null && ! command -v chromium >/dev/null; then
    /tmp/ee-layout-venv/bin/python -m playwright install chromium
  fi
  /tmp/ee-layout-venv/bin/python tes/layout_web.py
) > maestro-layout-web.txt 2>&1; then
  echo 'Layout web lulus'
else
  gagal=1
  echo 'Layout web gagal (lihat maestro-layout-web.txt)'
fi
tail -c 10000 maestro-layout-web.txt
for alur in 01-karier-baru 02-semua-menu 03-roster-liga 04-pekan-latihan 05-turnamen-draft; do
  timeout 420 maestro test tes/maestro/$alur.yaml > maestro-$alur.txt 2>&1 || gagal=1
  tail -c 3000 maestro-$alur.txt
done
# Draft dan live match bergerak terus sehingga Maestro tidak bisa membaca layar: pakai ketukan dan foto langsung.
# Titik ketuk untuk layar 2400x1080 dengan poni kiri.
adb shell input tap 1480 1010
sleep 100
adb exec-out screencap -p > mae-60-draft.png
adb shell input tap 1467 1010
sleep 4
adb exec-out screencap -p > mae-61-live.png
for i in $(seq 1 30); do sleep 5; adb exec-out screencap -p > mae-62-war$i.png; done
# Royale: persiapan lewat Maestro, lalu match difoto langsung
adb shell am force-stop id.esportsempire.game
timeout 300 maestro test tes/maestro/06-pubg.yaml > maestro-06.txt 2>&1 || gagal=1
tail -c 2000 maestro-06.txt
for i in 1 2 3 4 5; do sleep 14; adb exec-out screencap -p > mae-71-pubg$i.png; done
adb logcat -d > logcat.txt
grep -E "FATAL EXCEPTION|chromium.*(Uncaught|ERROR:CONSOLE)" logcat.txt > maestro-log.txt
cat maestro-log.txt
exit $gagal
