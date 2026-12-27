"""Turnamen antarnegara, panggilan timnas, dan siaran langsung. pakai: timnas.py <folder> [lebar tinggi]"""
import sys,os,json
O=sys.argv[1];os.makedirs(O,exist_ok=True);W,H=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (915,411)
src=open('tes/kill_layar.py').read().split('with P() as '+'p:')[0];exec(src);O=sys.argv[1]
def tutup(g,pilih=-1):
    a=[]
    for _ in range(8):
        if not g.locator('#mo').count():break
        a.append(g.inner_text('#mo').replace('\n',' | ')[:330]);b=g.locator('#mo button:not([disabled])');b.nth(b.count()-1 if pilih<0 else pilih).click();g.wait_for_timeout(120)
    return a
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':W,'height':H},device_scale_factor=2);e=[];g.on('pageerror',lambda x:e.append(x.stack[:500]));g.goto(U)
    for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(q)
    def ubah(js):
        g.evaluate('([k,u])=>{const G=JSON.parse(localStorage[k]);new Function("G",u)(G);localStorage[k]=JSON.stringify(G)}',[K,js]);g.reload();g.click('[data-a=cont]');g.wait_for_timeout(150)
    G=lambda js:g.evaluate('([k,u])=>new Function("G","return "+u)(JSON.parse(localStorage[k]))',[K,js])
    s=lambda n:(g.wait_for_timeout(120),g.screenshot(path=f'{O}/{n}.png'))
    aw='delete G.kj;G.ow.tg={k:"lok",t:"x",h:1,u:1,d:1,m:1,ok:0};G.lok=[];G.rmr=[];G.free=1;G.uang=300;'
    print('season 1 (2026 awal):');ubah(aw);g.click('.rl [data-v=menu]');s('menu');g.click('[data-a=sub][data-v=timnas]');s('jadwal');print(g.inner_text('.tnj >> nth=0').replace('\n',' | '))
    for mus,w,nama in((2,7,'Asia Esport Fest'),(2,18,'KESF'),(4,6,'Southeast Esport Fest'),(4,15,'K Cup')):
        ubah(aw+f'G.mus={mus};G.wk={w-1};G.tier=2;G.nat=null;G.dn={{micc:1,mdl:1,mpl:1}};G.pl.forEach((p,i)=>{{if(i<2)for(const k of["mek","mak","lan","tf"])p[k]=97}});')
        g.click('[data-a=pekan]');g.wait_for_timeout(300);t=tutup(g);print('\n##',nama,'pekan panggilan:',[x for x in t if 'timnas' in x.lower()]);print(' skuad ID',G('G.nat&&G.nat.T.find(t=>t.ng==="ID").pl.map(p=>p.n+"/"+p.kb)'),'negara',G('G.nat.T.map(t=>t.ng+t.o).join(" ")'))
        g.click('.rl [data-v=menu]');g.click('[data-a=sub][data-v=timnas]');s(f'skuad_{mus}_{w}')
        g.click('.rl [data-v=home]');g.click('[data-a=pekan]');g.wait_for_timeout(200);tutup(g);s(f'home_{mus}_{w}');g.click('.rl [data-v=menu]');g.click('[data-a=sub][data-v=timnas]') if g.locator('[data-a=sub][data-v=timnas]').count() else None;s(f'grup_{mus}_{w}')
        if nama in('Asia Esport Fest','Southeast Esport Fest'):
            g.click('[data-a=ntn] >> nth=0');g.wait_for_timeout(500);s(f'draft_{mus}');g.click('#cpt');g.wait_for_timeout(200);g.click('#start');g.wait_for_timeout(2500);s(f'live_{mus}')
            for _ in range(3):
                g.click('#sp [data-x]');g.wait_for_selector('#end:not([hidden])');g.wait_for_timeout(100);s(f'hasil_{mus}');sl=g.inner_text('#nx')=='Selesai';g.click('#nx');
                if sl:break
                g.click('#cpt');g.click('#start');g.wait_for_timeout(200)
            g.wait_for_timeout(200);s(f'pelajaran_{mus}');print(' setelah menonton:',tutup(g))
        n=0
        while g.locator('[data-a=nlj]').count() and n<9:
            if n==3:s(f'gugur_{mus}_{w}')
            g.click('[data-a=nlj]');n+=1;g.wait_for_timeout(80)
        s(f'akhir_{mus}_{w}');print(' ronde',n,'medali',G('G.nh[0]'),'pertandingan',G('G.nat.M.length'),'pulang',tutup(g));print(' pemain',G('G.pl.slice(0,2).map(p=>[p.n,p.tn,p.md])'))
    g.click('.rl [data-v=match]');s('match_kosong');g.click('.rl [data-v=menu]');
    if g.locator('.mnb').count():g.click('.mnb')
    g.click('[data-a=sub][data-v=siaran]');s('siaran');g.click('[data-a=sntn] >> nth=0');g.wait_for_timeout(400);s('siaran_draft');g.click('#cpt');g.click('#start');g.wait_for_timeout(1500);s('siaran_live');g.click('#tc [data-q]');g.wait_for_timeout(200);print('\nberhenti di tengah:',tutup(g));s('siaran_selesai');g.click('.rl [data-v=liga]');s('kalender');g.click('.rl [data-v=roster]');s('roster');g.click('[data-a=dt][data-v=s]');s('roster_profil')
    # menolak panggilan, pemain asing di klub sendiri, dan pekan dilewati tanpa menonton
    TOP='G.pl.forEach((p,i)=>{if(i<2)for(const k of["mek","mak","lan","tf"])p[k]=97});'
    ubah(aw+'G.mus=6;G.wk=17;G.tier=2;G.nat=null;G.pl[1].ng="PH";'+TOP);m0=G('G.pl[0].mor');g.click('[data-a=pekan]');g.wait_for_timeout(200);x=g.inner_text('#mo').replace('\n',' | ')[:150];g.click('#mo button >> nth=0');g.wait_for_timeout(100);y=tutup(g)
    print('\ntolak:',x,'->',y[0][:140],'| moral',m0,G('G.pl[0].mor'),'| masih di skuad:',G('G.nat.T.some(t=>t.pl.some(p=>p.me))'))
    ubah(aw+'G.mus=6;G.wk=17;G.tier=2;G.nat=null;G.pl[1].ng="PH";'+TOP);g.click('[data-a=pekan]');g.wait_for_timeout(200);tutup(g);g.click('[data-a=pekan]');g.wait_for_timeout(200);tutup(g);g.click('[data-a=pekan]');g.wait_for_timeout(200);z=tutup(g);print('dilewati:',G('G.nh[0]'),[q for q in z if 'timnas' in q.lower()],G('G.pl.slice(0,2).map(p=>[p.n,p.ng,p.tn,p.md])'))
    ubah('for(const p of[...G.pl,...G.mk])delete p.ng;for(const t of G.rk)t.pl?.forEach(p=>delete p.ng);delete G.nat;delete G.nh;delete G.sr;');g.click('.rl [data-v=menu]');g.click('[data-a=sub][data-v=timnas]') if g.locator('[data-a=sub][data-v=timnas]').count() else g.click('.mnb');print('simpanan versi lama terbuka:',g.locator('.tnj,.mng').count()>0)
    ubah(aw);print('asing di bursa',G('G.mk.filter(p=>p.ng&&p.ng!=="ID").map(p=>p.n+" "+p.ng+" "+(p.kb||"bebas"))'))
    print('ukuran simpanan',g.evaluate(f'()=>localStorage["{K}"].length'),'error',e)
