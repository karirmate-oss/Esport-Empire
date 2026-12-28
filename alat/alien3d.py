"""Kit 3D skin Royale "Alien Invasion": pengganti tiap potongan di aset/potongan, ukuran kotaknya sama supaya letak dan tinggi atap tidak berubah.
pakai: python3 alat/alien3d.py <folder hasil> <sampel> [nama ...]   (perlu: pip install bpy)"""
import bpy,bmesh,math,sys,random,os,cv2,numpy as np
from mathutils import Vector,Matrix
OUT=sys.argv[1];SPP=int(sys.argv[2]);PI=math.pi;os.makedirs(OUT,exist_ok=True)
S=C=None;MT={}
def mat(n,c,m=0,r=.5,em=None,es=0,ns=0,cc=0,alpha=1,ir=0):
    if n in MT:return MT[n]
    M=bpy.data.materials.new(n);M.use_nodes=True;t=M.node_tree;b=t.nodes['Principled BSDF'];I=b.inputs;I['Base Color'].default_value=(*c,1);I['Metallic'].default_value=m;I['Roughness'].default_value=r;I['Coat Weight'].default_value=cc
    if em:I['Emission Color'].default_value=(*em,1);I['Emission Strength'].default_value=es
    if ir:I['Thin Film Thickness'].default_value=ir;I['Thin Film IOR'].default_value=1.6
    if ns:# kotor dan kasar: warna berubah halus, permukaan tidak rata
        g=t.nodes.new('ShaderNodeNewGeometry');n1=t.nodes.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=ns;n1.inputs['Detail'].default_value=8;n1.inputs['Roughness'].default_value=.65;t.links.new(g.outputs['Position'],n1.inputs['Vector']);cr=t.nodes.new('ShaderNodeValToRGB');e=cr.color_ramp.elements;e[0].position=.32;e[0].color=(*[x*.38 for x in c],1);e[1].position=.68;e[1].color=(*[min(1,x*1.35) for x in c],1);t.links.new(n1.outputs[0],cr.inputs[0]);t.links.new(cr.outputs[0],I['Base Color']);bu=t.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.35;bu.inputs['Distance'].default_value=.03;t.links.new(n1.outputs[0],bu.inputs['Height']);t.links.new(bu.outputs[0],I['Normal'])
    MT[n]=M;return M
def bahan():
    global PR,BT,BG,GL,KC,CY,MG,HJ,TL,KR,KU,JM,JT,DN,DU,BTG,TG
    MT.clear();PR=mat('perunggu',(.30,.135,.085),.75,.38,ns=3.2);BT=mat('beton',(.24,.20,.165),0,.82,ns=3.5);BG=mat('gelap',(.075,.07,.085),.6,.45,ns=5);TL=mat('tulang',(.36,.24,.17),.1,.5,ns=2.6);GL=mat('kacagelap',(.03,.10,.13),.2,.08,em=(.02,.35,.42),es=.5)
    KC=mat('kubah',(.42,.66,.72),.85,.16,ir=420,cc=.6);CY=mat('toska',(.1,.8,.85),0,.3,em=(.02,.75,1),es=1.5);MG=mat('magenta',(.8,.1,.7),0,.3,em=(1,.03,.6),es=1.4);HJ=mat('hijau',(.2,.9,.4),0,.3,em=(.05,1,.22),es=1.4)
    KR=mat('kristal',(.10,.72,.78),.1,.12,em=(.02,.55,.62),es=.55,cc=1);KU=mat('kristalu',(.42,.12,.82),.1,.12,em=(.38,.04,.8),es=.5,cc=1);JM=mat('jamur',(.80,.16,.42),0,.42,em=(.7,.03,.28),es=.22,cc=.4,ns=4);JT=mat('jamurt',(.06,.55,.60),0,.42,em=(0,.45,.5),es=.25,cc=.4,ns=4);DN=mat('daun',(.13,.055,.20),0,.6,ns=6);DU=mat('daunm',(.40,.045,.32),0,.55,em=(.35,.01,.25),es=.18,ns=6);BTG=mat('batang',(.17,.11,.12),0,.75,ns=5);TG=mat('batu',(.27,.20,.24),0,.85,ns=2.4)
def add(me,m,sm=0,bev=0,mt=None):
    o=bpy.data.objects.new('o',me);C.objects.link(o);me.materials.append(m)
    if mt is not None:o.matrix_world=mt
    if sm:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if bev:x=o.modifiers.new('b','BEVEL');x.width=bev;x.segments=2;x.limit_method='ANGLE'
    return o
def mk(v,f):me=bpy.data.meshes.new('m');me.from_pydata([tuple(x) for x in v],[],f);me.update();return me
def L(x,y,z):return Matrix.Translation((x,y,z))
def box(x,y,z,w,d,h,m,b=.03,rz=0):# x,y pusat, z alas
    v=[(i*w/2,j*d/2,k*h) for i in(-1,1) for j in(-1,1) for k in(0,1)];return add(mk(v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]),m,0,b,L(x,y,z)@Matrix.Rotation(rz,4,'Z'))
def putar(P,m,x=0,y=0,z=0,n=32,sm=1,b=0,rz=0,sx=1,sy=1,tw=0):# P: (jari2,tinggi), tw putaran total
    v=[];f=[];H=max(p[1] for p in P) or 1
    for r,h in P:
        for i in range(n):a=2*PI*i/n+tw*h/H;v.append((r*math.cos(a)*sx,r*math.sin(a)*sy,h))
    for j in range(len(P)-1):
        for i in range(n):k=(i+1)%n;f.append((j*n+i,j*n+k,(j+1)*n+k,(j+1)*n+i))
    f+=[tuple(reversed(range(n))),tuple(range((len(P)-1)*n,len(P)*n))];return add(mk(v,f),m,sm,b,L(x,y,z)@Matrix.Rotation(rz,4,'Z'))
def pipa(P,R,m,n=10):# sulur lewat titik P dengan jari2 R
    P=[Vector(p) for p in P];Q=[];K=[]
    for i in range(len(P)-1):
        a,b,c_,d=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
        for s in range(8):t=s/8;Q.append(.5*((2*b)+(c_-a)*t+(2*a-5*b+4*c_-d)*t*t+(3*b-a-3*c_+d)*t**3));K.append(R[i]+(R[i+1]-R[i])*t)
    Q.append(P[-1]);K.append(R[-1]);v=[];f=[];u=Vector((.13,.97,.2))
    for i,q in enumerate(Q):
        t=(Q[min(i+1,len(Q)-1)]-Q[max(0,i-1)]).normalized();a=t.cross(u).normalized();b=t.cross(a)
        for k in range(n):w=2*PI*k/n;v.append(q+(a*math.cos(w)+b*math.sin(w))*K[i])
    for i in range(len(Q)-1):
        for k in range(n):f.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
    f+=[tuple(range(n)),tuple(range((len(Q)-1)*n,len(Q)*n))];return add(mk(v,f),m,1)
def bola(x,y,z,r,m,sz=1,sx=1,sy=1,n=24):
    P=[(max(.001,r*math.sin(PI*i/n)),-r*math.cos(PI*i/n)*sz) for i in range(n+1)];return putar(P,m,x,y,z,32,1,0,0,sx,sy)
def kubah(x,y,z,r,m,sz=1,n=32,seg=12):return putar([(max(.002,r*math.cos(PI/2*i/seg)),r*math.sin(PI/2*i/seg)*sz) for i in range(seg+1)],m,x,y,z,n)
def rusuk(x,y,z,r,h,n,m,t=.09,over=1.,a0=0,lb=1.08):# rusuk melengkung menutup kubah
    for i in range(n):
        a=a0+2*PI*i/n;P=[]
        for s in range(6):q=s/5;w=PI/2*q*over;P.append((x+math.cos(a)*r*lb*math.cos(w)*(1.12-.12*q),y+math.sin(a)*r*lb*math.cos(w)*(1.12-.12*q),z+h*lb*math.sin(w)))
        pipa(P,[t*1.5,t*1.15,t,t*.9,t*.8,t*.55],m,8)
def lorong(x,y,z,w,d,h,m,rz=0,n=18):# setengah tabung, sumbu Y
    v=[];f=[]
    for j in(-1,1):
        for i in range(n+1):a=PI*i/n;v.append((math.cos(a)*w/2,j*d/2,math.sin(a)*h))
    k=n+1
    for i in range(n):f.append((i,i+1,k+i+1,k+i))
    f+=[tuple(range(k)),tuple(reversed(range(k,2*k)))];return add(mk(v,f),m,0,.02,L(x,y,z)@Matrix.Rotation(rz,4,'Z'))
def busur(x,y,z,w,h,m,t,rz=0,dy=0,k=1.):
    R=Matrix.Rotation(rz,4,'Z');P=[]
    for i in range(7):a=PI*i/6;v=R@Vector((math.cos(a)*w/2*(1+.12*abs(math.cos(a))),dy,math.sin(a)*h));P.append((x+v.x,y+v.y,z+v.z))
    pipa(P,[t*1.5,t*1.1,t,t,t,t*1.1,t*1.5],m,8)
def kaca(x,y,z,w,h,rz=0,m=None,d=.02):box(x,y,z,w,d,h,m or CY,0,rz)
def kristal(x,y,z,h,r,m,tx=0,ty=0,rz=0):
    n=6;v=[];
    for q,k in((r*.72,0),(r,h*.55),(r*.86,h*.72)):
        for i in range(n):a=2*PI*i/n+rz;v.append((q*math.cos(a)+tx*k/h,q*math.sin(a)+ty*k/h,k))
    v.append((tx*1.02,ty*1.02,h));f=[]
    for j in range(2):
        for i in range(n):f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    for i in range(n):f.append((2*n+i,2*n+(i+1)%n,3*n))
    add(mk(v,f),m,0,0,L(x,y,z))
def gugus(R,n,m,h=1.6,sp=.5,m2=None):
    kristal(0,0,0,h,.2*h/1.6,m,R.uniform(-.2,.2),R.uniform(-.1,.1))
    for i in range(n):a=2*PI*i/n+R.uniform(-.3,.3);k=R.uniform(.4,.75)*h;kristal(math.cos(a)*sp*.45,math.sin(a)*sp*.45,0,k,.12*h/1.6*R.uniform(.8,1.2),m2 if m2 and i%3==0 else m,math.cos(a)*k*.55,math.sin(a)*k*.55,a)
def batu(x,y,z,r,R,m=None,sz=.8,sub=3):
    b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=sub,radius=r);sd=R.uniform(0,99)
    for v in b.verts:
        q=v.co*1.7/r+Vector((sd,sd*.7,0));n=sum(math.sin(q[(i)%3]*(1.3+i*.7)+i*2.1+sd)*(.5/(1+i*.5)) for i in range(6));v.co*=1+.16*n;v.co.z*=sz
    me=bpy.data.meshes.new('b');b.to_mesh(me);b.free();return add(me,m or TG,0,0,L(x,y,z))
def alas(r,m=None,n=8,h=.1,y=1):putar([(r,0),(r,h),(r*.93,h*1.15)],m or BT,0,0,0,n,0,.02,PI/n,1,y)
def menara(w,d,h,m,ln,tw=0,tp=1.,seg=9,n=4):# gedung berputar dengan pita cahaya
    P=[]
    for i in range(seg+1):q=i/seg;P.append((w/2*(1-(1-tp)*q)*1.414,h*q))
    putar(P,m,0,0,0,n,0,.04,PI/4,1,d/w,tw)
    for i in range(1,seg):
        q=i/seg;k=w/2*(1-(1-tp)*q)*1.414*1.012;putar([(k,0),(k,h/seg*(.36 if ln else .12))],CY if i%3==0 else GL,0,0,h*q-h/seg*.2,n,0,0,PI/4+tw*q,1,d/w)
# ---- 60 potongan
R=random.Random(5)
def pod(kaki=1,rib=6):
    z=.42 if kaki else .08
    if kaki:
        for i in range(5):a=2*PI*i/5+.3;pipa([(math.cos(a)*.98,math.sin(a)*.98,0),(math.cos(a)*.86,math.sin(a)*.86,.3),(math.cos(a)*.5,math.sin(a)*.5,.5)],[.07,.06,.09],TL)
    putar([(.55,0),(.9,.1),(.98,.25),(.95,.34)],BG,0,0,z-.1,24);kubah(0,0,z+.2,.9,GL,1.1);rusuk(0,0,z+.1,.92,1.12,rib,PR,.085,.96);putar([(.2,0),(.1,.35),(.03,.7)],TL,0,0,z+1.12);bola(0,0,z+1.88,.09,CY)
def kubahkaca(sus=1,r=.78):
    alas(1.2);putar([(1.,0),(.98,.42),(.86,.5)],BT,0,0,.1,8,0,.03,PI/8)
    for i in range(8):a=2*PI*i/8;box(math.cos(a)*.93,math.sin(a)*.93,.1,.16,.24,.42,BT,.03,a)
    for a in(-1.25,-.5,-2.):kaca(math.cos(a)*.985,math.sin(a)*.985,.16,.2,.26,a+PI/2,CY if a==-1.25 else GL)
    putar([(r*1.06,0),(r*1.06,.1)],BG,0,0,.58,32);kubah(0,0,.66,r,KC,1.02,32)
    for i in range(6):
        a=PI*i/6;busur(0,0,.66,r*2.0,r*1.03,BG,.016,a)
    for q in(.35,.68):putar([(r*math.cos(PI/2*q)*1.012,0),(r*math.cos(PI/2*q)*1.012,.03)],BG,0,0,.66+r*1.02*math.sin(PI/2*q)-.015)
    putar([(.12,0),(.1,.1)],BG,0,0,.66+r*1.0);bola(0,0,.66+r*1.18,.05,CY)
def hangar(w,d,h,n,pintu=1,rz=-.5):
    lorong(0,0,0,w,d,h,BT,rz);R_=Matrix.Rotation(rz,4,'Z')
    for i in range(n):y=(i/(n-1)-.5)*d*.98;v=R_@Vector((0,y,0));busur(v.x,v.y,0,w*1.05,h*1.07,PR,.055+.02*(w/3),rz)
    v=R_@Vector((0,-d/2-.02,0));
    if pintu:lorong(v.x,v.y,0,w*.5,.05,h*.62,GL,rz);busur(v.x,v.y,0,w*.52,h*.64,BG,.05,rz);v=R_@Vector((0,-d/2-.06,0));kaca(v.x,v.y,.02,w*.24,h*.3,rz)
    for i in range(3):v=R_@Vector((0,(i-1)*d*.28,0));box(v.x,v.y,h*.98,.28,.34,.1,BG,.03,rz);kaca(v.x,v.y,h*1.03+.045,.14,.05,rz,CY,.2)
def blok(w,d,h,lt=1,rz=-.5,m=None):
    R_=Matrix.Rotation(rz,4,'Z');box(0,0,0,w*1.06,d*1.06,.1,BT,.03,rz);z=.1
    for i in range(lt):
        k=1-i*.10;box(0,0,z,w*k,d*k,h/lt,m or BT,.05,rz)
        for j in(-1,1):
            for e in range(3):v=R_@Vector(((e-1)*w*k*.3,-d*k/2-.012,0));kaca(v.x,v.y,z+h/lt*.42,w*k*.17,h/lt*.24,rz,CY if(i+e)%4==1 else GL);v=R_@Vector((w*k/2+.012,(e-1)*d*k*.3,0));kaca(v.x,v.y,z+h/lt*.42,d*k*.17,h/lt*.24,rz+PI/2,GL)
        z+=h/lt;box(0,0,z-.05,w*k*1.04,d*k*1.04,.08,BG,.02,rz)
    return z,R_
def tabung(x,y,h,r,m=None):
    putar([(r*1.1,0),(r*1.1,.12),(r,.14),(r,h*.82),(r*.75,h*.94),(r*.3,h)],m or BT,x,y,0,24)
    for q in(.3,.6):putar([(r*1.05,0),(r*1.05,h*.06)],CY,x,y,h*q)
    for i in range(4):a=PI*i/2+.4;pipa([(x+math.cos(a)*r*1.5,y+math.sin(a)*r*1.5,0),(x+math.cos(a)*r*1.12,y+math.sin(a)*r*1.12,h*.4),(x+math.cos(a)*r*.6,y+math.sin(a)*r*.6,h*.98)],[r*.18,r*.13,r*.08],PR)
def spir(h,r,n=4,inti=None,m=None,q=1.4):
    for i in range(n):
        P=[];K=[]
        for s in range(8):t=s/7;a=2*PI*i/n+t*q;w=r*((1-t)**1.7*1.+.16+.10*math.sin(t*PI*1.2));P.append((math.cos(a)*w,math.sin(a)*w,h*t));K.append(r*(.17*(1-t)+.035))
        pipa(P,K,m or TL)
    putar([(.001,0),(r*.26,h*.16),(r*.14,h*.3),(.001,h*.36)],inti or CY,0,0,h*.42,6,0);bola(0,0,h*.22,r*.36,GL,1.3)
def dahan(h,r,m,lean=0):pipa([(0,0,0),(lean*.3,0,h*.4),(lean,0,h)],[r*1.5,r,r*.8],m)
def jamur(x,y,h,r,m,lean=0,pipih=.42):
    pipa([(x,y,0),(x+lean*.4,y,h*.5),(x+lean,y,h)],[r*.24,r*.13,r*.15],TL);c=x+lean;putar([(.002,-.02),(r*.55,-.06*r),(r*.95,-.1*r),(r,-.03*r),(r*.9,.16*r),(r*.6,r*pipih*.82),(r*.25,r*pipih),(.002,r*pipih*1.04)],m,c,y,h,28);R2=random.Random(int(h*90))
    for i in range(7):a=R2.uniform(0,6.28);q=R2.uniform(.25,.8)*r;bola(c+math.cos(a)*q,y+math.sin(a)*q,h+r*pipih*(1-(q/r)**2.2)*.97,r*.06,HJ if m is JT else CY,.6)
def sulurpohon(n,h,m,tip,r=.95,turun=.5,tb=.06):
    dahan(h,.1,BTG,.05)
    for i in range(n):
        a=2*PI*i/n+R.uniform(-.15,.15);k=r*R.uniform(.8,1.05);z=h+R.uniform(.05,.35);pipa([(.05,0,h*.97),(.05+math.cos(a)*k*.45,math.sin(a)*k*.45,z+.2),(.05+math.cos(a)*k*.85,math.sin(a)*k*.85,z-.08),(.05+math.cos(a)*k,math.sin(a)*k,z-turun)],[tb,tb*1.5,tb*1.2,tb*.35],m,7);bola(.05+math.cos(a)*k,math.sin(a)*k,z-turun-.02,tb*.85,tip)
def semak(n,r,ms,tip=None):
    for i in range(n):a=R.uniform(0,6.28);q=math.sqrt(R.random())*r;h=(1-q/r)*.55+.18;bola(math.cos(a)*q,math.sin(a)*q,h,R.uniform(.2,.34),ms[i%len(ms)],.9,n=10)
    if tip:
        for i in range(9):a=R.uniform(0,6.28);q=R.uniform(.1,1)*r;bola(math.cos(a)*q,math.sin(a)*q-.1,(1-q/r)*.6+.42,.05,tip)
def pohonrimbun(h,r,ms,tip):
    pipa([(0,0,0),(.06,0,h*.5),(0,0,h)],[.16,.1,.08],BTG)
    for i in range(4):a=i*1.57+.4;pipa([(0,0,h*.55),(math.cos(a)*r*.5,math.sin(a)*r*.5,h*.85)],[.06,.035],BTG);pipa([(0,0,.12),(math.cos(a)*.3,math.sin(a)*.3,0)],[.09,.03],BTG)
    for i in range(26):
        a=R.uniform(0,6.28);t=R.uniform(-1,1);q=math.sqrt(1-t*t)*r;bola(math.cos(a)*q*.8,math.sin(a)*q*.8,h+r*.35+t*r*.55,r*R.uniform(.26,.4),ms[i%len(ms)],.8,n=9)
    for i in range(12):a=R.uniform(0,6.28);t=R.uniform(-.2,1);q=math.sqrt(1-t*t)*r;bola(math.cos(a)*q*1.03,math.sin(a)*q*1.03-.05,h+r*.35+t*r*.72,.04,tip)
def peti(c1,rz=-.6,z=0,w=1.9,d=.9,h=.85):
    box(0,0,z,w,d,h,BG,.08,rz);R_=Matrix.Rotation(rz,4,'Z')
    for e in(-.36,0,.36):v=R_@Vector((e*w,0,0));box(v.x,v.y,z-.0+.01,.12,d*1.06,h*1.03,PR,.03,rz)
    for e in(-.18,.18):
        v=R_@Vector((e*w,-d/2-.012,0));kaca(v.x,v.y,z+h*.35,w*.2,h*.28,rz,c1);v=R_@Vector((e*w,0,0));kaca(v.x,v.y,z+h+.012,w*.2,.02,rz,c1,d*.4)
    v=R_@Vector((-w/2-.012,0,0));kaca(v.x,v.y,z+h*.25,d*.5,h*.5,rz+PI/2,GL)
def f_sb8(k=1.):hangar(1.15,3.3,.8,7,rz=-1.12)
K={
'sb0':lambda:pod(1,rib=6),'sb1':lambda:kubahkaca(),'sb2':lambda:hangar(1.,3.1,.72,8,rz=-1.2),
'sb3':lambda:(blok(1.9,1.4,1.1,2),tabung(-.95,-.2,1.9,.24),tabung(-.5,.35,2.2,.2),tabung(.95,.35,1.6,.26),pipa([(-.95,-.2,1.2),(0,-.85,1.0),(.95,-.4,.8)],[.07,.07,.07],PR)),
'sb4':lambda:(alas(1.35,None,8,.08,.7),tabung(-.62,0,1.45,.5),tabung(.62,0,1.45,.5),pipa([(-.2,-.2,.9),(0,-.35,1.1),(.2,-.2,.9)],[.06,.06,.06],BG)),
'sb5':lambda:(alas(.62,None,8),box(0,0,.1,.8,.7,.5,BT,.05,-.4),spir(2.3,.55,5)),
'sb6':lambda:hangar(1.7,2.1,1.1,5),'sb7':lambda:(putar([(1.15,0),(1.15,.14)],BT,n=8,sm=0,rz=PI/8),[pipa([(math.cos(a)*1.02,math.sin(a)*1.02,.1),(math.cos(a)*.98,math.sin(a)*.98,.5),(math.cos(a)*.6,math.sin(a)*.6,.95)],[.08,.07,.07],TL) for a in[i*PI/3 for i in range(6)]],putar([(1.25,0),(1.2,.08),(.75,.4),(.3,.85),(.06,1.2)],PR,0,0,.72,16),rusuk(0,0,.7,1.2,1.25,8,TL,.05,.97),bola(0,0,1.98,.1,MG),bola(0,0,.45,.26,CY)),
'sb8':lambda:f_sb8(),'sb9':lambda:(kubahkaca(1,.7),kubah(-.95,-.55,.05,.36,KC,1),kubah(1.0,-.4,.05,.3,KC,1),rusuk(0,0,.1,1.12,.7,4,PR,.07,.6,.4)),
'sb10':lambda:(menara(1.15,1.0,1.95,BT,1,0,.88,5),busur(0,0,0,1.75,2.15,PR,.07,-.2),busur(0,0,0,1.6,2.1,PR,.06,1.2)),
'sb11':lambda:([pipa([(math.cos(a)*.42,math.sin(a)*.42,0),(math.cos(a)*.2,math.sin(a)*.2,1.1),(math.cos(a)*.28,math.sin(a)*.28,1.75)],[.06,.045,.05],TL) for a in[i*PI/2+.5 for i in range(4)]],putar([(.15,0),(.46,.14),(.46,.2),(.2,.3)],BG,0,0,1.62,16),kubah(0,0,1.86,.34,KC,1.1),putar([(.47,0),(.47,.04)],CY,0,0,1.77,16)),
'tg0':lambda:(peti(CY,-.35,0,1.9,1.1,.85),peti(MG,-.2,.9,1.9,1.1,.8),busur(0,0,0,2.3,1.95,PR,.06,-.3)),'tg1':lambda:(blok(2.1,1.2,1.15,2),busur(.1,0,0,2.4,1.4,PR,.07,.2)),
'tg2':lambda:(blok(1.5,1.3,1.,2),rusuk(0,0,0,1.15,1.5,6,PR,.1,.9),putar([(.45,0),(.5,.25),(.3,.55)],BG,0,0,1.2,12),bola(0,0,1.75,.2,MG),pipa([(-.6,-.5,.7),(-1.3,-.6,.4),(-1.5,-.6,0)],[.13,.12,.14],BG),pipa([(.6,-.4,.7),(1.3,-.4,.4),(1.5,-.4,0)],[.13,.12,.14],BG)),
'tg3':lambda:([pipa([(-1.5+i*.55,0,0),(-1.5+i*.55,.05,.35+i*.24)],[.06,.045],TL) for i in range(5)],pipa([(-1.7,0,.25),(-.6,0,.75),(.7,0,1.35)],[.17,.17,.17],GL),[putar([(.23,0),(.23,.07)],PR,-1.5+i*.44,0,.32+i*.2) for i in range(6)],box(1.05,0,.0,.62,.6,1.2,BT,.05),kubah(1.05,0,1.2,.38,KC,1.1),kaca(1.05,-.31,.5,.3,.3)),
'tg4':lambda:(blok(2.2,1.6,.95,1),kubah(0,0,.9,.72,GL,.8),rusuk(0,0,.7,.95,.95,7,PR,.08,.92),tabung(-.95,.3,2.,.22),tabung(.95,.3,2.,.22),kaca(-.35,-1.02,.12,.5,.55,-.5)),
'tg5':lambda:hangar(1.7,2.5,.95,6,rz=-.95),'tg6':lambda:([pipa([(math.cos(a)*.42,math.sin(a)*.42,0),(math.cos(a)*.16,math.sin(a)*.16,.9),(math.cos(a)*.2,math.sin(a)*.2,1.45)],[.06,.045,.05],TL) for a in[i*PI/2+.5 for i in range(4)]],bola(0,0,1.72,.44,KC,.85),putar([(.46,0),(.46,.05)],CY,0,0,1.7),putar([(.12,0),(.03,.45)],PR,0,0,2.05)),
'tg7':lambda:(alas(1.55,BT,8,.1,.8),putar([(1.0,0),(1.,.04)],CY,0,-.1,.1,8,0,0,PI/8,1,.8),putar([(.8,0),(.8,.06)],BG,0,-.1,.1,8,0,0,PI/8,1,.8),[pipa([(x,.5,.1),(x*1.05,.35,.6),(x*.5,-.1,1.0)],[.09,.07,.05],PR) for x in(-1.2,1.2)],putar([(1.25,0),(1.3,.07),(1.1,.14)],BG,0,.1,.95,12,1,0,0,1,.55),putar([(1.31,0),(1.31,.03)],CY,0,.1,1.0,12,1,0,0,1,.55),kristal(0,-.1,.2,.5,.12,HJ)),
'tg8':lambda:hangar(1.15,2.1,.82,5,rz=-.85),'tg9':lambda:(putar([(1.,0),(1.02,.3),(.95,.45)],BT,0,0,0,10,0,.03),[pipa([(math.cos(a)*1.05,math.sin(a)*1.05,0),(math.cos(a)*1.0,math.sin(a)*1.0,.5),(math.cos(a)*q,math.sin(a)*q,h)],[.1,.085,.03],PR) for a,q,h in((.2,.75,1.),(1.2,.4,1.25),(2.2,.55,1.2),(3.1,.9,.8),(4.6,.95,.65))],batu(.5,-.9,.05,.22,R,BT),batu(-.7,-.85,.05,.17,R,BT),bola(0,-.1,.4,.3,HJ,.6),kristal(.35,-.2,.4,.6,.1,KU,.1)),
'tg10':lambda:(blok(.62,.6,.42,1),spir(2.4,.34,4),putar([(.02,0),(.2,.08),(.24,.16)],BT,.24,-.1,1.25,16),putar([(.02,0),(.16,.06),(.2,.13)],BT,-.2,-.1,1.6,16)),
'tg11':lambda:(alas(.8,None,8),pipa([(0,0,.1),(-.35,0,.8),(-.1,0,1.5),(.7,0,1.95),(1.35,0,1.6),(1.45,0,1.15)],[.32,.24,.2,.15,.11,.06],PR,12),[pipa([(1.45,0,1.2),(1.45+x,y,1.0),(1.45+x*.6,y*.6,.72)],[.05,.045,.02],TL) for x,y in((.2,0),(-.18,.1),(0,-.2))],kristal(1.45,0,.62,.45,.09,KR),bola(-.2,-.2,.95,.14,CY),pipa([(0,0,.1),(.5,.2,.35),(.8,.3,0)],[.16,.1,.08],PR)),
'mc0':lambda:menara(1.1,1.0,2.75,BG,1,.5,.86,10),'mc1':lambda:(menara(1.0,1.0,2.6,BT,1,0,.8,9,8),busur(0,0,0,1.7,2.7,PR,.06,.4),busur(0,0,0,1.7,2.7,PR,.06,-1.1)),
'mc2':lambda:(menara(1.55,1.2,1.95,BT,1,0,.94,6),busur(0,0,0,2.4,2.1,PR,.075,-.3),busur(0,0,0,2.2,2.1,PR,.075,1.)),
'mc3':lambda:(blok(2.6,1.7,.62,1,-.25),kubah(0,-.1,.7,.62,KC,1.1),rusuk(0,-.1,.6,.72,.85,6,PR,.05,.95),kubah(-1.0,-.2,.68,.36,KC,1),kubah(1.0,.0,.68,.36,KC,1)),
'mc4':lambda:([(kubah(x,0,1.15,.52,KC if x==0 else GL,1),putar([(.52,0),(.52,1.15)],BT,x,0,0,10,0,.03),rusuk(x,0,.1,.56,1.62,6,PR,.05,.95),kaca(x,-.53,.12,.24,.42),kaca(x,-.53,.72,.3,.2,0,GL)) for x in(-.98,0,.98)],box(0,.1,0,2.6,.8,.95,BT,.04)),
'mc5':lambda:(box(0,.2,0,3.1,1.3,.5,BT,.05),lorong(0,0,.05,1.9,1.9,1.25,KC,0),[busur(0,0,.05,2.05,1.33,PR,.06,0,(i-2)*.45) for i in range(5)],lorong(0,-.96,.05,1.2,.04,.8,GL),kaca(0,-1.0,.08,.4,.4),[kaca(x,-.46,.2,.4,.14) for x in(-1.25,1.25)]),
'mc6':lambda:(blok(2.3,1.4,1.5,3,-.2),putar([(.5,0),(.5,.05)],CY,-.3,0,1.62,6,0),box(0,-.75,0,.6,.3,1.2,GL,.03,-.2),kubah(1.0,-.6,.1,.42,KC,1),kubah(-1.15,-.5,.1,.42,KC,1),pipa([(.6,.2,1.6),(.7,.2,2.0)],[.05,.02],TL)),
'mc7':lambda:([(putar([(1.32-.05*i,0),(1.32-.05*i,.16)],BT,0,0,i*.42,10,0,.03,.2,1,.72),putar([(1.12-.05*i,0),(1.12-.05*i,.26)],GL if i%2 else BG,0,0,i*.42+.16,10,0,0,.2,1,.72),putar([(1.335-.05*i,0),(1.335-.05*i,.035)],CY,0,0,i*.42+.06,10,0,0,.2,1,.72)) for i in range(4)],putar([(1.1,0),(1.1,.1)],BT,0,0,1.68,10,0,.02,.2,1,.72)),
'mc8':lambda:([box(0,0,i*.42,1.3,1.1,.09,BT,.02,-.4) for i in range(6)],[pipa([(math.cos(a)*.78,math.sin(a)*.7,0),(math.cos(a+.25)*.8,math.sin(a+.25)*.72,1.1),(math.cos(a+.1)*.62,math.sin(a+.1)*.6,2.3)],[.09,.07,.05],PR) for a in[i*PI/3 for i in range(6)]],bola(0,0,1.1,.42,CY,1.7),pipa([(0,0,2.1),(-.2,0,2.5),(.8,0,2.75)],[.08,.07,.03],TL)),
'mc9':lambda:(putar([(.9,0),(.95,.1)],BT,n=8,sm=0),pipa([(-.8,.3,0),(-.85,.2,.7),(-.1,0,1.05)],[.08,.06,.05],TL),pipa([(.8,.3,0),(.85,.2,.7),(.1,0,1.05)],[.08,.06,.05],TL),putar([(1.25,0),(1.1,.1),(.4,.3),(.05,.36)],JM,0,0,.82,20,1,0,0,1,.75),box(0,-.2,.1,1.1,.4,.4,BG,.04),[bola(-.4+i*.27,-.3,.56,.09,[HJ,MG,CY,HJ][i]) for i in range(4)]),
'mc10':lambda:(kubah(-.35,0,.05,.88,GL,1.15),rusuk(-.35,0,0,.92,1.1,7,PR,.075,.96),kubah(.85,-.15,.05,.55,KC,1),rusuk(.85,-.15,0,.57,.6,5,TL,.05,.9),putar([(1.6,0),(1.6,.06)],BT,.1,0,0,10,0,.02,0,1,.7),lorong(-.5,-.92,.05,.42,.3,.5,BG,.1),kaca(-.52,-1.08,.08,.22,.34,.1)),
'mc11':lambda:([box(0,.55-i*.28,0,2.9-i*.12,.28,1.35-i*.3,BT,.03) for i in range(4)],[pipa([(x,.72,0),(x*1.02,.8,1.4),(x*.98,.1,1.75)],[.1,.08,.04],PR) for x in(-1.35,-.7,0,.7,1.35)],[kaca(0,.55-i*.28-.142,1.2-i*.3,2.5,.04) for i in range(4)]),
'al0':lambda:sulurpohon(11,.95,DN,MG,.95,.55,.075),'al1':lambda:sulurpohon(9,1.05,DU,CY,.9,.4,.075),
'al2':lambda:(pipa([(0,0,0),(.12,0,.7),(-.1,0,1.4),(-.05,0,1.7)],[.12,.09,.07,.06],BTG),[pipa([(-.05,0,1.65),(-.05+math.cos(a)*.4,math.sin(a)*.4,1.95),(-.05+math.cos(a)*.68,math.sin(a)*.68,1.6),(-.05+math.cos(a)*.5,math.sin(a)*.5,1.38)],[.05,.08,.06,.03],DN,7) for a in[i*.9 for i in range(7)]],bola(-.05,0,1.72,.12,HJ)),
'al3':lambda:[pipa([(0,0,0),(math.cos(a)*.18,math.sin(a)*.18,h*.5),(math.cos(a)*k,math.sin(a)*k,h),(math.cos(a)*k*1.5,math.sin(a)*k*1.5,h*.82)],[.06,.09,.17,.03],DU if i%2 else DN,8) and bola(math.cos(a)*k,math.sin(a)*k-.03,h+.12,.05,CY) for i,(a,k,h) in enumerate([(j*.8,.3+.1*(j%3),1.0+.18*(j%4)) for j in range(8)])],
'al4':lambda:(jamur(0,0,1.0,.85,JM),jamur(-.62,-.35,.45,.36,JM),jamur(.6,-.3,.6,.32,JM)),'al5':lambda:(jamur(0,0,1.25,.62,JT,.1,.5),jamur(-.42,-.2,.6,.3,JT)),
'al6':lambda:[kristal(R.uniform(-.35,.35),R.uniform(-.25,.25),0,R.uniform(.7,1.7),.055,KR if i%3 else HJ,R.uniform(-.25,.25),0) for i in range(15)],'al7':lambda:(pohonrimbun(.7,.62,[DN,DU,DN],CY),) if 0 else (pipa([(0,0,0),(.1,0,.4),(-.05,0,.75)],[.12,.07,.07],BTG),[pipa([(0,0,.6),(math.cos(a)*.6,math.sin(a)*.6,.85)],[.05,.03],BTG) for a in[i*1.05 for i in range(6)]],putar([(.002,-.02),(.9,-.02),(1.05,.05),(.8,.2),(.3,.28),(.002,.29)],DU,0,0,.85,30),putar([(1.06,0),(1.06,.025)],CY,0,0,.88)),
'al8':lambda:semak(20,.8,[DN,DU,DN],HJ),'al9':lambda:(batu(0,.1,.1,.55,R,TG,.5),gugus(R,7,KR,1.5,.8)),'al10':lambda:(batu(0,.1,.08,.6,R,TG,.45),gugus(R,8,KU,1.25,.9)),
'al11':lambda:([batu(R.uniform(-.25,.25),R.uniform(-.15,.15),.35+i*.32,.62-i*.06,R,TG,.7) for i in range(5)],kristal(.42,-.4,.5,.7,.11,KR,.25,-.1),kristal(-.4,-.4,.9,.6,.1,KR,-.2,-.1),kristal(.1,-.3,1.7,.55,.1,KU,.05)),
'ld0':lambda:peti(CY),'ld1':lambda:peti(MG),'ld2':lambda:(peti(CY,-.6,0,1.5,.9,.8),peti(HJ,-.6,.84,1.5,.9,.8)),
'ld3':lambda:(box(-.85,0,0,.3,.34,.85,PR,.06,-.4),box(.85,-.7,0,.3,.34,.85,PR,.06,-.4),kaca(0,-.35,.12,1.5,.6,-.4),box(0,-.35,0,1.6,.3,.14,BG,.03,-.4)),
'ld4':lambda:(batu(-.6,0,.3,.42,R,BT,1.1),batu(.0,-.1,.15,.35,R,BT,.8),batu(.6,-.2,.25,.36,R,BT,1.),pipa([(-.8,.1,0),(-.5,.1,.9),(.1,0,1.0)],[.1,.08,.03],PR),pipa([(.8,-.1,0),(.6,-.1,.7),(.2,-.1,.85)],[.09,.07,.03],PR)),
'ld5':lambda:[pipa([(-.95+i*.21,.35-i*.09,0),(-.95+i*.21,.2-i*.09,.42+.08*(i%2)),(-.9+i*.21,-.1-i*.09,.46)],[.12,.11,.04],TL) for i in range(10)],
'ld6':lambda:[(putar([(.36,0),(.36,.55)],BG,x,y,z,6,0,.04),putar([(.37,0),(.37,.07)],c,x,y,z+.24,6,0),putar([(.2,0),(.2,.02)],c,x,y,z+.56,6,0)) for x,y,z,c in((-.45,0,0,CY),(.4,-.1,0,HJ),(0,-.5,0,MG),(0,-.1,.58,CY))],
'ld7':lambda:[tabung(x,y,1.0,.26,BG) for x,y in((-.35,.2),(.35,.2),(-.1,-.35),(.55,-.3))],
'ld8':lambda:(bola(0,0,.42,.62,BG,.52,1.65,.9),bola(-.35,-.1,.6,.4,GL,.6,1.1,.85),pipa([(-1.,-.35,.35),(0,-.6,.32),(1.,-.35,.4)],[.05,.09,.05],PR),pipa([(.5,-.3,.6),(.9,-.2,1.0),(1.25,-.1,.95)],[.07,.06,.02],PR),bola(.95,0,.45,.12,MG),batu(-.9,-.5,.08,.16,R)),
'ld9':lambda:([pipa([(x,y,.55),(x*1.5,y*1.7,.62),(x*1.6,y*2.0,0)],[.1,.09,.06],PR) for x in(-.6,0,.6) for y in(-.35,.35)],bola(0,0,.68,.6,BG,.5,1.6,.95),kubah(-.65,-.05,.75,.32,KC,1),putar([(.42,0),(.52,.28)],BT,.4,0,.85,8,0,.03),kristal(.4,0,1.0,.42,.13,KU),kristal(.55,-.15,1.0,.32,.1,KR,.08)),
'ld10':lambda:[bola(x,y,z,.3,DU,1.25) and bola(x,y-.12,z+.12,.17,HJ,1.2) for x,y,z in((-.5,0,.34),(.5,0,.34),(0,-.35,.34),(0,.3,.34),(0,0,.78))],
'ld11':lambda:(putar([(.75,0),(.8,.12),(.7,.62),(.6,.7)],BG,0,0,0,6,0,.05),putar([(.81,0),(.81,.05)],HJ,0,0,.3,6,0),[pipa([(math.cos(a)*.8,math.sin(a)*.8,0),(math.cos(a)*1.05,math.sin(a)*1.05,.6),(math.cos(a)*.85,math.sin(a)*.85,1.15)],[.09,.08,.03],PR) for a in[i*PI/3+.5 for i in range(6)]],putar([(.5,0),(.5,.03)],HJ,0,0,.72,6,0),kristal(0,0,.8,.85,.2,HJ)),
}
def layang(n):# kendaraan melayang, hidung ke -Y: 0 pengangkut, 1 bus bulat, 2 motor capung
    if n==0:
        bola(0,.1,.52,.62,BG,.55,.95,1.75);bola(0,-.45,.72,.42,KC,.75,.95,1.25);box(0,.75,.55,.9,.9,.28,PR,.08)
        for x in(-1,1):
            pipa([(x*.35,-1.35,.4),(x*.85,-.6,.45),(x*.9,.5,.5),(x*.6,1.35,.7)],[.05,.13,.14,.05],PR);putar([(.02,0),(.26,.03),(.3,.12),(.1,.2)],BG,x*.85,-.75,.12,20);putar([(.02,0),(.26,.03),(.3,.12),(.1,.2)],BG,x*.85,.85,.12,20)
            for y in(-.75,.85):putar([(.29,0),(.29,.05)],CY,x*.85,y,.17,20)
        for x in(-.25,.25):bola(x,1.13,.62,.13,MG);bola(x*1.3,-1.02,.5,.08,HJ)
        kristal(0,.75,.8,.5,.13,KU);kristal(.22,.85,.8,.36,.1,KR,.1)
    elif n==1:
        bola(0,0,.75,.78,BT,.8,.95,1.55);busur(0,0,.05,1.62,1.42,PR,.07,0,-.55);busur(0,0,.05,1.66,1.46,PR,.07,0,.05);busur(0,0,.05,1.56,1.4,PR,.07,0,.65);bola(0,-.78,.88,.5,KC,.75,.95,.9)
        for x in(-1,1):
            for y in(-.6,0,.6):bola(x*.68,y,.85,.15,CY,1,.5,1.2)
        putar([(.6,0),(.8,.06),(.75,.16)],BG,0,0,.1,24,1,0,0,.95,1.5);putar([(.81,0),(.81,.05)],HJ,0,0,.12,24,1,0,0,.95,1.5);bola(-.3,1.12,.7,.1,MG);bola(.3,1.12,.7,.1,MG)
    else:
        pipa([(0,-1.25,.5),(0,-.6,.75),(0,.1,.6),(0,.8,.72),(0,1.4,.95)],[.04,.17,.22,.15,.03],PR,12);bola(0,-.05,.86,.18,BG,.5,.8,1.8);bola(0,-.72,.88,.15,CY)
        for y in(-1.0,.95):putar([(.02,0),(.3,.03),(.34,.12),(.1,.22)],BG,0,y,.1,22);putar([(.35,0),(.35,.05)],MG if y>0 else CY,0,y,.16,22)
        for x in(-1,1):pipa([(0,-.6,.85),(x*.35,-.62,1.05),(x*.55,-.5,1.08)],[.05,.045,.03],TL);pipa([(0,.5,.7),(x*.45,.95,.95),(x*.62,1.35,.8)],[.05,.04,.015],TL)
def kapal():# kapal pembawa dilihat dari atas, hidung ke atas layar
    bola(0,0,.4,.5,BG,.5,.9,2.4);bola(0,.75,.62,.28,KC,.7,.9,1.4)
    for x in(-1,1):
        pipa([(x*.3,.6,.4),(x*1.1,.35,.42),(x*1.75,-.35,.4),(x*1.6,-1.0,.4)],[.2,.17,.11,.03],PR,10);pipa([(x*.25,-.2,.4),(x*.8,-.5,.4),(x*1.0,-1.25,.4)],[.13,.1,.03],PR,10);putar([(.2,0),(.2,.06)],CY,x*.95,.22,.55,20);bola(x*.32,-1.05,.45,.12,MG)
    pipa([(0,-.8,.4),(0,-1.5,.45),(0,-1.9,.5)],[.16,.1,.02],TL)
def payung():
    putar([(1.2,0),(1.16,.12),(.95,.42),(.55,.68),(.12,.78),(.002,.79)],JM,0,0,1.15,28)
    for i in range(8):a=i*PI/4;pipa([(math.cos(a)*1.17,math.sin(a)*1.17,1.17),(math.cos(a)*.9,math.sin(a)*.9,.6),(math.cos(a)*.12,math.sin(a)*.12,0)],[.04,.025,.02],DU);bola(math.cos(a+.39)*.85,math.sin(a+.39)*.85-.02,1.66,.08,CY)
    bola(0,0,1.95,.1,HJ)
for i_ in range(12):K[f'kd{i_}']=lambda q=i_//4:layang(q)
K['pesawat']=kapal;K['parasut']=payung
SUDUT={**{f'kd{i}':((46,0),(27,PI/2),(27,-PI/2),(46,PI))[i%4] for i in range(12)},'pesawat':(89,0),'parasut':(24,0)}
def render(n,W,H,el=33,az=0):
    global S,C
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection;bahan();R.seed(sum(map(ord,n))*7);K[n]();bpy.context.view_layer.update()
    e=math.radians(el);cam=bpy.data.cameras.new('c');cam.type='ORTHO';co=bpy.data.objects.new('c',cam);C.objects.link(co);co.rotation_euler=(PI/2-e,0,az);S.camera=co;Rm=co.rotation_euler.to_matrix();ri,up,bk=Rm.col[0],Rm.col[1],Rm.col[2]
    dg=bpy.context.evaluated_depsgraph_get();X=[];Y=[]
    for o in C.objects:
        if o.type!='MESH':continue
        q=o.evaluated_get(dg).to_mesh()
        for v in q.vertices:p=o.matrix_world@v.co;X.append(p.dot(ri));Y.append(p.dot(up))
    x0,x1,y0,y1=min(X),max(X),min(Y),max(Y);w,h=(x1-x0)*1.015,(y1-y0)*1.015;co.location=ri*(x0+x1)/2+up*(y0+y1)/2+bk*30;cam.clip_end=99
    k=max(W/w,H/h);cam.ortho_scale=max(w,h);rw,rh=max(8,round(w*300/max(w,h))),max(8,round(h*300/max(w,h)));S.render.resolution_x,S.render.resolution_y=rw,rh;S.render.resolution_percentage=100
    for a,b,p,c in((55,-38,3.6,(1,.93,.82)),(35,140,1.1,(.45,.75,1)),(20,60,.9,(.85,.4,1))):
        l=bpy.data.lights.new('l','SUN');l.energy=p;l.color=c;l.angle=.12;lo=bpy.data.objects.new('l',l);C.objects.link(lo);lo.rotation_euler=(math.radians(90-a),0,math.radians(b))
    w_=bpy.data.worlds.new('w');S.world=w_;w_.use_nodes=True;w_.node_tree.nodes['Background'].inputs[0].default_value=(.46,.44,.62,1);w_.node_tree.nodes['Background'].inputs[1].default_value=.75
    S.render.engine='CYCLES';S.cycles.samples=SPP;S.cycles.use_denoising=True;S.cycles.max_bounces=4;S.render.film_transparent=True;S.view_settings.view_transform='Standard';S.view_settings.exposure=-.35;S.render.image_settings.color_mode='RGBA';S.render.filepath=f'/tmp/al/_{os.getpid()}.png';bpy.ops.render.render(write_still=True)
    I=cv2.imread(S.render.filepath,-1).astype(np.float32);I[...,:3]*=I[...,3:]/255;return I
if __name__=='__main__':
    for n in(sys.argv[3:]or list(K)):
        f=f'game/m/{n}.webp' if n[:2]=='kd' else f'game/b/{n}.webp' if n in('pesawat','parasut') else f'aset/potongan/{n}.webp';o=cv2.imread(f,-1);H,W=o.shape[:2];I=render(n,W,H,*SUDUT.get(n,()));h,w=I.shape[:2]
        # isi kotak yang sama dengan potongan lama; boleh tertarik sampai 22%, sisanya diberi ruang
        r=(w/h)/(W/H);tw,th=W,H
        if r>1:th=max(H/1.0*(1/r)*1.22 if r>1.22 else H,1);th=min(H,th)
        else:tw=min(W,W*r*1.22 if r<1/1.22 else W)
        J=cv2.resize(I,(round(tw),round(th)),interpolation=cv2.INTER_AREA if w>tw else cv2.INTER_CUBIC);O=np.zeros((H,W,4),np.float32);x=(W-J.shape[1])//2;O[H-J.shape[0]:,x:x+J.shape[1]]=J;a=np.clip(O[...,3:],0,255);O[...,:3]=np.clip(O[...,:3]*255/np.maximum(a,1),0,255);O[...,3:]=a
        cv2.imwrite(f'{OUT}/{n}.png',O.astype(np.uint8));print(n,W,H,round(r,2),flush=True)
