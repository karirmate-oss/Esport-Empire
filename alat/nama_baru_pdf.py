"""PDF daftar nama baru dan prompt 33 logo sponsor. pakai: nama_baru_pdf.py <daftar.pdf> <prompt.pdf>"""
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from nama_baru import GAME,TURNAMEN,SPONSOR,GEAR,TIM,LEMBAR
from reportlab.lib.styles import ParagraphStyle as PS
from reportlab.lib.colors import HexColor as C
from reportlab.platypus import *
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
for n,f in(('R','DejaVuSans.ttf'),('B','DejaVuSans-Bold.ttf')):pdfmetrics.registerFont(TTFont(n,'/usr/share/fonts/truetype/dejavu/'+f))
h=PS('h',fontName='B',fontSize=16,leading=20,textColor=C('#0c1330'),spaceAfter=3)
m=PS('m',fontName='R',fontSize=10,leading=14,textColor=C('#3f4768'),spaceAfter=7)
b=PS('b',fontName='R',fontSize=11,leading=15,textColor=C('#0c1330'),spaceAfter=4)
kc=PS('kc',parent=b,spaceAfter=0);kl=PS('kl',parent=kc,textColor=C('#5a6280'))
esc=lambda t:t.replace('&','&amp;')
B=lambda t:f'<font name="B">{t}</font>'
def dok(p,j,H,E):SimpleDocTemplate(p,pagesize=(440,H),leftMargin=26,rightMargin=26,topMargin=24,bottomMargin=22,title=j,author='Esports Empire').build(E)
G={a for L in LEMBAR for a,_ in L}
def tabel(L,no=0,tanda=0):
    R=[[Paragraph(x,PS('t',parent=kc,fontName='B',textColor=C('#ffffff'))) for x in((['No'] if no else[])+['Nama lama','Nama baru'])]]
    for i,(x,y) in enumerate(L,1):R.append(([Paragraph(str(i),kl)] if no else[])+[Paragraph(esc(x),kl),Paragraph(B(esc(y))+(' *' if tanda and x in G else ''),kc)])
    return Table(R,colWidths=([34,167,187] if no else[190,198]),repeatRows=1,style=[('BACKGROUND',(0,0),(-1,0),C('#24406e')),('ROWBACKGROUNDS',(0,1),(-1,-1),[C('#ffffff'),C('#eef2f9')]),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('TOPPADDING',(0,0),(-1,-1),4),('BOTTOMPADDING',(0,0),(-1,-1),5)])
E=[Paragraph('Daftar nama baru',h),Paragraph('Esports Empire. Usulan pengganti merek asli, belum dipasang di game.',m)]
for t in['Kalau ada nama yang tidak cocok, sebut nama lamanya dan nama yang diinginkan. Sisanya dipasang sesuai daftar ini.','Nama sponsor dan tim disesuaikan dengan gambar logonya, jadi sebagian besar logo tetap terpakai.','Tim turunan mengikuti kata pertama tim induknya. Contoh: Altar Bara punya Altar Muda.','Nama karangan ini belum dicek ke daftar merek terdaftar.']:E.append(Paragraph(t,b))
for i,(j,k,L,a) in enumerate([('Game','',GAME,0),('Turnamen','Singkatan dipakai di tempat yang sempit.',TURNAMEN,0),('Sponsor','Tanda * berarti logonya perlu digambar ulang.',SPONSOR,1),('Perlengkapan','Meja, kipas kecil, internet, dan kursi polos namanya tetap.',GEAR,1),('Tim','Tim yang tidak ada di sini namanya tetap.',TIM,1)]):
    if i>1:E.append(PageBreak())
    E+=[Spacer(1,8),Paragraph(f'{j} ({len(L)})',h)]+([Paragraph(k,m)] if k else[])+[tabel(L,a,j=='Sponsor')]
dok(sys.argv[1],'Daftar nama baru',760,E)
S=dict(SPONSOR);J=[len(L) for L in LEMBAR]
E=[Paragraph('Prompt logo sponsor',h),Paragraph('Esports Empire. 33 logo dalam 3 gambar.',m)]
for t in[B('Cara pakai'),'1. Buka halaman Gambar 1, salin mulai dari “Buat satu gambar” sampai akhir halaman.','2. Simpan hasilnya dalam ukuran asli.','3. Kirim ke Claude dan sebut nomor gambarnya. Pemotongan dan pemasangan dikerjakan Claude.',Spacer(1,5),B('Cek sebelum dikirim'),'Gambar 1 dan 2 berisi 12 logo: 4 ke samping, 3 ke bawah.','Gambar 3 berisi 9 logo: 3 ke samping, 3 ke bawah.','Urutannya sama dengan prompt.','Tidak ada tulisan, huruf, atau angka di logo mana pun.','Latar magenta rata dan logo tidak saling menempel.',Spacer(1,5),'Daftar nama tiap logo ada di halaman terakhir, hanya untuk mencocokkan.']:E.append(t if isinstance(t,Spacer) else Paragraph(t,b))
for i,L in enumerate(LEMBAR,1):
    k=4 if len(L)==12 else 3
    E+=[PageBreak(),Paragraph(f'Gambar {i}',h),Paragraph(f'Buat satu gambar {"rasio 4:3" if k==4 else "persegi 1:1"} berisi {len(L)} logo merek dagang fiktif, grid {k} kolom x 3 baris, kotak berukuran sama, satu logo per kotak.',b)]
    for j,(_,d) in enumerate(L):
        if j%k==0:E.append(Paragraph(B(f'Baris {j//k+1}, dari kiri ke kanan:'),b))
        E.append(Paragraph(f'{j+1}. {d[0].upper()+d[1:]}.',b))
    for t in['Setiap logo berupa lambang saja, tanpa huruf, angka, atau nama. Bentuk tebal dan sederhana supaya tetap jelas saat dikecilkan jadi ikon 30 piksel dan saat ditempel di jersey.',
     'Gaya: logo perusahaan modern, vektor datar 2D dengan sedikit gradasi lembut dan garis tepi yang rapi. Paling banyak 3 warna per logo. Tanpa perisai di belakang logo. Siluet tiap logo harus berbeda jelas. Ukuran semua logo sama besar.',
     'Latar magenta polos #FF00FF rata tanpa gradasi dan tanpa bayangan. Beri jarak lebar antar logo, tidak saling menyentuh, tidak terpotong, dan berada di tengah kotaknya. Jangan memakai warna magenta di dalam logo.',
     'Desain orisinal, tidak menyerupai logo perusahaan, produk, game, aplikasi, atau klub yang sudah ada. Tanpa watermark dan tanpa garis kotak.']:E.append(Paragraph(t,b))
E+=[PageBreak(),Paragraph('Daftar nama',h),Paragraph('Hanya untuk mencocokkan, jangan ikut disalin.',m)]
for i,L in enumerate(LEMBAR,1):E.append(KeepTogether([Paragraph(B(f'Gambar {i}'),b),Paragraph('<br/>'.join(f'{j}. {S[a]}' for j,(a,_) in enumerate(L,1)),b),Spacer(1,6)]))
dok(sys.argv[2],'Prompt logo sponsor',900,E)
