"""PDF prompt logo turnamen. pakai: prompt_logo_turnamen.py <keluaran.pdf>"""
import sys
from reportlab.lib.pagesizes import A5
from reportlab.lib.styles import ParagraphStyle as PS
from reportlab.lib.colors import HexColor as C
from reportlab.platypus import *
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
for n,f in(('R','DejaVuSans.ttf'),('B','DejaVuSans-Bold.ttf')):pdfmetrics.registerFont(TTFont(n,'/usr/share/fonts/truetype/dejavu/'+f))
h=PS('h',fontName='B',fontSize=16,leading=20,textColor=C('#0c1330'),spaceAfter=3)
m=PS('m',fontName='R',fontSize=9.6,leading=13,textColor=C('#3f4768'),spaceAfter=6)
b=PS('b',fontName='R',fontSize=9.6,leading=12.7,textColor=C('#0c1330'),spaceAfter=2.6)
AK=["Setiap logo berupa lambang saja, tanpa huruf, angka, atau nama. Bentuk tebal dan sederhana supaya tetap jelas saat dikecilkan jadi ikon 30 piksel. Paling banyak 3 warna per logo.",
"Gaya: logo esports profesional, vektor datar dengan sedikit gradasi lembut, garis tepi rapi, tampak depan. Ukuran semua logo sama besar.",
"Latar magenta polos #FF00FF rata tanpa gradasi dan tanpa bayangan. Logo tidak saling menyentuh, tidak terpotong, dan berada di tengah kotaknya. Jangan memakai warna magenta di dalam logo.",
"Desain orisinal, tidak menyerupai logo turnamen, game, atau perusahaan yang sudah ada. Tanpa watermark dan tanpa garis kotak."]
R=[("Kualifikasi MICC","gerbang bersayap dengan anak panah naik, warna oranye dan cokelat tua"),("MDL Indonesia","dua bilah pedang membentuk huruf V di atas perisai, warna hijau toska dan putih"),("MCT SEA","ombak melingkari bintang, warna biru langit dan biru tua"),("Wild Card M-Series","kartu remi miring dengan berlian di tengah, warna perak dan abu gelap"),("MPL Indonesia","mahkota bersudut tajam di atas segi enam, warna kuning dan ungu tua"),
("MSC","tiga bilah api berputar membentuk pusaran, warna merah koral dan merah anggur"),("Nusantara Invitational","burung garuda bergaya modern merentangkan sayap, warna emas dan hijau tua"),("Asia Invitational","bunga teratai dengan matahari terbit di belakangnya, warna merah muda lembut dan ungu"),("World Elite Cup","bola dunia berbentuk kristal bersegi dengan cincin orbit, warna biru es dan biru laut"),("M-Series","piala bersayap di dalam berlian besar, warna emas dan hitam")]
L=[("Warkop Bang Jali Cup","cangkir kopi mengepul, cokelat dan krem"),("Piala RT 05","rumah kecil dengan bintang di atap, biru dan putih"),("Pos Ronda Open","kentongan bambu dan lampu senter, biru tua dan kuning"),("Konter Berkah Cup","ponsel dengan petir, merah muda tua dan putih"),("Pasar Malam Cup","kincir ria menyala, ungu dan kuning"),
("Warnet Galaksi Night Cup","monitor dengan planet bercincin, hijau toska dan hitam"),("Kafe Senja Mabar","matahari terbenam di atas gelas kopi, jingga dan merah bata"),("Karang Taruna Cup","dua tangan berjabat di dalam lingkaran daun, merah dan putih"),("Sablon Kampung Open","kaus dengan cipratan cat, merah muda dan ungu tua"),("Piala Kampus Merdu","topi wisuda di atas buku terbuka, hijau dan emas"),
("Festival Mal Kota","tas belanja dengan bintang, ungu muda dan putih"),("Piala Bupati","pendopo beratap joglo dengan piala, emas dan cokelat"),("Lomba 17-an Kelurahan","kerupuk tergantung tali di depan bendera merah putih"),("Ngabuburit Cup","bulan sabit dengan lentera, hijau muda dan emas"),("Malam Tahun Baru Cup","kembang api meledak di atas jam, biru malam dan emas")]
def hal(t,k,p,grid,N,kol):
    E=[PageBreak(),Paragraph(t,h),Paragraph(k,m),Paragraph(p,b)]
    for i,(n,d) in enumerate(N):
        if i%kol==0:E.append(Paragraph(f'<font name="B">Baris {i//kol+1}, dari kiri ke kanan:</font>',b))
        E.append(Paragraph(f'{i+1}. {d[0].upper()+d[1:]}.',b))
    return E+[Paragraph(x,b) for x in AK]
E=[Paragraph('Prompt logo turnamen',h),Paragraph('Esports Empire. Cukup 2 gambar untuk 25 logo.',m)]
for t in['<font name="B">Cara pakai</font>','1. Salin satu halaman, mulai dari kata “Buat satu gambar”.','2. Simpan hasilnya dalam ukuran asli.','3. Kirim ke Claude. Pemotongan dan pemasangan dikerjakan Claude.','<font name="B">Cek sebelum dikirim</font>','Jumlah logo pas dan urutannya sama.','Latar magenta rata.','Tidak ada tulisan atau angka di logo.']:E.append(Paragraph(t,b))
s=PS('s',parent=b,fontSize=9,leading=11.6,spaceAfter=0)
E+=[Spacer(1,6),Paragraph('<font name="B">Daftar turnamen (hanya untuk mencocokkan, jangan ikut disalin)</font>',b),Table([[Paragraph('<font name="B">Gambar 1</font><br/>'+'<br/>'.join(f'{i}. {n}' for i,(n,_) in enumerate(R,1)),s),Paragraph('<font name="B">Gambar 2</font><br/>'+'<br/>'.join(f'{i}. {n}' for i,(n,_) in enumerate(L,1)),s)]],colWidths=[181,181],style=[('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),0)])]
E+=hal('Gambar 1: turnamen resmi','10 logo. Warnanya mengikuti warna UI tiap turnamen di game.','Buat satu gambar rasio 3:2 berisi 10 logo turnamen esports, grid 5 kolom x 2 baris, kotak berukuran sama, satu logo per kotak.','',R,5)
E+=hal('Gambar 2: turnamen lokal','15 logo, kesannya lebih santai dan khas kampung.','Buat satu gambar rasio 3:2 berisi 15 logo turnamen game tingkat kampung, grid 5 kolom x 3 baris, kotak berukuran sama, satu logo per kotak.','',L,5)
SimpleDocTemplate(sys.argv[1],pagesize=A5,leftMargin=28,rightMargin=28,topMargin=24,bottomMargin=20,title='Prompt Logo Turnamen Esports Empire',author='Esports Empire').build(E)
