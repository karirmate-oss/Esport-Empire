# Model 3D untuk layar profil (lemari, panggung, tiang, panji, piala Royale). Perlu: pip install bpy. pakai: python3 alat/profil3d.py <nama> <sampel> <hasil.png>
# kayu.png dan bc.ttf dibaca dari /tmp/tiga
import bpy,math,sys,random
from mathutils import Vector
random.seed(3);APA=sys.argv[1];SPP=int(sys.argv[2]);OUT=sys.argv[3]
bpy.ops.wm.read_factory_settings(use_empty=True);C=bpy.context.scene;COL=C.collection
def mat(n,c=(.8,.8,.8),m=0,r=.4,**k):
    M=bpy.data.materials.new(n);M.use_nodes=True;b=M.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=m;b.inputs['Roughness'].default_value=r
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return M
def gores(M,s=60,f=.06,rr=(.12,.3)):# goresan halus supaya logam tidak mulus seperti plastik
    t=M.node_tree;N=t.nodes;b=N['Principled BSDF'];g=N.new('ShaderNodeNewGeometry');n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=s;n.inputs['Detail'].default_value=5;t.links.new(g.outputs['Position'],n.inputs['Vector'])
    q=N.new('ShaderNodeMapRange');q.inputs['To Min'].default_value=rr[0];q.inputs['To Max'].default_value=rr[1];t.links.new(n.outputs[0],q.inputs['Value']);t.links.new(q.outputs[0],b.inputs['Roughness'])
    u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=f;u.inputs['Distance'].default_value=.01;t.links.new(n.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal']);return M
EM=gores(mat('emas',(.93,.56,.15),1),40,.05,(.13,.27));PR=gores(mat('perak',(.74,.76,.8),1),40,.05,(.12,.26));PG=gores(mat('perunggu',(.63,.30,.13),1),40,.05,(.18,.34));HT=mat('hitam',(.012,.012,.015),0,.22,Coat_Weight=.6);BJ=gores(mat('baja',(.24,.25,.28),1),70,.1,(.28,.42));KN=gores(mat('kuningan',(.83,.56,.23),1),160,.12,(.28,.42));TT=mat('tinta',(.03,.018,.008),0,.5)
KR=mat('kristal',(.93,.97,1),0,.03,Transmission_Weight=1.,IOR=1.5);UG=mat('ungu',(.36,.12,.85),0,.05,Transmission_Weight=.75,IOR=1.45,Emission_Color=(.35,.08,.9,1),Emission_Strength=.35);BR=mat('biru',(.35,.68,1.),0,.05,Transmission_Weight=.8,IOR=1.5,Emission_Color=(.1,.4,.9,1),Emission_Strength=.1);MR=mat('delima',(.75,.02,.04),0,.05,Transmission_Weight=.6,IOR=1.7)
BL=mat('beludru',(.20,.012,.03),0,.9,Sheen_Weight=1.);KC=mat('kaca',(.86,.97,.93),0,.02,Transmission_Weight=1.,IOR=1.45)
def marmer():
    M=mat('marmer',(.02,.02,.023),0,.12,Coat_Weight=.5);t=M.node_tree;N=t.nodes;g=N.new('ShaderNodeNewGeometry');n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=4;n.inputs['Detail'].default_value=9;n.inputs['Distortion'].default_value=2.2;r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.485;e[0].color=(.012,.012,.015,1);e[1].position=.5;e[1].color=(.42,.4,.38,1);x=e.new(.515);x.color=(.012,.012,.015,1);t.links.new(g.outputs['Position'],n.inputs['Vector']);t.links.new(n.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],N['Principled BSDF'].inputs['Base Color']);return M
MM=marmer();IMG=bpy.data.images.load('/tmp/tiga/kayu.png')
def kayu(rot,k=1.):
    M=mat('kayu',r=.58);t=M.node_tree;N=t.nodes;b=N['Principled BSDF'];g=N.new('ShaderNodeNewGeometry');p=N.new('ShaderNodeMapping');p.inputs['Scale'].default_value=(.42,.42,.42);p.inputs['Rotation'].default_value=(0,0,math.pi/2 if rot else 0);p.inputs['Location'].default_value=(random.random(),random.random(),0);i=N.new('ShaderNodeTexImage');i.image=IMG;i.projection='BOX';i.projection_blend=.1;h=N.new('ShaderNodeHueSaturation');h.inputs['Value'].default_value=k
    t.links.new(g.outputs['Position'],p.inputs[0]);t.links.new(p.outputs[0],i.inputs[0]);t.links.new(i.outputs[0],h.inputs['Color']);t.links.new(h.outputs[0],b.inputs['Base Color']);u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=.22;u.inputs['Distance'].default_value=.02;t.links.new(i.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal']);return M
KV,KH,KB=kayu(1,1.1),kayu(0,1.1),kayu(1,1.2)
def obj(me,m,sm=0,bev=0,seg=3):
    o=bpy.data.objects.new('o',me);COL.objects.link(o);me.materials.append(m)
    if sm:
        for p in me.polygons:p.use_smooth=True
    if bev:x=o.modifiers.new('b','BEVEL');x.width=bev;x.segments=seg;x.limit_method='ANGLE';x.angle_limit=.6
    return o
def mesh(v,f):me=bpy.data.meshes.new('m');me.from_pydata(v,[],f);me.validate();me.update();return me
def kotak(x0,y0,z0,x1,y1,z1,m,b=.012):return obj(mesh([(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]),m,0,b)
def tr(P,s,x,y,z):return[(a*s+x,b*s+y,c*s+z) for a,b,c in P]
def bubut(P,m,s,x,y,z,n=64,sm=1,ob=None):# P: (jari2,tinggi)
    v=[];f=[]
    for r,h in P:
        for i in range(n):a=2*math.pi*i/n+(math.pi/n if n<12 else 0);v.append((r*math.cos(a),h,r*math.sin(a)))
    for j in range(len(P)-1):
        for i in range(n):k=(i+1)%n;f.append((j*n+i,(j+1)*n+i,(j+1)*n+k,j*n+k))
    f+=[tuple(range(n)),tuple(reversed(range((len(P)-1)*n,len(P)*n)))];o=obj(mesh(tr(v,s,x,y,z),f),m,sm,.012*s if n<12 or not sm else 0,2)
    if sm:e=o.modifiers.new('e','EDGE_SPLIT');e.split_angle=.7
    return o
def lempeng(P,d,m,s,x,y,z,b=.03,rx=0,ry=0,rz=0,L=(0,0,0)):# bentuk datar yang ditebalkan dan dimiringkan tepinya
    n=len(P);v=[(a,c,-d/2) for a,c in P]+[(a,c,d/2) for a,c in P];f=[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    from mathutils import Euler
    R=Euler((rx,ry,rz)).to_matrix();v=[tuple(R@Vector(p)+Vector(L)) for p in v];o=obj(mesh(tr(v,s,x,y,z),f),m,0,b*s,3);return o
def pipa(P,r,m,s,x,y,z,taper=None):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r*s;c.bevel_resolution=5;c.use_fill_caps=True;q=c.splines.new('NURBS');q.points.add(len(P)-1);q.use_endpoint_u=True;q.order_u=4;q.resolution_u=14
    for i,p in enumerate(tr(P,s,x,y,z)):q.points[i].co=(*p,1);q.points[i].radius=taper(i/(len(P)-1)) if taper else 1
    o=bpy.data.objects.new('c',c);c.materials.append(m);COL.objects.link(o);return o
FT=bpy.data.fonts.load('/tmp/tiga/bc.ttf')
def teks(t,x,y,z,s,m,mx=9,e=.002,al='CENTER'):
    c=bpy.data.curves.new('t','FONT');c.body=t;c.font=FT;c.size=s;c.align_x=al;c.align_y='CENTER';c.extrude=e;c.materials.append(m);o=bpy.data.objects.new('t',c);o.location=(x,y,z);COL.objects.link(o);bpy.context.view_layer.update()
    if o.dimensions.x>mx:o.scale.x=mx/o.dimensions.x
def bintang(n,a,b):return[((a if i%2==0 else b)*math.sin(i*math.pi/n),(a if i%2==0 else b)*math.cos(i*math.pi/n)) for i in range(2*n)][::-1]
# ---- piala, tinggi kira-kira 1.9 satuan sebelum skala, alas di y=0 ----
def cangkir(m,s,x,y,z,kuping=1,bibir=.52):
    bubut([(.34,0),(.36,.05),(.33,.1),(.2,.17),(.1,.28),(.07,.45),(.13,.52),(.07,.58),(.09,.66),(.26,.78),(.4,.98),(.46,1.2),(bibir-.03,1.45),(bibir,1.6),(bibir+.02,1.63),(bibir-.03,1.63),(.42,1.35),(.1,1.0),(.01,.98)],m,s,x,y,z)
    if kuping:
        for q in(1,-1):pipa([(q*.42,1.02,0),(q*.62,1.0,0),(q*.84,1.22,0),(q*.8,1.56,0),(q*.62,1.62,0),(q*.47,1.45,0)],.035,m,s,x,y,z)
def sayap(m,m2,s,x,y,z):
    cangkir(m,s,x,y,z,0,.42)
    for q in(1,-1):
        for i in range(5):
            l=.78-i*.1;P=[(0,0),(l*.5,.07),(l,.02),(l*.62,-.07),(.04,-.1)];P=P if q>0 else[(-a,b) for a,b in P[::-1]]
            lempeng(P,.05,m2,s,x,y,z,.012,0,-q*.28,q*(1.02-i*.23),(q*(.36-i*.02),1.36-i*.12,.02+i*.012))
    lempeng([(math.cos(i*math.pi/3)*.12,math.sin(i*math.pi/3)*.15) for i in range(6)],.08,MR,s,x,y,z,.03,L=(0,1.2,.42))
def mahkota(s,x,y,z):# kristal bersegi dengan mahkota emas
    bubut([(.52,0),(.52,.09),(.45,.13),(.45,.2),(.36,.26)],EM,s,x,y,z,8,0);bubut([(.3,.26),(.36,.5),(.25,.9),(.4,1.42)],KR,s,x,y,z,8,0);bubut([(.12,.3),(.05,.8),(.14,1.38)],BR,s*.98,x,y+.02*s,z,6,0)
    bubut([(.42,1.4),(.45,1.42),(.45,1.54),(.42,1.56),(.38,1.56),(.38,1.4)],EM,s,x,y,z,64)
    for i in range(8):
        a=i*math.pi/4+math.pi/8;h=.42 if i%2 else .3;lempeng([(-.16,0),(.16,0),(.05,h*.45),(0,h),(-.05,h*.45)],.045,EM,s,x,y,z,.014,0,a,0,(.42*math.sin(a),1.54,.42*math.cos(a)));bubut([(0.001,-.05),(.036,-.03),(.05,0),(.036,.03),(.001,.05)],MR if i%2 else EM,s,x+.42*math.sin(a)*s,y+(1.56+h)*s,z+.42*math.cos(a)*s,20)
        if i<8:pipa([(.3*math.sin(a),.24,.3*math.cos(a)),(.42*math.sin(a),.6,.42*math.cos(a)),(.33*math.sin(a),1.0,.33*math.cos(a)),(.43*math.sin(a),1.42,.43*math.cos(a))],.017,EM,s,x,y,z)
def pusaran(s,x,y,z):# tiga bilah emas memutar menggenggam bola kristal
    bubut([(.5,0),(.52,.05),(.5,.1),(.3,.16),(.2,.24),(.1,.3)],EM,s,x,y,z)
    for k in range(3):
        v=[];f=[];n=46
        for i in range(n+1):
            t=i/n;a=k*2*math.pi/3+t*2.5+.2;r=.10+.05*math.sin(t*3)+.44*max(0,t-.35)**1.25*1.55;h=.22+t*1.62;w=.20*math.sin(math.pi*min(1,t*.9+.12))**.7+.015;th=.028*(1-t*.6)
            u=Vector((math.cos(a),0,math.sin(a)));tg=Vector((-math.sin(a),.55,math.cos(a))).normalized();p=u*r+Vector((0,h,0))
            for A,B in((-w,-th),(w,-th),(w,th),(-w,th)):v.append(tuple(p+tg*A+u*B))
        for i in range(n):
            for j in range(4):f.append((i*4+j,(i+1)*4+j,(i+1)*4+(j+1)%4,i*4+(j+1)%4))
        f+=[(0,1,2,3),(n*4+3,n*4+2,n*4+1,n*4)];o=obj(mesh(tr(v,s,x,y,z),f),EM,1,.006*s,2);o.modifiers.new('e','EDGE_SPLIT').split_angle=.8
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.37*s,location=(x,y+1.42*s,z));bpy.context.object.data.materials.append(KR);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.16*s,location=(x,y+1.42*s,z));bpy.context.object.data.materials.append(BR)
def perisai(s,x,y,z):
    P=lambda k:[(0,1.0*k),(.3*k,.86*k),(.56*k,.9*k),(.54*k,.3*k),(.36*k,-.2*k),(0,-.52*k),(-.36*k,-.2*k),(-.54*k,.3*k),(-.56*k,.9*k),(-.3*k,.86*k)][::-1]
    lempeng([(-.34,0),(.34,0),(.12,.5),(-.12,.5)],.3,BJ,s,x,y,z,.02);lempeng(P(1),.13,EM,s,x,y,z,.03,L=(0,.86,.02));lempeng(P(.88),.13,BJ,s,x,y,z,.03,L=(0,.88,.06));lempeng(bintang(5,.27,.12),.1,EM,s,x,y,z,.02,L=(0,1.14,.13));lempeng([(-.3,.05),(0,-.12),(.3,.05),(.3,-.06),(0,-.24),(-.3,-.06)][::-1],.07,EM,s,x,y,z,.015,L=(0,.8,.13))
def lintang(s,x,y,z):# bintang perak di tiang
    bubut([(.32,0),(.34,.05),(.2,.12),(.09,.3),(.06,.75),(.1,1.02),(.13,1.08)],PR,s,x,y,z);lempeng(bintang(8,.56,.24),.13,PR,s,x,y,z,.035,L=(0,1.48,0));lempeng(bintang(8,.3,.13),.24,EM,s,x,y,z,.03,L=(0,1.48,0));bubut([(.001,-.1),(.08,-.05),(.1,0),(.08,.05),(.001,.1)],BR,s,x,y+1.48*s,z+.14*s,8,0)
def cincin(s,x,y,z):
    bubut([(.34,0),(.36,.06),(.18,.14),(.07,.34),(.06,.62),(.13,.7)],EM,s,x,y,z);bubut([(.001,-.3),(.12,-.27),(.22,-.2),(.28,-.1),(.3,0),(.28,.1),(.22,.2),(.12,.27),(.001,.3)],PR,s,x,y+1.22*s,z)
    for a,b in((.5,.3),(-.55,.35),(.05,1.25)):bpy.ops.mesh.primitive_torus_add(major_radius=.5*s,minor_radius=.032*s,major_segments=80,minor_segments=14,location=(x,y+1.22*s,z),rotation=(a+math.pi/2*0,b,0));o=bpy.context.object;o.data.materials.append(EM);[setattr(p,'use_smooth',True) for p in o.data.polygons]
def gunungan(s,x,y,z):
    P=[(-.2,0),(-.26,.18),(-.5,.42),(-.56,.7),(-.4,1.0),(-.22,1.3),(-.07,1.62),(0,1.82),(.07,1.62),(.22,1.3),(.4,1.0),(.56,.7),(.5,.42),(.26,.18),(.2,0)][::-1]
    bubut([(.38,-.0),(.38,.1),(.26,.16)],HT,s,x,y,z);lempeng(P,.09,EM,s,x,y,z,.025,L=(0,.12,0));lempeng([(a*.86,b*.86+.1) for a,b in P],.1,PG,s,x,y,z,.02,L=(0,.12,.03))
    for q in(1,-1):
        for i in range(4):h=.45+i*.28;w=(.4,.4,.27,.14)[i];pipa([(0,h-.1,.1),(q*w*.6,h-.08,.1),(q*w,h+.08,.1),(q*w*.6,h+.2,.1),(q*w*.35,h+.08,.1)],.022,EM,s,x,y,z,lambda t:1-.6*t)
    pipa([(0,.2,.1),(0,1.0,.1),(0,1.6,.1)],.026,EM,s,x,y,z);bubut([(.001,-.1),(.07,0),(.001,.1)],BR,s,x,y+1.0*s,z+.13*s,6,0)
def kartu(s,x,y,z):
    bubut([(.36,0),(.38,.05),(.22,.13),(.1,.24),(.08,.4),(.2,.52)],PR,s,x,y,z);lempeng([(-.33,-.48),(.33,-.48),(.33,.48),(-.33,.48)],.09,UG,s,x,y,z,.03,0,.25,.14,(0,1.22,0));lempeng(bintang(4,.24,.08),.12,PR,s,x,y,z,.015,0,.25,.14,(0,1.22,.02))
    for q in(-.34,-.12,.12,.34):pipa([(q*.4,.48,.05),(q*1.2,.6,.16),(q*1.25,.85,.15),(q*.95,1.0,.1)],.045,PR,s,x,y,z,lambda t:1.1-.75*t)
def ulir(s,x,y,z):
    bubut([(.32,0),(.34,.06),(.2,.13)],BJ,s,x,y,z)
    for k in range(2):pipa([(.2*(1.05-.35*math.sin(t*3.1))*math.cos(t*5+k*math.pi)*(1+.7*t*t),.1+t*1.7,.2*(1.05-.35*math.sin(t*3.1))*math.sin(t*5+k*math.pi)*(1+.7*t*t)) for t in[i/12 for i in range(13)]],.075,PR if k else BJ,s,x,y,z,lambda t:1.1-.8*t)
    bubut([(.001,.62),(.13,.9),(.17,1.15),(.001,1.62)],BR,s,x,y,z,6,0)
def medali(x,y,z,s):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=1,location=(x,y+.09*s,z));o=bpy.context.object;o.scale=(.46*s,.11*s,.34*s);o.data.materials.append(BL);[setattr(p,'use_smooth',True) for p in o.data.polygons]
    for q in(1,-1):lempeng([(-.05,0),(.05,0),(.05,.36),(-.05,.36)],.015,BL,s,x,y,z,.004,-.25,0,q*.35,(0,.5,.02))
    from mathutils import Matrix
    bubut([(.2,-.02),(.215,0),(.2,.025),(.165,.025),(.16,.012),(.001,.012)],EM,s,0,0,0);o=COL.objects[-1];o.rotation_euler=(math.pi/2-.22,0,0);o.location=(x,y+.39*s,z+.12*s);lempeng(bintang(5,.11,.05),.03,EM,s,x,y,z,.006,-.22,0,0,(0,.4,.16))

def soft(x,y,z,w,h,e,c,t=(0,0,0)):
    l=bpy.data.lights.new('s','AREA');l.shape='RECTANGLE';l.size=w;l.size_y=h;l.energy=e;l.color=c;o=bpy.data.objects.new('s',l);o.location=(x,y,z);o.rotation_euler=(Vector(t)-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler();COL.objects.link(o)
def potret(w,h,W0,cx=0,cy=0,dz=10.5,ex=.35,tb=True,ty=0,ws=.7):
    W=bpy.data.worlds.new('w');C.world=W;W.use_nodes=True;b=W.node_tree.nodes['Background'];b.inputs[0].default_value=(.06,.065,.08,1);b.inputs[1].default_value=ws
    cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);co.location=(cx,cy+ty,dz);co.rotation_euler=(-math.atan2(ty,dz),0,0);cam.sensor_width=36;cam.sensor_fit='HORIZONTAL';cam.lens=36*dz/W0;COL.objects.link(co);C.camera=co
    r=C.render;r.engine='CYCLES';r.resolution_x=w;r.resolution_y=h;r.film_transparent=tb;C.cycles.samples=SPP;C.cycles.use_denoising=True;C.cycles.max_bounces=9;C.cycles.caustics_reflective=False;C.cycles.caustics_refractive=False;C.cycles.sample_clamp_indirect=6
    C.view_settings.view_transform='AgX';C.view_settings.look='AgX - Medium High Contrast';C.view_settings.exposure=ex;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA' if tb else 'RGB';r.filepath=OUT;bpy.ops.render.render(write_still=True)
if APA=='lemari':
    KV,KH,KB,KP=kayu(1,.95),kayu(0,.95),kayu(1,1.15),kayu(1,.8);LD=mat('led',(1,1,1),0,.5,Emission_Color=(1,.84,.62,1),Emission_Strength=26)
    U=lambda p:p/100-3.25
    Vv=lambda p:1.725-p/100
    D=-.95;b=lambda x0,y0,x1,y1,z,m,bv=.02,z0=D:kotak(U(x0),Vv(y1),z0,U(x1),Vv(y0),z,m,bv)
    b(0,0,650,345,D,KB,0,D-.05);b(0,0,62,345,.06,KP);b(588,0,650,345,.06,KP);b(-3,0,653,19,.14,KH,.03);b(-3,316,653,345,.14,KH,.03)
    for x in(0,56,588,644):b(x,19,x+6,316,.10,KV,.015)
    for x0,x1 in((62,68),(582,588)):b(x0,19,x1,316,.09,KN,.01)
    X0,X1,X2,X3=68,196,454,582;b(X1-4,19,X1+4,316,.03,KV,.012);b(X2-4,19,X2+4,316,.03,KV,.012)
    def lampu(x,y,e,r=.055):
        bubut([(.001,0),(r,0),(r*1.25,.012),(r*1.25,.03),(.001,.03)],KN,1,U(x),Vv(y)-.03,-.42);bubut([(.001,-.004),(r*.85,-.004),(r*.85,.004),(.001,.004)],LD,1,U(x),Vv(y)-.034,-.42)
        l=bpy.data.lights.new('l','SPOT');l.energy=e;l.color=(1,.80,.56);l.spot_size=2.0;l.spot_blend=.9;l.shadow_soft_size=.06;o=bpy.data.objects.new('l',l);o.location=(U(x),Vv(y)-.05,-.42);o.rotation_euler=(-math.pi/2,0,0);COL.objects.link(o)
    rw=[19,118,217,316]
    for x0,x1 in((X0,X1-4),(X2+4,X3)):
        for k in(1,2):b(x0,rw[k]-17,x1,rw[k],.02,KH,.01)
        for k in range(3):lampu((x0+x1)/2,rw[k],62)
    b(X1+4,rw[2]-17,X2-4,rw[2],.02,KH,.01)
    for x in(265,385):lampu(x,rw[0],105)
    for x in(245,325,405):lampu(x,rw[2],52)
    soft(-3,4,7,3,4,300,(1,.9,.78));soft(5,2,7,1.4,5,150,(1,.85,.75));potret(1300,690,6.5,tb=False,ex=.3)
if APA=='panggung':
    n=6
    def segi(r,y0,y1,m,bv=.03):
        o=obj(mesh([(r*math.cos(a*math.pi/3+math.pi/6*0),y,r*math.sin(a*math.pi/3)) for y in(y0,y1) for a in range(6)],[tuple(range(6)),tuple(range(11,5,-1))]+[(i,6+i,6+(i+1)%6,(i+1)%6) for i in range(6)]),m,0,bv)
    LD=mat('led',(1,1,1),0,.5,Emission_Color=(1,.72,.30,1),Emission_Strength=9);segi(1.62,-.5,-.16,HT);segi(1.55,-.16,-.10,LD,0);segi(1.6,-.10,.03,HT);segi(1.42,.03,.045,LD,0);segi(1.38,.03,.075,gores(mat('bt',(.05,.055,.07),0),6,.2,(.25,.45)))
    soft(-3,5,4,2,3,160,(1,.9,.75));soft(4,3,3,1,4,90,(.7,.82,1));potret(760,300,3.8,cy=-.2,dz=12,ty=3.4,ex=.1)
if APA=='tiang':
    M=mat('ungu2',(.075,.028,.13),0,.16,Coat_Weight=.5);t=M.node_tree;N=t.nodes;g=N.new('ShaderNodeNewGeometry');q=N.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=1.1;q.inputs['Detail'].default_value=6;q.inputs['Distortion'].default_value=1.2;r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.488;e[0].color=(.05,.018,.09,1);e[1].position=.5;e[1].color=(.62,.40,.14,1);x=e.new(.511);x.color=(.06,.02,.11,1);t.links.new(g.outputs['Position'],q.inputs['Vector']);t.links.new(q.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],N['Principled BSDF'].inputs['Base Color'])
    kotak(-.8,-1.0,-.8,.8,.36,.8,M,.025);kotak(-.86,.36,-.86,.86,.44,.86,EM,.02);kotak(-.84,.44,-.84,.84,.47,.84,M,.01);kotak(-.86,-1.1,-.86,.86,-1.0,.86,EM,.02)
    soft(-4,4,5,2,4,260,(1,.9,.8));soft(5,1,5,1.5,4,170,(.75,.5,1));potret(480,400,2.2,cy=-.3,dz=11,ty=2.2,ex=.3)
if APA.startswith('panji'):
    c={'m':(.24,.012,.03),'e':(.62,.38,.12),'u':(.13,.03,.26)}[APA[-1]];M=mat('kain',c,0,.72,Sheen_Weight=.5);G2=gores(mat('pt',(.62,.40,.14) if APA[-1]!='e' else (.12,.05,.02),1 if APA[-1]!='e' else 0),30,.1,(.3,.45))
    nx,ny=60,110;v=[];f=[]
    for j in range(ny+1):
        for i in range(nx+1):
            x=i/nx*2-1;h=3.0-(.42*(abs(x)));t_=j/ny;y=1.7-t_*h;z=.035*math.sin(x*4.5+t_*1.6)*(.3+t_)+.05*math.cos(x*1.7+.6)*t_;v.append((x*.8,y,z))
    for j in range(ny):
        for i in range(nx):a=j*(nx+1)+i;f.append((a,a+1,a+nx+2,a+nx+1))
    o=obj(mesh(v,f),M,1);o.data.materials.append(G2)
    for p in o.data.polygons:
        i=p.index%nx;j=p.index//nx
        if i in(3,nx-4) or j in(ny-5,ny-6):p.material_index=1
    q=o.modifiers.new('s','SOLIDIFY');q.thickness=.03
    pipa([(-1.0,1.72,0),(-.4,1.72,0),(.4,1.72,0),(1.0,1.72,0)],.045,EM,1,0,0,0)
    for s in(1,-1):bpy.ops.mesh.primitive_uv_sphere_add(radius=.085,location=(s*1.03,1.72,0));k=bpy.context.object;k.data.materials.append(EM);[setattr(p,'use_smooth',True) for p in k.data.polygons]
    soft(-3,4,6,2,4,330,(1,.94,.86));soft(5,-1,5,1.5,4,120,(1,.9,.8));potret(360,540,2.3,cy=.18,dz=12,ex=.25)
if APA.startswith('tr_'):
    def dasar(w,h,m=HT):kotak(-w,0,-w*.8,w,h*.2,w*.8,m,.02);kotak(-w*.86,h*.2,-w*.7,w*.86,h,w*.7,m,.015);kotak(-w*.55,h*.36,w*.7-.01,w*.55,h*.84,w*.7+.012,KN,.006);return h
    k=APA[3:]
    if k=='kmgc':# cawan emas besar bertelinga lebar
        y=dasar(.42,.34);bubut([(.3,0),(.32,.05),(.27,.09),(.12,.17),(.075,.3),(.12,.36),(.075,.42),(.1,.5),(.3,.62),(.45,.82),(.54,1.12),(.6,1.42),(.63,1.45),(.63,1.49),(.57,1.49),(.5,1.1),(.1,.8),(.001,.78)],EM,1,0,y,0,96)
        for q in(1,-1):pipa([(q*.42,.78,0),(q*.66,.80,0),(q*.96,1.02,0),(q*.98,1.36,0),(q*.86,1.44,0),(q*.70,1.36,0),(q*.57,1.32,0)],.04,EM,1,0,y,0)
        lempeng([(0,.2),(.2,.13),(.18,-.1),(0,-.24),(-.18,-.1),(-.2,.13)][::-1],.06,EM,1,0,y+1.1,.5,.02,-.17);lempeng(bintang(5,.12,.052),.06,EM,1,0,y+1.1,.545,.01,-.17)
    if k=='kmwc':# bola dunia bergaris di atas tiang melebar
        y=dasar(.36,.32);bubut([(.28,0),(.3,.05),(.2,.12),(.12,.35),(.1,.6),(.16,.85),(.3,1.02),(.24,1.02),(.001,.95)],EM,1,0,y,0,96);bubut([(.4*math.sin(a),-.4*math.cos(a)) if 0<a<math.pi else (.001,-.4*math.cos(a)) for a in[i*math.pi/28 for i in range(29)]],PR,1,0,y+1.34,0,96)
        for t in range(6):bpy.ops.mesh.primitive_torus_add(major_radius=.402,minor_radius=.013,major_segments=90,minor_segments=10,location=(0,y+1.34,0),rotation=(0,t*math.pi/6,0));bpy.context.object.data.materials.append(EM)
        for h in(-.2,0,.2):bpy.ops.mesh.primitive_torus_add(major_radius=math.sqrt(.402**2-h*h),minor_radius=.013,major_segments=90,minor_segments=10,location=(0,y+1.34+h,0),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(EM)
    if k=='kmgo':# menara perak bersudut dengan bintang
        y=dasar(.34,.32);bubut([(.27,0),(.27,.08),(.17,.13),(.24,.95),(.29,1.0),(.29,1.06),(.2,1.1)],PR,1,0,y,0,6,0);lempeng(bintang(5,.42,.18),.12,EM,1,0,y+1.46,0,.03);bubut([(.12,1.08),(.05,1.18)],EM,1,0,y,0)
    if k=='kmpl':# cawan perak ramping bertutup
        y=dasar(.36,.32);bubut([(.27,0),(.29,.05),(.2,.1),(.07,.22),(.06,.42),(.11,.5),(.27,.62),(.36,.86),(.4,1.2),(.43,1.24),(.43,1.28),(.34,1.33),(.2,1.42),(.06,1.48),(.04,1.54),(.075,1.6),(.05,1.68),(.001,1.7)],PR,1,0,y,0,96)
        for q in(1,-1):pipa([(q*.34,.8,0),(q*.52,.76,0),(q*.68,.92,0),(q*.62,1.1,0),(q*.52,1.16,0),(q*.4,1.12,0)],.032,PR,1,0,y,0)
        bpy.ops.mesh.primitive_torus_add(major_radius=.392,minor_radius=.02,major_segments=90,minor_segments=10,location=(0,y+1.13,0),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(EM)
    if k=='kmnc':# cawan perunggu pendek bersudut
        y=dasar(.38,.32);bubut([(.28,0),(.28,.07),(.12,.16),(.1,.36),(.2,.45),(.38,.75),(.44,1.22),(.48,1.25),(.48,1.3),(.42,1.3),(.36,.9),(.001,.7)],PG,1,0,y,0,8,0)
        for q in(1,-1):pipa([(q*.38,.7,0),(q*.62,.72,0),(q*.72,1.0,0),(q*.66,1.22,0),(q*.44,1.2,0)],.034,PG,1,0,y,0)
    soft(-3.5,4.5,5,2,4,330,(1,.95,.88));soft(4.5,2.5,4,1,4,210,(.9,.94,1));soft(0,1,8,3,1.5,60,(1,1,1));soft(0,5,-3,4,2,160,(1,.9,.8));potret(440,440,2.42,cy=1.1,dz=12,ty=.5,ex=.3,ws=2.8)
