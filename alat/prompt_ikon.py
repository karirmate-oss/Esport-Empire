"""PDF prompt ikon menu, latihan, navigasi, dan kartu divisi. pakai: prompt_ikon.py <keluaran.pdf>"""
import sys
from reportlab.lib.styles import ParagraphStyle as PS
from reportlab.lib.colors import HexColor as C
from reportlab.platypus import *
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
for n,f in(('R','DejaVuSans.ttf'),('B','DejaVuSans-Bold.ttf')):pdfmetrics.registerFont(TTFont(n,'/usr/share/fonts/truetype/dejavu/'+f))
h=PS('h',fontName='B',fontSize=16,leading=20,textColor=C('#0c1330'),spaceAfter=3)
m=PS('m',fontName='R',fontSize=9.8,leading=13.4,textColor=C('#3f4768'),spaceAfter=7)
b=PS('b',fontName='R',fontSize=9.8,leading=13.1,textColor=C('#0c1330'),spaceAfter=3)
B=lambda t:f'<font name="B">{t}</font>'
# (nama di game, isi gambar)
IKON=[("Menu utama",[
("Latihan","dumbel baja bersilang dengan gamepad biru"),("Meta musim ini","bintang emas besar dengan panah naik hijau"),("Hero","helm kesatria biru perak dengan bulu merah"),("Taktik","papan strategi biru dengan bidak merah dan panah kuning"),
("Ruang Latihan","meja panjang dengan dua layar monitor menyala hijau toska"),("Gear","ponsel gaming dengan headset melingkarinya"),("Siaran langsung","kamera siaran merah dengan lampu menyala"),("Timnas","bendera merah polos di tiang emas dengan medali"),
("Keuangan","tumpukan koin emas dan uang kertas hijau"),("Sponsor","dua tangan berjabat di depan kartu kontrak"),("Pemilik","kursi pemimpin ungu dengan mahkota kecil di atasnya"),("Divisi","empat kartu permainan ungu tersusun seperti kipas"),
("Jalan ke pro","tangga emas menanjak menuju bendera"),("Lemari trofi","piala emas besar bersinar"),("Riwayat","jam pasir perak di atas buku catatan terbuka"),("Identitas klub","jersey esports biru dengan perisai kecil di dada")]),
("Latihan dan status",[
("Strategi tim","peluit pelatih emas di atas papan strategi"),("Latihan meta","bintang emas di dalam sasaran panah"),("Sesi coach","topi pelatih dan pengeras suara"),("Psikolog","kepala manusia dari samping, polos tanpa wajah, dengan gelombang tenang biru di dalamnya"),
("Fisioterapi","pergelangan tangan dengan perban elastis dan tanda tambah hijau"),("Istirahat","bulan sabit ungu di atas bantal"),("Latihan individu","satu siluet pemain dengan sasaran di belakangnya"),("Scrim","dua gamepad beradu, satu biru dan satu merah, dengan percikan api"),
("Mekanik","dua ibu jari menekan layar ponsel yang menyala"),("Makro","kaca pembesar di atas peta hijau"),("Laning","tiga jalur bercahaya menuju menara"),("Teamfight","lima pedang bertemu di satu titik cahaya"),
("Kas","dompet kulit penuh koin emas"),("Fans","hati merah muda dengan dua tangan terangkat"),("Reputasi","lencana bintang biru dengan daun emas"),("Stamina","baterai hijau dengan kilat kuning")]),
("Navigasi, role, dan perlengkapan",[
("Home","markas esports kecil dengan lampu jendela kuning"),("Roster","tiga siluet pemain berjajar, yang tengah lebih besar"),("Liga","piala perak dengan bagan pertandingan di belakangnya"),("Match","dua pedang bersilang, satu biru dan satu merah"),
("Menu","empat ubin kaca biru"),("EXP Lane","kapak perang besar dengan pelindung bahu"),("Jungle","cakar hijau dengan daun"),("Mid Lane","bola sihir ungu biru berputar"),
("Gold Lane","busur emas dengan koin di tengahnya"),("Roam","perisai tebal perak biru"),("Smartphone","ponsel gaming berdiri dengan layar menyala"),("Headset","headset gaming hitam dengan lampu biru"),
("Cooler","kipas pendingin ponsel dengan lampu es biru"),("Kursi","kursi gaming merah hitam"),("Meja","meja gaming dengan lampu ungu di tepinya"),("Terkunci","gembok baja gelap dengan tepi emas")])]
DIV=[("Divisi MOBA","pendekar perempuan berzirah giok dan emas, memegang tombak panjang, pilar istana dan kabut emas di belakangnya, warna utama hijau giok dan emas"),
("Divisi battle royale taktis","prajurit berhelm lapis baja penuh dengan ransel besar, berdiri di padang rumput luas, pesawat kargo dan parasut jauh di langit senja, warna utama oranye pasir"),
("Divisi battle royale cepat","petarung muda berjaket merah menyala dengan papan luncur di punggung, meloncat di kota tropis malam hari, percikan api di sekitarnya, warna utama merah dan kuning")]
E=[Paragraph('Prompt ikon dan kartu divisi',h),Paragraph('Esports Empire. 4 gambar: 48 ikon dan 3 kartu.',m)]
for t in[B('Cara pakai'),'Tiap gambar punya satu halaman prompt. Salin satu halaman utuh, jadikan satu gambar, simpan dalam ukuran asli.','Kirim keempat gambar ke Claude. Boleh bertahap.',Spacer(1,5),B('Isi'),*[f'Halaman {i+2}: {n}, 16 ikon.' for i,(n,_) in enumerate(IKON)],'Halaman 5: 3 kartu divisi.',Spacer(1,5),B('Cek sebelum dikirim'),'Gambar 1 sampai 3 berisi 16 ikon, 4 ke samping dan 4 ke bawah, urutannya sama dengan prompt.','Latar magenta rata. Tidak ada tulisan atau angka.','Gambar 4 berisi 3 kartu berdiri, tanpa magenta.',Spacer(1,5),B('Kalau gagal'),'Urutan tertukar masih bisa dipakai. Kalau ikonnya kurang dari 16 atau saling menempel, buat ulang.']:E.append(t if isinstance(t,Spacer) else Paragraph(t,b))
for n,L in IKON:
    E+=[PageBreak(),Paragraph('Buat satu gambar persegi 1:1 berisi 16 ikon game, grid 4 kolom x 4 baris, kotak berukuran sama, satu ikon per kotak.',b)]
    for j,(_,d) in enumerate(L):
        if j%4==0:E.append(Paragraph(B(f'Baris {j//4+1}, dari kiri ke kanan:'),b))
        E.append(Paragraph(f'{j+1}. {d[0].upper()+d[1:]}.',b))
    for t in['Gaya: ikon antarmuka game mobile premium, ilustrasi 2D mengilap dengan cahaya dari kiri atas, warna pekat, garis tepi biru tua yang rapi. Semua ikon tampak satu set: sudut pandang, ketebalan garis, dan ukuran sama.',
    'Bentuk besar dan sederhana, tetap jelas saat dikecilkan jadi 40 piksel. Setiap ikon berdiri sendiri, tanpa kotak, lingkaran, atau bingkai di belakangnya.',
    'Tanpa tulisan, huruf, angka, atau simbol mata uang.',
    'Latar magenta polos #FF00FF rata tanpa gradasi dan tanpa bayangan. Beri jarak lebar antar ikon, tidak saling menyentuh, tidak terpotong, di tengah kotaknya. Jangan memakai warna magenta di dalam ikon.',
    'Desain orisinal, tidak meniru ikon game, logo, atau merek yang sudah ada. Tanpa watermark dan tanpa garis kotak.']:E.append(Paragraph(t,b))
E+=[PageBreak(),Paragraph('Buat satu gambar mendatar 3:2 berisi 3 ilustrasi berdiri, berjajar 3 kolom dengan lebar sama, dipisah garis putih tipis yang lurus.',b),Paragraph(B('Dari kiri ke kanan:'),b)]
E+=[Paragraph(f'{i}. {d[0].upper()+d[1:]}.',b) for i,(_,d) in enumerate(DIV,1)]
E+=[Paragraph(t,b) for t in['Tiap ilustrasi memuat satu karakter dari kepala sampai paha, berada di tengah kolom. Sepertiga bagian bawah lebih gelap dan sederhana karena akan ditimpa tulisan.','Gaya: lukisan digital 2D game mobile, detail tinggi, cahaya dramatis, warna pekat, satu gaya untuk ketiganya.','Tanpa tulisan, angka, logo, atau antarmuka game. Tanpa darah.','Karakter, zirah, dan pakaian orisinal, tidak menyerupai karakter dari game, film, atau merek yang sudah ada. Tanpa watermark.']]
SimpleDocTemplate(sys.argv[1],pagesize=(440,780),leftMargin=26,rightMargin=26,topMargin=24,bottomMargin=20,title='Prompt Ikon Game',author='Esports Empire').build(E)
