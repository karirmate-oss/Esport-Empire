// Data hero, sifat pemain, dan perhitungan kekuatan tim. Dipakai draft, simulasi, dan layar analisis.
const Sys=(()=>{
const RL=["EXP","Jungle","Mid","Gold","Roam"];
// kelas: [pengali darah, pengali damage, jenis]
const CL={Tank:[1.3,.84],Fighter:[1.12,1],Assassin:[.94,1.14],Mage:[.92,1.12],Marksman:[.9,1.12],Support:[1.08,.9]};
const UL={burst:"Damage besar ke satu target",dash:"Mengejar dan menghabisi target yang sekarat",aoe:"Damage ke semua lawan di sekitar",stun:"Membuat lawan di sekitar tidak bisa bergerak",heal:"Memulihkan darah tim",shield:"Melindungi tim dari damage",rage:"Menaikkan damage diri sendiri",slow:"Melemahkan damage lawan di sekitar"};
// nama, kelas, damage (F fisik, M sihir), kurva (-1 kuat di awal, 1 kuat di akhir), ultimate, [skill 1, skill 2, ultimate], kuat lawan
const D=[
["Rhogar","Tank","F",-.2,"stun",["Cula Baja","Kulit Tebal","Seruduk Bumi"],["Marmok","Niagor","Ferrik"],0],
["Jettan","Fighter","F",-.5,"dash",["Lempar Peti","Sepatu Roket","Kirim Kilat"],["Sahram","Railan","Frostris"],0],
["Luxara","Fighter","M",0,"aoe",["Tusuk Sinar","Lentera Jaga","Cahaya Penuh"],["Rhogar","Sembara","Murkwyn"],0],
["Rhaevan","Fighter","F",.4,"rage",["Tombak Pusaka","Wibawa","Titah Raja"],["Gildan","Crystor","Misara"],0],
["Kaelan","Fighter","F",.1,"slow",["Sapuan Angin","Langkah Jauh","Seribu Langkah"],["Rhogar","Sahram","Rulessa"],0],
["Varnok","Fighter","M",-.3,"rage",["Gada Kembar","Topeng Kayu","Topeng Murka"],["Terrakon","Bastor","Sembara"],0],
["Gardaka","Assassin","F",-.4,"burst",["Pentung Kilat","Patroli","Ronda Malam"],["Avelis","Lyrisse","Brasson"],1],
["Locken","Fighter","F",.2,"shield",["Tebas Kunci","Gerbang","Gembok Rapat"],["Vespra","Orban","Cirra"],1],
["Vexin","Assassin","F",-.2,"dash",["Gigit","Menghilang","Senyum Terakhir"],["Gantara","Pyrella","Timbrak","Rulessa"],1],
["Veyra","Assassin","F",.3,"burst",["Jarum Menit","Putar Waktu","Detik Nol"],["Nairu","Avelis","Reagena","Moyan","Nyflora","Gustar","Sigella","Lyrafyr","Archivon","Astranea"],1],
["Ragawira","Assassin","M",0,"aoe",["Bilah Wayang","Bayangan","Pagelaran Terakhir"],["Borelia","Sablier","Nivaro"],1],
["Surania","Fighter","F",.4,"rage",["Cakram Fajar","Lompat Terik","Matahari Kembar"],["Ignarro","Gantara","Jagran"],1],
["Nalindra","Mage","M",-.3,"burst",["Duri","Sisik Pelindung","Duri Emas"],["Orlienne","Inkwren","Ferrik"],2],
["Nairu","Mage","M",.1,"slow",["Bola Air","Kabut","Samudra Awan"],["Bramor","Rodaq","Sulvok","Cinzara","Caprion","Crystor","Tenar","Miralyn"],2],
["Orvex","Mage","M",.2,"aoe",["Tembakan Lensa","Fokus","Mata Badai"],["Varnok","Orban","Traver"],2],
["Avelis","Mage","M",0,"stun",["Hempas Bulu","Terbang Rendah","Badai Bulu"],["Daxel","Frostris","Jinvar"],2],
["Vespern","Mage","M",.3,"aoe",["Tangan Bayangan","Lipatan","Tirai Merah"],["Nalindra","Orvex","Sablier","Facetia"],2],
["Auric","Mage","M",.9,"rage",["Koin Tajam","Bunga Harian","Jatuh Tempo"],["Surania","Daxel","Orlienne"],2],
["Ignarro","Marksman","F",-.2,"burst",["Peluru Api","Gas Pol","Knalpot Naga"],["Jettan","Rhaevan","Varnok","Swaran","Kernak","Golano","Voltian","Chordar","Inkwren","Lunetha"],3],
["Kessra","Marksman","F",.5,"rage",["Tembak Tempa","Gema","Lonceng Perang"],["Luxara","Kaelan","Niagor","Rhex","Relayn"],3],
["Gantara","Marksman","F",.8,"aoe",["Tembak Biji","Akar","Musim Panen"],["Bramor","Crystor","Revik"],3],
["Vespra","Marksman","F",.4,"slow",["Panah Madu","Kawanan","Sarang Madu"],["Axler","Golano","Medran"],3],
["Jagran","Marksman","M",0,"aoe",["Jagung Panas","Lompat Letup","Letupan Besar"],["Sahram","Nayara","Medran"],3],
["Pyrella","Marksman","M",.7,"stun",["Kembang Api","Percik","Malam Tahun Baru"],["Locken","Vantessa","Dashen","Acrielle"],3],
["Bramor","Tank","F",0,"stun",["Bola Besi","Uap Panas","Kuah Mendidih"],["Kaelan","Surania","Chordar"],4],
["Rodaq","Tank","F",-.2,"stun",["Roda Kiri","Dorong","Roda Api"],["Gardaka","Auremar","Saffira"],4],
["Sahram","Tank","F",.2,"shield",["Tebas Pasir","Perisai Surya","Oase Abadi"],["Voltian","Orlienne","Lunetha"],4],
["Terrakon","Tank","M",.1,"slow",["Hantam Batu","Retak","Gapura Runtuh"],["Niagor","Lunetha","Ferrik"],4],
["Embunia","Support","M",.3,"heal",["Serpihan Es","Embun","Es Abadi"],["Aromir","Gustar","Citrano"],4],
["Ravasha","Fighter","F",-.3,"stun",["Palu Pedas","Lompat Sambal","Ulekan Api"],["Ignarro","Jagran","Orban"],4],
["Sylvara","Tank","F",-.2,"stun",["Sulur Jerat","Perisai Kayu","Amukan Rimba"],["Traver","Ragatan","Scravik","Vandra","Jinvar"],4],
["Orban","Tank","M",0,"stun",["Pikul Dunia","Medan Berat","Runtuh Langit"],["Traver","Ferrik","Mayuryn"],4],
["Darekin","Fighter","F",.4,"rage",["Tebas Senja","Mata Angin","Badai Debu"],["Ignarro","Kessra","Cadensa","Murkwyn"],0],
["Sulvok","Tank","M",0,"slow",["Lempar Belerang","Kulit Kawah","Asap Pekat"],["Gardaka","Ragawira","Surania","Kessra","Farren","Axler","Vandra","Medran","Zephren","Ferrik","Mayuryn","Verdan","Cadensa","Misara","Nirmala","Giltara"],4],
["Gildan","Tank","F",-.1,"stun",["Hantam Keripik","Remah Tajam","Ledakan Renyah"],["Kernak","Golano","Sparka"],4],
["Cinzara","Tank","M",.2,"slow",["Gunting Layar","Pita Jerat","Potong Adegan"],["Panjiara","Zhenvar","Jinvar"],4],
["Caprion","Tank","F",.1,"slow",["Stempel Baja","Surat Kilat","Cap Terakhir"],["Rhogar","Panjiara","Orlienne","Nayara","Sundari","Nyxar","Sparka","Frostel","Lyrisse"],4],
["Crystor","Tank","M",.2,"heal",["Gada Permen","Lapis Gula","Manis Abadi"],["Vexin","Traver","Axler"],4],
["Tenar","Tank","F",.3,"shield",["Jarum Tembus","Jalin Benang","Selimut Perang"],["Sajiro","Swaran","Golano"],4],
["Brinegar","Tank","M",-.3,"dash",["Lempar Jangkar","Karang","Ombak Tabrak"],["Auremar","Inkwren","Verdan"],4],
["Miralyn","Tank","F",0,"shield",["Tebas Kilau","Tameng Cermin","Pantulan Pelangi"],["Ragawira","Ignarro","Vespra","Jagran","Traver","Ragatan","Scravik","Vandra","Jinvar","Vortan","Saffira","Cadensa","Misara","Murkwyn","Magmorn","Cirra"],4],
["Bastor","Tank","F",.1,"stun",["Palu Persegi","Dinding Labirin","Runtuh Benteng"],["Rhogar","Vexin","Veyra","Surania","Panjiara","Orlienne","Nayara","Sundari","Mayuryn","Glazren"],4],
["Railan","Tank","F",0,"stun",["Rel Baja","Peluit Uap","Lokomotif Cahaya"],["Ravasha","Auremar","Vortan"],4],
["Sembara","Tank","M",.3,"heal",["Pijat Keras","Minyak Hangat","Tangan Ajaib"],["Panjiara","Ragatan","Acrielle"],0],
["Daxel","Fighter","F",-.2,"burst",["Lempar Dadu","Taruhan","Angka Enam"],["Ignarro","Kessra","Gildan"],0],
["Frostris","Tank","F",.1,"shield",["Trisula Beku","Lapis Es","Danau Membatu"],["Rhaevan","Panjiara","Zhenvar"],0],
["Farren","Fighter","F",.2,"shield",["Kapak Darurat","Semprot Naga","Sirene"],["Pyrella","Sylvara","Gildan"],1],
["Neritha","Tank","F",.2,"heal",["Tusuk Karang","Perisai Tiram","Pusaran Mutiara"],["Varnok","Marmok","Jinvar"],0],
["Sajiro","Fighter","F",.3,"slow",["Hantam Wajan","Api Kompor","Tumis Besar"],["Kessra","Crystor","Timbrak"],0],
["Traver","Fighter","M",0,"slow",["Tanjakan","Lumpur Lengket","Lampu Sorot"],["Gantara","Railan","Magmorn"],0],
["Marmok","Fighter","F",.7,"burst",["Pahat Tajam","Pecah Marmer","Karya Agung"],["Sembara","Misara","Cirra"],0],
["Revik","Fighter","F",0,"aoe",["Gerigi","Asap Merah","Pemberontakan"],["Sulvok","Tenar","Bastor"],1],
["Axler","Fighter","F",.3,"rage",["Tebas Roda","Gas Tikungan","Garis Finis"],["Cinzara","Misara","Murkwyn"],1],
["Rangga","Fighter","F",.2,"rage",["Rantai Pasar","Gertak","Jagoan Terakhir"],["Terrakon","Sylvara","Sembara"],0],
["Swaran","Fighter","F",.6,"rage",["Nada Tajam","Gema Kembar","Lagu Perang"],["Rhogar","Orban","Gildan"],1],
["Kernak","Fighter","F",0,"stun",["Gada Biji","Cangkang Keras","Tumbang"],["Sylvara","Crystor","Bastor"],0],
["Golano","Fighter","F",-.1,"aoe",["Umpan Lambung","Giring","Tendangan Api"],["Rhogar","Cinzara","Cirra"],0],
["Panjiara","Fighter","F",.1,"stun",["Tusuk Panji","Kibar","Pantang Mundur"],["Kessra","Bramor","Cirra"],0],
["Voltian","Fighter","F",-.2,"burst",["Pukul Kilat","Elak","Tinju Petir"],["Bramor","Miralyn","Murkwyn"],1],
["Orlienne","Fighter","M",-.1,"dash",["Lempar Cincin","Putar Balik","Lingkar Cahaya"],["Railan","Rulessa","Magmorn"],0],
["Ragatan","Fighter","F",.5,"rage",["Sabet Rotan","Anyam Kuat","Sulur Menyala"],["Varnok","Bramor","Rodaq","Crystor","Tenar","Daxel","Frostris","Farren","Swaran","Kernak","Golano","Voltian","Prismelle","Fulgra","Brasson"],0],
["Nayara","Fighter","F",0,"aoe",["Kipas Kanan","Selendang","Tari Api"],["Terrakon","Tenar","Rulessa"],1],
["Sundari","Fighter","M",.1,"stun",["Kujang Kembar","Lompat Sunda","Tebas Gunung"],["Kessra","Sulvok","Rulessa"],1],
["Niagor","Fighter","F",0,"slow",["Pikulan","Obral","Peti Meledak"],["Ignarro","Caprion","Tenar"],0],
["Scravik","Fighter","F",.2,"shield",["Gada Kaleng","Tambal","Rongsok Berputar"],["Gardaka","Ragawira","Vortan","Verdan","Saffira"],1],
["Auremar","Fighter","F",.5,"rage",["Golok Tua","Auman","Singa Emas"],["Orban","Cinzara","Cadensa"],0],
["Rhex","Fighter","F",0,"rage",["Tinju Bara","Tahan Sakit","Bangkit Lagi"],["Gantara","Timbrak","Murkwyn"],0],
["Vandra","Fighter","F",0,"stun",["Martil Kiri","Martil Kanan","Gempa Ungu"],["Caprion","Cadensa","Timbrak"],0],
["Chordar","Fighter","M",.1,"aoe",["Petik Kapak","Nada Lincah","Konser Jalanan"],["Jagran","Railan","Neritha"],0],
["Inkwren","Fighter","M",-.1,"slow",["Goresan","Tinta Lekat","Bait Terakhir"],["Sahram","Terrakon","Frostris"],0],
["Relayn","Fighter","F",-.1,"dash",["Tombak Antena","Sinyal","Siaran Darurat"],["Vespra","Frostris","Cadensa"],1],
["Lunetha","Fighter","M",-.3,"burst",["Cambuk Perak","Ukir","Purnama"],["Pyrella","Brinegar","Magmorn"],0],
["Senjari","Fighter","F",.2,"aoe",["Sabit Jingga","Bayang Panjang","Matahari Tenggelam"],["Bramor","Sulvok","Neritha"],1],
["Medran","Fighter","F",.6,"heal",["Pedang Perak","Ramuan Hijau","Tabib Perang"],["Cinzara","Miralyn","Bastor"],0],
["Zephren","Fighter","F",.1,"dash",["Tebas Angin","Langkah Kabut","Tarian Pedang"],["Jagran","Sylvara","Brinegar"],1],
["Ferrik","Fighter","F",-.2,"aoe",["Lengan Magnet","Serpih Logam","Lepas Landas"],["Sylvara","Timbrak","Magmorn"],0],
["Zhenvar","Fighter","M",-.2,"burst",["Tombak Hitam","Tombak Putih","Dua Dunia"],["Gantara","Pyrella","Miralyn"],0],
["Jinvar","Fighter","F",.2,"dash",["Tusuk Giok","Sisik Naga","Kilat Hijau"],["Pyrella","Terrakon","Tenar"],1],
["Shizhan","Fighter","F",.2,"dash",["Kepala Singa","Petasan","Arak-arakan"],["Rodaq","Brinegar","Miralyn"],1],
["Vantessa","Assassin","F",0,"dash",["Baling Kiri","Tarikan Angin","Badai Kipas"],["Sigella","Lyrafyr","Astranea"],1],
["Dashen","Assassin","M",0,"burst",["Kiriman Ekspres","Rem Mendadak","Jejak Neon"],["Orvex","Aromir","Moyan"],1],
["Vortan","Assassin","F",.2,"dash",["Belati Licin","Gelembung","Bilas Habis"],["Vespern","Vespra","Jagran","Sulvok","Swaran","Kernak","Golano","Voltian","Vantessa","Misara","Magmorn","Cirra","Aromir","Gustar","Astranea","Citrano"],1],
["Nyxar","Assassin","F",-.3,"burst",["Kerambit Biru","Pantulan","Malam Sunyi"],["Auric","Gantara","Pyrella","Embunia","Timbrak","Rulessa","Borelia","Chaelin","Sigella","Lyrafyr","Archivon","Brasson","Lumessa","Equinar","Nivaro","Samudra"],1],
["Mayuryn","Assassin","F",0,"burst",["Bulu Merak","Kipas Ekor","Hujan Bulu"],["Reagena","Lumessa","Delvar"],1],
["Verdan","Assassin","M",-.1,"stun",["Palu Sidang","Timbangan","Vonis"],["Locken","Vexin","Veyra","Ravasha","Daxel","Frostris","Marmok","Revik","Rangga","Auremar","Senjari","Zhenvar","Shizhan","Dashen","Glazren","Acrielle"],1],
["Saffira","Assassin","F",.3,"rage",["Tebas Kunyit","Debu Pedas","Racikan Membara"],["Terrakon","Ravasha","Darekin","Sembara","Marmok","Axler","Rangga","Auremar","Senjari","Medran","Zephren","Ferrik","Zhenvar","Shizhan","Prismelle","Fulgra"],1],
["Glazren","Assassin","F",.2,"dash",["Bilah Kaca","Bias","Seribu Pantulan"],["Vespra","Prismelle","Lumessa"],1],
["Acrielle","Assassin","F",.4,"aoe",["Tongkat Lentera","Lompat Trapeze","Malam Sirkus"],["Orvex","Giltara","Equinar"],1],
["Sparka","Assassin","M",0,"burst",["Belati Listrik","Padam Lampu","Korsleting"],["Prismelle","Reagena","Lumessa"],1],
["Frostel","Assassin","F",.3,"burst",["Lonceng Tajam","Kereta Salju","Malam Putih"],["Vespern","Auric","Embunia","Borelia","Chaelin","Aromir","Citrano","Nirmala","Giltara","Equinar"],1],
["Lyrisse","Mage","M",-.2,"stun",["Senar Tajam","Nada Rendah","Simfoni Ungu"],["Sulvok","Daxel","Orlienne"],2],
["Cadensa","Marksman","F",-.2,"burst",["Dentum","Ganti Irama","Solo Drum"],["Sajiro","Rhex","Jinvar"],3],
["Timbrak","Marksman","F",.4,"stun",["Lempar Kapak","Tebang","Kayu Tumbang"],["Chordar","Inkwren","Relayn"],3],
["Rulessa","Marksman","F",.6,"burst",["Panah Penggaris","Kapur Kabut","Ujian Akhir"],["Surania","Marmok","Medran"],3],
["Misara","Marksman","F",.6,"rage",["Benang Mi","Kuah Panas","Porsi Jumbo"],["Voltian","Relayn","Senjari"],3],
["Murkwyn","Marksman","F",.5,"slow",["Asap Rawa","Jejak Lumut","Perburuan Malam"],["Scravik","Inkwren","Senjari"],3],
["Magmorn","Marksman","F",.5,"rage",["Panah Lava","Serpih Kaca","Letusan"],["Brinegar","Sundari","Scravik"],3],
["Cirra","Marksman","F",.3,"rage",["Batu Awan","Lompat Petir","Hujan Ketapel"],["Caprion","Rhex","Lunetha"],3],
["Borelia","Mage","M",.3,"stun",["Pita Utara","Tirai Cahaya","Langit Beku"],["Caprion","Relayn","Senjari"],2],
["Chaelin","Mage","M",.1,"aoe",["Uap Burung","Teko Melayang","Seduhan Panjang"],["Scravik","Senjari","Medran"],2],
["Aromir","Mage","M",-.1,"burst",["Botol Kristal","Kabut Emas","Aroma Maut"],["Jettan","Caprion","Axler"],2],
["Prismelle","Mage","M",0,"heal",["Bias Warna","Piramida","Cahaya Terpecah"],["Nalindra","Orvex","Sablier","Facetia"],2],
["Sablier","Mage","M",.2,"dash",["Butir Waktu","Balik Pasir","Jam Terakhir"],["Luxara","Ravasha","Chordar"],2],
["Reagena","Mage","M",0,"slow",["Tabung Ungu","Tabung Hijau","Reaksi Berantai"],["Ravasha","Sundari","Chordar"],2],
["Moyan","Mage","M",.1,"aoe",["Sapuan Tinta","Gerbang Lukis","Naga Hidup"],["Ravasha","Rhex","Zhenvar"],2],
["Nyflora","Mage","M",-.2,"slow",["Kelopak Tajam","Serbuk","Mekar Malam"],["Jettan","Revik","Kernak"],2],
["Gustar","Mage","M",.1,"slow",["Sedot Angin","Tekanan","Mesin Badai"],["Locken","Sajiro","Ragatan"],2],
["Sigella","Mage","M",.2,"stun",["Surat Bersegel","Panah Merah","Hujan Surat"],["Locken","Marmok","Revik"],2],
["Lyrafyr","Mage","M",.1,"slow",["Api Biru","Petikan","Nada Pembakar"],["Jettan","Rhaevan","Sahram","Sylvara","Orban","Gildan","Brinegar","Bastor","Railan","Sembara","Neritha","Sajiro","Chordar","Inkwren","Lunetha","Delvar"],2],
["Facetia","Mage","M",.2,"aoe",["Sinar Toska","Segitiga","Kristal Raksasa"],["Sajiro","Traver","Voltian"],2],
["Archivon","Mage","M",.1,"burst",["Kunci Cahaya","Segel Arsip","Halaman Terakhir"],["Nairu","Avelis","Reagena","Moyan","Nyflora"],2],
["Astranea","Mage","M",.3,"slow",["Benang Bintang","Tenun Langit","Rasi Agung"],["Brinegar","Farren","Panjiara"],2],
["Fulgra","Mage","M",.2,"aoe",["Setrum","Gulung Kabel","Badai Kuning"],["Relayn","Lunetha","Zephren"],2],
["Brasson","Mage","M",.1,"burst",["Nada Tinggi","Improvisasi","Solo Terompet"],["Jettan","Sundari","Zhenvar"],2],
["Citrano","Mage","M",.3,"aoe",["Percik Jeruk","Peras","Banjir Buah"],["Rodaq","Nayara","Auremar"],2],
["Lumessa","Support","M",.2,"shield",["Lentera","Perban","Penjaga Malam"],["Orvex","Reagena","Astranea"],4],
["Nirmala","Support","M",0,"stun",["Uap Jamu","Kendi","Ramuan Leluhur"],["Chaelin","Prismelle","Citrano"],4],
["Delvar","Support","M",0,"shield",["Lempar Tanah","Gali Lubang","Harta Karun"],["Luxara","Kaelan","Sahram","Gildan","Cinzara","Miralyn","Bastor","Railan","Neritha","Sajiro","Niagor","Rhex","Relayn","Nyxar","Sparka","Lyrisse"],4],
["Giltara","Support","M",.4,"heal",["Koin Pelindung","Timbang","Hujan Emas"],["Nalindra","Vespern","Borelia"],4],
["Equinar","Support","M",.2,"shield",["Daun Gugur","Musim Semi","Tahun Berganti"],["Ragawira","Orvex","Mayuryn"],4],
["Nivaro","Support","M",0,"stun",["Bola Es","Taburan","Badai Es Krim"],["Gardaka","Nairu","Reagena"],4],
["Samudra","Support","M",.1,"heal",["Tabuh Ombak","Irama Laut","Genderang Pasang"],["Vexin","Avelis","Verdan"],4]];
const SYN=[["Rhogar","Jagran"],["Luxara","Ragawira"],["Rhaevan","Embunia"],["Kaelan","Gardaka"],["Varnok","Rodaq"],["Locken","Nalindra"],["Vexin","Bramor"],["Veyra","Terrakon"],["Surania","Sahram"],["Nairu","Vespra"],["Avelis","Ignarro"],["Kessra","Ravasha"],["Bramor","Vespern"],["Rodaq","Jettan"],["Sahram","Auric"],["Terrakon","Pyrella"],["Embunia","Gantara"],["Ravasha","Orvex"],["Sylvara","Aromir"],["Orban","Farren"],["Darekin","Chaelin"],["Sulvok","Auremar"],["Gildan","Saffira"],["Cinzara","Sparka"],["Caprion","Traver"],["Crystor","Sundari"],["Tenar","Lyrisse"],["Brinegar","Rangga"],["Miralyn","Rulessa"],["Bastor","Rhex"],["Railan","Gustar"],["Sembara","Misara"],["Daxel","Equinar"],["Frostris","Voltian"],["Farren","Neritha"],["Neritha","Magmorn"],["Sajiro","Sigella"],["Traver","Delvar"],["Marmok","Sablier"],["Revik","Archivon"],["Axler","Nirmala"],["Rangga","Astranea"],["Swaran","Lyrafyr"],["Kernak","Lumessa"],["Golano","Fulgra"],["Panjiara","Citrano"],["Voltian","Brasson"],["Orlienne","Borelia"],["Ragatan","Moyan"],["Nayara","Nairu"],["Sundari","Facetia"],["Niagor","Nivaro"],["Scravik","Giltara"],["Auremar","Prismelle"],["Rhex","Railan"],["Vandra","Nalindra"],["Chordar","Nyflora"],["Inkwren","Samudra"],["Relayn","Orvex"],["Lunetha","Vespern"],["Senjari","Facetia"],["Medran","Sigella"],["Zephren","Reagena"],["Ferrik","Gustar"],["Zhenvar","Auric"],["Jinvar","Lyrafyr"],["Shizhan","Gildan"],["Vantessa","Frostris"],["Dashen","Sulvok"],["Vortan","Nirmala"],["Nyxar","Sylvara"],["Mayuryn","Samudra"],["Verdan","Cinzara"],["Saffira","Rhogar"],["Glazren","Delvar"],["Acrielle","Tenar"],["Sparka","Orban"],["Frostel","Brinegar"],["Lyrisse","Relayn"],["Cadensa","Lumessa"],["Timbrak","Miralyn"],["Rulessa","Giltara"],["Misara","Caprion"],["Murkwyn","Sulvok"],["Magmorn","Nivaro"],["Cirra","Sylvara"],["Borelia","Locken"],["Chaelin","Niagor"],["Aromir","Ragatan"],["Prismelle","Orlienne"],["Sablier","Ferrik"],["Reagena","Panjiara"],["Moyan","Lunetha"],["Nyflora","Medran"],["Gustar","Equinar"],["Sigella","Shizhan"],["Lyrafyr","Nayara"],["Facetia","Luxara"],["Archivon","Daxel"],["Astranea","Jettan"],["Fulgra","Sajiro"],["Brasson","Jinvar"],["Citrano","Scravik"],["Lumessa","Cadensa"],["Nirmala","Avelis"],["Delvar","Zephren"],["Giltara","Swaran"],["Equinar","Revik"],["Nivaro","Vantessa"],["Samudra","Murkwyn"]];
const BAL={"Rhogar":1.059,"Jettan":0.987,"Luxara":0.972,"Rhaevan":0.962,"Kaelan":1.047,"Varnok":1.056,"Gardaka":0.937,"Locken":1.085,"Vexin":0.913,"Veyra":1.003,"Ragawira":1.045,"Surania":1.005,"Nalindra":0.955,"Nairu":1.058,"Orvex":0.947,"Avelis":0.992,"Vespern":0.989,"Auric":0.951,"Ignarro":0.996,"Kessra":0.961,"Gantara":0.954,"Vespra":1.136,"Jagran":1.065,"Pyrella":1.027,"Bramor":0.957,"Rodaq":0.923,"Sahram":1.052,"Terrakon":1.037,"Embunia":1.042,"Ravasha":1.061,"Sylvara":1.015,"Orban":0.979,"Darekin":0.957,"Sulvok":1.022,"Gildan":0.944,"Cinzara":1.058,"Caprion":0.946,"Crystor":0.919,"Tenar":0.927,"Brinegar":0.956,"Miralyn":1.102,"Bastor":0.96,"Railan":0.938,"Sembara":0.976,"Daxel":0.988,"Frostris":1.005,"Farren":1.201,"Neritha":0.971,"Sajiro":1.074,"Traver":1.025,"Marmok":0.913,"Revik":1.037,"Axler":1.112,"Rangga":1.008,"Swaran":1.08,"Kernak":1.066,"Golano":0.97,"Panjiara":1.061,"Voltian":1.012,"Orlienne":0.974,"Ragatan":1.022,"Nayara":1.058,"Sundari":1.019,"Niagor":1.058,"Scravik":1.002,"Auremar":0.946,"Rhex":1.037,"Vandra":0.921,"Chordar":0.936,"Inkwren":1.053,"Relayn":1.038,"Lunetha":0.906,"Senjari":0.973,"Medran":1.033,"Zephren":0.996,"Ferrik":1.021,"Zhenvar":1.029,"Jinvar":0.971,"Shizhan":1.066,"Vantessa":0.898,"Dashen":0.951,"Vortan":0.905,"Nyxar":0.866,"Mayuryn":0.937,"Verdan":0.977,"Saffira":1.064,"Glazren":0.983,"Acrielle":1.013,"Sparka":0.937,"Frostel":0.991,"Lyrisse":0.969,"Cadensa":0.96,"Timbrak":1.001,"Rulessa":0.917,"Misara":0.948,"Murkwyn":1.119,"Magmorn":0.966,"Cirra":0.977,"Borelia":0.937,"Chaelin":1.024,"Aromir":0.922,"Prismelle":1.05,"Sablier":0.947,"Reagena":1.206,"Moyan":1.004,"Nyflora":1.062,"Gustar":1.041,"Sigella":1.035,"Lyrafyr":1.068,"Facetia":1.019,"Archivon":0.899,"Astranea":1.093,"Fulgra":0.996,"Brasson":0.912,"Citrano":0.978,"Lumessa":1.004,"Nirmala":0.987,"Delvar":1.053,"Giltara":1.024,"Equinar":1.089,"Nivaro":1.034,"Samudra":1.007};
const H={},HR=D.map(d=>d[0]);D.forEach((d,i)=>{H[d[0]]={n:d[0],kls:d[1],dm:d[2],cv:d[3],ult:d[4],sk:d[5],vs:d[6],role:d[7],weak:[]}});HR.forEach(a=>H[a].vs.forEach(b=>H[b].weak.push(a)));
const TR={clutch:["Clutch","Lebih kuat setelah menit 10"],agresif:["Agresif","Damage naik di awal, lebih mudah gugur"],tenang:["Tenang","Permainannya jarang naik turun"],kapten:["Kapten","Menambah kekompakan tim"],rajin:["Rajin","Hasil latihan lebih besar"]};
// usia: muda gugup sampai banyak bertanding, puncak 19-24, lalu menurun. belajar: kecepatan berkembang
const usia=a=>a>=29?.95:a>=28?.96:a>=27?.972:a>=26?.984:a>=25?.993:1,gugup=p=>Math.max(0,.04*(1-((p.xp??((p.age??20)-15)*12)+(p.mp||0))/55)),umur=p=>usia(p.age??21)*(1-gugup(p)),belajar=a=>a<=17?1.35:a<=20?1.15:a<=23?1:a<=25?.6:a<=27?.3:.12;
const ovr=p=>Math.round(p.mek*.3+p.mak*.25+p.lan*.2+p.tf*.25),ms=(p,h)=>p.ms?.[h]??(H[h]?.role===p.role?30:12),ln=Math.log;
const net=(a,bs)=>bs.reduce((n,b)=>n+(H[a].vs.includes(b)?1:0)-(H[b].vs.includes(a)?1:0),0),syn=hs=>SYN.filter(s=>hs.includes(s[0])&&hs.includes(s[1]));
const comp=hs=>{const k=hs.map(h=>H[h]),o=[];if(!k.some(h=>h.kls==="Tank"))o.push("Tidak ada tank");if(k.every(h=>h.dm==="F")||k.filter(h=>h.dm==="M").length>=5)o.push("Damage satu jenis");if(!k.some(h=>["stun","slow"].includes(h.ult)))o.push("Kurang pengunci lawan");return o};
const META={};// diisi app.js tiap musim: {hero: -0.09 sampai 0.09}
const JN=n=>(typeof Jurus!=="undefined"?Jurus:require("./jurus.js")).jenis(n);
// T: {pl, hs, off, chem, coach}
const side=(T,E)=>{const hs=T.hs,sy=syn(hs),cp=comp(hs),F={pemain:0,usia:0,kondisi:0,kuasa:0,counter:0,susunan:0,kompak:0,coach:0,taktik:0,meta:0,alat:0},kap=T.kap??(T.pl.some(p=>p.tr==="kapten")?6:0);
 const U=T.pl.map((p,i)=>{const h=H[hs[i]],o=ovr(p),f={pemain:ln(1+(o-52)*.015),usia:ln(umur(p)),kondisi:ln(.82+.18*p.sta/100)+ln(.97+.05*p.mor/100)+/* ketajaman: turun tiap pekan, naik lewat latihan */ln(.9+.14*(p.fr??72)/100)+(T.talk||0)+ln(1-.055*(p.tl||0)/100),kuasa:ln(.93+.12*ms(p,h.n)/100)+(T.off?.[i]?ln(.84):0),counter:E?Math.max(-.2,Math.min(.2,E.hs.reduce((n,x)=>n+(h.vs.includes(x)?.075:0)-(h.weak.includes(x)?.075:0),0))):0,susunan:sy.filter(s=>s.includes(h.n)).length*.03-cp.length*.03,kompak:ln(1+(Math.min(100,T.chem+kap)-50)*.0028),alat:ln(1+((T.alat??50)-50)*.002),coach:ln(1+((T.coach?.tak??40)-50)*.0022),taktik:T.str||0,meta:META[h.n]||0};let t=0;for(const k in f){F[k]+=f[k]/5;t+=f[k]}
  const c=CL[h.kls],b=BAL[h.n]||1;return{name:p.n,hero:h.n,sk:Math.exp(t*.8),hm:c[0]*b,dm:c[1]*b,cv:h.cv,ult:h.ult,un:h.sk[2],vs:h.vs,lan:1+(p.lan-o)*.008,tf:1+(p.tf-o)*.008,far:1+(p.mak-52)*.009,kon:p.kon,tr:p.tr,mk:p.mak,mek:p.mek,kls:h.kls,jd:h.dm,kd:JN(h.n),ko:Math.max(.05,Math.min(1,(T.chem+kap-25)/75))}});return{U,F,sy,cp}};
const W={f:7};
const sig=x=>1/(1+Math.exp(-x));
const evaluate=(A,B)=>{const a=side(A,B),b=side(B,A),c=A.hs.reduce((n,h)=>n+net(h,B.hs),0),L={};for(const k in a.F)L[k]=(a.F[k]-b.F[k])*W.f;const x=Object.values(L).reduce((n,v)=>n+v,0),p=sig(x),pts={};const d=Math.abs(x)>1e-6?(p-.5)/x:.25;for(const k in L)pts[k]=L[k]*d*100;return{a,b,p,x,pts,net:c}};
const NM={pemain:"Kemampuan pemain",usia:"Usia pemain",counter:"Counter hero",kuasa:"Penguasaan hero",susunan:"Susunan hero",kondisi:"Stamina dan mental",kompak:"Kekompakan",coach:"Taktik coach",taktik:"Strategi",meta:"Hero meta",alat:"Perlengkapan"};
// nilai hero untuk draft; coach yang bagus menilai lebih akurat
const value=(h,T,E,dr,R=Math.random)=>{const r=H[h].role,p=T.pl[r];return ms(p,h)/100*1.5+(META[h]||0)*12+net(h,E.hs)*.34+(syn([...T.hs,h]).length-syn(T.hs).length)*.35+(R()-.5)*(1-dr/100)*2.4};
// peluang saat match berjalan, dicocokkan dengan ribuan cuplikan simulasi (tes/peluang.js): selisih gold, turret, Lord yang sedang jalan, dan hero yang gugur
const live=(g,x0)=>{if(g.over>=0)return g.over?0:1;const u=Math.min(1,g.t/600),m=Math.max(0,Math.min(1,(g.t-600)/600)),G=[0,0],ld=s=>g.W.filter(w=>w.s===s&&w.lord).length,md=s=>g.H.filter(h=>h.s===s&&h.dead>3).length,bs=s=>{const t=g.T.find(t=>t.base&&t.s===s);return t?t.hp/t.max:1};g.H.forEach(h=>G[h.s]+=h.gold);return sig(x0*(1.1-0.55*Math.min(1,g.t/780))+(G[0]-G[1])/(G[0]+G[1])*2*(1.38*(1-u)+4.39*(u-m)+2.04*m)+(.1*(1-m)+.8*m)*(ld(0)-ld(1))+.29*m*(md(1)-md(0))+1.19*(bs(0)-bs(1)))};
return{META,belajar,umur,RL,H,HR,CL,UL,TR,SYN,NM,ovr,ms,net,syn,comp,side,evaluate,value,live,sig}})();
if(typeof module!=="undefined")module.exports=Sys;
