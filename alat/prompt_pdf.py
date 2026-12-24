from reportlab.lib.pagesizes import A5
from reportlab.lib.styles import ParagraphStyle as PS
from reportlab.lib.colors import HexColor as C
from reportlab.platypus import *
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import glob
for n,f in(('R','DejaVuSans.ttf'),('B','DejaVuSans-Bold.ttf')):pdfmetrics.registerFont(TTFont(n,'/usr/share/fonts/truetype/dejavu/'+f))
A='''#Roam|SELESAI
Bakso: tank raksasa periang, zirah emas menyala oranye, mengayunkan bola besi berapi, ledakan uap panas
Gerobak: pria bertubuh sangat besar, caping baja, zirah merah kuning, dua roda berapi sebagai perisai, menerjang ke depan
Kurma: kesatria gurun, zirah emas dan biru pirus, perisai bercahaya, badai pasir berputar
Gatot: penjaga candi, zirah batu dengan retakan bercahaya biru, perisai gapura, batu beterbangan
Esteh: penyihir es berhijab, gaun hijau zamrud dan perak, tongkat kristal besar, pusaran es
Rujak: petarung perempuan, zirah merah menyala asimetris, palu batu raksasa berapi, melompat menyerang
#EXP
Badak: pria kekar botak, zirah besi abu-abu bercula di kedua bahu, kapak raksasa, retakan tanah merah
Pakito: kurir perang muda, zirah oranye dan hitam, perisai peti baja, sepatu roket berapi
Lupa-Lupa: prajurit perempuan, zirah kuningan, tombak berlentera, tebasan cahaya kuning terang
Mistar: raja muda bermahkota emas, zirah hitam bermotif batik, tombak pusaka, aura emas
Jahit: pengembara tua berjubah biru, tongkat tombak panjang, pusaran angin biru
Jamus: petarung bertopeng kayu ukir, beskap zirah hitam merah, dua gada kayu berukir, api hijau zamrud
#Jungle
Hansip: penjaga malam berkumis, zirah hijau tua ringan, sarung berkibar, dua pentungan listrik, kilat hijau
Aman: pria berzirah baja putih bermotif gembok, pedang besar berbentuk kunci, kilau biru es
Gusi: pembunuh bayaran menyeringai, jaket zirah merah muda dan hitam, dua belati putih melengkung
Nolen: perempuan berambut perak pendek, zirah ungu, dua pedang jarum jam, lingkaran waktu bercahaya
Joyo: dalang muda berblangkon, zirah cokelat emas, bilah wayang bercahaya beterbangan
Sunsun: perempuan berkulit sawo matang, zirah emas jingga, dua cakram matahari menyala, melompat menyerang
#Mid
Nanas: penyihir perempuan, mahkota daun runcing, gaun kuning bersisik, tongkat berduri, sihir kuning hijau
Lunak: penyihir pria muda, jubah putih biru seperti awan, gelombang air bercahaya
Sikelop: penyihir tua berjanggut, lensa kristal besar di mata kanan, jubah tembaga, bola energi biru
Kagu: penyihir perempuan, mantel bulu burung abu-abu perak, jambul bulu tinggi, badai angin
Gorden: bangsawan pria, jubah beludru merah berlipat seperti tirai panggung, tangan bayangan merah
Cicil: penagih utang berkacamata, jas zirah hijau tua, buku ajaib terbuka, pusaran koin emas
#Gold
Brodi: pengendara motor brewok, jaket zirah hitam, meriam tangan dari knalpot, semburan api biru
Klint: perempuan pandai besi, zirah tembaga, senapan panjang berhias lonceng, gelombang suara emas
Granjer: petani tua bercaping, zirah anyaman hijau, senapan putar penembak biji, daun bercahaya
Melis: perempuan peternak lebah, zirah kuning madu, busur besar berbentuk sarang lebah, lebah cahaya
Popol: pria gemuk periang, zirah garis merah putih, meriam jagung meletup, ledakan popcorn menyala
Hanab: perempuan berambut merah gelap, kebaya zirah biru malam, peluncur kembang api raksasa
#Tank 1
Akay: penjaga hutan perempuan, zirah akar pohon, perisai kayu hidup, sulur hijau bercahaya
Atalas: pria raksasa berzirah perunggu, memanggul bola dunia batu, gelombang gravitasi biru
Barat: panglima angin barat, zirah jingga senja, perisai mata angin, badai debu merah
Belerik: penambang belerang, zirah kuning pekat, pikulan baja raksasa, asap kuning menyala
Chiki: pemuda jenaka bertubuh besar, zirah perak mengilap, tameng keripik emas raksasa, ledakan remah
Edit: perempuan berzirah kaca bening, gunting baja raksasa, pita film bercahaya berputar
#Tank 2
Perangko: tukang pos veteran berkumis putih, zirah biru tua, stempel baja raksasa, surat beterbangan
Gluko: raksasa ramah, zirah kristal gula merah muda, gada permen batu, serpihan gula bercahaya
Hilos: penenun perang pria, zirah benang putih tebal, jarum raksasa sebagai tombak, jaring benang cahaya
Jonsen: nelayan samudra berjanggut merah, zirah biru laut, jangkar raksasa, ombak menghantam
Lolit: perempuan dewasa bertubuh tinggi, zirah perak penuh, tameng cermin besar, pantulan cahaya pelangi
Mino: arsitek labirin, zirah bata merah, palu besar persegi, dinding batu muncul dari tanah
#Tank 3
Tiga-ril: masinis perang, zirah baja hitam, tiga rel baja sebagai senjata, lokomotif cahaya di belakangnya
Uras: ahli pijat bertangan besar, rompi zirah cokelat, minyak ajaib emas mengalir di lengannya
Arlot: kesatria penjudi, zirah ungu emas, gada berbentuk dadu raksasa polos, kilatan ungu
Esmer: perempuan penjaga danau beku, zirah merah marun berlapis es, tombak trisula beku
Predrin: pemadam kebakaran veteran, zirah merah kuning, kapak besar, naga air berputar
Hida: penyelam mutiara perempuan, zirah kerang, perisai tiram raksasa, pusaran air hijau
#Tank 4 dan Fighter 1
Masak: koki raksasa bertopi besi, zirah putih, wajan baja sebagai perisai, api kompor biru
Terios: penjelajah gunung, zirah dari ban hitam, lampu sorot di bahu, lumpur berhamburan
Aldos: pemahat bertubuh kekar, zirah marmer putih, pahat raksasa, pecahan batu bercahaya
Alpa: pemberontak dewasa, zirah hitam robek, pedang bergerigi, asap hitam merah
Alukart: pembalap berzirah aluminium, dua pedang pendek, jejak roda berapi
Agus: jagoan pasar berotot, zirah merah sederhana, rantai besi besar, percikan api
#Fighter 2
Aulos: peniup seruling perang, zirah hijau zaitun, seruling ganda sebagai tongkat, gelombang nada hijau
Almond: prajurit bertubuh pendek kekar, zirah cangkang cokelat, gada biji raksasa, serpihan kulit kayu
Banez: atlet bola berambut ikal, zirah hijau, bola besi berapi di kaki, tendangan melengkung menyala
Bendera: perempuan pembawa panji, zirah merah putih, tombak bendera merah putih polos, angin kencang
Cowo: pemuda gagah berambut rapi, zirah denim biru, sarung tinju baja, pukulan petir biru
Cicin: perempuan lincah, zirah emas mawar, cincin logam raksasa di kedua tangan, lingkaran cahaya
#Fighter 3
Dirot: pesilat perempuan, zirah anyaman rotan, tongkat rotan berduri, sulur cokelat menyala
Preya: penari perang berselendang, zirah emas dan merah, dua kipas baja, tebasan api berputar
Guin: pesilat Sunda perempuan, zirah merah muda tua, dua kujang bercahaya, jejak tebasan
Jualan: pedagang keliling, zirah biru cerah, pikulan bambu baja dengan dua peti, koin meledak
Kaleng: kesatria berzirah kaleng bekas warna-warni, gada kaleng raksasa, percikan logam
Leomor: panglima tua, mantel surai singa, golok raksasa, auman cahaya emas
#Fighter 4
Luka: petarung penuh bekas luka lama yang sudah sembuh, perban merah di lengan, tinju membara
Marti: tukang bangunan perempuan, zirah biru baja, dua martil besar, gelombang kejut ungu
Sitar: pemusik jalanan, zirah jingga, kapak berbentuk sitar, gelombang suara jingga
Poveus: penyair perang, zirah hitam tinta, pena raksasa sebagai tombak, sapuan tinta ungu
Rojer: operator radio, zirah hijau militer, tombak antena, sinyal listrik melingkar
Silvi: perempuan pandai perak, zirah perak berukir, cambuk rantai perak, cahaya bulan
#Fighter 5
Sore: petarung perempuan, zirah jingga senja, sabit besar, bayangan matahari terbenam
Sunat: tabib perang berpeci, jubah zirah putih, pedang besar perak, cahaya hijau penyembuh
Suyup: pesilat penari pria, zirah biru pucat, pedang tipis panjang, kabut bercahaya
Eksborg: mantan pilot, lengan mekanik hijau, perisai magnet, serpihan logam melayang
Ying: pesilat pria, zirah hitam putih, dua tombak pendek, pusaran energi hitam putih
Yujong: pendekar tombak perempuan, zirah giok hijau, tombak bermata panjang, kilat hijau
#Fighter 6 dan Assassin 1
Silong: pemain barongsai, zirah merah emas, sarung tangan kepala singa, petasan meledak
Fani: teknisi perempuan, zirah biru muda, baling-baling kipas raksasa sebagai senjata, angin tajam
Harli: kurir malam, jaket zirah neon hijau, sepatu roda berbilah, jejak cahaya neon
Busa: pembunuh bayaran bertudung biru, dua belati licin, gelembung sabun meledak bercahaya
Helkur: pemburu berhelm cermin, zirah hitam, dua kerambit biru, pantulan bayangan
Hira: perempuan anggun, zirah biru hijau, pisau bulu merak beterbangan
#Assassin 2
Kadi: hakim malam, jubah zirah hitam putih, palu sidang raksasa, timbangan cahaya
Kari: perempuan pendekar bumbu, zirah kuning kunyit, pedang melengkung berapi, debu rempah menyala
Lansel: pembuat kaca, zirah bening kebiruan, dua bilah lensa kaca, sinar terpantul
Lingling: pesenam sirkus perempuan, zirah merah putih, tongkat lentera ganda, lompatan di udara
Matil: perempuan bertudung, zirah hitam bergaris neon biru, belati listrik, kilat di kegelapan
Natal: pria berzirah merah hijau, dua lonceng tajam berantai, badai salju bercahaya
#Assassin 3 dan Marksman 1
Selen: pemain harpa perempuan, zirah ungu perak, senar cahaya sebagai senjata
Beatrik: pemain drum perempuan, zirah merah muda, meriam bas raksasa, gelombang dentuman
Brun: penebang hutan, zirah kotak merah hitam, pelontar kapak raksasa, serpihan kayu
Lesli: guru perempuan berkacamata, zirah biru tua, busur dari penggaris baja, garis kapur bercahaya
Mya: penjual mi perempuan, zirah krem hijau, busur berbenang emas, benang mi cahaya berputar
Moskof: pemburu rawa, zirah hijau lumut, senapan pengasap, asap hijau tebal
#Marksman 2 dan Mage 1
Obsid: perempuan berzirah batu vulkanik hitam, busur silang kaca hitam, serpihan lava
Wanwan: gadis dewasa periang, zirah putih biru, ketapel raksasa penembak awan, petir kecil
Auro: penari cahaya perempuan, gaun hijau ungu, pita cahaya utara mengelilinginya
Cange: penjaga kedai teh perempuan, jubah merah bata, teko raksasa melayang, uap berbentuk burung
Eudor: peracik parfum pria, jas emas, botol kristal melayang, kabut emas
Paramis: penyihir perempuan, gaun toska, piramida kaca melayang, sinar terpecah warna-warni
#Mage 2
Harit: penjelajah pria, jubah cokelat pasir, jam pasir raksasa, butiran waktu bercahaya
Kimia: ilmuwan perempuan, jas laboratorium zirah, tabung cairan berwarna, ledakan ungu hijau
Luoyi: pelukis perempuan, jubah putih hitam, kuas raksasa, lukisan tinta menjadi hidup
Lili: penyihir perempuan dewasa, gaun ungu tua, bunga lili raksasa bercahaya, kelopak tajam
Vaken: insinyur pria, zirah abu-abu, mesin penyedot angin di punggung, pusaran badai
Valenti: penyihir perempuan, gaun merah tua, surat bersegel melayang, panah cahaya merah
#Mage 3
Valira: pemain lira perempuan, jubah jingga, lira bercahaya, api biru mengikuti nada
Veksa: ahli kristal perempuan, zirah toska, segitiga kristal melayang, sinar toska
Savier: penjaga arsip pria, jubah putih emas, kunci cahaya raksasa, halaman buku beterbangan
Yven: penenun bintang perempuan, gaun biru malam, benang bintang, rasi bintang bercahaya
Zeti: teknisi listrik perempuan, zirah kuning hitam, gulungan kabel, badai listrik kuning
Jask: pemain terompet jazz, jas ungu, terompet emas raksasa, gelombang nada ungu
#Mage 4 dan Support 1
Juxin: peracik jus pria, jubah hijau jeruk, buah kristal melayang, percikan jus bercahaya
Anjel: perawat perang perempuan, zirah putih merah muda, lentera penyembuh, cahaya hangat
Karmila: peracik jamu perempuan, kebaya hijau tua, kendi ajaib, uap rempah hijau
Diggi: penggali harta karun pria, zirah cokelat, sekop raksasa, tanah dan permata beterbangan
Florin: pencetak koin perempuan, gaun emas pucat, timbangan raksasa, koin cahaya pelindung
Kalen: penjaga musim pria, jubah empat warna, lembaran kalender polos melayang, daun dan salju
#Support 2
Marsel: penjual es krim periang, zirah krem biru, meriam krim beku, bola es warna-warni
Rapa: penabuh genderang pelaut perempuan, zirah biru putih, genderang raksasa, ombak pelindung'''
S=[]
for l in A.split('\n'):
    if l[0]=='#':S.append((l[1:].split('|')[0],'|' in l,[]))
    else:S[-1][2].append(l.split(': ',1))
names=[h[0] for s in S for h in s[2]];src=open('/tmp/names.txt').read().split(',')
assert len(names)==122==len(set(names)) and set(names)==set(src),(len(names),set(names)^set(src))
G="Gaya: splash art fantasi, 3D render bercampur lukisan digital, pose dinamis, siluet kuat, proporsi heroik, senjata dibesarkan, warna jenuh, cahaya tepi terang, efek sihir kuat, latar arena berwarna yang buram."
K="Komposisi: dari pinggang ke atas, wajah di sepertiga atas, terlihat jelas dan tidak tertutup senjata atau efek."
O="Desain orisinal, tidak menyerupai karakter dari game atau film yang sudah ada. Tanpa teks, nama, angka, logo, atau watermark."
h=PS('h',fontName='B',fontSize=17,leading=21,textColor=C('#0c1330'),spaceAfter=3)
m=PS('m',fontName='R',fontSize=10,leading=14,textColor=C('#3f4768'),spaceAfter=7)
b=PS('b',fontName='R',fontSize=10.2,leading=13.8,textColor=C('#0c1330'),spaceAfter=3.2)
E=[Paragraph('Prompt hero Esports Empire',h),Paragraph('122 hero dalam 21 lembar. Satu halaman berisi satu prompt.',m)]
for t in['1. Buka halaman yang mau dibuat, lalu salin teksnya mulai dari “Buat satu gambar”.','2. Lampirkan gambar Roam yang sudah jadi sebagai acuan gaya, kalau AI gambarmu mendukung.','3. Kirim hasilnya ke Claude beserta nomor lembarnya. Pemotongan dan nama file dikerjakan Claude.','4. Kerjakan lembar 2 sampai 5 dulu. Bersama Roam, itu melengkapi 30 hero untuk versi pertama.']:E.append(Paragraph(t,b))
E.append(Spacer(1,6))
E.append(Table([[Paragraph(f'<b>{i}</b>',PS('x',parent=b,fontSize=9,leading=11.2,spaceAfter=0,fontName='B')),Paragraph(f'<font name="B">{s[0]}</font>{" (sudah jadi)" if s[1] else ""}: {", ".join(x[0] for x in s[2])}',PS('y',parent=b,fontSize=9,leading=11.2,spaceAfter=0))] for i,s in enumerate(S,1)],colWidths=[22,341],style=[('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),1),('BOTTOMPADDING',(0,0),(-1,-1),1.6),('LEFTPADDING',(0,0),(-1,-1),0)]))
for i,(t,done,H) in enumerate(S,1):
    n=len(H);E+=[PageBreak(),Paragraph(f'Lembar {i}: {t}',h),Paragraph(('Sudah jadi, tidak perlu dibuat lagi. ' if done else '')+'Urutan: '+', '.join(x[0] for x in H),m)]
    E.append(Paragraph(f"Buat satu gambar rasio {'3:2' if n==6 else '2:1'} berisi {n} splash art hero game MOBA mobile, karakter orisinal, grid {'3 kolom x 2 baris' if n==6 else '2 kolom x 1 baris'}, kotak berukuran sama, jarak jelas antar kotak.",b))
    for j,(a,d) in enumerate(H):
        if n==6 and j%3==0:E.append(Paragraph('Baris atas:' if j==0 else 'Baris bawah:',b))
        E.append(Paragraph(f'{j+1}. {a.upper()}: {d}.',b))
    E+=[Paragraph(x,b) for x in(G,K,O)]
SimpleDocTemplate('Prompt Hero Esports Empire.pdf',pagesize=A5,leftMargin=28,rightMargin=28,topMargin=26,bottomMargin=24,title='Prompt Hero Esports Empire',author='Esports Empire').build(E)
