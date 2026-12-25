# mengukur tingkat kesulitan: python3 tes/kesulitan.py <musim> <karier> [awal]. Gaya main: coach saja, tanpa gear dan staf, rekrut 2 pemain, semua match dijalankan coach
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
import sys,os,json,collections
U='file://'+os.path.abspath('game/index.html');K='esports-empire-1';MS,NR=int(sys.argv[1]),int(sys.argv[2]);ov=lambda x:x['mek']*.3+x['mak']*.25+x['lan']*.2+x['tf']*.25
EV='''([k])=>{const G=JSON.parse(localStorage[k]),q=Cup.cur(G.cup);if(!q)return null;const t=G.cup.teams[q.op],L=G.line.map(i=>G.pl.find(p=>p.id===i));if(!t.pl||L.some(x=>!x))return null;const top=p=>Object.entries(p.ms).filter(x=>Sys.H[x[0]]?.role===p.role).sort((a,b)=>b[1]-a[1])[0]?.[0]||Sys.HR.find(h=>Sys.H[h].role===p.role),e=Sys.evaluate({pl:L,hs:L.map(top),chem:Math.round(G.chem*(.3+.7*L.reduce((n,p)=>n+(p.ck??30),0)/500)),alat:28,coach:G.co},{pl:t.pl,hs:t.pl.map(top),chem:[0,80,68,56][G.rk.find(x=>x.n===t.n)?.t||0]||(G.cup.ev?46:58),alat:[28,82,56,34][G.rk.find(x=>x.n===t.n)?.t||0],coach:t.co}),o=A=>A.reduce((n,p)=>n+Sys.ovr(p),0)/5;return{id:G.cup.ev?"lok":G.cup.id,bo:q.bo,me:o(L),op:o(t.pl),p:e.p,F:Object.fromEntries(Object.keys(e.a.F).map(k=>[k,+((e.a.F[k]-e.b.F[k])*7).toFixed(2)])),n:G.hm.length}}'''
M=[];R=collections.Counter()
with P() as p:
    b=p.chromium.launch()
    for run in range(NR):
        e=[];g=b.new_page(viewport={'width':806,'height':420});g.set_default_timeout(900);g.on('pageerror',lambda x:e.append(x.stack[:300]));g.goto(U)
        for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
        SV=lambda:json.loads(g.evaluate('k=>localStorage[k]',K))
        def ubah(js):g.evaluate('([k,j])=>{const G=JSON.parse(localStorage[k]);new Function("G",j)(G);localStorage[k]=JSON.stringify(G)}',[K,js]);g.reload();g.click('[data-a=cont]')
        ubah('G.rn="gilir";G.pl.forEach((p,i)=>p.fo=["mek","mak","lan","tf"][i%4]);'+(sys.argv[3] if len(sys.argv)>3 else ''))
        rek=0;last=0;tr=[];spm=0;GR=os.environ.get('GEAR');SP=os.environ.get('SPON')
        def cat(G):L=[x for x in G['pl']if x['id']in G['line']];return f"m{G['mus']} p{int(G['wk'])} t{G['tier']} ovr{sum(map(ov,L))/max(1,len(L)):.1f} chem{G['chem']} cocok{sum(x.get('ck') or 30 for x in L)//max(1,len(L))} taj{sum(x.get('fr',60)for x in L)//5} kas{G['uang']:.0f} rep{G['rep']}"
        print('karier',run,cat(SV()),flush=True);lm=1
        def langkah():
            global lm,rek,last,spm
            if e:return 1
            if g.locator('.ng').count():
                for _ in range(4):
                    if g.locator('.ng .go:not([disabled])').count():g.locator('.ng .go').first.click()
                if g.locator('.ng').count():g.click('.ng [data-batal]')
                return 0
            if g.locator('#mo').count():
                t=g.inner_text('#mo');B=g.locator('#mo button')
                (g.locator('#mo button:has-text("Mundur")') if 'kurang pemain' in t and 0 else B.last).click();g.wait_for_timeout(15);return 0
            G=SV()
            if G['mus']!=lm:
                lm=G['mus'];print(' ',cat(G),'fans',G['fans'],flush=True);f=(G.get('finL')or{}).get('k',{});print('     masuk',round(sum(v for v in f.values()if v>0)),{k:round(v,1)for k,v in f.items()if v>.5},'\n     keluar',round(sum(v for v in f.values()if v<0)),{k:round(v,1)for k,v in f.items()if v<-.5})
                if G['mus']>MS:return 1
            if G.get('cup')and not G['cup'].get('end')and not G['free']:
                if not g.locator('[data-a=sim]').count():g.click('.rl [data-v=match]')
                if g.locator('[data-a=sim]').count():
                    x=g.evaluate(EV,[K]);g.click('[data-a=sim]')
                    if x:
                        h=SV()['hm'][0];x['w']=h['z'][0]>h['z'][1];x['s']=G['mus'];M.append(x)
                return 0
            if not G['free']:
                C=G['cup']
                if C.get('ev'):R['lokal']+=1;R['lokal juara']+=C['end']['me']=='juara'
                else:print('   ',cat(G),C['id'],C['end']['me'],C.get('fin'),flush=True)
                g.click('.rl [data-v=home]');g.click('[data-a=season]');return 0
            g.click('.rl [data-v=home]')
            if None in G['line'] and g.locator('[data-a=drt]').count():g.locator('[data-a=drt]').first.click();return 0
            w=(G['mus'],int(G['wk']))
            hb=[x for x in G['pl'] if x['kt']==1 and x['id'] in G['line'] and x.get('nb',0)<=(G['mus']-1)*24+int(G['wk'])]
            if hb and G['wk']>=10 and w!=last:
                last=w;g.click('.rl [data-v=roster]');g.click(f'[data-a=sel][data-v="{hb[0]["id"]}"]')
                if g.locator('[data-a=knt]:not([disabled])').count():g.click('[data-a=knt]')
                return 0
            if SP and w!=spm and int(G['wk'])%3==0:
                spm=w;g.click('[data-a=sub][data-v=sponsor]')
                for t in range(1,6):
                    g.click(f'[data-a=st1][data-v="{t}"]')
                    if g.locator('[data-a=sponA]:not([disabled])').count():g.click('[data-a=sponA]')
                g.click('[data-a=st1][data-v="0"]')
                for j in range(min(6,g.locator('[data-a=twt]').count())):
                    if g.locator('[data-a=twt]').count()<=j:break
                    g.locator('[data-a=twt]').nth(j).click();q=g.locator('#mo button:has-text("Terima")')
                    if q.count():q.first.click()
                    else:g.locator('#mo button').first.click()
                return 0
            if rek<2*G['mus'] and w!=last and G['uang']>[15,40,250][G['tier']]:
                last=w;g.click('.rl [data-v=roster]');g.click('[data-a=sub][data-v=tr]')
                X=[x for x in G['mk'] if x['val']<G['uang']-11 and any(y['id']==G['line'][x['role']] and ov(x)>ov(y)+4 for y in G['pl'])]
                for x in sorted(X,key=lambda x:-ov(x))[:1]:
                    g.click(f'[data-a=sel][data-v="{x["id"]}"]')
                    if g.locator('[data-a=buy]:not([disabled])').count():
                        g.click('[data-a=buy]')
                        for _ in range(4):
                            if g.locator('.ng .go:not([disabled])').count():g.locator('.ng .go').first.click()
                        if g.locator('.ng').count():g.click('.ng [data-batal]')
                        while g.locator('#mo').count():g.locator('#mo button').last.click()
                        if any(y['id']==x['id'] for y in SV()['pl']):
                            rek+=1;print('    rekrut ovr',round(ov(x)),flush=True);g.click('.rl [data-v=roster]');g.click(f'[data-a=sel][data-v="{x["id"]}"]');g.click('[data-a=line]')
                return 0
            if g.locator('[data-a=daftar]:not([disabled])').count():g.click('[data-a=daftar]');return 0
            if g.locator('[data-a=mulai]').count():g.click('[data-a=mulai]');return 0
            q=g.locator('[data-a=lokal]:not([disabled])')
            if q.count() and G['tier']==0:
                q.last.click();g.wait_for_timeout(20)
                if g.locator('#mo').count():g.locator('#mo button').last.click()
                if not SV()['free']:return 0
            alur.ke_pusat(g)
            if g.locator('[data-a=pekan]').count():g.click('[data-a=pekan]')
            elif g.locator('[data-a=season]').count():g.click('[data-a=season]')
        for i in range(4000):
            try:
                if langkah():break
            except Exception as x:
                if "Timeout" not in str(x):raise
        if e:print('ERROR',e[:2])
        g.close()
r=lambda A,f:round(sum(map(f,A))/max(1,len(A)),2)
print('match',len(M),'menang',r(M,lambda x:x['w']),dict(R))
for lo,hi in((-99,-6),(-6,-2),(-2,2),(2,6),(6,10),(10,99)):
    A=[x for x in M if lo<=x['me']-x['op']<hi]
    if A:print(f'selisih OVR {lo}..{hi}: {len(A)} match, menang {r(A,lambda x:x["w"])}, peluang per game {r(A,lambda x:x["p"])}')
for t in sorted({x['id']for x in M}):A=[x for x in M if x['id']==t];print(t,len(A),'menang',r(A,lambda x:x['w']),'selisih OVR',r(A,lambda x:x['me']-x['op']),{k:r(A,lambda x:x['F'][k])for k in('pemain','usia','kondisi','kuasa','counter','kompak','coach','meta','alat')})
