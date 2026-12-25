"""Call pemain: seberapa sering muncul, siapa yang bicara, muat di panel untuk semua bahasa. pakai: call.py <folder>"""
import sys,os
O=sys.argv[1];os.makedirs(O,exist_ok=True)
src=open('tes/kill_layar.py').read().split('with P() as '+'p:')[0];exec(src);O=sys.argv[1]
with P() as p:
    b=p.chromium.launch()
    for w,h in((915,411),(640,360)):
        g,e=buka(b,w,h);draft(g);g.wait_for_timeout(200)
        r=g.evaluate("""()=>{const L=[];Call.reset();let ck=0,al=['',''];const G=G_;G.tanya=0;while(G.over<0&&G.t<1500){for(let i=0;i<4;i++)Sim.step(G,.1);ck+=.1;const a=Call.langkah(G,ck);a.forEach((c,s)=>{const k=c?c.k+c.i:'';if(k&&k!==al[s])L.push([Math.round(G.t),s,c.k,G.H[c.i].role||c.i%5]);al[s]=k})}return[G.t,ck,L]}""")
        n={}
        for x in r[2]:n[x[2]]=n.get(x[2],0)+1
        print(w,'match',round(r[0]/60,1),'menit, layar',round(r[1]),'detik,',len(r[2]),'call',n);print('  awal:',r[2][:14])
        g.close()
        # semua bahasa dan semua kunci harus muat
        g,e=buka(b,w,h);draft(g);g.wait_for_timeout(300)
        g.evaluate("()=>[...document.querySelectorAll('#sp button')].find(x=>x.dataset.p).click()")
        X=g.evaluate("""()=>{const o=[];const P=[...document.querySelectorAll('#live .plr')].filter((_,i)=>i%5===2);for(const n in Call.B)for(const k of Call.K)for(const e of P){const[t,a]=Call.teks(k,n),d=document.createElement('div');d.className='cl2';d.innerHTML=`<span dir="auto">${t}</span>${a?`<small>${a}</small>`:''}`;e.append(d);const s=d.querySelector('span'),m=d.querySelector('small');if(s.scrollWidth>s.clientWidth+1||m&&m.getBoundingClientRect().width>d.clientWidth||d.scrollHeight>d.clientHeight+1)o.push(n+':'+k+' '+s.scrollWidth+'>'+s.clientWidth);d.remove()}return[...new Set(o)]}""")
        print('  tidak muat:',X or 'tidak ada','| error',e);g.close()
