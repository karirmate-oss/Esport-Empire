"""Akhir match di layar: base genting, ledakan, layar menang/kalah, lalu hasil. pakai: akhir.py <folder> [lebar tinggi]"""
import sys,os
src=open('tes/kill_layar.py').read().split('with P() as '+'p:')[0];exec(src);O=sys.argv[1];os.makedirs(O,exist_ok=True);W,H=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (915,411)
# susun: tim s menyerang markas lawan bersama Lord
SIAP='''([s,hp])=>{const g=G_;g.tanya=0;while(g.t<600)Sim.step(g,.1);g.mo=[null,null];g.dk=[null,null];const o=1-s,B=Sim.BASE[o],f=s?-1:1;g.obj=null;g.nextObj=9999;g.T.forEach(t=>{if(t.s===o&&t.l===1){t.hp=0;t.down=1}});g.H.forEach(h=>{h.dead=h.s===o&&h.i>1?30:0;h.x=B[0]-f*(h.s===s?7+h.i:3);h.y=B[1]+f*(h.s===s?7-h.i:3);h.hp=h.max*(h.s===s?1:.4);h.vx=null});g.W=[{s,l:1,t:s?.06:.94,hp:9000,max:9000,lord:1}];const b=g.T.find(t=>t.base&&t.s===o);b.hp=b.max*hp}'''
with P() as p:
    b=p.chromium.launch()
    for s,hp,nama in((0,.5,'menang'),(1,.3,'kalah')):
        g,e=buka(b,W,H);draft(g);g.evaluate(SIAP,[s,hp]);n=lambda k:g.screenshot(path=f'{O}/{nama}_{k}.png')
        t0=g.evaluate('performance.now()');g.wait_for_timeout(1800);n('1genting');g.wait_for_selector('#live.tmt',timeout=90000);t1=g.evaluate('performance.now()');g.wait_for_timeout(650);n('2retak');g.wait_for_timeout(550);n('3ledak')
        g.wait_for_selector('#tmt:not([hidden])');g.wait_for_timeout(700);n('4layar');print(nama,'| base',int(hp*100),'% ke hancur',round((t1-t0)/1000,1),'dtk |',g.get_attribute('#tmt h1 img','alt')+' '+g.inner_text('#tmt').replace('\n',' / '))
        g.wait_for_selector('#end:not([hidden])',timeout=15000);print('  layar akhir',round((g.evaluate('performance.now()')-t1)/1000,1),'dtk |',g.inner_text('#end h1'),'| error',e);n('5hasil');g.close()
    # tombol Lewati tetap menampilkan kemenangan, dan ketukan mempercepat
    g,e=buka(b,W,H);draft(g);g.click('#sp [data-x]');g.wait_for_selector('#tmt:not([hidden])',timeout=5000);g.wait_for_timeout(700);n=g.get_attribute('#tmt h1 img','alt');g.click('#tmt');g.wait_for_selector('#end:not([hidden])',timeout=2000);print('lewati:',n,'->',g.inner_text('#end h1'),e);g.click('#nx');g.wait_for_timeout(300);print(' lanjut, sisa layar menang tersembunyi:',g.locator('#tmt[hidden]').count()==1)
