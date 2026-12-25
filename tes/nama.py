"""Simpanan lama dengan nama hero lama harus pindah ke nama baru; nama pemain dan klub tidak tersentuh."""
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
import os
K='esports-empire-1'
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':806,'height':420});e=[];h=[];g.on('pageerror',lambda x:e.append(x.stack[:300]));g.on('requestfailed',lambda r:h.append(r.url))
    g.goto('file://'+os.path.abspath('game/index.html'))
    for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(q)
    g.evaluate(f'()=>{{const G=JSON.parse(localStorage["{K}"]);G.name="Raja";G.pl[0].n="Tamu";G.pl[0].ms={{Lampu:88,Paket:77,Raja:66,Jauh:55,Tamu:44}};G.lv={{a:["Lampu","Raja"]}};localStorage["{K}"]=JSON.stringify(G)}}')
    g.reload();g.click('[data-a=cont]');g.wait_for_timeout(100)
    g.evaluate('()=>0');g.click('.rl [data-v=home]')
    while g.locator('#mo').count():g.click('#mo .go')
    x=g.evaluate(f'()=>JSON.parse(localStorage["{K}"])');print(x['name'],x['pl'][0]['n'],{k:v for k,v in x['pl'][0]['ms'].items() if v in(88,77,66,55,44)},x['lv'])
    g.click('.rl [data-v=menu]');g.click('[data-a=sub][data-v=hero]');g.click('[data-a=hl][data-v="0"]')
    for n in('Lupa-Lupa','Pakito','Mistar','Jahit','Jamus'):g.click(f'[data-a=hx][data-v="{n}"] >> nth=0');g.wait_for_timeout(60)
    g.screenshot(path='/tmp/nama.png');print('gambar gagal',h,[i for i in g.evaluate('()=>[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)')],'error',e)
