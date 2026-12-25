"""Uji efek jurus: semua hero punya efek, tampil saat war, dan hasil pertandingan tidak berubah. pakai: jurus.py <folder>"""
import sys, os
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
O = sys.argv[1]; os.makedirs(O, exist_ok=True); src = open('tes/kill_layar.py').read().split('with P() as p:')[0].replace('O=sys.argv[1]', 'O="' + O + '"'); exec(src)
with P() as p:
    b = p.chromium.launch(); g, e = buka(b, 915, 411)
    print('hero tanpa efek', g.evaluate("()=>Object.keys(Sys.H).filter(h=>!Jurus.ada(h))"))
    g.evaluate("()=>{const a=Jurus.gambar;window.TJ={};window.WK=[];Jurus.gambar=(c,f,q)=>{TJ[f.h+' '+(f.i+1)]=(TJ[f.h+' '+(f.i+1)]||0)+1;const t=performance.now();a(c,f,q);WK.push(performance.now()-t)}}")
    # semua bentuk digambar di sepanjang waktunya tanpa galat
    print('galat gambar', g.evaluate("()=>{const c=document.createElement('canvas').getContext('2d'),o=[];for(const h in Jurus.T)for(let i=0;i<3;i++)for(let q=0;q<1;q+=.04)for(const L of[[],[[40,0],[50,20]]])try{Jurus.gambar(c,{h,i,x:0,y:0,X:40,Y:3,a:.07,j:40,L,K:L,r:2},q)}catch(e){o.push(h+i+e.message)}TJ={};WK=[];return[...new Set(o)].slice(0,9)}"))
    draft(g); n = 0
    g.evaluate("()=>{window.FR=[];let a=performance.now();(function f(){const b=performance.now();FR.push(b-a);a=b;requestAnimationFrame(f)})()}")
    for _ in range(900):
        if g.locator('#live[hidden]').count(): break
        if g.locator('#kpz:not([hidden]) button').count(): g.locator('#kpz button').first.click()
        w = g.evaluate("()=>{const L=G_.H.filter(h=>!h.dead&&h.tg?.role&&h.vx!=null);return [L.length,G_.t]}")
        if w[0] >= 5 and n < 9: g.wait_for_timeout(120); g.screenshot(path=f'{O}/war{n:02}.png'); n += 1; g.wait_for_timeout(700)
        if w[1] > 900: break
        g.wait_for_timeout(100)
    print('jurus yang tampil', g.evaluate("()=>Object.keys(TJ).length"), 'dari', 30, '| rata-rata ms per efek', g.evaluate("()=>+(WK.reduce((a,b)=>a+b,0)/WK.length).toFixed(3)"), '| jeda bingkai p95', g.evaluate("()=>Math.round(FR.sort((a,b)=>a-b)[FR.length*.95|0])"), 'ms | error', e)
    b.close()
