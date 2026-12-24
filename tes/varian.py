import sys
v=sys.argv[1];p='game/app.js';s=open(p).read();h=open('game/index.html').read();t=open('tes/android.py').read()
i=s.index('klub(){const nm=');K=s[i:]
if v=='tanpajersey':s=s[:i]+K.replace('${jersey(G.logo,G.col,G.mot??2,nm,jSp())}','',1)
if v=='tanpacrest':s=s[:i]+K.replace('<div class="of1">${crest(G.logo,G.col)}','<div class="of1">',1)
if v=='tanpageser':s=s.replace('n.scrollLeft=e.offsetLeft','n.dataset.x=e.offsetLeft',1)
if v=='tanpagradien':h=h.replace('.jrs{background:radial-gradient(circle at 50% 38%,color-mix(in srgb,var(--c) 62%,#fff),var(--c) 45%,var(--c2))!important','.jrs{background:var(--c)!important',1)
if v=='sponsor':t=t.replace('tekan("Identitas klub"); time.sleep(3); foto("identitas"); cari("Logo klub")','tekan("Sponsor"); time.sleep(3); foto("identitas"); cari("Slot sponsor"); tekan("Menu"); tekan("Lemari trofi"); time.sleep(2); foto("trofi"); cari("Trofi lokal"); tekan("Menu"); tekan("Identitas klub"); time.sleep(3); cari("Logo klub")')
open(p,'w').write(s);open('game/index.html','w').write(h);open('tes/android.py','w').write(t)
