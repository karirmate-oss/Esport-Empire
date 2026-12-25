"""Foto semua halaman manajemen dan cek teks yang terpotong. pakai: layar_klub.py <folder> [lebar]"""
import sys,os,json
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
O=sys.argv[1];W=int(sys.argv[2]) if len(sys.argv)>2 else 895;os.makedirs(O,exist_ok=True);K='esports-empire-1'
POT='''()=>{const o=[];const M=document.getElementById('st').getBoundingClientRect();for(const x of document.querySelectorAll("#mg button,#mo button")){const r=x.getBoundingClientRect();if(r.width&&!x.closest(".mnx,.sc2,.gd,.cxa")){if(r.right>M.right+1||r.bottom>M.bottom+1)o.push("KELUAR "+x.textContent.slice(0,20));else{const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(e&&!x.contains(e)&&!e.closest("#mo"))o.push("TERTUTUP "+x.textContent.slice(0,20))}}}for(const x of document.querySelectorAll("#mg b,#mg small,#mg button,#mg h2,#mg .bxx,#mo>div")){const r=x.getBoundingClientRect();if(!r.width)continue;if(x.scrollWidth>x.clientWidth+2&&x.clientWidth&&getComputedStyle(x).display!=="inline")o.push(x.tagName+"."+x.className+":"+x.textContent.slice(0,28)+" "+x.scrollWidth+">"+x.clientWidth);if(x.matches(".bxx")&&x.scrollHeight>x.clientHeight+2&&getComputedStyle(x).overflowY==="hidden")o.push("TINGGI "+x.className+" "+x.scrollHeight+">"+x.clientHeight)}return[...new Set(o)].slice(0,8)}'''
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':W,'height':420});e=[];g.on('pageerror',lambda x:e.append(x.stack[:300]));g.goto('file://'+os.path.abspath('game/index.html'));g.wait_for_timeout(200)
    for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(q)
    def ubah(js):
        g.evaluate('([k,js])=>{const G=JSON.parse(localStorage[k]);new Function("G",js)(G);window.name="x";localStorage[k]=JSON.stringify(G)}',[K,js]);g.reload();g.wait_for_timeout(150);g.click('[data-a=cont]');g.wait_for_timeout(150)
    def s(n):g.wait_for_timeout(90);g.screenshot(path=f'{O}/{n}.png');t=g.evaluate(POT);print(n,t if t else 'ok')
    def tutup():
        while g.locator('#mo').count():g.click('#mo .go');g.wait_for_timeout(60)
    ubah('G.ow.tg={k:"lok",t:"x",h:1,u:1,d:1,m:1,ok:0};delete G.kj');s('a_home');g.click('.rl [data-v=menu]');s('a_menu')
    ubah('''delete G.kj;G.tier=1;G.rep=52;G.uang=140;G.fans=9000;G.poin=420;G.mus=3;G.wk=9;G.free=1;G.tro=[["Juara MDL",2,0],["Juara MICC",1,0],["Juara Warkop",1,1],["Juara Warkop",1,1],["Juara Kampus",1,1]];G.ht=[{m:2,w:12,n:"MDL Indonesia",id:"mdl",h:"Juara MDL",j:1,hd:60},{m:1,w:3,n:"Warkop Bang Jali Cup",id:"lok",h:"Runner-up Warkop",j:2,hd:.2}];G.hm=[{m:2,w:12,c:"MDL",o:G.rk[3].n,l:2,k:3,z:[4,2],b:"Final"},{m:1,w:2,c:"Warkop",o:"Kos Putra 12",l:1,k:2,z:[0,1],b:"Semifinal"}];G.kas=[["Sponsor Indomart",.3,9],["Gaji pemain",-1.2,9],["Tempat latihan",-.3,9]];G.fin={m:3,k:{"Hadiah turnamen":95,"Sponsor":24,"Tiket dan jersey":12,"Gaji":-31,"Fasilitas":-9,"Latihan":-7,"Perlengkapan":-14}};G.finL=G.fin;G.twr=[{id:"30",k:1,u:99},{id:"27",k:1.2,u:99},{id:"5",k:1,u:99}];G.pl.forEach(p=>{p.sta=52;p.fr=44})''')
    tutup();s('b_home');g.click('.rl [data-v=menu]');s('b_menu')
    for k in('panduan','trofi','riwayat','klub','pemilik','hero','taktik','fasilitas','gear','divisi','kas','sponsor','media'):
        g.click('.rl [data-v=menu]');g.click(f'[data-a=sub][data-v={k}]');s('m_'+k)
        if k=='riwayat':g.click('[data-a=rwt][data-v=m]');s('m_riwayat2');g.click('[data-a=klb] >> nth=0');s('m_profil');tutup()
        if k=='sponsor':g.click('[data-a=st1][data-v="4"]');s('m_sponsor4');g.click('[data-a=sponA]');s('m_sponsorA');g.click('[data-a=st1][data-v="0"]');g.click('[data-a=twt] >> nth=0');s('m_tawaran');g.click('#mo button >> nth=0')
    for k in('sf','tr','co','ak'):g.click('.rl [data-v=roster]');g.click(f'[data-a=sub][data-v={k}]');s('r_'+k)
    g.click('[data-a=sub][data-v=sf]');g.click('[data-a=stf]:not([disabled]) >> nth=0');s('r_sf2');tutup()
    g.click('.rl [data-v=roster]');g.click('[data-a=dt][data-v=s]');s('r_profil')
    # unggah gambar
    from PIL import Image
    Image.new('RGB',(900,600),(200,60,40)).save('/tmp/u.png')
    with g.expect_file_chooser() as f:g.click('[data-a=ugb]')
    f.value.set_files('/tmp/u.png');g.wait_for_timeout(400);s('r_foto')
    for k in('logo','jersey'):
        g.click('.rl [data-v=menu]');g.click('[data-a=sub][data-v=klub]')
        with g.expect_file_chooser() as f:g.click(f'[data-a=ugb][data-v={k}]')
        f.value.set_files('/mnt/user-data/uploads/ae1df9dc-image.webp' if k=='logo' else 'game/h/barat_kartu.webp');g.wait_for_timeout(600)
    s('m_klub2');print('kunci gambar',g.evaluate('()=>[Object.keys(JSON.parse(localStorage["esports-empire-gbr"])),localStorage["esports-empire-gbr"].length,localStorage["esports-empire-1"].length]'))
    for v in('r','d','k'):g.click('.rl [data-v=liga]');g.click(f'[data-a=lv][data-v={v}]');s('l_'+v)
    g.click('[data-a=lv][data-v=r]');g.click('tr[data-a=klb] >> nth=0');s('l_profil');g.click('#mo [data-incar] >> nth=0');tutup()
    print('negara di peringkat',g.evaluate('()=>{const n={};document.querySelectorAll(".rk1 tr .bdr").forEach(x=>{const k=x.getAttribute("aria-label");n[k]=(n[k]||0)+1});return n}'));print('error',e)
