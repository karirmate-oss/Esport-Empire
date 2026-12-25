"""PDF prompt halaman pusat dan match battle royale (tahap 1 dan 2). pakai: prompt_divisi_br.py <keluaran.pdf>"""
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
P=lambda *L:[t if isinstance(t,Spacer) else Paragraph(t,b) for t in L]
ORI='Desain orisinal, tidak meniru game, logo, atau merek yang sudah ada. Tanpa watermark.'
MAG='Latar magenta polos #FF00FF rata tanpa gradasi dan tanpa bayangan. Beri jarak lebar antar gambar, tidak saling menyentuh, tidak terpotong, di tengah kotaknya. Jangan memakai warna magenta di dalam gambar. Tanpa garis kotak.'
PUSAT=['Buat satu gambar mendatar 16:9, ukuran sebesar mungkin.',
'Isi: ruang lobi kantor pusat klub esports modern saat sore menjelang malam. Jendela kaca besar menghadap kota, lemari trofi kaca di kiri, meja rapat bundar di tengah belakang, layar besar mati di dinding kanan.',
'Ruangan kosong, tidak ada orang.',
'Bagian tengah dan bawah sederhana, agak gelap, dan tidak ramai, karena akan ditutup kartu dan tulisan. Benda menarik diletakkan di tepi kiri, tepi kanan, dan atas.',
'Warna: biru tua dan abu kebiruan, cahaya lampu hangat keemasan yang lembut. Netral, tidak memakai unsur dari satu jenis game.',
'Gaya: lukisan digital 2D game mobile, realistis, rapi, profesional, cahaya halus.',
'Layar, dinding, dan trofi polos tanpa tulisan, angka, atau logo.',ORI]
KARTU=['Buat satu gambar berdiri 1:2, tinggi dua kali lebar.',
'Isi: satu pendekar pria orisinal dengan zirah ringan biru dan perak, memegang pedang besar yang bercahaya biru. Berdiri menghadap sedikit ke kanan.',
'Latar: jalur batu di arena fantasi, menara kristal biru di kejauhan, pohon besar, kabut tipis, langit senja biru ungu.',
'Karakter terlihat dari kepala sampai paha, di tengah gambar. Sepertiga bagian bawah lebih gelap dan sederhana karena akan ditimpa tulisan.',
'Warna utama biru dan perak, dengan sedikit cahaya emas.',
'Gaya: lukisan digital 2D game mobile, detail tinggi, cahaya dramatis, warna pekat.',
'Tanpa tulisan, angka, logo, atau antarmuka game. Tanpa darah.',
'Karakter, zirah, dan pedang orisinal, tidak menyerupai karakter dari game, film, atau merek yang sudah ada. Tanpa watermark.']
PETA=['Buat satu gambar persegi 1:1, ukuran sebesar mungkin.',
'Isi: peta satu pulau besar dilihat tegak lurus dari atas, seperti foto satelit. Bukan miring, bukan perspektif, tanpa cakrawala.',
'Pulau mengisi hampir seluruh gambar. Laut biru terlihat tipis di keempat tepi.',
B('Tata letak:'),
'1. Tengah: satu kota besar dengan banyak gedung dan jalan bersilang.',
'2. Kiri atas: pegunungan batu dengan satu desa kecil di lerengnya.',
'3. Kanan atas: pelabuhan dengan gudang dan tumpukan peti kemas di tepi laut.',
'4. Kiri: hutan lebat dengan satu perkemahan.',
'5. Kanan: lahan pertanian luas dengan ladang kotak-kotak dan beberapa rumah.',
'6. Kiri bawah: kompleks pabrik dengan cerobong.',
'7. Kanan bawah: landasan pesawat dengan hanggar.',
'8. Bawah tengah: desa nelayan di tepi pantai.',
'Satu sungai mengalir dari kiri atas ke kanan bawah, melewati sisi kota, dengan empat jembatan yang jelas. Jalan aspal menghubungkan semua tempat.',
'Di antara tempat itu ada padang rumput, bukit rendah, batu, dan pohon yang menyebar.',
'Batas air, darat, hutan, dan bangunan jelas dan mudah dibedakan, juga saat gambar dikecilkan. Atap bangunan terlihat sebagai kotak dari atas.',
'Gaya: ilustrasi 2D game mobile, warna alami yang lembut, cahaya siang merata, bayangan pendek.',
'Tanpa tulisan, nama tempat, ikon, garis kotak, kompas, orang, kendaraan, atau bingkai.',
'Bentuk pulau orisinal, tidak meniru peta game yang sudah ada. Tanpa watermark.']
LBR=[('senjata game, tampak samping dengan ujung laras menghadap ke kanan',[
'senapan serbu hitam laras sedang','senapan serbu cokelat dengan popor kayu','senapan serbu abu pasir dengan pegangan depan','senapan serbu pendek hijau tua',
'senapan sniper panjang dengan teropong besar','senapan sniper berpopor kayu dengan teropong kecil','senapan semi otomatis panjang warna pasir','senapan berburu tuas',
'pistol mitraliur kecil hitam','pistol mitraliur dengan peredam','senapan mesin ringan dengan magasin kotak','senapan mesin dengan magasin bundar',
'shotgun laras ganda','shotgun pompa','pistol hitam','wajan penggorengan baja'],
['Gaya: ikon game mobile, ilustrasi 2D semi realistis, cahaya dari kiri atas, garis tepi gelap yang rapi. Semua tampak satu set.','Bentuk luarnya jelas dan mudah dibedakan saat dikecilkan jadi 60 piksel.','Hanya bendanya, tanpa tangan, peluru melayang, api, atau darah. Model senjata rekaan, bukan salinan produk nyata.']),
('kendaraan dan perlengkapan game',[
'mobil jip hijau tua, dilihat tegak lurus dari atas, moncong menghadap ke atas','mobil sedan merah, dilihat tegak lurus dari atas, moncong menghadap ke atas','sepeda motor, dilihat tegak lurus dari atas, roda depan menghadap ke atas','perahu motor, dilihat tegak lurus dari atas, haluan menghadap ke atas',
'pesawat kargo abu, dilihat tegak lurus dari atas, hidung menghadap ke atas','parasut terbuka oranye, dilihat tegak lurus dari atas','peti bantuan merah biru dengan tali pengikat','peti kayu kecil terbuka berisi perlengkapan',
'helm lapis baja hijau','rompi pelindung hitam','ransel besar cokelat','kotak obat putih dengan tanda tambah hijau',
'gulungan perban','kaleng minuman energi biru polos','granat hijau','tabung asap abu dengan sedikit asap'],
['Gaya: ikon game mobile, ilustrasi 2D semi realistis, cahaya lembut, garis tepi gelap yang rapi. Semua tampak satu set.','Nomor 1 sampai 6 harus benar-benar dari atas karena dipakai bergerak di peta. Nomor 7 sampai 16 boleh sedikit miring.','Tanpa orang dan tanpa darah.']),
('peran, perintah, dan status tim',[
'mahkota emas di atas peta terlipat','dua peluru emas bersilang di depan sasaran merah','perisai hijau dengan tanda tambah putih','teropong dua lensa biru',
'panah melengkung kuning yang mengitari satu titik','bendera biru tertancap di atas karung pasir','kepalan tangan merah dengan garis gerak ke depan','panah hijau besar berbalik arah',
'lingkaran biru dengan panah menuju ke pusatnya','lingkaran biru dengan satu titik kuning di tepinya','kobaran api oranye di dalam sasaran','parasut putih kecil di atas penanda lokasi merah',
'siluet orang berlutut warna oranye','dua tangan saling menggenggam dengan cahaya hijau','tengkorak putih sederhana','piala emas dengan dua ranting daun'],
['Gaya: ikon antarmuka game mobile premium, ilustrasi 2D mengilap, cahaya dari kiri atas, warna pekat, garis tepi biru tua yang rapi. Semua tampak satu set.','Bentuk besar dan sederhana, tetap jelas saat dikecilkan jadi 32 piksel. Setiap ikon berdiri sendiri, tanpa kotak, lingkaran, atau bingkai tambahan di belakangnya.'])]
E=[Paragraph('Prompt halaman pusat dan match PUBG',h),Paragraph('Esports Empire. 6 gambar untuk Tahap 1 dan Tahap 2.',m)]
E+=P(B('Cara pakai'),'Tiap gambar punya satu halaman prompt. Salin satu halaman utuh, jadikan satu gambar, simpan dalam ukuran asli.','Kirim gambarnya ke Claude. Boleh bertahap: halaman 2 dan 3 dulu untuk Tahap 1.',Spacer(1,5),
B('Tahap 1: halaman pusat'),'Halaman 2: latar kantor pusat klub.','Halaman 3: kartu divisi Mobile Legends.',Spacer(1,5),
B('Tahap 2: match PUBG'),'Halaman 4: peta pulau dari atas.','Halaman 5: 16 senjata.','Halaman 6: 16 kendaraan dan perlengkapan.','Halaman 7: 16 ikon peran, perintah, dan status.',Spacer(1,5),
B('Cek sebelum dikirim'),'Peta harus tegak lurus dari atas. Kalau miring atau ada tulisan, buat ulang.','Halaman 5 sampai 7 berisi 16 gambar, 4 ke samping dan 4 ke bawah, di latar magenta rata.','Mobil, motor, perahu, dan pesawat di halaman 6 harus terlihat dari atas dan menghadap ke atas.','Tidak ada tulisan atau angka di semua gambar.',Spacer(1,5),
B('Kalau gagal'),'Urutan tertukar masih bisa dipakai. Tata letak peta yang sedikit berbeda juga masih bisa dipakai.','Kalau gambarnya kurang dari 16 atau saling menempel, buat ulang.')
for L in(PUSAT,KARTU,PETA):E+=[PageBreak()]+P(*L)
for n,L,G in LBR:
    assert len(L)==16
    E+=[PageBreak()]+P(f'Buat satu gambar persegi 1:1 berisi 16 gambar {n}, grid 4 kolom x 4 baris, kotak berukuran sama, satu gambar per kotak.')
    for j,d in enumerate(L):
        if j%4==0:E+=P(B(f'Baris {j//4+1}, dari kiri ke kanan:'))
        E+=P(f'{j+1}. {d[0].upper()+d[1:]}.')
    E+=P(*G,'Tanpa tulisan, huruf, atau angka.',MAG,ORI)
SimpleDocTemplate(sys.argv[1],pagesize=(440,780),leftMargin=26,rightMargin=26,topMargin=24,bottomMargin=20,title='Prompt Pusat dan Match PUBG',author='Esports Empire').build(E)
