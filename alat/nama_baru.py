"""Nama pengganti merek asli: nama lama|nama baru. Dipakai alat/pasang_nama.py (memasang ke game) dan NMB di game/app.js (mengganti nama di simpanan lama)."""
P=lambda t:[tuple(x.strip() for x in l.split('|')) for l in t.strip().split('\n')]
GAME=P('''PUBG Mobile|Royale Phone
Mobile Legends|Moba Phone''')
# nama panjang dulu, singkatan belakangan
TURNAMEN=P('''PUBG Mobile World Cup|KMWC
PUBG Mobile Global Open|KMGO
PUBG Mobile Global Championship|KMGC
IESF World Esports Championship|KESF
Esports Nations Cup|Esport K Cup
Kampus Chicken Night|Kampus Night Tour
Nations Cup|K Cup
SEA Games|Southeast Esport Fest
Asian Games|Asia Esport Fest
M-Series|K-Series
MICC|KICC
PMPL|KMPL
PMNC|KMNC
PMGO|KMGO
PMWC|KMWC
PMGC|KMGC
IESF|KESF
MPL|KML
MDL|KDL
MCT|KCT
MSC|KSC
MLBB|Moba
PUBG|Royale''')
SPONSOR=P('''Indomart|CartRush
Alfamartt|Respawn Mart
Kopi Kenanganmu|Clutch Coffee
Janji Raga|Duo Brew
Mixu|Chillcone
Richeese Faktory|Cheezy Buff
HokBento|Ninja Bowl
Mie Gacuan|Crit Noodle
J.KO|Donut Loop
Es Teh Nusantara|Mana Tea
Eigher|Summit Wear
Erigoz|EZ Wear
3Seconds|Combo Wear
Bucheri|Black Baron
CFCrispy|Crispy Boss
Roket Chicken|Turbo Rooster
Holand Bakery|Windmill Bake
Roti.OMG|Cloud Bun
Fore Kopi|Green Roast
Haus Banget!|Melon Boost
Telkomcell|Swirl Cell
Indosatt|SkyDish Net
XL Axiora|Ping Zero
Smartfriend|Party Link
Biznett|Hexfiber
IndiHouse|HomePing
Tokopedi|LootDrop
Shopie|StarBasket
Bliblu|GiftCart
Travelo|Flypoint
GoJekk|FastHelm
Grabb|GoRoute
DANA+|LevelPay
OVVO|TurtleSave
GoPey|QuickWallet
Bank BCA+|Tower Bank
Bank BRII|Pillar Bank
Bank Mandira|Horizon Bank
Pertamino|Turbine Fuel
PLNX|Overcharge
Samsong|Protonik
Xiaome|Crosstek
OPPX|Hexon
VIVOX|Valkyr
Realmee|Rovex
Infinex|Everloop
ASUZ|Scarlex
Acerr|Trivex
Lenova|Deltron
Logiteck|Clickstorm
Razzer|Fangtech
SteelSeriez|Crosshair
HyperZ|Zapcore
Red BULLZ|Komodo Rage
Monster Energi|Wild Charge
Koka-Kola|Hive Cola
Pepsii|Wave Soda
Spryte|Lemon Burst
KFCrisp|Chick Champ
McDonals|Hotbowl
Adibas|Leafrun
Niko|Swiftwing
Pumma|Nightcrow
Uniklo|Mazewear
H&N|Jasmine Stitch
Appel|Crystalis
Goggle|Finderly
Macrosoft|Cloudwrench
Intell|Corelith
AMX|Arkon
NVIDEA|Pixelbloom
MSX|Tempest PC
Alienwear|Orbit PC
Corssair|Sawbyte
Kingstone|Rampart
Soni|Sonarix
PlayStasion|Rhombus Play
Xboks|Palmcade
Twich|Livecaster
YouTobe|Gunungan TV
TikTook|Beatclip
Diskord|Parrotalk
Spotifly|Soundwing
Amazone|Compass Cargo
Netflicks|Reelscope
Mercedez-Bens|Northstar Auto
BMV|Helmdrive
Audii|Circuit Auto
Porshe|Revmeter
Ferrary|Scarlet Jet
Lamborgini|Anvil Motors
Teslla|Halo Motors
Rolexx|Sundial Watch
TAG Hauer|Hourglass Co
Louis Vuiton|Knotique
Guci|Violet Lotus
Pradda|Silkmoth
Balenciagga|Black Cube
Masterkart|Rapid Card
Viza|Volare Pay''')
GEAR=P('''Samsong Galaksi A06|Protonik A1
Xiaome Redmo 14C|Crosstek Note 1
Infinex Hot 50|Everloop H1
Realmee C67|Rovex C1
VIVOX Y28|Valkyr Y1
OPPX A60|Hexon H1
Samsong Galaksi A16|Protonik A2
Xiaome Redmo Note 13|Crosstek Note 2
Infinex Note 40 Pro|Everloop H2 Pro
Realmee Narzo 70 Pro|Rovex C2 Pro
Samsong Galaksi A35|Protonik A3
Xiaome Pocko X6|Crosstek X1
Infinex GT 20 Pro|Everloop Strike
Samsong Galaksi A55|Protonik A4
Xiaome Pocko X7 Pro|Crosstek X2 Pro
Realmee GT 6T|Rovex Strike Lite
Xiaome Pocko F6|Crosstek Strike 1
Xiaome Pocko F7 Pro|Crosstek Strike 2 Pro
Realmee GT 6|Rovex Strike
OnePluss 12R|Monolith R1
Samsong Galaksi S24|Protonik Prime 1
Xiaome 14T Pro|Crosstek Vision Pro
Appel iFon 15 Pro|Crystalis 1 Pro
Appel iFon 16|Crystalis 2
Samsong Galaksi S25|Protonik Prime 2
Samsong Galaksi S25 Ultra|Protonik Prime 2 Ultra
Xiaome 15 Ultra|Crosstek Ultra
OnePluss 13|Monolith 2
Appel iFon 16 Pro|Crystalis 2 Pro
Appel iFon 16 Pro Max|Crystalis 2 Max
Appel iFon 17|Crystalis 3
Appel iFon 17 Pro|Crystalis 3 Pro
Appel iFon 17 Pro Max|Crystalis 3 Max
ASUZ RAG Phone 8 Pro|Scarlex Strike 1
RedMajic 9 Pro|Magmax Strike 1
RedMajic 10 Pro|Magmax Strike 2
ASUZ RAG Phone 9|Scarlex Strike 2
ASUZ RAG Phone 9 Pro|Scarlex Strike 2 Pro
RedMajic 11 Pro|Magmax Strike 3
RedMajic 11S Pro|Magmax Strike 3S
Robot Basic Earphone|Basic Wired Earphone
Vivann Gaming Earphone|Nomad Gaming Earphone
Fantekz Scar|Phantomix One
JBX Kuantum 50|Boomcore 50
Logiteck G333|Clickstorm Earphone
Razzer Hammerhead|Fangtech Earphone
HyperZ Cloud Earbuds|Zapcore Earbuds
SteelSeriez Tusq|Crosshair Earphone
Soni INZONE Buds|Sonarix Earbuds
Bozz QuietKomfort|Hushline Earbuds
Memo CX07|Frostpad Cooler
Flydigo B5|Airfin Cooler
BlekShark FunCooler|Hammerfin Cooler
RedMajic Cooler 5|Magmax Cooler
ASUZ AeroActive Cooler|Scarlex Cooler
BlekShark Magnetic Pro|Hammerfin Magnetic Pro
RedMajic Cooler Elite|Magmax Cooler Elite
Fantekz Gaming Chair|Phantomix Gaming Chair
Razzer Iskur|Fangtech Gaming Chair
SekretLab Titan|Thronex Gaming Chair
Hermen Millar Gaming|Posturo Gaming''')
TIM=P('''Altar Egon|Pyre Esports
Bigen Vitamin|Volt Rush
Dewa Udin|Guntur Esports
Epos|Saga Prime
Gik Pam|Nerd Reign
Napi|Unchained
Onik|Obsidian Five
Roro Qon|Tidal Surge
Jyva|Aqua Genesis
Apel Baren|Crimson Core
Auro Pinoy|Dawnbreakers
Onik Pinoy|Black Eclipse
Omeg|Firestorm
Tim Palkon Pinoy|Starclaw
Tim Cair Pinoy|Hydro Punch
TeEnCe|Next Level
Tuwis Min|Sugar Rush
Al Kombo|Triple Strike
Bigen Upin|Twin Gears
Inpik|Thunder Tail
Roro Upin|Star Duelist
Sela Mer|Red Canyon
Tim Peles|Bluefire
Tim Rei|Lightblade
Tim Pamor|Keris Elite
Mata Ipil|Jungle Vision
Gala Lejen|Star Monarch
Gala Ponik|Cosmic Phoenix
Puro|Gatekeepers
Siyu Sun|Clutch Hour
Tim Peles Kamboja|White Bloom
Tim Revez|Comeback Kings
Pigor Apek|Iron Pulse
Abso Nol|Frostbite
Eper Taman|Green Haven
Ipil|Phantom Fox
King Dom|Royal Rook
Wisip|Silent Owl
Tim Palkon Gurun|Desert Wings
Titen Arab|Sand Colossus
Gikei|Master Key
Palkon Mian|Blaze Eagles
Yango Gala|Golden Comet
Bakon Tam|Savage Boars
King Gemer|Arcade Crown
Auro Turki|Magic Lantern
Tim Sipirit|Masked Ghosts
Pirtus|Steel Wing
Drim Mak|Midnight Cloud''')
