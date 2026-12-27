"""Musik game dari lagu CC0 OpenGameArt (daftar dan sumber: LISENSI-ASET.md). Dipotong, dibuat mulus saat berulang, volumenya disamakan.
pakai: python3 alat/musik.py <folder berisi berkas asli>"""
import sys,os,json,base64,subprocess,tempfile,numpy as np
SR=44100;A=sys.argv[1];W=tempfile.mkdtemp();K=lambda t:int(round(t*SR))
def buka(n):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'{A}/{n}','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True);return np.frombuffer(r.stdout,np.float32).reshape(-1,2).astype(float)
def putar(x,a,L,s=.35):# potong L detik mulai a; ujungnya disilang dengan isi sebelum a supaya sambungan tidak terdengar
    i,n,m=K(a),K(L),K(s);y=x[i:i+n].copy();r=np.linspace(0,1,m)[:,None];y[-m:]=y[-m:]*(1-r)+x[i-m:i]*r;return y
def lufs(x):
    e=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode();e=e[e.rfind('Summary'):];return float(e.split('I:')[1].split()[0])
def simpan(nm,x,t,br,ulang=1):
    x=x*10**((t-lufs(x))/20);p=np.abs(x).max()
    if p>.97:x=np.where(np.abs(x)>.7,np.sign(x)*(.7+.27*np.tanh((np.abs(x)-.7)/.27)),x)
    L=len(x)/SR;m=K(.1)
    if ulang:x=np.concatenate([x[-m:],x,x[:m*2]])
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a',br,f'{W}/{nm}.mp3'],input=x.astype(np.float32).tobytes(),check=True)
    b=open(f'{W}/{nm}.mp3','rb').read();open(f'game/suara/{nm}.js','w').write(f'Suara.isi({json.dumps(nm)},{json.dumps(dict(L=round(L,5)))},"{base64.b64encode(b).decode()}")\n')
    print(f'{nm:7} {L:6.1f} dtk  {len(b)>>10} KB  LUFS {lufs(x):.1f}  puncak {np.abs(x).max():.2f}');return x
def selaras(c,w,bar):# geser (kelipatan ketukan) yang membuat akor kedua lagu paling cocok
    import librosa
    f=lambda v:(lambda q:q-q.mean(1,keepdims=True))(librosa.feature.chroma_cqt(y=v.mean(1).astype(np.float32),sr=SR,hop_length=1024))
    a,b=f(c),f(w);n=min(a.shape[1],b.shape[1]);a,b=a[:,:n],b[:,:n];S=[(float((np.roll(a,-int(round(k*bar*SR/1024)),1)*b).mean()),k) for k in range(int(round(n*1024/SR/bar)))];S.sort(reverse=True);print('  selaras akor',[(round(s,4),k) for s,k in S[:4]]);return S[0][1]
if __name__=='__main__':
    simpan('menu',buka('chill-lofi-inspired-loop-edit__chilllofir_loop.ogg'),-19,'96k')
    simpan('royale',putar(buka('net-infiltration__net_infiltration_loop.mp3'),55.972,97.303),-20,'96k')
    simpan('draft',buka('tense-future-loop__tensefutureloop.ogg'),-20,'96k')
    # match: versi tenang dan war dari lagu yang sama, panjangnya persis sama supaya bisa disilang kapan saja
    for nm,t in(('moba','calm'),('moba2','action')):simpan(nm,putar(buka(f'singularity-0__singularity_{t}_0.mp3'),29.965,61.939),-20 if t=='calm' else -18,'96k')
    c=putar(buka('gravity-turn__gravity_turn_calm_6.mp3'),108.135,59.083);w=putar(buka('gravity-turn__gravity_turn_action_2.mp3'),57.945,59.083);bar=59.083/32
    k=selaras(c,w,bar);c=np.roll(c,-K(k*bar),0);simpan('perang',c,-22,'96k');simpan('perang2',w,-18.5,'96k')
    simpan('juara',buka('victory-fanfare-short__Heavy_ConceptB.wav'),-16,'112k',0)
    x=buka('lose-game-short-music-clip__losegamemusic_0.ogg');simpan('kalah',x,-19,'96k',0)
