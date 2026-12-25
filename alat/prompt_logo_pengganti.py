"""PDF prompt 9 logo pengganti. pakai: prompt_logo_pengganti.py <keluaran.pdf>"""
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from logo_tim_data import GB,GANTI
from reportlab.lib.styles import ParagraphStyle as PS
from reportlab.lib.colors import HexColor as C
from reportlab.platypus import *
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
for n,f in(('R','DejaVuSans.ttf'),('B','DejaVuSans-Bold.ttf')):pdfmetrics.registerFont(TTFont(n,'/usr/share/fonts/truetype/dejavu/'+f))
h=PS('h',fontName='B',fontSize=16,leading=20,textColor=C('#0c1330'),spaceAfter=3)
m=PS('m',fontName='R',fontSize=9.8,leading=13.4,textColor=C('#3f4768'),spaceAfter=7)
b=PS('b',fontName='R',fontSize=10.2,leading=13.8,textColor=C('#0c1330'),spaceAfter=3.5)
B=lambda t:f'<font name="B">{t}</font>'
X={n:d for _,L in GB for n,d in L};N=[(n,X[n]) for n in GANTI]
E=[Paragraph('Prompt logo pengganti',h),Paragraph('Esports Empire. 1 gambar berisi 9 logo.',m)]
for t in[B('Untuk siapa')+' (hanya untuk mencocokkan, jangan ikut disalin)',*[f'{i}. '+(n.replace('Awal','Pilihan awal no.') if n.startswith('Awal') else n+(' (cadangan AI, menggantikan Minotaur)' if n=='Cerberus' else ''))+'.' for i,(n,_) in enumerate(N,1)],Spacer(1,5),B('Cara pakai'),'Salin semua tulisan di halaman 2, simpan hasilnya dalam ukuran asli, lalu kirim ke Claude.',Spacer(1,5),B('Cek sebelum dikirim'),'Ada 9 logo: 3 ke samping, 3 ke bawah, urutannya sama.','Logo 1 sampai 5 hanya biru dan putih.','Logo 9 bukan samurai: tanpa helm, topeng, atau tanduk.','Latar magenta rata, tanpa tulisan atau angka.']:E.append(t if isinstance(t,Spacer) else Paragraph(t,b))
E+=[PageBreak(),Paragraph('Buat satu gambar persegi 1:1 berisi 9 logo tim esports, grid 3 kolom x 3 baris, kotak berukuran sama, satu logo per kotak.',b)]
for j,(n,d) in enumerate(N):
    if j%3==0:E.append(Paragraph(B(f'Baris {j//3+1}, dari kiri ke kanan:'),b))
    E.append(Paragraph(f'{j+1}. {d[0].upper()+d[1:]}'+(', biru terang, biru tua, dan putih' if n.startswith('Awal') else '')+'.',b))
for t in['Logo 1 sampai 5 hanya memakai biru terang, biru tua, dan putih. Logo 6 sampai 9 memakai warna yang disebut, paling banyak 3 warna per logo.',
'Logo 8 berupa joystick meja arkade bertongkat satu, bukan stik konsol yang dipegang dua tangan. Logo 9 tanpa helm, tanpa topeng, tanpa tanduk, dan bukan samurai.',
'Setiap logo berupa lambang saja, tanpa huruf, angka, atau nama. Bentuk tebal dan sederhana supaya tetap jelas saat dikecilkan jadi ikon 30 piksel.',
'Gaya: logo esports profesional, vektor datar 2D dengan sedikit gradasi lembut dan garis tepi gelap yang rapi. Jangan memakai perisai di belakang logo. Siluet tiap logo harus berbeda jelas. Ukuran semua logo sama besar.',
'Latar magenta polos #FF00FF rata tanpa gradasi dan tanpa bayangan. Beri jarak lebar antar logo, tidak saling menyentuh, tidak terpotong, dan berada di tengah kotaknya. Jangan memakai warna magenta di dalam logo.',
'Desain orisinal, tidak menyerupai logo tim esports, klub olahraga, karakter film, game, perangkat, atau perusahaan yang sudah ada. Tanpa watermark dan tanpa garis kotak.']:E.append(Paragraph(t,b))
SimpleDocTemplate(sys.argv[1],pagesize=(440,720),leftMargin=26,rightMargin=26,topMargin=24,bottomMargin=20,title='Prompt Logo Pengganti',author='Esports Empire').build(E)
