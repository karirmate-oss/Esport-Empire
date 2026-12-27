"""Memasang nama baru (alat/nama_baru.py) ke kode game, data, dan tes. Aman dijalankan ulang."""
import re,sys,os,glob;sys.path.insert(0,os.path.dirname(__file__))
from nama_baru import GAME,TURNAMEN,SPONSOR,GEAR,TIM
KD=[(a.split()[0]+' Muda',b.split()[0]+' Muda') for a,b in TIM[:8]]
def ganti(L):
    M=dict(L);r=re.compile(r'(?<![A-Za-z0-9_$])(?:'+'|'.join(re.escape(x) for x in sorted(M,key=len,reverse=True))+r')(?![A-Za-z0-9_$])');return lambda t:r.sub(lambda m:M[m.group()],t)
KLUB=ganti(TIM+KD);UMUM=ganti(GAME+TURNAMEN)
if __name__=='__main__':
    BR=['game/app.js','game/comp.js','game/match.js','game/brui.js','game/br.js','game/index.html','game/logo.js','game/call.js','game/sim.js','game/sys.js','alat/logo_tim_data.py']+glob.glob('tes/*.py')+glob.glob('tes/*.js')+glob.glob('tes/maestro/*')
    for f in BR:
        if f.endswith('tes/nama_baru.py'):continue
        t=open(f).read();a,z=(t.index('const NMB='),t.index('// akhir NMB')) if 'const NMB=' in t else(0,0);h=lambda x:KLUB(x if f.startswith('alat') or f=='game/logo.js' else UMUM(x));u=h(t[:a])+t[a:z]+h(t[z:])
        if u!=t:open(f,'w').write(u);print(f)
    # data sponsor dan perlengkapan
    t=open('alat/gear_data.py').read()
    for a,b in SPONSOR:t=t.replace(f'|{a}|',f'|{b}|')
    for a,b in GEAR:t=re.sub(r"(^|\||''')"+re.escape(a)+r'\|',lambda m:m[1]+b+'|',t,flags=re.M)
    open('alat/gear_data.py','w').write(t)
