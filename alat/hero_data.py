"""Membuat data 122 hero untuk game/sys.js. Counter mengikuti panduan yang dikirim pemilik game."""
import random,re,sys
# nama|lane|kelas|damage|kurva|ultimate|jurus 1, jurus 2, ultimate
B='''Akay|4|Tank|F|-.2|stun|Sulur Jerat, Perisai Kayu, Amukan Rimba
Atalas|4|Tank|M|0|stun|Pikul Dunia, Medan Berat, Runtuh Langit
Barat|0|Fighter|F|.4|rage|Tebas Senja, Mata Angin, Badai Debu
Belerik|4|Tank|M|0|slow|Lempar Belerang, Kulit Kawah, Asap Pekat
Chiki|4|Tank|F|-.1|stun|Hantam Keripik, Remah Tajam, Ledakan Renyah
Edit|4|Tank|M|.2|slow|Gunting Layar, Pita Jerat, Potong Adegan
Perangko|4|Tank|F|.1|slow|Stempel Baja, Surat Kilat, Cap Terakhir
Gluko|4|Tank|M|.2|heal|Gada Permen, Lapis Gula, Manis Abadi
Hilos|4|Tank|F|.3|shield|Jarum Tembus, Jalin Benang, Selimut Perang
Jonsen|4|Tank|M|-.3|dash|Lempar Jangkar, Karang, Ombak Tabrak
Lolit|4|Tank|F|0|shield|Tebas Kilau, Tameng Cermin, Pantulan Pelangi
Mino|4|Tank|F|.1|stun|Palu Persegi, Dinding Labirin, Runtuh Benteng
Tiga-ril|4|Tank|F|0|stun|Rel Baja, Peluit Uap, Lokomotif Cahaya
Uras|0|Tank|M|.3|heal|Pijat Keras, Minyak Hangat, Tangan Ajaib
Arlot|0|Fighter|F|-.2|burst|Lempar Dadu, Taruhan, Angka Enam
Esmer|0|Tank|F|.1|shield|Trisula Beku, Lapis Es, Danau Membatu
Predrin|1|Fighter|F|.2|shield|Kapak Darurat, Semprot Naga, Sirene
Hida|0|Tank|F|.2|heal|Tusuk Karang, Perisai Tiram, Pusaran Mutiara
Masak|0|Fighter|F|.3|slow|Hantam Wajan, Api Kompor, Tumis Besar
Terios|0|Fighter|M|0|slow|Tanjakan, Lumpur Lengket, Lampu Sorot
Aldos|0|Fighter|F|.7|burst|Pahat Tajam, Pecah Marmer, Karya Agung
Alpa|1|Fighter|F|0|aoe|Gerigi, Asap Merah, Pemberontakan
Alukart|1|Fighter|F|.3|rage|Tebas Roda, Gas Tikungan, Garis Finis
Agus|0|Fighter|F|.2|rage|Rantai Pasar, Gertak, Jagoan Terakhir
Aulos|1|Fighter|F|.6|rage|Nada Tajam, Gema Kembar, Lagu Perang
Almond|0|Fighter|F|0|stun|Gada Biji, Cangkang Keras, Tumbang
Banez|0|Fighter|F|-.1|aoe|Umpan Lambung, Giring, Tendangan Api
Bendera|0|Fighter|F|.1|stun|Tusuk Panji, Kibar, Pantang Mundur
Cowo|1|Fighter|F|-.2|burst|Pukul Kilat, Elak, Tinju Petir
Cicin|0|Fighter|M|-.1|dash|Lempar Cincin, Putar Balik, Lingkar Cahaya
Dirot|0|Fighter|F|.5|rage|Sabet Rotan, Anyam Kuat, Sulur Menyala
Preya|1|Fighter|F|0|aoe|Kipas Kanan, Selendang, Tari Api
Guin|1|Fighter|M|.1|stun|Kujang Kembar, Lompat Sunda, Tebas Gunung
Jualan|0|Fighter|F|0|slow|Pikulan, Obral, Peti Meledak
Kaleng|1|Fighter|F|.2|shield|Gada Kaleng, Tambal, Rongsok Berputar
Leomor|0|Fighter|F|.5|rage|Golok Tua, Auman, Singa Emas
Luka|0|Fighter|F|0|rage|Tinju Bara, Tahan Sakit, Bangkit Lagi
Marti|0|Fighter|F|0|stun|Martil Kiri, Martil Kanan, Gempa Ungu
Sitar|0|Fighter|M|.1|aoe|Petik Kapak, Nada Lincah, Konser Jalanan
Poveus|0|Fighter|M|-.1|slow|Goresan, Tinta Lekat, Bait Terakhir
Rojer|1|Fighter|F|-.1|dash|Tombak Antena, Sinyal, Siaran Darurat
Silvi|0|Fighter|M|-.3|burst|Cambuk Perak, Ukir, Purnama
Sore|1|Fighter|F|.2|aoe|Sabit Jingga, Bayang Panjang, Matahari Tenggelam
Sunat|0|Fighter|F|.6|heal|Pedang Perak, Ramuan Hijau, Tabib Perang
Suyup|1|Fighter|F|.1|dash|Tebas Angin, Langkah Kabut, Tarian Pedang
Eksborg|0|Fighter|F|-.2|aoe|Lengan Magnet, Serpih Logam, Lepas Landas
Ying|0|Fighter|M|-.2|burst|Tombak Hitam, Tombak Putih, Dua Dunia
Yujong|1|Fighter|F|.2|dash|Tusuk Giok, Sisik Naga, Kilat Hijau
Silong|1|Fighter|F|.2|dash|Kepala Singa, Petasan, Arak-arakan
Fani|1|Assassin|F|0|dash|Baling Kiri, Tarikan Angin, Badai Kipas
Harli|1|Assassin|M|0|burst|Kiriman Ekspres, Rem Mendadak, Jejak Neon
Busa|1|Assassin|F|.2|dash|Belati Licin, Gelembung, Bilas Habis
Helkur|1|Assassin|F|-.3|burst|Kerambit Biru, Pantulan, Malam Sunyi
Hira|1|Assassin|F|0|burst|Bulu Merak, Kipas Ekor, Hujan Bulu
Kadi|1|Assassin|M|-.1|stun|Palu Sidang, Timbangan, Vonis
Kari|1|Assassin|F|.3|rage|Tebas Kunyit, Debu Pedas, Racikan Membara
Lansel|1|Assassin|F|.2|dash|Bilah Kaca, Bias, Seribu Pantulan
Lingling|1|Assassin|F|.4|aoe|Tongkat Lentera, Lompat Trapeze, Malam Sirkus
Matil|1|Assassin|M|0|burst|Belati Listrik, Padam Lampu, Korsleting
Natal|1|Assassin|F|.3|burst|Lonceng Tajam, Kereta Salju, Malam Putih
Selen|2|Mage|M|-.2|stun|Senar Tajam, Nada Rendah, Simfoni Ungu
Beatrik|3|Marksman|F|-.2|burst|Dentum, Ganti Irama, Solo Drum
Brun|3|Marksman|F|.4|stun|Lempar Kapak, Tebang, Kayu Tumbang
Lesli|3|Marksman|F|.6|burst|Panah Penggaris, Kapur Kabut, Ujian Akhir
Mya|3|Marksman|F|.6|rage|Benang Mi, Kuah Panas, Porsi Jumbo
Moskof|3|Marksman|F|.5|slow|Asap Rawa, Jejak Lumut, Perburuan Malam
Obsid|3|Marksman|F|.5|rage|Panah Lava, Serpih Kaca, Letusan
Wanwan|3|Marksman|F|.3|rage|Batu Awan, Lompat Petir, Hujan Ketapel
Auro|2|Mage|M|.3|stun|Pita Utara, Tirai Cahaya, Langit Beku
Cange|2|Mage|M|.1|aoe|Uap Burung, Teko Melayang, Seduhan Panjang
Eudor|2|Mage|M|-.1|burst|Botol Kristal, Kabut Emas, Aroma Maut
Paramis|2|Mage|M|0|heal|Bias Warna, Piramida, Cahaya Terpecah
Harit|2|Mage|M|.2|dash|Butir Waktu, Balik Pasir, Jam Terakhir
Kimia|2|Mage|M|0|slow|Tabung Ungu, Tabung Hijau, Reaksi Berantai
Luoyi|2|Mage|M|.1|aoe|Sapuan Tinta, Gerbang Lukis, Naga Hidup
Lili|2|Mage|M|-.2|slow|Kelopak Tajam, Serbuk, Mekar Malam
Vaken|2|Mage|M|.1|slow|Sedot Angin, Tekanan, Mesin Badai
Valenti|2|Mage|M|.2|stun|Surat Bersegel, Panah Merah, Hujan Surat
Valira|2|Mage|M|.1|slow|Api Biru, Petikan, Nada Pembakar
Veksa|2|Mage|M|.2|aoe|Sinar Toska, Segitiga, Kristal Raksasa
Savier|2|Mage|M|.1|burst|Kunci Cahaya, Segel Arsip, Halaman Terakhir
Yven|2|Mage|M|.3|slow|Benang Bintang, Tenun Langit, Rasi Agung
Zeti|2|Mage|M|.2|aoe|Setrum, Gulung Kabel, Badai Kuning
Jask|2|Mage|M|.1|burst|Nada Tinggi, Improvisasi, Solo Terompet
Juxin|2|Mage|M|.3|aoe|Percik Jeruk, Peras, Banjir Buah
Anjel|4|Support|M|.2|shield|Lentera, Perban, Penjaga Malam
Karmila|4|Support|M|0|stun|Uap Jamu, Kendi, Ramuan Leluhur
Diggi|4|Support|M|0|shield|Lempar Tanah, Gali Lubang, Harta Karun
Florin|4|Support|M|.4|heal|Koin Pelindung, Timbang, Hujan Emas
Kalen|4|Support|M|.2|shield|Daun Gugur, Musim Semi, Tahun Berganti
Marsel|4|Support|M|0|stun|Bola Es, Taburan, Badai Es Krim
Rapa|4|Support|M|.1|heal|Tabuh Ombak, Irama Laut, Genderang Pasang'''
N=[l.split('|') for l in B.split('\n')]
s=open('game/sys.js').read()
i=s.index('const D=[');j=s.index('];',i);L=re.findall(r'\["(\w+)","(\w+)","([FM])",([-.\d]+),"(\w+)",\[([^\]]*)\],\[[^\]]*\]',s[i:j])[:30];assert len(L)==30
H=[dict(n=a,r=k//6,k=b,d=c,cv=d,u=e,s=re.findall(r'"([^"]*)"',f)) for k,(a,b,c,d,e,f) in enumerate(L)]
H+=[dict(n=a,r=int(r),k=k,d=d,cv=cv,u=u,s=sk.split(', ')) for a,r,k,d,cv,u,sk in N];Q={h['n']:h for h in H};assert len(Q)==122,len(Q)
# siapa dikalahkan siapa, dibaca dari panduan. kiri: daftar hero, kanan: tiga counter
P='''Tiga-ril Atalas Mino Jonsen>Diggi Valira Kadi
Akay Barat Gatot Uras>Kari Belerik Valira
Bakso Gluko Gerobak Hilos>Dirot Kari Lunak
Edit Lolit Belerik Perangko>Busa Diggi Lunak
Arlot Esmer Predrin>Kadi Belerik Dirot
Chiki Kurma Hida Masak>Valira Kari Diggi
Dirot Marti Kaleng Yujong Terios>Akay Belerik Lolit
Alpa Alukart Agus Leomor Aldos>Belerik Kari Kadi
Aulos Almond Banez Cowo Jamus>Dirot Busa Brodi
Bendera Cicin Preya Guin Badak>Mino Kadi Perangko
Jahit Jualan Rojer Lupa-Lupa Luka>Belerik Klint Diggi
Sitar Pakito Poveus Silvi Mistar>Kadi Valira Brodi
Sore Sunat Suyup Eksborg Ying Rujak Silong>Kari Kadi Belerik
Fani Harli Lingling Aman>Kadi Hanab Busa
Helkur Natal Matil Selen>Kadi Perangko Diggi
Busa Hansip Joyo Kadi Kari>Kaleng Belerik Lolit
Lansel Hira Nolen Sunsun Gusi>Mino Belerik Kadi
Moskof Beatrik Brodi Klint>Lolit Barat Belerik
Brun Granjer Hanab Lesli>Busa Gusi Helkur
Melis Mya Obsid Popol Wanwan>Lolit Belerik Busa
Veksa Harit Sikelop Nanas>Helkur Paramis Gorden
Auro Cange Eudor Gorden Cicil Juxin>Helkur Natal Busa
Kagu Kimia Lunak Luoyi Lili>Nolen Helkur Savier
Vaken Valenti Valira Savier Yven>Busa Helkur Nolen
Zeti Jask Paramis>Helkur Kari Dirot
Esteh Florin Kalen Karmila>Helkur Natal Belerik
Diggi Anjel Marsel Rapa>Helkur Belerik Valira'''
rd0=random.Random(3);E=set();seen=set()
for l in P.split('\n'):
    a,b=l.split('>')
    for x in a.split():
        assert x in Q and x not in seen,x;seen.add(x)
        for y in b.split():
            assert y in Q,y
            if x!=y:E.add((y,x))
assert not set(Q)-seen,set(Q)-seen
for a,b in sorted(E):   # tidak boleh saling mengalahkan
    if (a,b) in E and (b,a) in E:
        buang=(a,b) if sum(e[0]==a for e in E)>sum(e[0]==b for e in E) else (b,a);E.discard(buang)
# hero yang mengalahkan terlalu banyak hero dibatasi 16, yang dilepas adalah lawan yang masih punya counter lain
for h in H:
    while True:
        k=[e for e in E if e[0]==h['n']]
        if len(k)<=16:break
        E.discard(max(sorted(k),key=lambda e:(sum(x[1]==e[1] for x in E),rd0.random())))
# setiap hero minimal mengalahkan 3 hero, dipilih menurut kelas
rd=random.Random(12);PR={'Tank':['Assassin','Fighter'],'Support':['Assassin','Mage'],'Fighter':['Tank','Marksman'],'Assassin':['Mage','Marksman','Support'],'Mage':['Fighter','Tank'],'Marksman':['Tank','Fighter']}
for h in H:
    for _ in range(400):
        if sum(e[0]==h['n'] for e in E)>=3:break
        t=rd.choice([x for x in H if x['k'] in PR[h['k']] and x is not h]);w=sum(e[1]==t['n'] for e in E)
        if w<6 and (t['n'],h['n']) not in E:E.add((h['n'],t['n']))
SY=re.findall(r'\["(\w+)","(\w+)"\]',s[s.index('const SYN='):s.index('];',s.index('const SYN='))])[:18]
ada=set(map(tuple,SY))
for h in H[30:]:
    c=[x for x in H if x['r']!=h['r'] and ('Tank' in (x['k'],h['k']) or 'Support' in (x['k'],h['k']) or {x['k'],h['k']}=={'Mage','Fighter'}) and (h['n'],x['n']) not in E and (x['n'],h['n']) not in E]
    x=min(rd.sample(c,8),key=lambda x:sum(x['n'] in p for p in ada));ada.add((h['n'],x['n']))
q=lambda a:'['+','.join('"%s"'%x for x in a)+']'
O={h['n']:k for k,h in enumerate(H)}
D='const D=[\n'+',\n'.join('["%s","%s","%s",%s,"%s",%s,%s,%d]'%(h['n'],h['k'],h['d'],h['cv'],h['u'],q(h['s']),q(sorted((b for a,b in E if a==h['n']),key=O.get)),h['r']) for h in H)
s=s[:i]+D+s[j:]
i=s.index('const SYN=');j=s.index('];',i);s=s[:i]+'const SYN=['+','.join(q(p) for p in sorted(ada,key=lambda p:(O[p[0]],O[p[1]])))+s[j:]
open('game/sys.js','w').write(s)
from collections import Counter
print('lane',Counter(h['r'] for h in H),'pasangan counter',len(E),'terbanyak',Counter(a for a,b in E).most_common(8),'lemah maks',Counter(b for a,b in E).most_common(2),'kombo',len(ada))
