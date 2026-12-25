"""Foto layar match pada beberapa ukuran, dan cek teks terpotong. pakai: layar_match.py <folder>"""
import sys,os
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
O=sys.argv[1];os.makedirs(O,exist_ok=True);src=open('tes/kill_layar.py').read().split('with P() as p:')[0].replace('O=sys.argv[1]','O="'+O+'"');exec(src)
with P() as p:
    b=p.chromium.launch();g,e=buka(b,895,420);draft(g)
    for n,t in(('awal',130),('lord',0)):
        g.evaluate('n=>{const g=G_;g.tanya=0;if(n==="awal")while(g.t<400&&g.over<0)Sim.step(g,.1);else{while(!g.W.some(w=>w.lord&&w.x!=null)&&g.over<0)Sim.step(g,.1);for(let i=0;i<60&&g.over<0;i++)Sim.step(g,.1)}}',n)
        g.wait_for_timeout(2600)
        for w,h in((895,420),(806,420)) if n=='awal' else((895,420),(960,420),(1024,768)):
            g.set_viewport_size({'width':w,'height':h});g.wait_for_timeout(500);g.screenshot(path=f'{O}/{n}_{w}.png')
            print(n,w,g.evaluate('()=>[...document.querySelectorAll("#live b,#live small,#live strong,#live button,.pms,.pmi")].filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.className+":"+x.textContent.slice(0,30)+" "+x.scrollWidth+">"+x.clientWidth)'))
    print('error',e)
