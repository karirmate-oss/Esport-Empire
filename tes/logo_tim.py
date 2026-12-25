"""Logo tim di semua halaman, simpanan lama, dan pilihan logo awal. pakai: logo_tim.py <folder> [lebar tinggi]"""
import sys,os
O=sys.argv[1];os.makedirs(O,exist_ok=True);W,H=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (915,411)
src=open('tes/kill_layar.py').read().split('with P() as '+'p:')[0];exec(src);O=sys.argv[1]
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':W,'height':H},device_scale_factor=2);e=[];g.on('pageerror',lambda x:e.append(x.stack[:300]));gagal=[];g.on('requestfailed',lambda r:gagal.append(r.url));g.goto(U);n=lambda k:(g.wait_for_timeout(350),g.screenshot(path=f'{O}/{k}.png'))
    g.click('[data-a=new]');n('1baru');g.click('[data-a=logo][data-v="6"]');g.click('[data-a=col][data-v="3"]');n('2pilih');print('tombol logo',g.locator('[data-a=logo]').count());g.click('[data-a=take]') if g.locator('[data-a=take]').count() else None;n('3ambil')
    g.goto(U)
    for q in('[data-a=new]','[data-a=logo][data-v="12"]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(q)
    J=lambda js:g.evaluate('([k,u])=>new Function("G",u)(JSON.parse(localStorage[k]))',[K,js])
    print('tim',J('return G.rk.length'),'| tanpa logo',J('return G.rk.filter(t=>!(t.l>=100&&t.l<300)).length'),'| logo dipakai lebih dari sekali',J('const c={};G.rk.forEach(t=>(c[t.l]??=[]).push(t.n));return Object.values(c).filter(x=>x.length>1)'))
    # simpanan lama: logo 0 sampai 5, kompetisi berjalan, dan riwayat
    g.evaluate('''k=>{const G=JSON.parse(localStorage[k]);G.wk=7;G.reg.micc=1;delete G.kj;G.tier=0;G.free=1;G.lok=[];delete G.dn.micc;G.hm=[{o:"Petir Biru",m:1,w:2,l:3,k:2,c:"Warkop",z:[2,1]}];G.rk.forEach((t,i)=>{t.l=i%6;t.c=i%7});localStorage[k]=JSON.stringify(G)}''',K);g.reload();g.click('[data-a=cont]');n('4home');g.click('[data-a=mulai]');g.click('.rl [data-v=match]');n('5match')
    print('simpanan lama, tanpa logo:',J('return[G.rk.filter(t=>!(t.l>=100)).length,G.cup.teams.filter(t=>!t.me&&!(t.l>=100)).length,G.hm.map(x=>x.l)]'))
    g.click('.rl [data-v=liga]');n('6liga');g.click('[data-a=lv][data-v=r]');n('7peringkat');g.click('[data-a=klb] >> nth=2');n('8klub');g.keyboard.press('Escape');b0=g.locator('#mo button')
    if b0.count():b0.last.click()
    g.click('.rl [data-v=menu]');g.click('[data-a=sub] >> nth=0');n('9sub')
    g.click('.rl [data-v=match]');g.click('[data-a=play]');n('10draft');draft(g);n('11live')
    print('gambar gagal:',sorted(set(gagal))[:5],'| error',e)
