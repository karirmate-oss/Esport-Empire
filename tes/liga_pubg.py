"""Liga Royale: jumlah tim tiap kasta, jumlah match, promosi dan degradasi, hadiah, simpanan. pakai: python3 tes/liga_pubg.py <folder> <musim> <tambahan ovr pemain per musim>"""
from playwright.sync_api import sync_playwright as P
import sys,shutil,tempfile
O,N,UP=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);d=tempfile.mkdtemp();shutil.copytree('game',d+'/g')
s=open(d+'/g/app.js').read();i=s.rindex('\n}');s=s[:i]+'\nwindow.__E=x=>eval(x);'+s[i:];open(d+'/g/app.js','w').write(s)
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':915,'height':411});e=[];g.on('pageerror',lambda x:e.append((x.stack or str(x))[:500]));g.goto('file://'+d+'/g/index.html');E=lambda x:g.evaluate('x=>window.__E(x)',x)
    for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
    E('G.uang=500;S.tab="pusat";draw()');g.click('.pkl.cb')
    for i in(0,3,6,9):g.click(f'[data-a=pbs][data-v="{i}"]')
    g.click('[data-a=pbo]');g.wait_for_timeout(200)
    print('awal',E('[1,2,3].map(t=>G.pb.rk.filter(x=>x.t===t&&!x.lu).length).join()+" kualifikasi "+G.pb.rk.filter(x=>x.lu).length+" pekan "+wk()'))
    for m in range(N):
        while True:
            w=E('wk()');mus=E('G.mus')
            E('''(()=>{G.uang=Math.max(G.uang,50);diB(()=>{for(const p of G.pl){p.kt=3;p.age=Math.min(p.age,24);p.sta=90}});G.pl.forEach(p=>{p.kt=3;p.age=Math.min(p.age,24)});delete G.kj;G.ow.py=90;const l=G.pb.lok.findIndex(x=>x.kl);if(l>=0&&!G.pb.ev)X.pbd({v:l});while(G.pb.ev&&G.pb.ev.m<mxE(G.pb.ev))simB();$("mo")?.remove()})()''')
            r=E('''(()=>{const q=G.pb.lq,o=[];for(const t of[1,2,3]){const L=anQ(t);if(L.length!==LQ[t].N||new Set(L).size!==L.length)o.push("isi kasta "+t+" "+L.length+"/"+new Set(L).size);for(const n of L)if(n!==G.name&&!G.pb.rk.some(x=>x.n===n))o.push("klub hilang "+n);const k=q.K[t],m=L.map(n=>k.p[n]?.[5]||0);if(Math.max(...m)-Math.min(...m)>0&&!(G.pb.ev&&G.pb.ev.lq===t))o.push("match tidak rata kasta "+t+" pekan "+wk()+": "+Math.min(...m)+"-"+Math.max(...m))}return o})()''')
            if r:print('  RUSAK',mus,w,r)
            if w==16:
                print('musim',mus,'kasta',E('G.pb.tg'),'posisi',E('G.pb.lq.ps'),'hadiah',E('G.pb.lq.hd'),'match reguler',E('[1,2,3].map(t=>G.pb.lq.K[t].p[anQ(t)[0]][5]).join()'),'final',E('[1,2,3].map(t=>G.pb.lq.K[t].pf[G.pb.lq.K[t].f[0]][5]).join()'),'juara',E('[1,2,3].map(t=>G.pb.lq.K[t].ak[0]+" "+G.pb.lq.K[t].pf[G.pb.lq.K[t].ak[0]][0]).join(", ")'),'OVR',E('ratB()'));lama=E('[1,2,3].map(t=>G.pb.lq.K[t].ak)')
            E('maju();$("mo")?.remove();if(G.kj)delete G.kj')
            if E('G.mus')!=mus:break
        K=E('[1,2,3].map(t=>anQ(t))');me=E('G.name');A,B,C=lama
        cek=lambda n,x:None if x else print('  SALAH',n)
        cek('14 KMPL bertahan',all(n in K[0] for n in A[:14]));cek('10 turun',all(n in K[1] for n in A[14:]));cek('10 KMNC naik',all(n in K[0] for n in B[:10]));cek('14 KMNC bertahan',all(n in K[1] for n in B[10:24]));cek('8 KMNC turun',all(n in K[2] for n in B[24:]));cek('8 Community naik',all(n in K[1] for n in C[:8]));cek('32 Community bertahan',all(n in K[2] for n in C[8:40]))
        if UP:E(f'diB(()=>{{for(const p of G.pl){{for(const a of ATR4)p[a]=Math.min(96,p[a]+{UP});price(p)}}}})')
    print(E('G.pb.hs.map(h=>h.m+":"+h.w+" "+h.n+" "+h.ps+" ("+h.p+")").join("; ")'),E('G.pb.pl.length'),E('G.news.slice(0,6)'))
    print('klub',E('G.pb.rk.length'),'simpanan KB',E('JSON.stringify(G).length>>10'),'error',e[:3])
