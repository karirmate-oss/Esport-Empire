"""PDF prompt logo tim. pakai: prompt_logo_tim.py <keluaran.pdf>"""
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from logo_tim_data import GB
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
E=[Paragraph('Prompt logo tim',h),Paragraph('Esports Empire. 11 gambar, tiap gambar berisi 20 logo.',m)]
for t in[B('Isi'),*[f'Gambar {i}: {n}.' for i,(n,_) in enumerate(GB,1)],Spacer(1,5),B('Cara pakai'),'1. Buka halaman Gambar 1, salin mulai dari kata “Buat satu gambar” sampai akhir halaman.','2. Simpan hasilnya dalam ukuran asli.','3. Kirim ke Claude dan sebut nomor gambarnya. Pemotongan dan pemasangan dikerjakan Claude.',Spacer(1,5),B('Cek sebelum dikirim'),'Jumlahnya 20 logo: 5 ke samping, 4 ke bawah.','Urutannya sama dengan prompt.','Latar magenta rata, logo tidak saling menempel.','Tidak ada tulisan atau angka.',Spacer(1,5),B('Khusus Gambar 9'),'Warnanya sengaja biru semua, supaya Claude bisa mengubahnya sesuai warna yang dipilih pemain.','Daftar nama tim tiap gambar ada di dua halaman terakhir, hanya untuk mencocokkan.']:E.append(t if isinstance(t,Spacer) else Paragraph(t,b))
for i,(n,L) in enumerate(GB,1):
    assert len(L)==20,(n,len(L));aw=i==9;kp=i==8
    E+=[PageBreak(),Paragraph(f'Gambar {i}',h),Paragraph(n+'.',m),Paragraph(f'Buat satu gambar rasio 5:4 berisi 20 logo {"tim game tingkat kampung yang lucu" if kp else "tim esports"}, grid 5 kolom x 4 baris, kotak berukuran sama, satu logo per kotak.',b)]
    for j,(_,d) in enumerate(L):
        if j%5==0:E.append(Paragraph(B(f'Baris {j//5+1}, dari kiri ke kanan:'),b))
        E.append(Paragraph(f'{j+1}. {d[0].upper()+d[1:]}.',b))
    for t in['Setiap logo berupa lambang saja, tanpa huruf, angka, atau nama. Bentuk tebal dan sederhana supaya tetap jelas saat dikecilkan jadi ikon 30 piksel. '+('Semua logo hanya memakai biru terang, biru tua, dan putih.' if aw else 'Paling banyak 3 warna per logo.'),
     'Gaya: '+('logo maskot santai dan ceria' if kp else 'logo esports profesional')+', vektor datar 2D dengan sedikit gradasi lembut dan garis tepi gelap yang rapi. Siluet tiap logo harus berbeda jelas. Ukuran semua logo sama besar.',
     'Latar magenta polos #FF00FF rata tanpa gradasi dan tanpa bayangan. Beri jarak lebar antar logo, tidak saling menyentuh, tidak terpotong, dan berada di tengah kotaknya. Jangan memakai warna magenta di dalam logo.',
     'Desain orisinal, tidak menyerupai logo tim esports, klub olahraga, game, atau perusahaan yang sudah ada. Tanpa watermark dan tanpa garis kotak.']:E.append(Paragraph(t,b))
s=PS('s',parent=b,fontSize=8.4,leading=10.8,spaceAfter=0)
sel=lambda i:Paragraph(B(f'Gambar {i}')+'<br/>'+'<br/>'.join(f'{j}. {x[0]}' for j,x in enumerate(GB[i-1][1],1)),s)
E+=[PageBreak(),Paragraph('Daftar nama',h),Paragraph('Hanya untuk mencocokkan, jangan ikut disalin.',m)]
for r in([1,2,3],[4,5,6],[7,8,10],[11]):E+=[KeepTogether(Table([[sel(i) for i in r]+['']*(3-len(r))],colWidths=[128]*3,style=[('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),0),('BOTTOMPADDING',(0,0),(-1,-1),10)]))]
SimpleDocTemplate(sys.argv[1],pagesize=(440,840),leftMargin=26,rightMargin=26,topMargin=24,bottomMargin=20,title='Prompt Logo Tim',author='Esports Empire').build(E)
