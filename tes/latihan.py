"""Latihan, scrim, meta, menu, pilih negara. pakai: latihan.py <folder> [lebar tinggi]"""
import sys,os
O=sys.argv[1];os.makedirs(O,exist_ok=True);W,H=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (915,411)
src=open('tes/kill_layar.py').read().split('with P() as '+'p:')[0];exec(src);O=sys.argv[1]
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':W,'height':H},device_scale_factor=2);e=[];g.on('pageerror',lambda x:e.append(x.stack[:400]));g.goto(U);n=lambda k:(g.wait_for_timeout(300),g.screenshot(path=f'{O}/{k}.png'))
    J=lambda js:g.evaluate('([k,u])=>new Function("G",u)(JSON.parse(localStorage[k]))',[K,js])
    def po(k):
        g.wait_for_timeout(150);r=g.evaluate("()=>[...document.querySelectorAll('button,small,b,p,h2,em')].filter(x=>x.offsetParent&&x.children.length===0&&x.textContent.trim()&&(x.scrollWidth>x.clientWidth+2||x.scrollHeight>x.clientHeight+4)&&getComputedStyle(x).display!=='inline').map(x=>x.textContent.trim().slice(0,26)).slice(0,6)")
        if r:print('  kepotong',k,r)
    g.click('[data-a=new]');n('01baru');po('baru');g.click('[data-a=pilNg]');n('02negara');g.click('[data-a=setNg][data-v=BR]');n('03brasil');g.click('[data-a=rec]');n('04pemain')
    g.click('[data-a=fill]');g.click('[data-a=begin]');n('05home');po('home')
    print('negara',J('return G.ng'),'pemain',J('return G.pl.map(p=>p.n+" "+p.ng)'));print('tim per region (MPL,MDL,amatir):',J('const R={ID:0,PH:1,MY:2,SG:2,KH:3,TH:3,MM:3,SA:4,AE:4,EG:4,TR:4,RU:4,US:5,BR:5,CN:5},o=Array.from({length:6},()=>[0,0,0]);G.rk.forEach(t=>o[R[t.ng]][t.t-1]++);return o'),'simpanan',g.evaluate('k=>localStorage[k].length',K))
    g.click('.rl [data-v=menu]');n('06menu');po('menu')
    g.click('[data-a=sub][data-v=latihan]');n('07tim');po('tim');u0=J('return[G.uang,G.ses]');g.click('[data-a=train][data-v=str]');print('uang dan sesi sebelum/sesudah latihan',u0,J('return[G.uang,G.ses]'))
    g.click('[data-a=selT] >> nth=0');g.locator('[data-a=fok][data-v=met]').first.click();n('08individu');po('individu');print('fokus',J('return G.pl.map(p=>p.fo)'))
    g.click('[data-a=sub][data-v=lt]');g.click('[data-a=ltb][data-v=scr]');n('09scrim');A=g.locator('[data-a=ajak]:not([disabled])');jw=0
    for _ in range(7):
        A=g.locator('[data-a=ajak]:not([disabled])')
        if not A.count():break
        A.first.click();jw+=1
    n('10jawab');po('scrim');T=g.locator('[data-a=skrim]');print('diajak',jw,'mau',T.count(),g.locator('.lsr em').all_inner_texts())
    if T.count():
        T.first.click();g.wait_for_timeout(500);n('11draft');draft(g);g.wait_for_timeout(1500);n('12live');g.click('#sp [data-x]');g.wait_for_selector('#end:not([hidden])',timeout=20000);n('13hasil');g.click('#nx');g.wait_for_timeout(400);n('14selesai');print('hasil scrim:',g.inner_text('#mo').replace('\n',' | ')[:300]);g.locator('#mo button').last.click()
        print('sesi',J('return G.ses'),'kompetisi',J('return!!G.cup'),'riwayat',J('return G.hm.length'))
    g.click('.rl [data-v=menu]');g.click('[data-a=sub][data-v=meta]');n('15meta');po('meta');g.click('.rl [data-v=liga]');g.click('[data-a=lv][data-v=r]');n('16region');print('menu medsos hilang',g.locator('[data-v=media]').count()==0);print('error',e)
