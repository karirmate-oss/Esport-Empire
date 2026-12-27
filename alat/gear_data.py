"""Membuat game/data.js dari database gear milik pemilik game dan 100 sponsor. Gambar gear: game/aset/gear_<no 3 angka>.png (alat/potong_gear.py), game/s/<no>.webp untuk logo sponsor (otomatis dipakai kalau ada)."""
import json,os,re
HP='''Protonik A1|0|1.5|35|32|30
Crosstek Note 1|0|1.6|37|35|32
Everloop H1|0|1.8|40|38|35
Rovex C1|0|2|42|40|36
Valkyr Y1|0|2.2|43|41|38
Hexon H1|0|2.3|44|42|39
Protonik A2|0|2.5|47|45|42
Crosstek Note 2|0|2.7|49|47|44
Everloop H2 Pro|1|3|53|52|49
Rovex C2 Pro|1|3.3|55|54|50
Protonik A3|1|3.7|57|56|52
Crosstek X1|1|3.9|60|59|55
Everloop Strike|1|4.2|64|65|62
Protonik A4|1|4.7|62|61|56
Crosstek X2 Pro|1|5|70|70|65
Rovex Strike Lite|1|5.5|72|71|65
Crosstek Strike 1|2|6|76|75|68
Crosstek Strike 2 Pro|2|7|80|80|73
Rovex Strike|2|7.5|79|78|71
Monolith R1|2|8|81|80|74
Protonik Prime 1|2|9|83|82|73
Crosstek Vision Pro|2|9.5|84|83|75
Crystalis 1 Pro|2|10|85|86|72
Crystalis 2|2|11|87|87|75
Protonik Prime 2|3|12|91|90|81
Protonik Prime 2 Ultra|3|17|94|93|84
Crosstek Ultra|3|16|94|93|84
Monolith 2|3|13|93|93|86
Crystalis 2 Pro|3|15|92|93|79
Crystalis 2 Max|3|18|94|94|81
Crystalis 3|3|14|94|94|83
Crystalis 3 Pro|3|19|97|97|89
Crystalis 3 Max|3|22|98|98|90
Scarlex Strike 1|4|14|92|95|95
Magmax Strike 1|4|13|91|94|96
Magmax Strike 2|4|16|95|97|97
Scarlex Strike 2|4|17|95|97|96
Scarlex Strike 2 Pro|4|20|97|98|98
Magmax Strike 3|4|21|98|99|99
Magmax Strike 3S|4|24|99|99|99'''
L='''hs|Basic Wired Earphone|0|.1|1
hs|Nomad Gaming Earphone|0|.175|2
hs|Phantomix One|1|.3|3
hs|Boomcore 50|1|.4|4
hs|Clickstorm Earphone|2|.75|5
hs|Fangtech Earphone|2|1.2|6
hs|Zapcore Earbuds|3|1.5|7
hs|Crosshair Earphone|3|1.7|8
hs|Sonarix Earbuds|4|3|9
hs|Hushline Earbuds|4|4|10
cl|Mini Cooling Fan|0|.1|2
cl|Frostpad Cooler|0|.18|3
cl|Airfin Cooler|1|.35|5
cl|Hammerfin Cooler|1|.45|6
cl|Magmax Cooler|2|.7|8
cl|Scarlex Cooler|2|1.2|10
cl|Hammerfin Magnetic Pro|3|1.5|12
cl|Magmax Cooler Elite|4|2|15
kr|Kursi Plastik|0|.1|1
kr|Kursi Kantor Basic|0|.5|2
kr|Gaming Chair Basic|1|.9|4
kr|Phantomix Gaming Chair|1|1.8|6
kr|Fangtech Gaming Chair|2|5|8
kr|Thronex Gaming Chair|3|7.5|10
kr|Posturo Gaming|4|18|15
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
nt|Backup Internet 5G|3|2|Reliability 8'''
G=[]
for l in HP.split('\n'):n,r,h,a,b,c=l.split('|');G.append([len(G)+1,'hp',n,int(r),float(h),[int(a),int(b),int(c)]])
for l in L.split('\n'):
    s,n,r,h,v=l.split('|');j={'hs':'Komunikasi','cl':'Cooling','kr':'Comfort','mj':'Comfort','net':'Network'}.get(s)
    if not j:j,v=v.split()
    G.append([len(G)+1,s,n,int(r),float(h),int(v),j])
assert len(G)==79
# 100 sponsor milik pemilik game. no|nama|bidang|manfaat|syarat. Satu klub hanya boleh punya satu sponsor per bidang.
# u uang/pekan (jt), w bonus per menang resmi, g no gear untuk 5 pemain inti, d jenis:potongan harga gear, l logistik (stamina+moral per pekan), j bagian ongkos perjalanan,
# n paket internet gratis, f fans konten, s stok jersey, c bonus hadiah juara, r pemulihan. syarat: m benci kekalahan, k wajib konten, l wajib aktif ikut turnamen
T1='''1|CartRush|Ritel|u.3 l2|l
2|Respawn Mart|Ritel|u.25 l3|l
3|Clutch Coffee|Minuman|u.4|k
4|Duo Brew|Minuman|u.35 w.1|m
5|Chillcone|Minuman|u.25 f.08|k
6|Cheezy Buff|Makanan|u.2 l3|l
7|Ninja Bowl|Makanan|u.15 l4|l
8|Crit Noodle|Makanan|u.3 l2|k
9|Donut Loop|Camilan|u.25 l2|l
10|Mana Tea|Minuman|u.2 l2 w.15|l
11|Summit Wear|Apparel|u.15 j.35|l
12|EZ Wear|Apparel|u.2 s60|k
13|Combo Wear|Apparel|u.25 s40|k
14|Black Baron|Apparel|u.3 w.1|m
15|Crispy Boss|Makanan|u.35 l1|k
16|Turbo Rooster|Makanan|u.2 w.25|m
17|Windmill Bake|Camilan|u.2 l3|l
18|Cloud Bun|Camilan|u.3 f.05|k
19|Green Roast|Minuman|u.3 r2|l
20|Melon Boost|Minuman|u.35 f.05|k'''
T2='''21|Swirl Cell|Internet|n75 u.7|k
22|SkyDish Net|Internet|n74 u.9|k
23|Ping Zero|Internet|n74 u.7 w.4|m
24|Party Link|Internet|n73 u1.1|k
25|Hexfiber|Internet|n76 u.3|l
26|HomePing|Internet|n75 u.5 l2|l
27|LootDrop|Belanja|u.8 dhp:.1|k
28|StarBasket|Belanja|u.7 dhs:.25 f.08|k
29|GiftCart|Belanja|u.7 dkr:.2|l
30|Flypoint|Perjalanan|j.75 u.4|l
31|FastHelm|Transport|j.4 u.8|k
32|GoRoute|Transport|j.4 u.6 l3|l
33|LevelPay|Dompet digital|u1.1|k
34|TurtleSave|Dompet digital|u.8 w.5|m
35|QuickWallet|Dompet digital|u.9 f.08|k
36|Tower Bank|Bank|u1.3|m
37|Pillar Bank|Bank|u1 c.1|m
38|Horizon Bank|Bank|u.8 c.15|m
39|Turbine Fuel|Energi|j.5 u.8|l
40|Overcharge|Energi|u1 r2|l'''
T3='''41|Protonik|Gadget|g14 u1.2 dhp:.15|k
42|Crosstek|Gadget|g15 u1 dhp:.15|k
43|Hexon|Gadget|g6 u2 dhp:.1|k
44|Valkyr|Gadget|g5 u2.1 dhp:.1|k
45|Rovex|Gadget|g16 u.9 dhp:.15|k
46|Everloop|Gadget|g13 u1.2 dhp:.15|l
47|Scarlex|Komputer|g56 u1.6|m
48|Trivex|Komputer|u2.1 f.12|k
49|Deltron|Komputer|u1.9 r2|m
50|Clickstorm|Perlengkapan|g45 u1.7 dhs:.3|m
51|Fangtech|Perlengkapan|g46 u1.6 dkr:.3|m
52|Crosshair|Perlengkapan|g48 u1.3 dhs:.3|m
53|Zapcore|Perlengkapan|g47 u1.5 dhs:.3|m
54|Komodo Rage|Minuman|u1.8 w1.2 l3|m
55|Wild Charge|Minuman|u1.6 w1.5 l3|m
56|Hive Cola|Minuman|u2.6|k
57|Wave Soda|Minuman|u2.2 f.12|k
58|Lemon Burst|Minuman|u2 l4|l
59|Chick Champ|Makanan|u1.8 l5|k
60|Hotbowl|Makanan|u2 l4|k
61|Leafrun|Apparel|u1.6 s200|k
62|Swiftwing|Apparel|u1.8 s150|m
63|Nightcrow|Apparel|u1.5 s150 r3|m
64|Mazewear|Apparel|u2 s100|l
65|Jasmine Stitch|Apparel|u1.7 s120 f.1|k'''
T4='''66|Crystalis|Gadget|g31 u2 dhp:.2|k
67|Finderly|Teknologi|u3.4 f.2|k
68|Cloudwrench|Teknologi|u3.8|k
69|Corelith|Komputer|u3.2 w1|m
70|Arkon|Komputer|u2.6 w2.2|m
71|Pixelbloom|Komputer|u3.6 f.12|k
72|Tempest PC|Komputer|g57 u2.8|m
73|Orbit PC|Komputer|g57 u2.2 dkr:.35|m
74|Sawbyte|Perlengkapan|g62 u2.6 dkr:.35|m
75|Rampart|Perlengkapan|u3 dhs:.4|l
76|Sonarix|Perlengkapan|g49 u2.4|k
77|Rhombus Play|Game|u3.2 f.2|k
78|Palmcade|Game|u3 w1.5|m
79|Livecaster|Media|u2.4 f.4|k
80|Gunungan TV|Media|u2.6 f.35|k
81|Beatclip|Media|u2 f.5|k
82|Parrotalk|Media|u2.8 f.2 l2|k
83|Soundwing|Media|u3 f.12|l
84|Compass Cargo|Belanja|u3.2 dhp:.25|k
85|Reelscope|Media|u3 r4|l'''
T5='''86|Northstar Auto|Otomotif|u5.6 j1|m
87|Helmdrive|Otomotif|u5.2 j1 w3|m
88|Circuit Auto|Otomotif|u5.8 j.9|m
89|Revmeter|Otomotif|u5 j1 c.15|m
90|Scarlet Jet|Otomotif|u4.4 j1 w5|m
91|Anvil Motors|Otomotif|u4.8 j1 w4|m
92|Halo Motors|Otomotif|u5.4 j1 f.15|k
93|Sundial Watch|Jam tangan|u6 c.25|m
94|Hourglass Co|Jam tangan|u5.6 w4|m
95|Knotique|Fashion|u6 s300|k
96|Violet Lotus|Fashion|u5.6 s400|k
97|Silkmoth|Fashion|u5.8 s250 f.15|k
98|Black Cube|Fashion|u5.2 s300 f.25|k
99|Rapid Card|Keuangan|u6.4 c.2|m
100|Volare Pay|Keuangan|u6.8 c.12|m'''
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
open('game/data.js','w').write('// Dibuat oleh alat/gear_data.py. Jangan diubah langsung.\nconst DB={gear:['+',\n'.join(map(D,G))+'],\nspon:['+',\n'.join(map(D,SPONSOR))+'],\ngs:'+D(adir('s'))+'};\nif(typeof module!=="undefined")module.exports=DB;\n')
print(len(G),'gear',len(SPONSOR),'sponsor')
