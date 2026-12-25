"""Uji area sentuh, saran asisten, peringkat internasional, dan role di draft. pakai: sentuh.py <folder>"""
import sys,os
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
O=sys.argv[1];os.makedirs(O,exist_ok=True)
src=open('tes/kill_layar.py').read().split('with P() as p:')[0];exec(src)
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':915,'height':411});e=[];g.on('pageerror',lambda x:e.append(x.stack[:300]));g.goto('file://'+os.path.abspath('game/index.html'));g.wait_for_timeout(300)
    for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(q)
    g.wait_for_timeout(200)
    while g.locator('#mo').count():g.click('#mo .go')
    g.click('.srt >> nth=0');t=g.inner_text('#mo');print('saran lengkap:',t.replace('\n',' | '));g.click('#mo [data-i="0"]');print('tertutup',g.locator('#mo').count()==0)
    r=g.locator('[data-a=retri]').bounding_box();g.mouse.click(r['x']+r['width']/2,r['y']-6);g.wait_for_timeout(150);print('meleset 6px di atas Retri membuka dialog:',g.locator('#mo').count()==1);g.keyboard.press('Escape');g.wait_for_timeout(100)
    while g.locator('#mo').count():g.evaluate('()=>kembali()')
    g.mouse.click(3,408);print('tempat kosong tidak apa-apa:',g.locator('#mo').count()==0)
    c=g.context.new_cdp_session(g);c.send('Emulation.setCPUThrottlingRate',{'rate':6});g.click('.rl [data-v=liga]');L=[]
    for _ in range(3):
        g.click('[data-a=lv][data-v=r]');g.wait_for_timeout(500)
        L.append(round(g.evaluate("()=>new Promise(s=>{const b=document.querySelectorAll('[data-a=lv]');const t=performance.now();b[b.length-1].click();requestAnimationFrame(()=>setTimeout(()=>s(performance.now()-t),0))})")))
        g.wait_for_timeout(900)
    print('buka peringkat internasional, HP lambat (ms):',L,'baris',g.locator('.rk1 tr').count()-1);g.screenshot(path=O+'/inter.png')
    g,e2=buka(b,915,411)
    n=0
    for _ in range(300):
        if n>=12:break
        n=g.evaluate("()=>document.querySelectorAll('.bx img,.bx svg,.pk .n').length&&[...document.querySelectorAll('.pk')].filter(x=>!x.querySelector('.gh')).length")
        if g.locator('#lk:not([disabled])').count():g.click('#lk')
        elif g.locator('button.hr.rec').count():g.click('button.hr.rec >> nth=0')
        R=g.evaluate("()=>['c0','c1'].map(c=>[...document.querySelectorAll('#'+c+' .pk p')].map(x=>x.innerText.split(/[ ,\\n]+/).pop()))")
        if any(len(set(x))!=5 for x in R):print('ROLE DOBEL',R);break
        if n>=5:break
        g.wait_for_timeout(300)
    print('role per tim',R,'hero terpilih',n);g.screenshot(path=O+'/draft.png');print('error',e,e2)
