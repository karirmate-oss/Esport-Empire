import json
# promosi dan degradasi: python3 tes/promosi.py, tiap baris memainkan satu musim penuh
src=open('tes/kill_layar.py').read().split('with P() as '+'p:')[0].replace('O=sys.argv[1]','O="/tmp"');exec(src)

def lihat(g,n):g.wait_for_timeout(150);g.screenshot(path=f'/tmp/po_{n}.png')
def jalan(g,lb,urut,tier,kuat,ki):
    # urutan akhir liga dipaksa, lalu main sampai musim berganti
    mus,wk={0:(1,14),1:(1,14),2:(1,14)}[tier]
    g.evaluate("""([k,wk,t,q,mu,ur,ki])=>{const G=JSON.parse(localStorage[k]);Object.assign(G,{wk,mus:mu,tier:t,cup:null,free:1,lok:[],rmr:[],uang:900,rep:20,dn:{micc:1,mdl:1,mpl:1}});delete G.kj;
      const A=n=>G.rk.filter(x=>x.t===n&&x.ng==="ID").sort((a,b)=>b.o-a.o).map(x=>x.n),tb={};const id=["micc","mdl","mpl"][t],L=A(3-t).filter(n=>!/ Muda$/.test(n)).concat(A(3-t).filter(n=>/ Muda$/.test(n))).slice(0,t===2?8:15);L.splice(ur<0?L.length+1+ur:ur,0,G.name);tb[id]=L;G.tb=tb;
      G.pl.forEach(p=>{for(const a of["mek","mak","lan","tf"])p[a]=q;p.sta=100;p.age=20;p.kt=9});localStorage[k]=JSON.stringify(G)}""",[K,wk,tier,kuat,mus,urut,ki]);g.reload();g.click('[data-a=cont]')
    J=lambda js:g.evaluate('([k,u])=>new Function("G",u)(JSON.parse(localStorage[k]))',[K,js]);tx=[];foto=0
    for i in range(400):
        try:
            if J('return G.mus')>mus:
                g.wait_for_timeout(200)
                if g.locator('#mo').count():lihat(g,lb+'_musim')
                break
            if g.locator('#mo').count():
                t=g.inner_text('#mo').replace('\n',' | ')
                if any(w in t for w in('Promosi','Bertahan','Turun ke','Gagal promosi')):tx.append(t[:20]+' ... '+t[-190:]);lihat(g,lb+'_hasil')
                g.locator('#mo button').last.click();g.wait_for_timeout(30);continue
            if J('return !!(G.cup&&!G.cup.end&&!G.free)'):
                if not foto:
                    foto=1;tx.append(str(J('return [G.cup.id,"pekan "+G.wk,"posisi atas "+G.cup.at,G.cup.teams.map(t=>t.n)]')))
                    g.click('.rl [data-v=home]');lihat(g,lb+'_home');g.click('.rl [data-v=liga]');lihat(g,lb+'_liga');g.click('.rl [data-v=match]');lihat(g,lb+'_match')
                g.click('.rl [data-v=match]');g.click('[data-a=sim]')
            else:
                g.click('.rl [data-v=home]')
                if g.locator('[data-a=mulai]').count():lihat(g,lb+'_mulai')
                for a in('mulai','pekan','season'):
                    if a=='pekan':alur.ke_pusat(g)
                    if g.locator(f'[data-a={a}]').count():g.locator(f'[data-a={a}]').first.click();break
        except Exception as x:
            if 'Timeout' not in str(x):raise
        g.wait_for_timeout(20)
    print(lb,'-> tier',tier,'jadi',J('return G.tier'),'| MPL/MDL/amatir ID',J('return [1,2,3].map(n=>G.rk.filter(x=>x.t===n&&x.ng==="ID").length)'),'trofi',J('return G.tro.length'));[print('   ',t)for t in tx]
    print('    ',J('return (G.wn||[]).filter(x=>/Playoff Promosi|Naik ke|Turun dari/.test(x.t)).slice(0,4).map(x=>x.t)'),flush=True)
with P() as p:
    b=p.chromium.launch();e=[]
    for a in(('mdl_runner_kuat',1,1,97),('mdl_runner_lemah',1,1,15),('mdl_juara',0,1,60),('mdl_15_kuat',-2,1,97),('mdl_15_lemah',-2,1,15),('mdl_16',-1,1,60),('mpl_8_kuat',-2,2,97),('mpl_8_lemah',-2,2,15),('mpl_9',-1,2,60),('micc_runner_kuat',1,0,97),('micc_runner_lemah',1,0,15)):
        g=b.new_page(viewport={'width':915,'height':411});g.on('pageerror',lambda x:e.append(x.stack[:300]));g.set_default_timeout(1200);g.goto(U)
        for s in('new','rec','fill','begin'):g.click(f'[data-a={s}]')
        jalan(g,a[0],a[1],a[2],a[3],0);g.close()
    print('error',e[:5])
