"""Hitung BAL dari hasil tes/imbang.js: seberapa kuat tiap kelas, ultimate dan kurva, lalu koreksi. pakai: seimbang.py hh.json ir1 ir2 [tulis]"""
import numpy as np,json,sys,re
H=json.load(open(sys.argv[1]));I={h['n']:h for h in H};F=[];ks=sorted({(h['r'],h['k']) for h in H});us=sorted({h['u'] for h in H})
def f(h):return [float((h['r'],h['k'])==x) for x in ks]+[float(h['u']==x) for x in us]+[max(0,h['c']),min(0,h['c'])]
V={h['n']:np.array(f(h)) for h in H};s=open('game/sys.js').read();i=s.index('const BAL={');j=s.index('};',i)+2;B=json.loads(s[i+10:j-1])
X=[];Y=[]
for p in sys.argv[2:4]:
    for l in open(p):
        y,a,b,c=l.strip().split(';');a,b=a.split(','),b.split(',');c=list(map(float,c.split(',')))
        jj=sum(np.log1p(v)+np.log(B.get(n,1)) for v,n in zip(c[:5],a))-sum(np.log1p(v)+np.log(B.get(n,1)) for v,n in zip(c[5:],b))
        X.append(np.r_[sum(V[n] for n in a)-sum(V[n] for n in b),jj]);Y.append(float(y))
X=np.array(X);Y=np.array(Y);R=np.eye(X.shape[1])*4;R[-1,-1]=0;C=np.linalg.inv(X.T@X+R);w=C@X.T@Y;se=np.sqrt(np.diag(C))*Y.std()
print('kemiringan',w[-1].round(2),'+-',se[-1].round(2));
for n,a,b in zip(list(map(str,ks))+us+['akhir','awal'],w,se):print(n,round(a*100,1),'+-',round(b*100,1))
P={n:float(v@w[:-1]) for n,v in V.items()};m={r:np.mean([P[h['n']] for h in H if h['r']==r]) for r in range(5)}
N={n:round(float(np.clip(np.exp(-(P[n]-m[I[n]['r']])/w[-1]),.86,1.16)),3) for n in P};print(min(N.values()),max(N.values()))
if len(sys.argv)>4:open('game/sys.js','w').write(s[:i]+'const BAL='+json.dumps(N,separators=(',',':'))+';'+s[j:])
