"""Lambang tiap tim: nama -> gambar dan warna. Dipakai prompt_logo_tim.py dan pemotong gambarnya. Idenya diambil dari arti nama di game, bukan dari logo klub asli."""
def D(t):return [tuple(x.strip() for x in l.split('|')) for l in t.strip().split('\n')]
T1=D('''Pyre Esports|altar batu dengan nyala api di atasnya, ungu tua dan jingga
Volt Rush|kapsul vitamin berotot dengan petir di tengah, merah dan putih
Guntur Esports|awan bergulung dengan petir dan topi caping di atasnya, biru langit dan emas
Saga Prime|gulungan naskah kuno terbuka dengan pena bulu, biru laut dan krem
Nerd Reign|kacamata tebal dengan tiga daun tumbuh di atasnya, hijau dan hitam
Unchained|rantai putus yang membentuk lingkaran, jingga dan abu tua
Obsidian Five|batu oniks hitam bersegi dengan garis pantulan, hitam dan hijau limau
Tidal Surge|selendang menari membentuk gelombang laut, hijau toska dan emas
Aqua Genesis|benih bercahaya di dalam tetes air, biru muda dan putih
Crimson Core|apel bersudut tajam dengan daun berbentuk sayap, merah dan hijau
Dawnbreakers|fajar dengan pita cahaya melengkung, merah muda dan ungu
Black Eclipse|batu oniks bersegi dengan matahari kecil di belakangnya, hitam dan emas
Firestorm|kubah busur besar dengan bola api di tengah, merah bata dan putih
Starclaw|cakar elang mencengkeram bintang, biru dan kuning
Hydro Punch|cipratan cairan berbentuk tinju, biru laut dan putih
Next Level|tiga balok bertumpuk membentuk tangga naik, merah dan hitam
Sugar Rush|dua permen terpilin saling melilit, merah muda dan toska
Rajawali Kota|burung rajawali dengan sayap berbentuk gedung kota, jingga tua dan hitam
Akademi Cendana|batang cendana bercabang di atas buku terbuka, hijau dan emas
Veteran Senja|dua pedang bersilang di depan matahari terbenam, merah anggur dan jingga
Triple Strike|tiga lingkaran pukulan beruntun dengan kepalan tangan, kuning dan hitam
Twin Gears|dua kecambah kembar di dalam roda gigi, hijau dan merah
Thunder Tail|tupai melompat sambil memegang petir, cokelat dan kuning
Star Duelist|kipas tangan terbuka dengan dua bintang kembar, ungu dan emas
Red Canyon|celah tebing dengan matahari merah di antaranya, merah dan abu tua
Bluefire|toples kaca berisi nyala api, biru dan jingga
Lightblade|sinar menyebar dari satu titik seperti pedang cahaya, putih dan biru tua
Keris Elite|bilah keris berlekuk dengan pola berkilau, perak dan merah tua
Jungle Vision|mata tajam di dalam daun, hijau tua dan kuning
Star Monarch|bintang berjubah melambai, emas dan ungu
Cosmic Phoenix|burung api melingkar menyerupai galaksi, jingga dan biru malam
Gatekeepers|gapura batu dengan cahaya di tengah, abu dan toska
Clutch Hour|matahari tersenyum di balik jam pasir, kuning dan biru tua
White Bloom|toples kaca berisi bunga kamboja, putih dan merah
Comeback Kings|dua anak panah berputar balik, ungu dan perak
Iron Pulse|jantung mekanis berdenyut dengan petir, merah dan hijau limau
Frostbite|kristal es berbentuk lingkaran kosong, biru es dan biru tua
Green Haven|pohon rimbun yang selalu hijau di dalam gerbang taman, hijau dan putih
Phantom Fox|topeng rubah menyeringai, ungu dan hitam
Royal Rook|benteng catur dengan kubah di puncaknya, biru dan emas
Silent Owl|burung hantu berbisik dengan jari di paruh, abu dan toska
Desert Wings|sayap elang terbuka di atas bukit pasir, hijau tua dan emas
Sand Colossus|raksasa batu menahan bulan sabit, cokelat dan emas
Master Key|kunci besar dengan gagang berbentuk roda gigi, merah dan perak
Blaze Eagles|kepala elang menoleh dengan bulu berbentuk api, jingga dan hijau
Golden Comet|bola yang meninggalkan jejak bintang, kuning dan ungu
Savage Boars|babi hutan bertaring dengan ikat kepala, merah muda tua dan hitam
Arcade Crown|tongkat joystick arkade klasik berkepala bulat dengan mahkota kecil di atasnya, kuning dan biru tua
Magic Lantern|cahaya fajar di belakang lampu minyak kuno, merah dan emas
Masked Ghosts|roh bertopeng dengan ekor asap, putih dan biru abu
Steel Wing|sayap logam tunggal seperti bilah pisau, jingga dan abu tua
Midnight Cloud|awan mimpi dengan bulan tidur di atasnya, biru muda dan ungu
Kobar Merah|obor menyala dengan api bercabang tiga, merah dan kuning
Cairo Sphinx|singa berwajah topeng batu, emas dan biru tua
Piramid Lima|lima segitiga bertingkat membentuk piramida, cokelat pasir dan merah
Rio Jaguar|kepala jaguar mengaum, kuning dan hijau
Samba Tujuh|gendang dengan tujuh pita berputar, hijau dan merah muda
Shenzhen Tide|ombak bersudut seperti jalur sirkuit, biru elektrik dan putih
Naga Sutra|naga ramping yang melilit gulungan kain, merah dan emas
Tembok Besi|tembok berbaut dengan menara di tengah, abu baja dan merah''')
T2=D('''Rimba Hitam|macan kumbang di antara daun lebar, hitam dan hijau
Badai Timur|pusaran badai dengan mata di tengah, biru tua dan toska
Naga Pesisir|naga laut muncul dari ombak, toska dan emas
Serigala Kota|serigala dengan bulu berbentuk gedung, abu dan ungu
Merapi Lima|gunung meletus dengan lima lidah lava, hitam dan merah
Ombak Selatan|ombak besar melengkung dengan bulan di dalamnya, biru dan putih
Elang Senja|elang menukik di depan matahari sore, jingga dan cokelat tua
Kobra Malam|kobra mengembang dengan bulan di tudungnya, ungu dan hijau
Bintang Utara|bintang kompas bersudut empat, putih dan biru malam
Harimau Muda|anak harimau menyeringai, jingga dan hitam
Petir Biru|petir ganda di dalam lingkaran, biru dan putih
Kancil Squad|kancil melompat, cokelat dan hijau limau
Gerhana Tim|matahari tertutup bulan dengan cincin api, hitam dan kuning
Benteng Lama|benteng tua dengan meriam, cokelat bata dan krem
Topan Borneo|angin topan membawa daun dan paruh burung enggang, hijau dan jingga
Manila Storm|awan badai dengan tiga petir, biru dan kuning
Cebu Hawks|dua elang bersayap silang, merah dan putih
Davao Titans|palu batu raksasa menghantam tanah sampai retak, cokelat dan jingga
Baguio Peaks|tiga puncak gunung bersalju dengan pinus, hijau tua dan putih
Palawan Tide|penyu di atas gulungan ombak, toska dan biru tua
Zamboanga Six|segi enam dari enam layar perahu warna-warni, merah dan kuning
Taal Embers|kawah gunung di tengah danau dengan bara, merah bara dan biru
Kuala Tigers|harimau berdiri di atas dua sungai bertemu, kuning dan hitam
Selat Dragons|dua naga saling berhadapan mengapit laut, biru dan merah
Penang Rush|becak melaju dengan garis kecepatan, hijau limau dan hitam
Ipoh Stone|kepalan tangan dari batu kapur, abu dan toska
Borneo Hornbill|kepala burung enggang dengan paruh besar, hitam dan jingga
Langkawi Wave|elang laut di atas ombak, cokelat merah dan biru
Mekong Five|lima arus sungai menyatu, biru dan hijau
Angkor Royals|menara candi berpucuk teratai, emas dan ungu
Siem Reap Nine|sembilan kelopak bunga berputar, merah muda dan emas
Tonle Rising|ikan besar melompat dari air, biru dan perak
Singa Laut|singa laut dengan bola api di hidung, biru tua dan jingga
Marina Volt|jangkar dengan kabel listrik, kuning dan biru tua
Sentosa Crew|pohon palem dengan dua dayung bersilang, hijau dan merah muda
Riyadh Comets|komet melintasi bulan sabit, hijau dan putih
Jeddah Reef|terumbu karang dengan ikan singa, merah koral dan toska
Najd Riders|penunggang kuda di atas pasir, cokelat dan emas
Dubai Dunes|bukit pasir bergelombang dengan kristal, emas dan putih
Sharjah Sands|badai pasir berbentuk kalajengking, cokelat pasir dan merah
Ajman Five|lima ekor ikan mengelilingi mutiara, biru dan perak
Nile Serpents|dua ular melingkari sungai, hijau dan emas
Giza Stone|kumbang batu bersayap, biru dan emas
Luxor Suns|matahari dengan sayap terbentang, jingga dan biru tua
Yangon Fury|banteng mengamuk dengan hidung berasap, merah dan hitam
Mandalay Kings|singa duduk bermahkota, emas dan merah tua
Inle Force|pendayung satu kaki di atas perahu, toska dan cokelat
Bangkok Bolt|gajah menyeruduk dengan petir di belalai, ungu dan kuning
Phuket Rays|ikan pari dari atas dengan ekor panjang, biru dan putih
Chiang Mai Five|lima lampion melayang, jingga dan biru malam
Isan Bulls|kepala kerbau bertanduk lebar, merah bata dan hitam
Istanbul Wolves|serigala melolong di bawah bulan, biru tua dan putih
Ankara Shields|tiga perisai bertumpuk, merah dan perak
Izmir Gulls|burung camar terbang berbaris menyudut, putih dan biru
Bosfor Kings|jembatan gantung dengan mahkota di tengah, ungu dan emas
Moskva Frost|serigala es dengan bulu kristal, biru es dan putih
Ural Bears|beruang berdiri mengaum, cokelat dan hijau tua
Baikal Ice|bongkahan es bersegi di atas air, biru muda dan biru tua
Volga Lynx|kepala lynx dengan telinga runcing, abu dan kuning
Texas Comets|komet dengan ekor berbentuk bintang, merah dan biru tua
Denver Peaks|kambing gunung di puncak, ungu dan putih
Miami Heatwave|matahari dengan gelombang panas, merah muda dan jingga
Recife Sharks|hiu menerjang dari samping, biru dan merah
Bahia Drums|tiga gendang dengan gelombang suara, kuning dan merah
Amazon Root|pohon besar dengan akar menjalar, hijau dan cokelat
Minas Gold|helm penambang dengan bongkahan emas, emas dan hitam
Chengdu Ember|panda dengan mata membara, hitam dan jingga
Harbin Frost|harimau salju bersegi es, putih dan biru
Lijiang Mist|burung bangau terbang di atas kabut, toska dan putih
Xian Terracotta|kepala patung prajurit tanah liat Tiongkok kuno dengan rambut disanggul ke atas, wajah tenang, cokelat bata dan hijau''')
C0=D('''Phoenix|burung api terbang ke atas, merah dan kuning
Kesatria|helm kesatria dari samping, perak dan biru
Gagak|gagak dengan sayap terbuka, hitam dan ungu
Badak Baja|kepala badak bercula besar, abu dan merah
Gurita|gurita dengan delapan lengan melingkar, ungu dan toska
Samurai|topeng prajurit bertanduk, merah dan hitam
Lebah|lebah penyerang dengan sengat besar, kuning dan hitam
Kuda Api|kepala kuda dengan surai api, jingga dan biru tua
Rubah|kepala rubah bersudut tajam, jingga dan putih
Kristal|tiga kristal tumbuh dari tanah, toska dan ungu''')
KP=D('''Sinar RW 03|lampu tiang jalan menyala, kuning dan biru
Anak Kos FC|mangkuk mi instan mengepul, merah dan kuning
Bengkel Jaya|kunci inggris dan ban motor, biru dan abu
Geng Angkringan|gerobak angkringan dengan lentera, cokelat dan jingga
Warung Sebelah|warung kecil bertirai belang, hijau dan putih
Kos Putra 12|kunci kamar dengan gantungan sandal, biru dan kuning
Tim Sukses|megafon dengan jempol, merah dan putih
Mabar Terus|dua ponsel saling tos, ungu dan hijau
Jagoan Gang Buntu|ayam jago di depan tembok bata, merah dan cokelat
Pasukan Sahur|bedug kecil dengan pemukul, hijau dan emas
Ojol United|helm motor dengan pin lokasi, hijau dan hitam
Kelas 12 IPS|tas sekolah dengan petir, biru tua dan jingga
Parkiran Atas|peluit dengan rompi parkir, jingga dan hijau limau
Toko Kelontong|timbangan dan karung beras, cokelat dan kuning
Tukang Ronda|kentongan dengan sarung melilit, biru malam dan kuning
Bakul Bubur|mangkuk bubur dengan sendok dan kerupuk, krem dan jingga
Remaja Musala|sandal jepit di samping lentera, hijau dan emas
Tetangga Berisik|pengeras suara besar bergetar, merah muda dan hitam
Sepupu Squad|tiga kepala kartun mirip bertopi, biru dan merah
Alumni SMP 4|topi sekolah di atas toga kecil, biru tua dan putih''')
AW=D('''Awal 1|garuda modern merentangkan sayap
Awal 2|kepala harimau dari depan
Awal 3|komodo melingkar
Awal 4|kepala banteng bertanduk lebar
Awal 5|naga melingkar
Awal 6|serigala dari samping
Awal 7|kepala monyet menyeringai dari depan
Awal 8|kepiting dengan dua capit terangkat
Awal 9|burung hantu dari depan
Awal 10|kepala gajah dengan gading
Awal 11|mahkota bersudut tajam
Awal 12|dua pedang bersilang di depan perisai
Awal 13|headset gaming dengan mikrofon, tampak depan
Awal 14|nyala api berbentuk tetes
Awal 15|gunung dengan bintang di puncak
Awal 16|helm prajurit bersayap
Awal 17|roda kemudi kapal dengan delapan pegangan
Awal 18|roket meluncur
Awal 19|topeng ninja
Awal 20|kepala T-Rex mengaum dari samping''')
C1=D('''Garuda|garuda bersayap tegak seperti api, emas dan merah
Banteng|banteng menunduk siap menyeruduk, merah dan hitam
Komodo|kepala komodo menjulurkan lidah, hijau dan kuning
Merak|merak membuka ekor, biru dan hijau
Halilintar|halilintar menyambar palu, kuning dan ungu
Samudra|trisula di tengah ombak, biru dan perak
Pandawa|lima busur panah membentuk bintang, emas dan biru tua
Cendrawasih|burung cendrawasih dengan ekor panjang, jingga dan toska
Krakatau|gunung meletus dari laut, merah dan biru
Bromo|kuda di depan kawah berasap, cokelat dan jingga
Badak Jawa|badak bercula satu dari samping, abu dan hijau
Arjuna|pemanah berlutut menarik busur, putih dan emas
Kings|kepala singa bermahkota, emas dan ungu
Legion|tiga tombak dengan perisai bulat, merah dan perak
Warriors|dua kapak bersilang di belakang helm, hijau tua dan emas
Falconers|elang hinggap di sarung tangan, cokelat dan biru
Pearls|kerang terbuka berisi mutiara, merah muda dan putih
Bears|cakar beruang dengan jejak goresan, cokelat dan merah
Elephants|gajah mengangkat belalai, abu dan emas
Lotus|teratai mekar bersudut tajam, merah muda dan hijau''')
C2=D('''Kalajengking|kalajengking dengan ekor melengkung, ungu dan jingga
Laba-laba|laba-laba di tengah jaring segi enam, hitam dan merah
Kelelawar|kelelawar terbang dari depan, ungu tua dan hijau limau
Paus|paus orca melompat, hitam dan biru
Buaya|rahang buaya terbuka, hijau tua dan putih
Gorila|kepala gorila bertopi baja, abu dan jingga
Belalang|belalang sembah dengan lengan sabit, hijau dan kuning
Kura-kura|kura-kura dengan tempurung perisai, toska dan emas
Unicorn|kepala unicorn, putih dan merah muda
Cerberus|anjing penjaga berkepala tiga, merah tua dan emas
Penyihir|topi penyihir dengan mata menyala, biru tua dan ungu
Bajak Laut|tengkorak dengan ikat kepala, putih dan merah
Astronot|helm astronot memantulkan planet, putih dan biru
Meteor|meteor menghantam lingkaran, merah dan abu
Jangkar|jangkar bersayap, biru laut dan perak
Tornado|tornado bersudut tajam, abu dan toska
Kompas|kompas dengan jarum pedang, emas dan merah
Kilat Ganda|dua kilat saling bersilang, kuning dan hitam
Sabit|sabit besar di depan bulan, perak dan ungu
Inti Atom|inti menyala dengan tiga orbit, hijau limau dan biru tua''')
T=T2
GB=[('Tim Indonesia dan Filipina kelas atas',T1[:20]),('Tim Malaysia, Kamboja, Myanmar, Thailand',None),('Tim kelas atas negara lain',None),('Tim Indonesia dan Filipina kelas dua',T2[:20]),('Tim kelas dua Asia Tenggara dan Arab',T2[20:40]),('Tim kelas dua Mesir sampai Rusia',T2[40:60]),('Tim kelas dua Amerika, Brasil, Tiongkok, dan 10 cadangan',T2[60:]+C0),('Tim kampung lawan turnamen lokal',KP),('Pilihan logo saat mulai permainan baru',AW),('Cadangan AI bagian 1',C1),('Cadangan AI bagian 2',C2)]
_mm=['Blaze Eagles','Golden Comet','Savage Boars','Arcade Crown']
_r=T1[20:];GB[1]=(GB[1][0],_r[:16]+[x for x in _r if x[0] in _mm]);GB[2]=(GB[2][0],[x for x in _r[16:] if x[0] not in _mm])
# logo yang gambarnya diganti lewat lembar pengganti 3x3, urutannya sama
GANTI=['Awal 7', 'Awal 8', 'Awal 13', 'Awal 17', 'Awal 20', 'Cerberus', 'Davao Titans', 'Arcade Crown', 'Xian Terracotta']
