# instruksi tim, perintah pemain, hutan, dan kecepatan di layar match. pakai: python3 tes/instruksi_layar.py <folder>
import sys,os
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
O=sys.argv[1];os.makedirs(O,exist_ok=True);src=open('tes/kill_layar.py').read().split('with P() as p:')[0].replace('O=sys.argv[1]','O="'+O+'"');exec(src)
MELUBER='()=>[...document.querySelectorAll("#live b,#live small,#live button,#live em,#live span")].filter(x=>x.offsetWidth&&x.scrollWidth>x.clientWidth+1).map(x=>x.textContent.slice(0,22)+" "+x.scrollWidth+">"+x.clientWidth)'
with P() as p:
    b=p.chromium.launch()
    for W,H in((915,411),(640,360)):
        g,e=buka(b,W,H);draft(g);s=lambda n:g.screenshot(path=f'{O}/in_{W}_{n}.png')
        t0=g.evaluate('()=>[G_.t,performance.now()]');g.wait_for_timeout(12000);t1=g.evaluate('()=>[G_.t,performance.now()]');print(W,'detik game per detik nyata, awal',round((t1[0]-t0[0])/(t1[1]-t0[1])*1000,2),'level',g.evaluate('()=>G_.H.map(h=>h.lv).join("")'))
        g.evaluate('()=>{const g=G_;g.tanya=0;while(!g.J.flat().some(c=>c.hp>0&&c.hp<c.max*.5&&c.i===0&&c.s===0)&&g.t<200)Sim.step(g,.1);g.tanya=1}');g.wait_for_timeout(700);s('hutan');
        for i in range(60):
            if g.evaluate('()=>G_.mk.length>0&&G_.t-G_.mk.at(-1).t<.9'):break
            g.wait_for_timeout(80)
        g.wait_for_timeout(180);s('mati1');g.wait_for_timeout(420);s('mati2')
        g.evaluate('()=>{const g=G_;g.tanya=0;while(g.t<330)Sim.step(g,.1);g.mo=[null,null];g.mn=[1e9,1e9];g.tanya=1}');g.wait_for_timeout(300);g.click('.kbt');g.wait_for_timeout(250);s('baki');print(W,'meluber baki',g.evaluate(MELUBER))
        g.click('[data-ki=kumpul]');g.wait_for_timeout(500);s('kumpul');print(g.inner_text('.kbt'),g.evaluate('()=>[G_.od[0].k,G_.od[0].oleh]'))
        for i in(0,1,4):
            g.click(f'.plr[data-i="{i}"]');g.wait_for_timeout(500);print(i,g.evaluate(MELUBER),g.locator('#pdt').inner_text().replace('\n',' | '));g.locator('#pdt [data-sr]').nth(1).click();g.wait_for_timeout(400);s(f'pemain{i}');g.click('#pdt [data-tp]')
        g.evaluate('()=>{const g=G_;while(g.od[0])Sim.step(g,.1)}');g.wait_for_timeout(500);s('hasil');print('hasil',g.inner_text('#kpr'));print('error',e);g.close()
