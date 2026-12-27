"""Suara dan musik saat match: apa saja yang berbunyi, musik per layar, volume campuran, tombol mati. pakai: python3 tes/suara.py <folder>"""
import sys,os,base64,wave,numpy as np,subprocess,re
O=sys.argv[1];os.makedirs(O,exist_ok=True);src=open('tes/kill_layar.py').read().split('with P() as p:')[0].replace('O=sys.argv[1]','O="'+O+'"');exec(src)
REKAM='''()=>{const x=Suara._x(),A=x.A;if(!A)return 0;const n=A.createScriptProcessor(4096,2,2);window.RK=[];const c=AudioNode.prototype.connect;n.onaudioprocess=e=>RK.push([e.inputBuffer.getChannelData(0).slice(),e.inputBuffer.getChannelData(1).slice()]);window.RN=n;for(const k of window.KE)k.connect(n);n.connect(A.destination);return A.sampleRate}'''
INTIP='''(()=>{window.KE=[];const o=AudioNode.prototype.connect;AudioNode.prototype.connect=function(t,...a){if(t instanceof AudioDestinationNode&&this!==window.RN)KE.push(this);return o.call(this,t,...a)}})()'''
def ambil(g,nm,sr):
    b=g.evaluate('()=>{const L=RK.length*4096,o=new Int16Array(L*2);RK.forEach((r,i)=>{for(let j=0;j<4096;j++)for(const c of[0,1])o[(i*4096+j)*2+c]=Math.max(-1,Math.min(1,r[c][j]))*32767});RK=[];const u=new Uint8Array(o.buffer);let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)}')
    d=base64.b64decode(b);w=wave.open(f'{O}/{nm}.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes(d);w.close();x=np.frombuffer(d,'<i2');o=subprocess.run(['ffmpeg','-i',f'{O}/{nm}.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    print(f'  {nm}: {len(x)/2/sr:.0f} dtk, LUFS {re.findall(r"I:\s+(-?[\d.]+) LUFS",o)[-1]}, puncak {abs(x.astype(int)).max()/32768:.2f}, terjepit {(abs(x.astype(int))>=32766).sum()}')
HIT='()=>{window.HT={};const p=Snd.play;Suara.play=(k,o)=>{HT[k]=(HT[k]||0)+1;return p(k,o)}}'
S=lambda g:g.evaluate('()=>{const x=Suara._x();return{lagu:x.mk,main:x.kini?.k,panas:+x.pn.toFixed(2),buf:Object.keys(x.B),suara:x.hidup,ctx:x.A?.state}}')
with P() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    g=b.new_page(viewport={'width':915,'height':411});e=[];g.on('pageerror',lambda x:e.append((x.stack or str(x))[:300]));g.add_init_script(INTIP);g.goto('file://'+os.path.abspath('game/index.html'));g.wait_for_timeout(2500);print('judul',S(g))
    for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
    g.evaluate(HIT);sr=g.evaluate(REKAM);g.wait_for_timeout(6000);ambil(g,'menu',sr)
    g.click('.pkl.cb');g.wait_for_timeout(2500);print('divisi Royale',S(g));g.click('[data-a=pbc]');g.click('[data-a=bmu]');g.wait_for_timeout(4000);print('pesawat',S(g));g.evaluate('()=>{RK=[]}')
    mx=0
    for i in range(60):
        g.wait_for_timeout(1000);mx=max(mx,S(g)['panas'])
        if i==20:g.click('[data-b=sp2]')
    ambil(g,'royale',sr);print('Royale',S(g),'panas tertinggi',mx,'bunyi',g.evaluate('()=>HT'));g.evaluate('()=>{HT={}}')
    g.click('[data-b=sp8]');g.wait_for_timeout(15000);ambil(g,'royale8x',sr);print('  8x',g.evaluate('()=>HT'),S(g)['suara']);g.click('#b_ak');g.wait_for_timeout(600);g.click('[data-b=tutup]');g.wait_for_timeout(2500);print('selesai',S(g),e[:3]);g.close()
    g,e=buka(b,915,411);g.wait_for_timeout(1500);g.mouse.click(5,5)
    g.evaluate(HIT);draft_=None
    g.evaluate("()=>{window.KE=[Suara._x().keluar]}")
    draft(g);g.wait_for_timeout(2500);print('match Moba',S(g));mx=0;sr=g.evaluate(REKAM)
    for i in range(70):
        if g.locator('#kpz:not([hidden]) button').count():g.locator('#kpz button').first.click()
        if g.locator('#kin:not([hidden]) button').count():g.locator('#kin button').first.click()
        g.wait_for_timeout(1000);mx=max(mx,S(g)['panas'])
        if i==25:g.click('[data-s="2"]')
        if i==50:g.click('[data-s="4"]')
    ambil(g,'moba',sr)
    print('Moba',S(g),'panas tertinggi',mx,'bunyi',g.evaluate('()=>HT'),e[:3]);g.close()
