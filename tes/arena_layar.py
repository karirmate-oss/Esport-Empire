# foto match 2.5D di beberapa ukuran dan keadaan. pakai: python3 tes/arena_layar.py <folder>
import sys,os
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
O=sys.argv[1];os.makedirs(O,exist_ok=True);src=open('tes/kill_layar.py').read().split('with P() as p:')[0].replace('O=sys.argv[1]','O="'+O+'"');exec(src)
MAJU='''n=>{const g=G_;g.tanya=0;const W=()=>{const h=g.H.filter(h=>!h.dead&&h.tg?.role);return h.filter(x=>!x.s).length>2&&h.filter(x=>x.s).length>2};if(n==="awal")while(g.t<150)Sim.step(g,.1);else if(n[0]==="w"){for(let i=0;i<300&&n==="war2";i++)Sim.step(g,.1);while(!W()&&g.over<0)Sim.step(g,.1)}else if(n==="lord"){while(!g.W.some(w=>w.lord&&w.x!=null)&&g.over<0)Sim.step(g,.1);for(let i=0;i<60&&g.over<0;i++)Sim.step(g,.1)}else{while(g.over<0&&!g.T.some(t=>t.base&&t.hp<t.max*.3))Sim.step(g,.1)}}'''
with P() as p:
    b=p.chromium.launch();g,e=buka(b,915,411);draft(g)
    for n in('awal','war','war2','lord','basis'):
        g.evaluate(MAJU,n)
        for w,h in((915,411),(640,360)):
            g.set_viewport_size({'width':w,'height':h});g.wait_for_timeout(700 if n!='war' or w<700 else 1300);g.screenshot(path=f'{O}/ar_{n}_{w}.png')
        print(n,g.evaluate('()=>[G_.t|0,G_.over]'),g.evaluate('()=>[...document.querySelectorAll("#live b,#live small,#live strong,#live button")].filter(x=>x.offsetWidth&&x.scrollWidth>x.clientWidth+1).map(x=>x.textContent.slice(0,24)+" "+x.scrollWidth+">"+x.clientWidth)'))
    g.wait_for_timeout(6000);g.screenshot(path=f'{O}/ar_akhir.png');print('error',e)
