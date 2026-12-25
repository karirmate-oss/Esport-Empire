"""PDF prompt 4 logo turnamen antarnegara. pakai: prompt_logo_negara.py <keluaran.pdf>"""
import sys
from reportlab.lib.pagesizes import A5
from reportlab.lib.styles import ParagraphStyle as PS
from reportlab.lib.colors import HexColor as C
from reportlab.platypus import *
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
for n,f in(('R','DejaVuSans.ttf'),('B','DejaVuSans-Bold.ttf')):pdfmetrics.registerFont(TTFont(n,'/usr/share/fonts/truetype/dejavu/'+f))
h=PS('h',fontName='B',fontSize=16,leading=20,textColor=C('#0c1330'),spaceAfter=3)
m=PS('m',fontName='R',fontSize=9.8,leading=13.4,textColor=C('#3f4768'),spaceAfter=7)
b=PS('b',fontName='R',fontSize=10.2,leading=14,textColor=C('#0c1330'),spaceAfter=4)
E=[Paragraph('Prompt logo turnamen negara',h),Paragraph('Esports Empire. 1 gambar berisi 4 logo.',m)]
for t in['<font name="B">Urutan logo</font> (hanya untuk mencocokkan, jangan ikut disalin)','1. Kiri atas: SEA Games','2. Kanan atas: Asian Games','3. Kiri bawah: Esports Nations Cup','4. Kanan bawah: IESF World Esports Championship','<font name="B">Cara pakai</font>','Salin semua tulisan di halaman 2, simpan hasilnya dalam ukuran asli, lalu kirim ke Claude.','<font name="B">Cek sebelum dikirim</font>','Ada 4 logo dengan urutan yang sama.','Latar magenta rata.','Tidak ada tulisan, angka, atau lima cincin olahraga.']:E.append(Paragraph(t,b))
E+=[PageBreak()]
for t in['Buat satu gambar persegi 1:1 berisi 4 logo turnamen esports antarnegara, grid 2 kolom x 2 baris, kotak berukuran sama, satu logo per kotak.',
'1. Kiri atas: sebelas helai pita melingkar membentuk bunga yang mekar, dengan bintang emas di tengah. Warna biru toska dan emas.',
'2. Kanan atas: matahari terbit bersudut tajam di atas dua sayap burung bangau yang terbuka. Warna jingga dan biru tua.',
'3. Kiri bawah: bola dunia bersegi yang dipeluk dua bendera polos berkibar, dengan mahkota kecil di atasnya. Warna hijau limau dan hijau tua.',
'4. Kanan bawah: perisai bersudut tajam berisi bola dunia dan sepasang pedang bersilang di belakangnya. Warna merah, hitam, dan putih.',
'Setiap logo berupa lambang saja, tanpa huruf, angka, atau nama. Bentuk tebal dan sederhana supaya tetap jelas saat dikecilkan jadi ikon 30 piksel. Paling banyak 3 warna per logo.',
'Gaya: logo esports profesional, vektor datar dengan sedikit gradasi lembut, garis tepi rapi, tampak depan. Ukuran semua logo sama besar.',
'Latar magenta polos #FF00FF rata tanpa gradasi dan tanpa bayangan. Logo tidak saling menyentuh, tidak terpotong, dan berada di tengah kotaknya. Jangan memakai warna magenta di dalam logo.',
'Desain orisinal, tidak menyerupai logo turnamen, organisasi olahraga, game, atau perusahaan yang sudah ada. Jangan memakai lima cincin atau bendera negara asli. Tanpa watermark dan tanpa garis kotak.']:E.append(Paragraph(t,b))
SimpleDocTemplate(sys.argv[1],pagesize=A5,leftMargin=28,rightMargin=28,topMargin=26,bottomMargin=22,title='Prompt Logo Turnamen Negara',author='Esports Empire').build(E)
