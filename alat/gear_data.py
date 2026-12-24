"""Membuat game/data.js dari database gear milik pemilik game dan 100 sponsor. Gambar: game/g/<no>.webp untuk gear, game/s/<no>.webp untuk logo sponsor (otomatis dipakai kalau ada)."""
import json,os,re
HP='''Samsong Galaxy A06|0|1.5|35|32|30
Xiaome Redmi 14C|0|1.6|37|35|32
Infinex Hot 50|0|1.8|40|38|35
Realmee C67|0|2|42|40|36
VIVOX Y28|0|2.2|43|41|38
OPPX A60|0|2.3|44|42|39
Samsong Galaxy A16|0|2.5|47|45|42
Xiaome Redmi Note 13|0|2.7|49|47|44
Infinex Note 40 Pro|1|3|53|52|49
Realmee Narzo 70 Pro|1|3.3|55|54|50
Samsong Galaxy A35|1|3.7|57|56|52
Xiaome Poco X6|1|3.9|60|59|55
Infinex GT 20 Pro|1|4.2|64|65|62
Samsong Galaxy A55|1|4.7|62|61|56
Xiaome Poco X7 Pro|1|5|70|70|65
Realmee GT 6T|1|5.5|72|71|65
Xiaome Poco F6|2|6|76|75|68
Xiaome Poco F7 Pro|2|7|80|80|73
Realmee GT 6|2|7.5|79|78|71
OnePluss 12R|2|8|81|80|74
Samsong Galaxy S24|2|9|83|82|73
Xiaome 14T Pro|2|9.5|84|83|75
Appel iPhone 15 Pro|2|10|85|86|72
Appel iPhone 16|2|11|87|87|75
Samsong Galaxy S25|3|12|91|90|81
Samsong Galaxy S25 Ultra|3|17|94|93|84
Xiaome 15 Ultra|3|16|94|93|84
OnePluss 13|3|13|93|93|86
Appel iPhone 16 Pro|3|15|92|93|79
Appel iPhone 16 Pro Max|3|18|94|94|81
Appel iPhone 17|3|14|94|94|83
Appel iPhone 17 Pro|3|19|97|97|89
Appel iPhone 17 Pro Max|3|22|98|98|90
ASUZ ROG Phone 8 Pro|4|14|92|95|95
RedMajic 9 Pro|4|13|91|94|96
RedMajic 10 Pro|4|16|95|97|97
ASUZ ROG Phone 9|4|17|95|97|96
ASUZ ROG Phone 9 Pro|4|20|97|98|98
RedMajic 11 Pro|4|21|98|99|99
RedMajic 11S Pro|4|24|99|99|99'''
L='''hs|Robot Basic Earphone|0|.1|1
hs|Vivan Gaming Earphone|0|.175|2
hs|Fantech Scar|1|.3|3
hs|JBL Quantum 50|1|.4|4
hs|Logiteck G333|2|.75|5
hs|Razzer Hammerhead|2|1.2|6
hs|HyperZ Cloud Earbuds|3|1.5|7
hs|SteelSeriez Tusq|3|1.7|8
hs|Soni INZONE Buds|4|3|9
hs|Bose QuietComfort|4|4|10
cl|Mini Cooling Fan|0|.1|2
cl|Memo CX07|0|.18|3
cl|Flydigi B5|1|.35|5
cl|BlackShark FunCooler|1|.45|6
cl|RedMajic Cooler 5|2|.7|8
cl|ASUZ AeroActive Cooler|2|1.2|10
cl|BlackShark Magnetic Pro|3|1.5|12
cl|RedMajic Cooler Elite|4|2|15
kr|Kursi Plastik|0|.1|1
kr|Kursi Kantor Basic|0|.5|2
kr|Gaming Chair Basic|1|.9|4
kr|Fantech Gaming Chair|1|1.8|6
kr|Razzer Iskur|2|5|8
kr|SecretLab Titan|3|7.5|10
kr|Herman Miller Gaming|4|18|15
mj|Meja Lipat|0|.25|1
mj|Meja Belajar|0|.5|2
mj|Meja Gaming Basic|1|1|4
mj|Meja Gaming Premium|2|3.5|6
mj|Meja Ergonomis|3|6|8
mj|Meja Gaming Custom Team|4|12|10
net|Wi-Fi Rumahan 30 Mbps|0|.3|2
net|Wi-Fi 50 Mbps|0|.4|3
net|Wi-Fi 100 Mbps|1|.6|5
net|Wi-Fi 300 Mbps|2|1|7
net|Wi-Fi 500 Mbps|3|1.5|9
net|Dedicated Internet 1 Gbps|4|5|12
nt|Router Gaming Premium|2|3|Network 5
nt|Backup Internet 5G|3|2|Reliability 8
st|Tripod Smartphone|0|.1|Content 1
st|Ring Light|0|.25|Content 2
st|Microphone USB|1|.6|Content 3
st|Webcam Full HD|1|.9|Content 4
st|Kamera Mirrorless|2|8|Content 7
st|Streaming PC|2|12|Content 8
st|Streaming Setup Pro|3|25|Content 12
st|Broadcast Studio Package|4|60|Content 18
dm|Kasur Basic|0|.7|Recovery 2
dm|Kasur Premium|2|4|Recovery 6
dm|AC Standard|1|3.5|Comfort 4
dm|AC Inverter Premium|2|7|Comfort 7
dm|Kulkas|1|3|Recovery 2
dm|Sofa Lounge|2|5|Morale 4
dm|Alat Fitness Basic|2|4|Recovery 5
dm|Recovery Equipment Set|3|15|Recovery 10'''
G=[]
for l in HP.split('\n'):n,r,h,a,b,c=l.split('|');G.append([len(G)+1,'hp',n,int(r),float(h),[int(a),int(b),int(c)]])
for l in L.split('\n'):
    s,n,r,h,v=l.split('|');j={'hs':'Komunikasi','cl':'Cooling','kr':'Comfort','mj':'Comfort','net':'Network'}.get(s)
    if not j:j,v=v.split()
    G.append([len(G)+1,s,n,int(r),float(h),int(v),j])
assert len(G)==95
R=[["lat","Training Room",15,"Latihan dan scrim"],["str","Strategy Room",25,"Draft dan analisis lawan"],["dor","Player Dormitory",20,"Istirahat dan pemulihan"],["fit","Fitness & Recovery Room",35,"Kebugaran pemain"],["kon","Streaming Studio",50,"Konten dan fans"],["man","Management Office",30,"Sponsor dan manajemen"]]
# 100 sponsor milik pemilik game. no|nama|bidang|manfaat|syarat. Satu klub hanya boleh punya satu sponsor per bidang.
# u uang/pekan (jt), w bonus per menang resmi, g no gear untuk 5 pemain inti, d jenis:potongan harga gear, l logistik (stamina+moral per pekan), j bagian ongkos perjalanan,
# n paket internet gratis, f fans konten, s stok jersey, c bonus hadiah juara, r pemulihan. syarat: m benci kekalahan, k wajib konten, l wajib aktif ikut turnamen
T1='''1|Indomart|Ritel|u.3 l2|l
2|Alfamartt|Ritel|u.25 l3|l
3|Kopi Kenanganmu|Minuman|u.4|k
4|Janji Raga|Minuman|u.35 w.1|m
5|Mixu|Minuman|u.25 f.08|k
6|Richeese Faktory|Makanan|u.2 l3|l
7|HokBento|Makanan|u.15 l4|l
8|Mie Gacuan|Makanan|u.3 l2|k
9|J.KO|Camilan|u.25 l2|l
10|Es Teh Nusantara|Minuman|u.2 l2 w.15|l
11|Eigher|Apparel|u.15 j.35|l
12|Erigoz|Apparel|u.2 s60|k
13|3Seconds|Apparel|u.25 s40|k
14|Bucheri|Apparel|u.3 w.1|m
15|CFCrispy|Makanan|u.35 l1|k
16|Roket Chicken|Makanan|u.2 w.25|m
17|Holand Bakery|Camilan|u.2 l3|l
18|Roti.OMG|Camilan|u.3 f.05|k
19|Fore Kopi|Minuman|u.3 r2|l
20|Haus Banget!|Minuman|u.35 f.05|k'''
T2='''21|Telkomcell|Internet|n75 u.7|k
22|Indosatt|Internet|n74 u.9|k
23|XL Axiora|Internet|n74 u.7 w.4|m
24|Smartfriend|Internet|n73 u1.1|k
25|Biznett|Internet|n76 u.3|l
26|IndiHouse|Internet|n75 u.5 l2|l
27|Tokopedi|Belanja|u.8 dhp:.1|k
28|Shopie|Belanja|u.7 dhs:.25 f.08|k
29|Bliblu|Belanja|u.7 dkr:.2|l
30|Travelo|Perjalanan|j.75 u.4|l
31|GoJekk|Transport|j.4 u.8|k
32|Grabb|Transport|j.4 u.6 l3|l
33|DANA+|Dompet digital|u1.1|k
34|OVVO|Dompet digital|u.8 w.5|m
35|GoPey|Dompet digital|u.9 f.08|k
36|Bank BCA+|Bank|u1.3|m
37|Bank BRII|Bank|u1 c.1|m
38|Bank Mandira|Bank|u.8 c.15|m
39|Pertamino|Energi|j.5 u.8|l
40|PLNX|Energi|u1 r2|l'''
T3='''41|Samsong|Gadget|g14 u1.2 dhp:.15|k
42|Xiaome|Gadget|g15 u1 dhp:.15|k
43|OPPX|Gadget|g6 u2 dhp:.1|k
44|VIVOX|Gadget|g5 u2.1 dhp:.1|k
45|Realmee|Gadget|g16 u.9 dhp:.15|k
46|Infinex|Gadget|g13 u1.2 dhp:.15|l
47|ASUZ|Komputer|g56 u1.6|m
48|Acerr|Komputer|u2.1 f.12|k
49|Lenova|Komputer|u1.9 r2|m
50|Logiteck|Perlengkapan|g45 u1.7 dhs:.3|m
51|Razzer|Perlengkapan|g46 u1.6 dkr:.3|m
52|SteelSeriez|Perlengkapan|g48 u1.3 dhs:.3|m
53|HyperZ|Perlengkapan|g47 u1.5 dhs:.3|m
54|Red BULLZ|Minuman|u1.8 w1.2 l3|m
55|Monster Energi|Minuman|u1.6 w1.5 l3|m
56|Koka-Kola|Minuman|u2.6|k
57|Pepsii|Minuman|u2.2 f.12|k
58|Spryte|Minuman|u2 l4|l
59|KFCrisp|Makanan|u1.8 l5|k
60|McDonals|Makanan|u2 l4|k
61|Adibas|Apparel|u1.6 s200|k
62|Niko|Apparel|u1.8 s150|m
63|Pumma|Apparel|u1.5 s150 r3|m
64|Uniklo|Apparel|u2 s100|l
65|H&N|Apparel|u1.7 s120 f.1|k'''
T4='''66|Appel|Gadget|g31 u2 dhp:.2|k
67|Goggle|Teknologi|u3.4 f.2|k
68|Macrosoft|Teknologi|u3.8|k
69|Intell|Komputer|u3.2 w1|m
70|AMX|Komputer|u2.6 w2.2|m
71|NVIDEA|Komputer|u3.6 f.12|k
72|MSX|Komputer|g57 u2.8|m
73|Alienwear|Komputer|g57 u2.2 dkr:.35|m
74|Corssair|Perlengkapan|g62 u2.6 dkr:.35|m
75|Kingstone|Perlengkapan|u3 dhs:.4|l
76|Soni|Perlengkapan|g49 u2.4|k
77|PlayStasion|Game|u3.2 f.2|k
78|Xboks|Game|u3 w1.5|m
79|Twich|Media|u2.4 f.4|k
80|YouTobe|Media|u2.6 f.35|k
81|TikTook|Media|u2 f.5|k
82|Diskord|Media|u2.8 f.2 l2|k
83|Spotifly|Media|u3 f.12|l
84|Amazone|Belanja|u3.2 dhp:.25|k
85|Netflicks|Media|u3 r4|l'''
T5='''86|Mercedez-Bens|Otomotif|u5.6 j1|m
87|BMV|Otomotif|u5.2 j1 w3|m
88|Audii|Otomotif|u5.8 j.9|m
89|Porshe|Otomotif|u5 j1 c.15|m
90|Ferrary|Otomotif|u4.4 j1 w5|m
91|Lamborgini|Otomotif|u4.8 j1 w4|m
92|Teslla|Otomotif|u5.4 j1 f.15|k
93|Rolexx|Jam tangan|u6 c.25|m
94|TAG Hauer|Jam tangan|u5.6 w4|m
95|Louis Vuiton|Fashion|u6 s300|k
96|Guci|Fashion|u5.6 s400|k
97|Pradda|Fashion|u5.8 s250 f.15|k
98|Balenciagga|Fashion|u5.2 s300 f.25|k
99|Masterkart|Keuangan|u6.4 c.2|m
100|Viza|Keuangan|u6.8 c.12|m'''
KY={'u':'uang','w':'mng','l':'log','j':'jln','n':'net','f':'fan','s':'jsy','c':'juara','r':'med'};WR=['#8a4b2a','#235e8a','#3b6b4a','#94313f','#5b45b0','#a5761f','#1f7a8c','#7a2f8f','#2b57b5','#b0452a','#2f7d4f','#6b3a5e']
SPONSOR=[]
for t,T in enumerate((T1,T2,T3,T4,T5),1):
    for l in T.split('\n'):
        no,n,k,m,sy=l.split('|');b={}
        for x in m.split():
            if x[0]=='g':b['gear']=[int(x[1:])]
            elif x[0]=='d':a,c=x[1:].split(':');b['dis']=[a,float(c)]
            else:b[KY[x[0]]]=float(x[1:]) if '.' in x else int(x[1:])
        assert int(no)==len(SPONSOR)+1;SPONSOR.append([no,n,t,k,WR[(int(no)*5)%12],b,sy])
assert len(SPONSOR)==100
adir=lambda d:sorted(f[:-5] for f in os.listdir('game/'+d) if f.endswith('.webp')) if os.path.isdir('game/'+d) else []
D=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
open('game/data.js','w').write('// Dibuat oleh alat/gear_data.py. Jangan diubah langsung.\nconst DB={gear:['+',\n'.join(map(D,G))+'],\nroom:'+D(R)+',\nspon:['+',\n'.join(map(D,SPONSOR))+'],\ngg:'+D([int(x) for x in adir('g')])+',gs:'+D(adir('s'))+'};\nif(typeof module!=="undefined")module.exports=DB;\n')
print(len(G),'gear',len(SPONSOR),'sponsor')
