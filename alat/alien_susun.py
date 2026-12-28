"""Ambil daftar benda dan masker tanah dari alat/pulau.py tanpa menggambar ulang map standar, untuk alat/alien_map.py.
pakai: python3 alat/alien_susun.py <folder upload> <susun.pkl>"""
import sys,pickle
s=open('alat/pulau.py').read();a="        W,H=int(1000*S),int((1000*K+TOP)*S);G=cv2.resize(s.P";i=s.index(a)
s=s[:i]+"        SIMPAN[s.k]=dict(D=[(float(a),b,float(c),float(d),int(e)) for a,b,c,d,e in s.D],air=s.air.copy(),pl=s.pl.copy(),hut=s.hut.copy(),batu=s.batu.copy(),JB=list(s.JB),TPT=TPT,P=s.P)\n"+s[i:]
s=s.replace("    def garisair(s,p,w,v=1):cv2","    def garisair(s,p,w,v=1):\n        if v==0:s.JB.append((p,w))\n        cv2").replace("s.hsv=h;s.D=[]","s.hsv=h;s.JB=[];s.D=[]").replace("class Pulau:","SIMPAN={}\nclass Pulau:").replace("cv2.imwrite(f'{O}/","0 and cv2.imwrite(f'{O}/").replace("cv2.imwrite(f'/tmp/r/pl_","0 and cv2.imwrite(f'/tmp/r/pl_")
s=s[:s.index("A={}\nif os")]+"for k in['sawit','tambang','macet']:globals()[k]()\npickle.dump(SIMPAN,open(sys.argv[2],'wb'))\n"
exec(compile("import pickle\n"+s,'pulau','exec'))
