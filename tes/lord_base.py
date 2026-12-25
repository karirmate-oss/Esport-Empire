"""Lord berangkat dari markas tim yang merebutnya. pakai: lord_base.py <folder>"""
import sys,os
src=open('tes/kill_layar.py').read().split('with P() as '+'p:')[0];exec(src);O=sys.argv[1];os.makedirs(O,exist_ok=True)
with P() as p:
    b=p.chromium.launch()
    for s in(0,1):
        g,e=buka(b,915,411);draft(g);g.evaluate(OBJ,[s,1]);g.wait_for_function("()=>G_.W.some(w=>w.lord&&w.x!=null)",timeout=20000)
        r=g.evaluate("(s)=>{const w=G_.W.find(w=>w.lord),B=Sim.BASE[s];return[w.s,Math.round(Math.hypot(w.x-B[0],w.y-B[1])*10)/10]}",s);g.wait_for_timeout(700);g.screenshot(path=f'{O}/l{s}a.png');g.wait_for_timeout(3500);g.screenshot(path=f'{O}/l{s}b.png')
        print('tim',s,'Lord milik',r[0],'jarak dari markas sendiri',r[1],'| error',e);assert r[0]==s and r[1]<6;g.close()
