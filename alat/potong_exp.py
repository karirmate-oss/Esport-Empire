"""Potong lembar 6 hero EXP dan potret Lord/Turtle.  pakai: potong_exp.py <lembar hero> <lord> <turtle>"""
from PIL import Image,ImageDraw
import sys,numpy as np
s=Image.open(sys.argv[1]).convert('RGB');z=s.width/2352
for n,cx,cy,(fx,fy,r) in(('badak',20,20,(478,178,250)),('pakito',803,20,(290,200,250)),('lupa-lupa',1584,20,(442,215,250)),('mistar',20,802,(396,165,265)),('jahit',803,802,(375,190,265)),('jamus',1584,802,(410,215,265))):
    q=s.crop([round(v*z) for v in(cx+2,cy+2,cx+746,cy+743)]).resize((780,780),3);k=780/745;x,y,r=fx*k,fy*k,r*k
    a=min(max(0,x-r/2),780-r);b=min(max(0,y-r*.52),780-r);q.crop((int(a),int(b),int(a+r),int(b+r))).resize((160,160),3).save(f'game/h/{n}_ikon.webp',quality=84,method=6)
    a=int(min(max(0,x-260),260));q.crop((a,0,a+520,780)).resize((400,600),3).save(f'game/h/{n}_kartu.webp',quality=80,method=6)
# potret monster: latar gelap berwarna supaya terbaca sekecil 18px
for f,n,(x,y,r),(c0,c1) in((sys.argv[2],'lord',(1180,870,1130),((150,96,214),(26,16,46))),(sys.argv[3],'turtle',(1215,960,1130),((92,214,190),(10,44,46)))):
    im=Image.open(f).convert('RGBA');q=im.crop((x-r//2,y-r//2,x+r//2,y+r//2)).resize((192,192),3)
    Y,X=np.mgrid[:192,:192];d=np.clip(np.hypot(X-96,Y-80)/125,0,1)[...,None];bg=Image.fromarray((np.array(c0)*(1-d)+np.array(c1)*d).astype('uint8')).convert('RGBA');bg.alpha_composite(q);q=np.array(bg.convert('RGB')).astype(float);q=np.clip((q-20)*1.22+22,0,255) if n=='lord' else q
    Image.fromarray(q.astype('uint8')).save(f'game/k/p_{n}.webp',quality=88,method=6)
