// Data hero, sifat pemain, dan perhitungan kekuatan tim. Dipakai draft, simulasi, dan layar analisis.
const Sys=(()=>{
const RL=["EXP","Jungle","Mid","Gold","Roam"];
// kelas: [pengali darah, pengali damage, jenis]
const CL={Tank:[1.3,.84],Fighter:[1.12,1],Assassin:[.94,1.14],Mage:[.92,1.12],Marksman:[.9,1.12],Support:[1.08,.9]};
const UL={burst:"Damage besar ke satu target",dash:"Mengejar dan menghabisi target yang sekarat",aoe:"Damage ke semua lawan di sekitar",stun:"Membuat lawan di sekitar tidak bisa bergerak",heal:"Memulihkan darah tim",shield:"Melindungi tim dari damage",rage:"Menaikkan damage diri sendiri",slow:"Melemahkan damage lawan di sekitar"};
// nama, kelas, damage (F fisik, M sihir), kurva (-1 kuat di awal, 1 kuat di akhir), ultimate, [skill 1, skill 2, ultimate], kuat lawan
const D=[
["Badak","Tank","F",-.2,"stun",["Cula Baja","Kulit Tebal","Seruduk Bumi"],["Aldos","Jualan","Eksborg"],0],
["Pakito","Fighter","F",-.5,"dash",["Lempar Peti","Sepatu Roket","Kirim Kilat"],["Kurma","Tiga-ril","Esmer"],0],
["Lupa-Lupa","Fighter","M",0,"aoe",["Tusuk Sinar","Lentera Jaga","Cahaya Penuh"],["Badak","Uras","Moskof"],0],
["Mistar","Fighter","F",.4,"rage",["Tombak Pusaka","Wibawa","Titah Raja"],["Chiki","Gluko","Mya"],0],
["Jahit","Fighter","F",.1,"slow",["Sapuan Angin","Langkah Jauh","Seribu Langkah"],["Badak","Kurma","Lesli"],0],
["Jamus","Fighter","M",-.3,"rage",["Gada Kembar","Topeng Kayu","Topeng Murka"],["Gatot","Mino","Uras"],0],
["Hansip","Assassin","F",-.4,"burst",["Pentung Kilat","Patroli","Ronda Malam"],["Kagu","Selen","Jask"],1],
["Aman","Fighter","F",.2,"shield",["Tebas Kunci","Gerbang","Gembok Rapat"],["Melis","Atalas","Wanwan"],1],
["Gusi","Assassin","F",-.2,"dash",["Gigit","Menghilang","Senyum Terakhir"],["Granjer","Hanab","Brun","Lesli"],1],
["Nolen","Assassin","F",.3,"burst",["Jarum Menit","Putar Balik","Detik Nol"],["Lunak","Kagu","Kimia","Luoyi","Lili","Vaken","Valenti","Valira","Savier","Yven"],1],
["Joyo","Assassin","M",0,"aoe",["Bilah Wayang","Bayangan","Pagelaran Terakhir"],["Auro","Harit","Marsel"],1],
["Sunsun","Fighter","F",.4,"rage",["Cakram Fajar","Lompat Terik","Matahari Kembar"],["Brodi","Granjer","Popol"],1],
["Nanas","Mage","M",-.3,"burst",["Duri","Sisik Pelindung","Duri Emas"],["Cicin","Poveus","Eksborg"],2],
["Lunak","Mage","M",.1,"slow",["Bola Air","Kabut","Samudra Awan"],["Bakso","Gerobak","Belerik","Edit","Perangko","Gluko","Hilos","Lolit"],2],
["Sikelop","Mage","M",.2,"aoe",["Tembakan Lensa","Fokus","Mata Badai"],["Jamus","Atalas","Terios"],2],
["Kagu","Mage","M",0,"stun",["Hempas Bulu","Terbang Rendah","Badai Bulu"],["Arlot","Esmer","Yujong"],2],
["Gorden","Mage","M",.3,"aoe",["Tangan Bayangan","Lipatan","Tirai Merah"],["Nanas","Sikelop","Harit","Veksa"],2],
["Cicil","Mage","M",.9,"rage",["Koin Tajam","Bunga Harian","Jatuh Tempo"],["Sunsun","Arlot","Cicin"],2],
["Brodi","Marksman","F",-.2,"burst",["Peluru Api","Gas Pol","Knalpot Naga"],["Pakito","Mistar","Jamus","Aulos","Almond","Banez","Cowo","Sitar","Poveus","Silvi"],3],
["Klint","Marksman","F",.5,"rage",["Tembak Tempa","Gema","Lonceng Perang"],["Lupa-Lupa","Jahit","Jualan","Luka","Rojer"],3],
["Granjer","Marksman","F",.8,"aoe",["Tembak Biji","Akar","Musim Panen"],["Bakso","Gluko","Alpa"],3],
["Melis","Marksman","F",.4,"slow",["Panah Madu","Kawanan","Sarang Madu"],["Alukart","Banez","Sunat"],3],
["Popol","Marksman","M",0,"aoe",["Jagung Panas","Lompat Letup","Letupan Besar"],["Kurma","Preya","Sunat"],3],
["Hanab","Marksman","M",.7,"stun",["Kembang Api","Percik","Malam Tahun Baru"],["Aman","Fani","Harli","Lingling"],3],
["Bakso","Tank","F",0,"stun",["Bola Besi","Uap Panas","Kuah Mendidih"],["Jahit","Sunsun","Sitar"],4],
["Gerobak","Tank","F",-.2,"stun",["Roda Kiri","Dorong","Roda Api"],["Hansip","Leomor","Kari"],4],
["Kurma","Tank","F",.2,"shield",["Tebas Pasir","Perisai Surya","Oase Abadi"],["Cowo","Cicin","Silvi"],4],
["Gatot","Tank","M",.1,"slow",["Hantam Batu","Retak","Gapura Runtuh"],["Jualan","Silvi","Eksborg"],4],
["Esteh","Support","M",.3,"heal",["Serpihan Es","Embun","Es Abadi"],["Eudor","Vaken","Juxin"],4],
["Rujak","Fighter","F",-.3,"stun",["Palu Pedas","Lompat Sambal","Ulekan Api"],["Brodi","Popol","Atalas"],4],
["Akay","Tank","F",-.2,"stun",["Sulur Jerat","Perisai Kayu","Amukan Rimba"],["Terios","Dirot","Kaleng","Marti","Yujong"],4],
["Atalas","Tank","M",0,"stun",["Pikul Dunia","Medan Berat","Runtuh Langit"],["Terios","Eksborg","Hira"],4],
["Barat","Fighter","F",.4,"rage",["Tebas Senja","Mata Angin","Badai Debu"],["Brodi","Klint","Beatrik","Moskof"],0],
["Belerik","Tank","M",0,"slow",["Lempar Belerang","Kulit Kawah","Asap Pekat"],["Hansip","Joyo","Sunsun","Klint","Predrin","Alukart","Marti","Sunat","Suyup","Eksborg","Hira","Kadi","Beatrik","Mya","Karmila","Florin"],4],
["Chiki","Tank","F",-.1,"stun",["Hantam Keripik","Remah Tajam","Ledakan Renyah"],["Almond","Banez","Matil"],4],
["Edit","Tank","M",.2,"slow",["Gunting Layar","Pita Jerat","Potong Adegan"],["Bendera","Ying","Yujong"],4],
["Perangko","Tank","F",.1,"slow",["Stempel Baja","Surat Kilat","Cap Terakhir"],["Badak","Bendera","Cicin","Preya","Guin","Helkur","Matil","Natal","Selen"],4],
["Gluko","Tank","M",.2,"heal",["Gada Permen","Lapis Gula","Manis Abadi"],["Gusi","Terios","Alukart"],4],
["Hilos","Tank","F",.3,"shield",["Jarum Tembus","Jalin Benang","Selimut Perang"],["Masak","Aulos","Banez"],4],
["Jonsen","Tank","M",-.3,"dash",["Lempar Jangkar","Karang","Ombak Tabrak"],["Leomor","Poveus","Kadi"],4],
["Lolit","Tank","F",0,"shield",["Tebas Kilau","Tameng Cermin","Pantulan Pelangi"],["Joyo","Brodi","Melis","Popol","Terios","Dirot","Kaleng","Marti","Yujong","Busa","Kari","Beatrik","Mya","Moskof","Obsid","Wanwan"],4],
["Mino","Tank","F",.1,"stun",["Palu Persegi","Dinding Labirin","Runtuh Benteng"],["Badak","Gusi","Nolen","Sunsun","Bendera","Cicin","Preya","Guin","Hira","Lansel"],4],
["Tiga-ril","Tank","F",0,"stun",["Rel Baja","Peluit Uap","Lokomotif Cahaya"],["Rujak","Leomor","Busa"],4],
["Uras","Tank","M",.3,"heal",["Pijat Keras","Minyak Hangat","Tangan Ajaib"],["Bendera","Dirot","Lingling"],0],
["Arlot","Fighter","F",-.2,"burst",["Lempar Dadu","Taruhan","Angka Enam"],["Brodi","Klint","Chiki"],0],
["Esmer","Tank","F",.1,"shield",["Trisula Beku","Lapis Es","Danau Membatu"],["Mistar","Bendera","Ying"],0],
["Predrin","Fighter","F",.2,"shield",["Kapak Darurat","Semprot Naga","Sirene"],["Hanab","Akay","Chiki"],1],
["Hida","Tank","F",.2,"heal",["Tusuk Karang","Perisai Tiram","Pusaran Mutiara"],["Jamus","Aldos","Yujong"],0],
["Masak","Fighter","F",.3,"slow",["Hantam Wajan","Api Kompor","Tumis Besar"],["Klint","Gluko","Brun"],0],
["Terios","Fighter","M",0,"slow",["Tanjakan","Lumpur Lengket","Lampu Sorot"],["Granjer","Tiga-ril","Obsid"],0],
["Aldos","Fighter","F",.7,"burst",["Pahat Tajam","Pecah Marmer","Karya Agung"],["Uras","Mya","Wanwan"],0],
["Alpa","Fighter","F",0,"aoe",["Gerigi","Asap Merah","Pemberontakan"],["Belerik","Hilos","Mino"],1],
["Alukart","Fighter","F",.3,"rage",["Tebas Roda","Gas Tikungan","Garis Finis"],["Edit","Mya","Moskof"],1],
["Agus","Fighter","F",.2,"rage",["Rantai Pasar","Gertak","Jagoan Terakhir"],["Gatot","Akay","Uras"],0],
["Aulos","Fighter","F",.6,"rage",["Nada Tajam","Gema Kembar","Lagu Perang"],["Badak","Atalas","Chiki"],1],
["Almond","Fighter","F",0,"stun",["Gada Biji","Cangkang Keras","Tumbang"],["Akay","Gluko","Mino"],0],
["Banez","Fighter","F",-.1,"aoe",["Umpan Lambung","Giring","Tendangan Api"],["Badak","Edit","Wanwan"],0],
["Bendera","Fighter","F",.1,"stun",["Tusuk Panji","Kibar","Pantang Mundur"],["Klint","Bakso","Wanwan"],0],
["Cowo","Fighter","F",-.2,"burst",["Pukul Kilat","Elak","Tinju Petir"],["Bakso","Lolit","Moskof"],1],
["Cicin","Fighter","M",-.1,"dash",["Lempar Cincin","Putar Balik","Lingkar Cahaya"],["Tiga-ril","Lesli","Obsid"],0],
["Dirot","Fighter","F",.5,"rage",["Sabet Rotan","Anyam Kuat","Sulur Menyala"],["Jamus","Bakso","Gerobak","Gluko","Hilos","Arlot","Esmer","Predrin","Aulos","Almond","Banez","Cowo","Paramis","Zeti","Jask"],0],
["Preya","Fighter","F",0,"aoe",["Kipas Kanan","Selendang","Tari Api"],["Gatot","Hilos","Lesli"],1],
["Guin","Fighter","M",.1,"stun",["Kujang Kembar","Lompat Sunda","Tebas Gunung"],["Klint","Belerik","Lesli"],1],
["Jualan","Fighter","F",0,"slow",["Pikulan","Obral","Peti Meledak"],["Brodi","Perangko","Hilos"],0],
["Kaleng","Fighter","F",.2,"shield",["Gada Kaleng","Tambal","Rongsok Berputar"],["Hansip","Joyo","Busa","Kadi","Kari"],1],
["Leomor","Fighter","F",.5,"rage",["Golok Tua","Auman","Singa Emas"],["Atalas","Edit","Beatrik"],0],
["Luka","Fighter","F",0,"rage",["Tinju Bara","Tahan Sakit","Bangkit Lagi"],["Granjer","Brun","Moskof"],0],
["Marti","Fighter","F",0,"stun",["Martil Kiri","Martil Kanan","Gempa Ungu"],["Perangko","Beatrik","Brun"],0],
["Sitar","Fighter","M",.1,"aoe",["Petik Kapak","Nada Lincah","Konser Jalanan"],["Popol","Tiga-ril","Hida"],0],
["Poveus","Fighter","M",-.1,"slow",["Goresan","Tinta Lekat","Bait Terakhir"],["Kurma","Gatot","Esmer"],0],
["Rojer","Fighter","F",-.1,"dash",["Tombak Antena","Sinyal","Siaran Darurat"],["Melis","Esmer","Beatrik"],1],
["Silvi","Fighter","M",-.3,"burst",["Cambuk Perak","Ukir","Purnama"],["Hanab","Jonsen","Obsid"],0],
["Sore","Fighter","F",.2,"aoe",["Sabit Jingga","Bayang Panjang","Matahari Tenggelam"],["Bakso","Belerik","Hida"],1],
["Sunat","Fighter","F",.6,"heal",["Pedang Perak","Ramuan Hijau","Tabib Perang"],["Edit","Lolit","Mino"],0],
["Suyup","Fighter","F",.1,"dash",["Tebas Angin","Langkah Kabut","Tarian Pedang"],["Popol","Akay","Jonsen"],1],
["Eksborg","Fighter","F",-.2,"aoe",["Lengan Magnet","Serpih Logam","Lepas Landas"],["Akay","Brun","Obsid"],0],
["Ying","Fighter","M",-.2,"burst",["Tombak Hitam","Tombak Putih","Dua Dunia"],["Granjer","Hanab","Lolit"],0],
["Yujong","Fighter","F",.2,"dash",["Tusuk Giok","Sisik Naga","Kilat Hijau"],["Hanab","Gatot","Hilos"],1],
["Silong","Fighter","F",.2,"dash",["Kepala Singa","Petasan","Arak-arakan"],["Gerobak","Jonsen","Lolit"],1],
["Fani","Assassin","F",0,"dash",["Baling Kiri","Tarikan Angin","Badai Kipas"],["Valenti","Valira","Yven"],1],
["Harli","Assassin","M",0,"burst",["Kiriman Ekspres","Rem Mendadak","Jejak Neon"],["Sikelop","Eudor","Luoyi"],1],
["Busa","Assassin","F",.2,"dash",["Belati Licin","Gelembung","Bilas Habis"],["Gorden","Melis","Popol","Belerik","Aulos","Almond","Banez","Cowo","Fani","Mya","Obsid","Wanwan","Eudor","Vaken","Yven","Juxin"],1],
["Helkur","Assassin","F",-.3,"burst",["Kerambit Biru","Pantulan","Malam Sunyi"],["Cicil","Granjer","Hanab","Esteh","Brun","Lesli","Auro","Cange","Valenti","Valira","Savier","Jask","Anjel","Kalen","Marsel","Rapa"],1],
["Hira","Assassin","F",0,"burst",["Bulu Merak","Kipas Ekor","Hujan Bulu"],["Kimia","Anjel","Diggi"],1],
["Kadi","Assassin","M",-.1,"stun",["Palu Sidang","Timbangan","Vonis"],["Aman","Gusi","Nolen","Rujak","Arlot","Esmer","Aldos","Alpa","Agus","Leomor","Sore","Ying","Silong","Harli","Lansel","Lingling"],1],
["Kari","Assassin","F",.3,"rage",["Tebas Kunyit","Debu Pedas","Racikan Membara"],["Gatot","Rujak","Barat","Uras","Aldos","Alukart","Agus","Leomor","Sore","Sunat","Suyup","Eksborg","Ying","Silong","Paramis","Zeti"],1],
["Lansel","Assassin","F",.2,"dash",["Bilah Kaca","Bias","Seribu Pantulan"],["Melis","Paramis","Anjel"],1],
["Lingling","Assassin","F",.4,"aoe",["Tongkat Lentera","Lompat Trapeze","Malam Sirkus"],["Sikelop","Florin","Kalen"],1],
["Matil","Assassin","M",0,"burst",["Belati Listrik","Padam Lampu","Korsleting"],["Paramis","Kimia","Anjel"],1],
["Natal","Assassin","F",.3,"burst",["Lonceng Tajam","Kereta Salju","Malam Putih"],["Gorden","Cicil","Esteh","Auro","Cange","Eudor","Juxin","Karmila","Florin","Kalen"],1],
["Selen","Mage","M",-.2,"stun",["Senar Tajam","Nada Rendah","Simfoni Ungu"],["Belerik","Arlot","Cicin"],2],
["Beatrik","Marksman","F",-.2,"burst",["Dentum","Ganti Irama","Solo Drum"],["Masak","Luka","Yujong"],3],
["Brun","Marksman","F",.4,"stun",["Lempar Kapak","Tebang","Kayu Tumbang"],["Sitar","Poveus","Rojer"],3],
["Lesli","Marksman","F",.6,"burst",["Panah Penggaris","Kapur Kabut","Ujian Akhir"],["Sunsun","Aldos","Sunat"],3],
["Mya","Marksman","F",.6,"rage",["Benang Mi","Kuah Panas","Porsi Jumbo"],["Cowo","Rojer","Sore"],3],
["Moskof","Marksman","F",.5,"slow",["Asap Rawa","Jejak Lumut","Perburuan Malam"],["Kaleng","Poveus","Sore"],3],
["Obsid","Marksman","F",.5,"rage",["Panah Lava","Serpih Kaca","Letusan"],["Jonsen","Guin","Kaleng"],3],
["Wanwan","Marksman","F",.3,"rage",["Batu Awan","Lompat Petir","Hujan Ketapel"],["Perangko","Luka","Silvi"],3],
["Auro","Mage","M",.3,"stun",["Pita Utara","Tirai Cahaya","Langit Beku"],["Perangko","Rojer","Sore"],2],
["Cange","Mage","M",.1,"aoe",["Uap Burung","Teko Melayang","Seduhan Panjang"],["Kaleng","Sore","Sunat"],2],
["Eudor","Mage","M",-.1,"burst",["Botol Kristal","Kabut Emas","Aroma Maut"],["Pakito","Perangko","Alukart"],2],
["Paramis","Mage","M",0,"heal",["Bias Warna","Piramida","Cahaya Terpecah"],["Nanas","Sikelop","Harit","Veksa"],2],
["Harit","Mage","M",.2,"dash",["Butir Waktu","Balik Pasir","Jam Terakhir"],["Lupa-Lupa","Rujak","Sitar"],2],
["Kimia","Mage","M",0,"slow",["Tabung Ungu","Tabung Hijau","Reaksi Berantai"],["Rujak","Guin","Sitar"],2],
["Luoyi","Mage","M",.1,"aoe",["Sapuan Tinta","Gerbang Lukis","Naga Hidup"],["Rujak","Luka","Ying"],2],
["Lili","Mage","M",-.2,"slow",["Kelopak Tajam","Serbuk","Mekar Malam"],["Pakito","Alpa","Almond"],2],
["Vaken","Mage","M",.1,"slow",["Sedot Angin","Tekanan","Mesin Badai"],["Aman","Masak","Dirot"],2],
["Valenti","Mage","M",.2,"stun",["Surat Bersegel","Panah Merah","Hujan Surat"],["Aman","Aldos","Alpa"],2],
["Valira","Mage","M",.1,"slow",["Api Biru","Petikan","Nada Pembakar"],["Pakito","Mistar","Kurma","Akay","Atalas","Chiki","Jonsen","Mino","Tiga-ril","Uras","Hida","Masak","Sitar","Poveus","Silvi","Diggi"],2],
["Veksa","Mage","M",.2,"aoe",["Sinar Toska","Segitiga","Kristal Raksasa"],["Masak","Terios","Cowo"],2],
["Savier","Mage","M",.1,"burst",["Kunci Cahaya","Segel Arsip","Halaman Terakhir"],["Lunak","Kagu","Kimia","Luoyi","Lili"],2],
["Yven","Mage","M",.3,"slow",["Benang Bintang","Tenun Langit","Rasi Agung"],["Jonsen","Predrin","Bendera"],2],
["Zeti","Mage","M",.2,"aoe",["Setrum","Gulung Kabel","Badai Kuning"],["Rojer","Silvi","Suyup"],2],
["Jask","Mage","M",.1,"burst",["Nada Tinggi","Improvisasi","Solo Terompet"],["Pakito","Guin","Ying"],2],
["Juxin","Mage","M",.3,"aoe",["Percik Jeruk","Peras","Banjir Buah"],["Gerobak","Preya","Leomor"],2],
["Anjel","Support","M",.2,"shield",["Lentera","Perban","Penjaga Malam"],["Sikelop","Kimia","Yven"],4],
["Karmila","Support","M",0,"stun",["Uap Jamu","Kendi","Ramuan Leluhur"],["Cange","Paramis","Juxin"],4],
["Diggi","Support","M",0,"shield",["Lempar Tanah","Gali Lubang","Harta Karun"],["Lupa-Lupa","Jahit","Kurma","Chiki","Edit","Lolit","Mino","Tiga-ril","Hida","Masak","Jualan","Luka","Rojer","Helkur","Matil","Selen"],4],
["Florin","Support","M",.4,"heal",["Koin Pelindung","Timbang","Hujan Emas"],["Nanas","Gorden","Auro"],4],
["Kalen","Support","M",.2,"shield",["Daun Gugur","Musim Semi","Tahun Berganti"],["Joyo","Sikelop","Hira"],4],
["Marsel","Support","M",0,"stun",["Bola Es","Taburan","Badai Es Krim"],["Hansip","Lunak","Kimia"],4],
["Rapa","Support","M",.1,"heal",["Tabuh Ombak","Irama Laut","Genderang Pasang"],["Gusi","Kagu","Kadi"],4]];
const SYN=[["Badak","Popol"],["Lupa-Lupa","Joyo"],["Mistar","Esteh"],["Jahit","Hansip"],["Jamus","Gerobak"],["Aman","Nanas"],["Gusi","Bakso"],["Nolen","Gatot"],["Sunsun","Kurma"],["Lunak","Melis"],["Kagu","Brodi"],["Klint","Rujak"],["Bakso","Gorden"],["Gerobak","Pakito"],["Kurma","Cicil"],["Gatot","Hanab"],["Esteh","Granjer"],["Rujak","Sikelop"],["Akay","Eudor"],["Atalas","Predrin"],["Barat","Cange"],["Belerik","Leomor"],["Chiki","Kari"],["Edit","Matil"],["Perangko","Terios"],["Gluko","Guin"],["Hilos","Selen"],["Jonsen","Agus"],["Lolit","Lesli"],["Mino","Luka"],["Tiga-ril","Vaken"],["Uras","Mya"],["Arlot","Kalen"],["Esmer","Cowo"],["Predrin","Hida"],["Hida","Obsid"],["Masak","Valenti"],["Terios","Diggi"],["Aldos","Harit"],["Alpa","Savier"],["Alukart","Karmila"],["Agus","Yven"],["Aulos","Valira"],["Almond","Anjel"],["Banez","Zeti"],["Bendera","Juxin"],["Cowo","Jask"],["Cicin","Auro"],["Dirot","Luoyi"],["Preya","Lunak"],["Guin","Veksa"],["Jualan","Marsel"],["Kaleng","Florin"],["Leomor","Paramis"],["Luka","Tiga-ril"],["Marti","Nanas"],["Sitar","Lili"],["Poveus","Rapa"],["Rojer","Sikelop"],["Silvi","Gorden"],["Sore","Veksa"],["Sunat","Valenti"],["Suyup","Kimia"],["Eksborg","Vaken"],["Ying","Cicil"],["Yujong","Valira"],["Silong","Chiki"],["Fani","Esmer"],["Harli","Belerik"],["Busa","Karmila"],["Helkur","Akay"],["Hira","Rapa"],["Kadi","Edit"],["Kari","Badak"],["Lansel","Diggi"],["Lingling","Hilos"],["Matil","Atalas"],["Natal","Jonsen"],["Selen","Rojer"],["Beatrik","Anjel"],["Brun","Lolit"],["Lesli","Florin"],["Mya","Perangko"],["Moskof","Belerik"],["Obsid","Marsel"],["Wanwan","Akay"],["Auro","Aman"],["Cange","Jualan"],["Eudor","Dirot"],["Paramis","Cicin"],["Harit","Eksborg"],["Kimia","Bendera"],["Luoyi","Silvi"],["Lili","Sunat"],["Vaken","Kalen"],["Valenti","Silong"],["Valira","Preya"],["Veksa","Lupa-Lupa"],["Savier","Arlot"],["Yven","Pakito"],["Zeti","Masak"],["Jask","Yujong"],["Juxin","Kaleng"],["Anjel","Beatrik"],["Karmila","Kagu"],["Diggi","Suyup"],["Florin","Aulos"],["Kalen","Alpa"],["Marsel","Fani"],["Rapa","Moskof"]];
const BAL={"Badak":1.056,"Pakito":0.891,"Lupa-Lupa":0.998,"Mistar":1.037,"Jahit":1.03,"Jamus":1.07,"Hansip":1.004,"Aman":1.034,"Gusi":0.931,"Nolen":0.978,"Joyo":1.049,"Sunsun":1.089,"Nanas":0.969,"Lunak":1.047,"Sikelop":1.001,"Kagu":1.002,"Gorden":0.995,"Cicil":1.021,"Brodi":0.967,"Klint":1.047,"Granjer":0.963,"Melis":1.027,"Popol":1.014,"Hanab":0.957,"Bakso":0.99,"Gerobak":0.994,"Kurma":0.989,"Gatot":1.035,"Esteh":0.989,"Rujak":0.993,"Akay":0.994,"Atalas":0.99,"Barat":1.037,"Belerik":1.042,"Chiki":0.992,"Edit":1.029,"Perangko":1.035,"Gluko":0.961,"Hilos":0.983,"Jonsen":0.892,"Lolit":1.002,"Mino":0.984,"Tiga-ril":0.99,"Uras":1.014,"Arlot":0.952,"Esmer":1.058,"Predrin":1.034,"Hida":1.021,"Masak":1.017,"Terios":1.037,"Aldos":0.906,"Alpa":1.048,"Alukart":1.096,"Agus":1.05,"Aulos":1.075,"Almond":0.985,"Banez":1.0,"Bendera":0.979,"Cowo":0.999,"Cicin":0.884,"Dirot":1.03,"Preya":1.048,"Guin":1.028,"Jualan":1.037,"Kaleng":1.034,"Leomor":1.03,"Luka":1.064,"Marti":0.985,"Sitar":0.991,"Poveus":1.039,"Rojer":0.929,"Silvi":0.953,"Sore":1.035,"Sunat":0.932,"Suyup":0.921,"Eksborg":1.002,"Ying":0.952,"Yujong":0.915,"Silong":0.915,"Fani":0.928,"Harli":0.997,"Busa":0.916,"Helkur":1.002,"Hira":0.997,"Kadi":1.038,"Kari":1.097,"Lansel":0.916,"Lingling":1.022,"Matil":0.997,"Natal":0.978,"Selen":1.006,"Beatrik":0.967,"Brun":0.976,"Lesli":0.927,"Mya":1.04,"Moskof":1.02,"Obsid":1.047,"Wanwan":1.06,"Auro":0.983,"Cange":1.008,"Eudor":0.966,"Paramis":0.984,"Harit":0.886,"Kimia":1.054,"Luoyi":1.008,"Lili":1.058,"Vaken":1.047,"Valenti":0.989,"Valira":1.047,"Veksa":1.001,"Savier":0.958,"Yven":1.034,"Zeti":1.001,"Jask":0.958,"Juxin":0.995,"Anjel":1.026,"Karmila":1.026,"Diggi":1.039,"Florin":0.983,"Kalen":1.026,"Marsel":1.026,"Rapa":1.002};
const H={},HR=D.map(d=>d[0]);D.forEach((d,i)=>{H[d[0]]={n:d[0],kls:d[1],dm:d[2],cv:d[3],ult:d[4],sk:d[5],vs:d[6],role:d[7],weak:[]}});HR.forEach(a=>H[a].vs.forEach(b=>H[b].weak.push(a)));
const TR={clutch:["Clutch","Lebih kuat setelah menit 10"],agresif:["Agresif","Damage naik di awal, lebih mudah gugur"],tenang:["Tenang","Permainannya jarang naik turun"],kapten:["Kapten","Menambah kekompakan tim"],rajin:["Rajin","Hasil latihan lebih besar"]};
// usia: muda gugup sampai banyak bertanding, puncak 19-24, lalu menurun. belajar: kecepatan berkembang
const usia=a=>a>=29?.95:a>=28?.96:a>=27?.972:a>=26?.984:a>=25?.993:1,gugup=p=>Math.max(0,.04*(1-((p.xp??((p.age??20)-15)*12)+(p.mp||0))/55)),umur=p=>usia(p.age??21)*(1-gugup(p)),belajar=a=>a<=17?1.35:a<=20?1.15:a<=23?1:a<=25?.6:a<=27?.3:.12;
const ovr=p=>Math.round(p.mek*.3+p.mak*.25+p.lan*.2+p.tf*.25),ms=(p,h)=>p.ms?.[h]??(H[h]?.role===p.role?30:12),ln=Math.log;
const net=(a,bs)=>bs.reduce((n,b)=>n+(H[a].vs.includes(b)?1:0)-(H[b].vs.includes(a)?1:0),0),syn=hs=>SYN.filter(s=>hs.includes(s[0])&&hs.includes(s[1]));
const comp=hs=>{const k=hs.map(h=>H[h]),o=[];if(!k.some(h=>h.kls==="Tank"))o.push("Tidak ada tank");if(k.every(h=>h.dm==="F")||k.filter(h=>h.dm==="M").length>=5)o.push("Damage satu jenis");if(!k.some(h=>["stun","slow"].includes(h.ult)))o.push("Kurang pengunci lawan");return o};
const JN=n=>(typeof Jurus!=="undefined"?Jurus:require("./jurus.js")).jenis(n);
// T: {pl, hs, off, chem, coach}
const side=(T,E)=>{const hs=T.hs,sy=syn(hs),cp=comp(hs),F={pemain:0,usia:0,kondisi:0,kuasa:0,counter:0,susunan:0,kompak:0,coach:0,taktik:0},kap=T.kap??(T.pl.some(p=>p.tr==="kapten")?6:0);
 const U=T.pl.map((p,i)=>{const h=H[hs[i]],o=ovr(p),f={pemain:ln(1+(o-52)*.018),usia:ln(umur(p)),kondisi:ln(.82+.18*p.sta/100)+ln(.97+.05*p.mor/100)+/* ketajaman: turun tiap pekan, naik lewat latihan */ln(.9+.14*(p.fr??72)/100)+(T.talk||0)+ln(1-.055*(p.tl||0)/100),kuasa:ln(.93+.12*ms(p,h.n)/100)+(T.off?.[i]?ln(.84):0),counter:E?Math.max(-.2,Math.min(.2,E.hs.reduce((n,x)=>n+(h.vs.includes(x)?.075:0)-(h.weak.includes(x)?.075:0),0))):0,susunan:sy.filter(s=>s.includes(h.n)).length*.03-cp.length*.03,kompak:ln(1+(Math.min(100,T.chem+kap)-50)*.0014),coach:ln(1+((T.coach?.tak??40)-50)*.0014),taktik:T.str||0};let t=0;for(const k in f){F[k]+=f[k]/5;t+=f[k]}
  const c=CL[h.kls],b=BAL[h.n]||1;return{name:p.n,hero:h.n,sk:Math.exp(t),hm:c[0]*b,dm:c[1]*b,cv:h.cv,ult:h.ult,un:h.sk[2],vs:h.vs,lan:1+(p.lan-o)*.008,tf:1+(p.tf-o)*.008,far:1+(p.mak-52)*.006,kon:p.kon,tr:p.tr,mk:p.mak,mek:p.mek,kls:h.kls,jd:h.dm,kd:JN(h.n),ko:Math.max(.05,Math.min(1,(T.chem+kap-25)/75))}});return{U,F,sy,cp}};
const W={f:6.4};
const sig=x=>1/(1+Math.exp(-x));
const evaluate=(A,B)=>{const a=side(A,B),b=side(B,A),c=A.hs.reduce((n,h)=>n+net(h,B.hs),0),L={};for(const k in a.F)L[k]=(a.F[k]-b.F[k])*W.f;const x=Object.values(L).reduce((n,v)=>n+v,0),p=sig(x),pts={};const d=Math.abs(x)>1e-6?(p-.5)/x:.25;for(const k in L)pts[k]=L[k]*d*100;return{a,b,p,x,pts,net:c}};
const NM={pemain:"Kemampuan pemain",usia:"Usia pemain",counter:"Counter hero",kuasa:"Penguasaan hero",susunan:"Susunan hero",kondisi:"Stamina dan mental",kompak:"Kekompakan",coach:"Taktik coach",taktik:"Rencana main"};
// nilai hero untuk draft; coach yang bagus menilai lebih akurat
const value=(h,T,E,dr,R=Math.random)=>{const r=H[h].role,p=T.pl[r];return ms(p,h)/100*1.5+net(h,E.hs)*.34+(syn([...T.hs,h]).length-syn(T.hs).length)*.35+(R()-.5)*(1-dr/100)*2.4};
// peluang saat match berjalan, dicocokkan dengan ribuan cuplikan simulasi (tes/peluang.js): selisih gold, turret, Lord yang sedang jalan, dan hero yang gugur
const live=(g,x0)=>{if(g.over>=0)return g.over?0:1;const L=g.t>900,G=[0,0],tw=s=>g.T.filter(t=>t.s!==s&&t.down&&!t.base).length,ld=s=>g.W.filter(w=>w.s===s&&w.lord).length,md=s=>g.H.filter(h=>h.s===s&&h.dead>3).length;g.H.forEach(h=>G[h.s]+=h.gold);return sig(x0*(1-.5*Math.min(1,g.t/900))+(G[0]-G[1])/(G[0]+G[1])*2*Math.min(2,g.t/330)+.14*(tw(0)-tw(1))+(L?1.3:.4)*(ld(0)-ld(1))+(L?.25:.05)*(md(1)-md(0)))};
return{belajar,umur,RL,H,HR,CL,UL,TR,SYN,NM,ovr,ms,net,syn,comp,side,evaluate,value,live,sig}})();
if(typeof module!=="undefined")module.exports=Sys;
