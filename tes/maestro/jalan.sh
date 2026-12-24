# Jalankan semua alur di emulator. Satu alur gagal tidak menghentikan yang lain.
adb shell settings put secure immersive_mode_confirmations confirmed
adb shell settings put global hide_error_dialogs 1
adb install -r game.apk
sleep 40
adb logcat -c
gagal=0
for alur in 01-karier-baru 02-semua-menu 03-roster-liga 04-pekan-latihan 05-turnamen-draft; do
  timeout 1100 maestro test tes/maestro/$alur.yaml > maestro-$alur.txt 2>&1 || gagal=1
  tail -c 3000 maestro-$alur.txt
done
adb logcat -d > logcat.txt
grep -E "FATAL EXCEPTION|chromium.*(Uncaught|ERROR:CONSOLE)" logcat.txt > maestro-log.txt
cat maestro-log.txt
exit $gagal
