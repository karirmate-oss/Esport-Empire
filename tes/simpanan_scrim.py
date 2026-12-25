# 0.1.39-0.1.41: membuka Scrim merusak daftar pelamar staf, Home dan Lanjutkan macet. pakai: python3 tes/simpanan_scrim.py [folder game versi lama]
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
import sys,os
K='esports-empire-1'
def main(b,d,simpan=None):
    e=[];g=b.new_page(viewport={'width':915,'height':411});g.set_default_timeout(1500);g.on('pageerror',lambda x:e.append(str(x)[:90]));g.goto('file://'+os.path.abspath(d+'/index.html'))
    if simpan:g.evaluate('([k,s])=>localStorage[k]=s',[K,simpan]);g.reload();g.click('[data-a=cont]')
    else:
        for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
    r=[]
    for q in('.rl [data-v=menu]','[data-a=sub][data-v=latihan]','[data-a=ltb][data-v=scr]','.rl [data-v=home]','.rl [data-v=roster]','[data-a=sub][data-v=sf]','.rl [data-v=home]'):
        try:
            if g.locator('#mo').count():g.locator('#mo button').last.click()
            g.click(q);g.wait_for_timeout(60)
        except Exception:r.append('GAGAL '+q)
    ok=g.locator('.rl [data-v=home][aria-current=page]').count() and g.locator('.srb').count();s=g.evaluate('k=>localStorage[k]',K);g.reload()
    try:g.click('[data-a=cont]');g.wait_for_timeout(100);l=g.locator('.rl').count()
    except Exception:l=0
    print(d,'| Home terbuka:',bool(ok),'| Lanjutkan jalan:',bool(l),'|',r,set(e));return s
with P() as p:
    b=p.chromium.launch();s=main(b,sys.argv[1])if len(sys.argv)>1 else None;main(b,'game')
    if s:main(b,'game',s)
