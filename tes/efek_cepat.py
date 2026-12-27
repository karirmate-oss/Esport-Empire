"""Efek skill dan tulisan role di match ML pada 1x dan 4x. pakai: python3 tes/efek_cepat.py <folder>"""
import sys,os
O=sys.argv[1];os.makedirs(O,exist_ok=True);src=open('tes/kill_layar.py').read().split('with P() as p:')[0].replace('O=sys.argv[1]','O="'+O+'"');exec(src)
with P() as p:
    b=p.chromium.launch()
    for W,H in((915,411),(640,360)):
        g,e=buka(b,W,H)
        g.evaluate("()=>{const a=Jurus.gambar;window.TJ=new Set;window.BF=0;window.MX=0;window.WK=[];Jurus.gambar=(c,f,q)=>{const n=performance.now();TJ.add(f.h+f.i);BF++;a(c,f,q);WK.push(performance.now()-n)};const r=requestAnimationFrame;window.FR=[];let l=performance.now();(function k(){const n=performance.now();FR.push(n-l);l=n;MX=Math.max(MX,BF);BF=0;r(k)})()}")
        draft(g);print(W,'role',g.evaluate("()=>[...document.querySelectorAll('#s0 .pln1 small')].map(x=>x.textContent).join()"))
        for v in('1','4'):
            g.evaluate("()=>{TJ.clear();MX=0;WK=[];FR=[]}");g.click(f'[data-s="{v}"]');n=0
            for _ in range(400 if v=='1' else 260):
                if g.locator('#kpz:not([hidden]) button').count():g.locator('#kpz button').first.click()
                if g.locator('#kin:not([hidden]) button').count():g.locator('#kin button').first.click()
                if g.locator('#live[hidden]').count():break
                if n<3 and g.evaluate("()=>G_.H.filter(h=>!h.dead&&h.tg?.role).length")>=5:g.wait_for_timeout(150);g.screenshot(path=f'{O}/{W}_{v}x_{n}.png');n+=1;g.wait_for_timeout(600)
                g.wait_for_timeout(100)
            print(W,v+'x',g.evaluate("()=>({jurus:[TJ.size,[...TJ].filter(x=>!x.endsWith('2')).length],bersamaan:MX,msEfek:+(WK.reduce((a,b)=>a+b,0)/WK.length).toFixed(3),p95:Math.round(FR.sort((a,b)=>a-b)[FR.length*.95|0]),t:Math.round(G_.t)})"),e[:2])
        g.close()
