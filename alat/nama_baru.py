"""Usulan nama pengganti merek asli. BELUM dipakai di game, menunggu persetujuan pemilik proyek. Dipakai alat/daftar_nama_pdf.py dan alat/prompt_logo_sponsor.py."""
P=lambda t:[tuple(x.strip() for x in l.split('|')) for l in t.strip().split('\n')]
GAME=P('''Mobile Legends|Lima Penjuru
PUBG Mobile|Pulau Terakhir
Free Fire|Kota Siaga
Honor of Kings|Takhta Naga''')
TURNAMEN=P('''MPL|Liga Penjuru Utama (LPU)
MDL|Liga Penjuru Madya (LPM)
MICC|Piala Antarkota
MCT|Piala Gelombang
MSC|Piala Tiga Api
M-Series|Mahkota Dunia
Wild Card M-Series|Wild Card Mahkota Dunia
PMPL|Liga Terjun Utama (LTU)
PMNC|Liga Terjun Nasional (LTN)
Community Championship|Liga Komunitas
PMGO|Open Dunia Terjun (ODT)
PMWC|Piala Dunia Terjun (PDT)
PMGC|Final Dunia Terjun (FDT)
SEA Games|Pesta Tenggara
Asian Games|Pesta Asia
Esports Nations Cup|Piala Antarbangsa
IESF World Esports Championship|Kejuaraan Esports Dunia
Kampus Chicken Night|Kampus Malam Royale''')
SPONSOR=P('''Indomart|Trolimart
Alfamartt|Toko Pelita
Kopi Kenanganmu|Kopi Senjakala
Janji Raga|Kopi Sepakat
Mixu|Krimi
Richeese Faktory|Keju Melayang
HokBento|Nasi Ninja
Mie Gacuan|Mi Letusan
J.KO|Donat Bulan
Es Teh Nusantara|Teh Embun Daun
Eigher|Puncak Rimba
Erigoz|Ezora
3Seconds|Gantung Wear
Bucheri|Bumi Bara
CFCrispy|Ayam Remah
Roket Chicken|Ayam Penerbang
Holand Bakery|Roti Kincir
Roti.OMG|Roti Awan
Fore Kopi|Kopi Ranting
Haus Banget!|Semangka Segar
Telkomcell|Selpusar
Indosatt|Parabola Net
XL Axiora|Jembatan Sinyal
Smartfriend|Temanet
Biznett|Jalur Serat
IndiHouse|Rumah Sinyal
Tokopedi|Paketkita
Shopie|Bakul Bintang
Bliblu|Troli Kado
Travelo|Pinpergi
GoJekk|Ojek Helm
Grabb|Gasjalan
DANA+|Koin Bintang
OVVO|Celengan Kura
GoPey|Dompet Panah
Bank BCA+|Bank Menara
Bank BRII|Bank Pilar Dunia
Bank Mandira|Bank Surya Laut
Pertamino|Baling Energi
PLNX|Petir Daya
Samsong|Atomika
Xiaome|Silangtek
OPPX|Heksana
VIVOX|Vantera
Realmee|Ragatek
Infinex|Takbatas
ASUZ|Sayap Merah
Acerr|Trigona
Lenova|Segitek
Logiteck|Klikjaya
Razzer|Taring Gear
SteelSeriez|Bidik Baja
HyperZ|Halilintek
Red BULLZ|Komodo Energi
Monster Energi|Tunas Volt
Koka-Kola|Soda Sarang
Pepsii|Ombak Soda
Spryte|Limun Mekar
KFCrisp|Ayam Caping
McDonals|Mangkuk Hangat
Adibas|Daun Lari
Niko|Sayap Laju
Pumma|Rajawali Sport
Uniklo|Labirin Wear
H&N|Melati Benang
Appel|Kristalis
Goggle|Lensa Kampung
Macrosoft|Awan Bengkel
Intell|Inti Silikon
AMX|Arkatek
NVIDEA|Kipas Grafis
MSX|Tempur PC
Alienwear|Planet PC
Corssair|Memori Gerigi
Kingstone|Benteng Memori
Soni|Gelombang Audio
PlayStasion|Wajik Game
Xboks|Arkade Kelapa
Twich|Siaranku
YouTobe|Kelir Kita
TikTook|Klip Nada
Diskord|Kakatua Chat
Spotifly|Lagu Terbang
Amazone|Gudang Penjuru
Netflicks|Bioskop Lensa
Mercedez-Bens|Arah Motor
BMV|Kemudi Laut
Audii|Pita Sirkuit
Porshe|Spido Motor
Ferrary|Jet Merah
Lamborgini|Tempa Motor
Teslla|Orbit Listrik
Rolexx|Saku Mentari
TAG Hauer|Pasir Waktu
Louis Vuiton|Simpul Nusa
Guci|Teratai Ungu
Pradda|Ngengat Sutra
Balenciagga|Kubus Hitam
Masterkart|Kartu Meluncur
Viza|Valuta Sayap''')
GEAR=P('''Samsong Galaksi A06|Atomika A1
Xiaome Redmo 14C|Silangtek Note 1
Infinex Hot 50|Takbatas H1
Realmee C67|Ragatek C1
VIVOX Y28|Vantera Y1
OPPX A60|Heksana H1
Samsong Galaksi A16|Atomika A2
Xiaome Redmo Note 13|Silangtek Note 2
Infinex Note 40 Pro|Takbatas H2 Pro
Realmee Narzo 70 Pro|Ragatek C2 Pro
Samsong Galaksi A35|Atomika A3
Xiaome Pocko X6|Silangtek X1
Infinex GT 20 Pro|Takbatas Laga
Samsong Galaksi A55|Atomika A4
Xiaome Pocko X7 Pro|Silangtek X2 Pro
Realmee GT 6T|Ragatek Laga Lite
Xiaome Pocko F6|Silangtek Laga 1
Xiaome Pocko F7 Pro|Silangtek Laga 2 Pro
Realmee GT 6|Ragatek Laga
OnePluss 12R|Tunggal R1
Samsong Galaksi S24|Atomika Inti 1
Xiaome 14T Pro|Silangtek Kamera Pro
Appel iFon 15 Pro|Kristalis 1 Pro
Appel iFon 16|Kristalis 2
Samsong Galaksi S25|Atomika Inti 2
Samsong Galaksi S25 Ultra|Atomika Inti 2 Puncak
Xiaome 15 Ultra|Silangtek Puncak
OnePluss 13|Tunggal 2
Appel iFon 16 Pro|Kristalis 2 Pro
Appel iFon 16 Pro Max|Kristalis 2 Besar
Appel iFon 17|Kristalis 3
Appel iFon 17 Pro|Kristalis 3 Pro
Appel iFon 17 Pro Max|Kristalis 3 Besar
ASUZ RAG Phone 8 Pro|Sayap Merah Laga 1
RedMajic 9 Pro|Merapi Laga 1
RedMajic 10 Pro|Merapi Laga 2
ASUZ RAG Phone 9|Sayap Merah Laga 2
ASUZ RAG Phone 9 Pro|Sayap Merah Laga 2 Pro
RedMajic 11 Pro|Merapi Laga 3
RedMajic 11S Pro|Merapi Laga 3S
Robot Basic Earphone|Earphone Kabel Basic
Vivann Gaming Earphone|Kelana Gaming Earphone
Fantekz Scar|Fantara Satu
JBX Kuantum 50|Dentum 50
Logiteck G333|Klikjaya Earphone
Razzer Hammerhead|Taring Earphone
HyperZ Cloud Earbuds|Halilintek Earbuds
SteelSeriez Tusq|Bidik Baja Earphone
Soni INZONE Buds|Gelombang Earbuds
Bozz QuietKomfort|Senyap Earbuds
Memo CX07|Embun Cooler
Flydigo B5|Sejuka Cooler
BlekShark FunCooler|Hiu Malam Cooler
RedMajic Cooler 5|Merapi Cooler
ASUZ AeroActive Cooler|Sayap Merah Cooler
BlekShark Magnetic Pro|Hiu Malam Magnet Pro
RedMajic Cooler Elite|Merapi Cooler Elite
Fantekz Gaming Chair|Fantara Gaming Chair
Razzer Iskur|Taring Gaming Chair
SekretLab Titan|Singgasana Gaming Chair
Hermen Millar Gaming|Punggung Tegak Gaming''')
TIM=P('''Altar Egon|Altar Bara
Bigen Vitamin|Kapsul Petir
Dewa Udin|Caping Langit
Epos|Naskah Kuno
Gik Pam|Kacamata Daun
Napi|Rantai Putus
Onik|Batu Kelam
Roro Qon|Selendang Laut
Jyva|Benih Embun
Apel Baren|Apel Sayap
Auro Pinoy|Fajar Luzon
Onik Pinoy|Obsidian Surya
Omeg|Kubah Api
Tim Palkon Pinoy|Cakar Bintang
Tim Cair Pinoy|Tinju Air
TeEnCe|Tangga Merah
Tuwis Min|Permen Kembar
Al Kombo|Tiga Pukulan
Bigen Upin|Kecambah Kembar
Inpik|Tupai Kilat
Roro Upin|Kipas Bintang
Sela Mer|Celah Mentari
Tim Peles|Toples Api
Tim Rei|Sinar Pedang
Tim Pamor|Keris Perak
Mata Ipil|Mata Daun
Gala Lejen|Bintang Jubah
Gala Ponik|Galaksi Api
Puro|Gapura Cahaya
Siyu Sun|Mentari Pasir
Tim Peles Kamboja|Toples Kamboja
Tim Revez|Panah Balik
Pigor Apek|Jantung Petir
Abso Nol|Lingkar Es
Eper Taman|Taman Abadi
Ipil|Topeng Rubah
King Dom|Benteng Kubah
Wisip|Burung Bisik
Tim Palkon Gurun|Elang Gurun
Titen Arab|Raksasa Pasir
Gikei|Kunci Baja
Palkon Mian|Elang Bara
Yango Gala|Jejak Bintang
Bakon Tam|Celeng Merah
King Gemer|Tongkat Arkade
Auro Turki|Lampu Fajar
Tim Sipirit|Roh Asap
Pirtus|Sayap Bilah
Drim Mak|Awan Mimpi''')
# 33 logo yang digambar ulang: nama lama -> gambar dan warna, tiga lembar
LEMBAR=[P('''Mie Gacuan|mangkuk mi yang meletus seperti gunung berapi kecil, merah dan kuning
3Seconds|gantungan baju yang lengkungannya membentuk burung terbang, biru tua dan kuning
CFCrispy|paha ayam goreng di dalam lingkaran remah keemasan, cokelat emas dan merah tua
Roket Chicken|ayam jago memakai kacamata pilot kuno dan syal berkibar, putih, merah, dan cokelat
Roti.OMG|roti sobek empuk berbentuk awan dengan sedikit uap, cokelat muda dan krem
Haus Banget!|gelas minuman bening berisi potongan semangka segitiga, merah dan hijau
XL Axiora|jembatan melengkung dengan titik sinyal bercahaya di atasnya, toska dan jingga
Shopie|bakul anyaman bambu berisi satu bintang besar, kuning dan cokelat
DANA+|koin bundar tebal dengan bintang timbul di tengah, emas dan hijau toska
OVVO|celengan berbentuk kura-kura dengan koin masuk di punggungnya, hijau daun dan kuning
Bank BCA+|menara jaga batu dengan pintu brankas bundar, abu perak dan merah tua
Masterkart|kartu pembayaran polos beroda dua yang meluncur dengan garis angin, hijau zamrud dan kuning'''),
P('''Red BULLZ|kepala komodo dengan lidah berbentuk kilat, hijau lumut dan jingga
Monster Energi|tunas daun tropis tumbuh dari baterai, biru elektrik dan putih
Koka-Kola|gelembung soda tersusun seperti sarang lebah, jingga dan ungu tua
Spryte|buah lemon utuh dengan kelopak bunga mekar di sekelilingnya, kuning dan biru laut
KFCrisp|ayam betina gemuk memakai caping anyaman, kuning dan cokelat tua
Adibas|sepatu lari dengan sayap dari daun pisang, hijau dan jingga
H&N|jarum jahit dengan benang yang merangkai bunga melati, emas dan hijau tua
Logiteck|kursor panah yang tersusun dari potongan puzzle, jingga dan abu tua
Razzer|dua taring harimau di atas tombol keyboard, kuning dan hitam
Corssair|keping memori komputer yang satu sisinya bergerigi seperti gergaji, perak dan merah tua
NVIDEA|kipas pendingin dengan bilah berbentuk kelopak bunga, merah bata dan perak
Alienwear|planet bercincin dengan menara komputer kecil di atasnya, ungu dan biru es'''),
P('''Goggle|kaca pembesar dengan rumah kampung kecil di dalam lensanya, ungu tua dan jingga
Macrosoft|awan yang digenggam kunci inggris, biru laut dan putih
Xboks|tongkat arkade yang kepalanya berbentuk buah kelapa, cokelat dan hijau
YouTobe|layar pertunjukan wayang dengan siluet gunungan bercahaya, emas dan biru malam
Diskord|dua burung kakaktua saling berhadapan di dalam satu balon obrolan, putih dan jingga
BMV|kemudi kapal kayu dengan velg mobil di tengahnya, hijau tua dan perunggu
Audii|lintasan balap berkelok seperti pita dengan bendera kotak-kotak kecil, hitam, putih, dan merah
Rolexx|jam saku terbuka dengan matahari sebagai penunjuk waktunya, perunggu dan biru malam
Pradda|ngengat dengan sayap dari lipatan kain sutra, hitam dan perak''')]
if __name__=='__main__':
    import json,subprocess,re
    D=json.loads(subprocess.check_output(['node','-e','const D=new Function(require("fs").readFileSync("game/data.js","utf8")+";return DB")();console.log(JSON.stringify([D.spon.map(x=>x[1]),D.gear.map(x=>x[2])]))']))
    assert[a for a,_ in SPONSOR]==D[0];assert all(a in D[1] for a,_ in GEAR),[a for a,_ in GEAR if a not in D[1]]
    print('gear tetap:',[x for x in D[1] if x not in dict(GEAR)])
    lg=open('game/logo.js').read();N=re.findall(r'"([^"]+)"',lg[:lg.index(']')]);assert all(a in N for a,_ in TIM),[a for a,_ in TIM if a not in N]
    baru=[b for L in(SPONSOR,GEAR,TIM,GAME,TURNAMEN) for _,b in L];import collections
    print('kembar',[k for k,v in collections.Counter(baru).items() if v>1],'bentrok tim lama',set(b for _,b in TIM)&set(N))
    kata=collections.Counter(b.split()[0] for _,b in TIM[:9]);print('kata depan kembar',[k for k,v in kata.items() if v>1])
    print('terpanjang',sorted(((len(b),b) for _,b in SPONSOR+TIM),reverse=True)[:4],sorted(((len(b),b) for _,b in GEAR),reverse=True)[:3],max(len(x) for x in D[1]))
    print([len(x) for x in(GAME,TURNAMEN,SPONSOR,GEAR,TIM)],sum(map(len,LEMBAR)),all(a in dict(SPONSOR) for L in LEMBAR for a,_ in L))
