# foto adegan match Royale: jarah, tembak, knock, tolong, asap, ledakan, api, atap, sendirian. pakai: python3 tes/br_adegan.py <folder> [lebar tinggi]
from playwright.sync_api import sync_playwright as P
import sys,os
O=sys.argv[1];W,H=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (915,411)
JS='''k=>{const g=BrUI._g(),f=new Function("g","w","return "+k);for(let i=0;i<4000&&!g.over;i++){for(const w of g.W)for(const p of w.P){p.qx=p.x;p.qy=p.y}BR.step(g,.25);const w=g.W.find(w=>!w.pos&&w.st==="darat"&&f(g,w));if(w)return[w.i,g.t]}return null}'''
AD={"terbang":"g.ef.some(e=>e.j===\"lempar\"&&e.k===\"m\"&&g.t-e.t>.6&&e.w===w.i)","terbang2":"g.ef.some(e=>e.j===\"lempar\"&&e.k===\"f\"&&g.t-e.t>.6&&e.w===w.i)","mobil":"w.mb&&w.jl","sendiri":"w.P.filter(p=>p.st!==\"d\").length===1&&g.t-w.tb>6",'rumah':'w.md==="tahan"&&w.P.filter(p=>p.sp&&p.diam&&p.sp.j==="dalam").length>1','atap':'w.P.some(p=>p.st==="h"&&p.sp&&p.diam&&p.sp.j==="atap")&&g.t-w.tb<3','tembak':'g.t-w.tb<.5&&w.P.filter(p=>g.t-p.te<1).length>1','knock':'w.P.some(p=>p.st==="k"&&g.t-p.tk>1)','tolong':'w.P.some(p=>p.st==="k"&&p.dit&&p.rv>3)','asap':'g.ef.some(e=>e.j==="asap"&&e.w===w.i&&g.t-e.t>4&&Math.hypot(e.x-w.x,e.y-w.y)<22)','ledak':'g.ef.some(e=>e.j==="ledak"&&!e.bs&&g.t-e.t>.2&&g.t-e.t<.5&&Math.hypot(e.x-w.x,e.y-w.y)<30)','api':'g.ef.some(e=>e.j==="api"&&g.t-e.t>2&&Math.hypot(e.x-w.x,e.y-w.y)<30)','kilat':'g.ef.some(e=>e.j==="kilat"&&g.t-e.t>.2&&g.t-e.t<.5&&Math.hypot(e.x-w.x,e.y-w.y)<30)'}
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':W,'height':H});e=[];g.on('pageerror',lambda x:e.append((x.stack or str(x))[:400]));g.on('console',lambda m:e.append(m.text[:300])if m.type=='error'else 0);g.goto('file://'+os.path.abspath('game/index.html'))
    for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
    g.click('.pkl.cb');g.click('[data-a=pbc]');g.wait_for_timeout(300);g.screenshot(path=f'{O}/ad_{W}_0siap.png');g.click('[data-a=bmu]');g.wait_for_timeout(500);g.screenshot(path=f'{O}/ad_{W}_1pesawat.png');g.evaluate('()=>BrUI._jd(true)')
    for n,k in AD.items():
        r=g.evaluate(JS,k)
        for _ in range(4):
            if r:break
            g.click('#b_ak');g.click('[data-b=lagi]');g.click('[data-a=bmu]');g.evaluate('()=>BrUI._jd(true)');r=g.evaluate(JS,k)
        if not r:print(n,'tidak ditemukan');continue
        g.click(f'#b_ls [data-t="{r[0]}"]');g.evaluate('()=>BrUI._cam()');g.wait_for_timeout(700);g.screenshot(path=f'{O}/ad_{W}_{n}.png')
    g.click('#b_ak');g.wait_for_timeout(500);g.screenshot(path=f'{O}/ad_{W}_9hasil.png');print(W,'error',e[:3]);b.close()
