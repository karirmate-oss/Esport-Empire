"""PDF prompt gambar arena pertandingan. pakai: prompt_arena.py <folder berisi Acuan hero>"""
import sys,json
from reportlab.lib.pagesizes import A5
from reportlab.lib.styles import ParagraphStyle as PS
from reportlab.lib.colors import HexColor as C
from reportlab.platypus import *
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from PIL import Image as PI
import io
O=sys.argv[1]
for n,f in(('R','DejaVuSans.ttf'),('B','DejaVuSans-Bold.ttf')):pdfmetrics.registerFont(TTFont(n,'/usr/share/fonts/truetype/dejavu/'+f))
h=PS('h',fontName='B',fontSize=16,leading=20,textColor=C('#0c1330'),spaceAfter=3)
m=PS('m',fontName='R',fontSize=10,leading=14,textColor=C('#3f4768'),spaceAfter=6)
b=PS('b',fontName='R',fontSize=10.4,leading=14.4,textColor=C('#0c1330'),spaceAfter=4)
GAYA="Gaya: game MOBA mobile, 2D digital painting bersih, warna segar, bentuk jelas dilihat dari jauh, garis tepi halus."
SUDUT="Sudut kamera sama untuk semua benda: miring dari atas sekitar 50 derajat, cahaya dari kiri atas. Tidak ada bayangan di lantai."
LATAR="Latar magenta polos #FF00FF rata tanpa gradasi. Benda tidak saling menyentuh, tidak terpotong, dan masing-masing berada di tengah kotaknya."
ORI="Desain orisinal, tidak menyerupai benda atau karakter dari game yang sudah ada. Tanpa teks, angka, logo, garis kotak, atau watermark."
P=[
("Gambar 1: bahan lantai","Rumput, hutan, jalan, dan sungai. Peta disusun Claude dari empat bahan ini.",["Buat satu gambar persegi 1:1 yang terbagi rata menjadi 4 kotak (2 kolom x 2 baris), tanpa jarak dan tanpa garis pembatas. Tiap kotak adalah tekstur lantai game yang dilihat lurus dari atas.",
"1. Kiri atas: rumput hijau segar pendek, sedikit bunga kecil.","2. Kanan atas: lantai hutan, rumput hijau tua dengan tanah lembap dan daun gugur.","3. Kiri bawah: jalan batu tua warna krem kehijauan, susunan batu rapat, sedikit rumput di sela.","4. Kanan bawah: air sungai dangkal warna toska, riak lembut, dasar batu samar.",
"Setiap tekstur merata sampai tepi kotaknya, tanpa benda besar, tanpa pola mencolok, terang yang sama di semua bagian supaya bisa disambung berulang.",GAYA,"Tanpa teks, angka, logo, atau watermark."]),
("Gambar 2: batu, semak, pohon","Dinding hutan dan tempat bersembunyi hero.",["Buat satu gambar rasio 3:2 berisi 12 benda alam untuk peta game, grid 4 kolom x 3 baris, kotak berukuran sama.",
"Baris atas, dinding batu: 1. batu besar lonjong mendatar berlumut. 2. batu besar menyerong ke kanan. 3. batu besar menyerong ke kiri. 4. gugusan batu bulat.",
"Baris tengah, semak dan pohon: 5. semak rumput tinggi warna toska, lebar. 6. semak rumput tinggi, ukuran sedang. 7. pohon rindang pendek. 8. tunggul pohon tua berakar.",
"Baris bawah, hiasan: 9. pilar batu kuno yang patah. 10. gerbang batu kecil runtuh. 11. rumpun jamur bercahaya. 12. kelompok bunga liar.",SUDUT,LATAR,GAYA,ORI]),
("Gambar 3: turret dan base","Biru untuk satu tim, merah untuk lawannya.",["Buat satu gambar rasio 3:2 berisi 6 bangunan game, grid 3 kolom x 2 baris, kotak berukuran sama.",
"Baris atas, turret: 1. menara batu ramping dengan kristal biru melayang di puncaknya, hiasan perunggu. 2. menara yang sama persis dengan kristal merah. 3. menara yang sama dalam keadaan hancur, tinggal alas dan puing, tanpa cahaya.",
"Baris bawah, markas: 4. kristal biru raksasa di atas alas batu bundar bertingkat. 5. markas yang sama persis dengan kristal merah. 6. markas yang sama dalam keadaan hancur, kristal pecah dan padam.",SUDUT,LATAR,GAYA,ORI]),
("Gambar 4: monster dan minion","Turtle, Lord, monster hutan, dan pasukan kecil.",["Buat satu gambar rasio 3:2 berisi 12 makhluk game berbadan penuh, grid 4 kolom x 3 baris, kotak berukuran sama, semua menghadap ke kanan.",
"Baris atas: 1. penyu purba raksasa, tempurung batu berlumut dengan kristal toska. 2. raja raksasa penjaga hutan dari akar dan batu ungu, bertanduk, sangat besar. 3. badak hutan berkulit kayu dengan cahaya jingga. 4. kadal besar bersisik ungu bercahaya.",
"Baris tengah: 5. kepiting batu kecil. 6. serigala lumut. 7. burung hantu batu. 8. katak rawa gemuk.",
"Baris bawah, prajurit boneka kayu kecil: 9. pembawa pedang berseragam biru. 10. pemanah berseragam biru. 11. pembawa pedang berseragam merah. 12. pemanah berseragam merah.",SUDUT,LATAR,GAYA,ORI]),
]
HR=lambda n,g:[f"Gambar yang dilampirkan berisi {n} hero bernomor. Buat ulang {n} hero yang sama sebagai karakter kecil berbadan penuh untuk dilihat di peta game, dengan urutan dan nomor posisi yang sama seperti lampiran. Angka di lampiran hanya penanda urutan, jangan ikut digambar.",
f"Satu gambar rasio 3:2, {g}, kotak berukuran sama, satu hero per kotak.",
"Pertahankan wajah, rambut, warna kulit, pakaian, warna, dan senjata setiap hero sesuai lampiran. Jangan menukar, menggabungkan, atau menambah hero.",
"Badan utuh dari kepala sampai kaki, proporsi agak pendek: tinggi badan sekitar 4 kali kepala. Berdiri siap bertarung, badan menghadap ke kanan, senjata terlihat jelas. Semua hero sama tinggi, kecuali yang di lampiran memang raksasa boleh sedikit lebih besar.",
"Tanpa efek sihir, api, atau latar seperti di lampiran. Hanya badan dan senjatanya.",SUDUT,LATAR,GAYA,"Tanpa teks, angka, logo, garis kotak, atau watermark."]
L=json.load(open('alat/urutan_badan.json'));E=[Paragraph('Prompt arena pertandingan',h),Paragraph('Esports Empire. Total 15 gambar: 4 bahan arena dan 11 lembar hero.',m)]
for t in['<font name="B">Cara pakai</font>','1. Salin satu prompt, mulai dari kata “Buat” atau “Gambar yang dilampirkan”.','2. Untuk hero, lampirkan juga file Acuan hero dengan nomor yang sesuai.','3. Simpan hasilnya dalam ukuran asli, lalu kirim ke Claude. Pemotongan dan pemasangan dikerjakan Claude.',
'<font name="B">Kerjakan 5 ini dulu</font>','Gambar 1, 2, 3, 4, dan Hero lembar 01. Kirim ke Claude untuk dicoba di game sebelum mengerjakan 10 lembar hero sisanya. Kalau ada yang perlu diubah, cukup promptnya yang diperbaiki.',
'<font name="B">Yang harus dicek sebelum dikirim</font>','Latar magenta rata, kecuali Gambar 1.','Jumlah benda atau hero pas, tidak ada yang terpotong.','Semua hero menghadap ke kanan.','Tidak ada tulisan atau angka.']:E.append(Paragraph(t,b))
def hal(t,k,p):E.extend([PageBreak(),Paragraph(t,h),Paragraph(k,m)]+[Paragraph(x,b) for x in p])
for x in P:hal(*x)
hal('Hero lembar 01 sampai 10','Prompt ini sama untuk 10 lembar. Yang diganti hanya file Acuan hero yang dilampirkan.',HR(12,'grid 4 kolom x 3 baris'))
hal('Hero lembar 11','Lampirkan Acuan hero 11. Isinya 2 hero.',HR(2,'2 kolom x 1 baris'))
s=PS('s',fontName='R',fontSize=8.8,leading=11.8,textColor=C('#0c1330'));T=[]
for i,l in enumerate(L,1):
    im=PI.open(f'{O}/Acuan hero {i:02}.jpg');im.thumbnail((330,400));f=io.BytesIO();im.save(f,'JPEG',quality=85);f.seek(0);w=72 if len(l)>2 else 72
    T.append([Image(f,w,w*im.height/im.width),Paragraph(f'<font name="B">Lembar {i:02}</font><br/>'+', '.join(f'{k}. {n}' for k,n in enumerate(l,1)),s)])
E+=[PageBreak(),Paragraph('Isi tiap lembar hero',h),Paragraph('Untuk mencocokkan hasil dengan urutannya.',m),Table(T,colWidths=[82,281],style=[('VALIGN',(0,0),(-1,-1),'MIDDLE'),('LEFTPADDING',(0,0),(-1,-1),0),('TOPPADDING',(0,0),(-1,-1),4),('BOTTOMPADDING',(0,0),(-1,-1),4)])]
SimpleDocTemplate(O+'/Prompt Arena Esports Empire.pdf',pagesize=A5,leftMargin=28,rightMargin=28,topMargin=26,bottomMargin=24,title='Prompt Arena Esports Empire',author='Esports Empire').build(E)
