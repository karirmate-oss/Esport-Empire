"""Buat ikon dan kartu dari sel yang sudah dipotong.  pakai: ikon_kartu.py <folder kerja> <folder tujuan>"""
from PIL import Image
import json,sys,os
K,T=sys.argv[1:];W=json.load(open(K+'/wajah.json'))
W.update({"Kurma":[365,200,130],"Gatot":[374,222,155],"Perangko":[430,212,135],"Busa":[380,188,140],"Auro":[408,205,125],"Helkur":[383,178,165],"Jask":[318,212,140],"Mino":[424,262,86],"Arlot":[320,235,130]})
json.dump(W,open(K+'/wajah.json','w'))
for n,(x,y,w) in W.items():
    s=Image.open(f'{K}/sel/{n}.png').convert('RGB');r=max(165,min(300,w*1.95));a=min(max(0,x-r/2),780-r);b=min(max(0,y-r*.52),780-r);f=n.lower()
    s.crop((int(a),int(b),int(a+r),int(b+r))).resize((160,160),3).save(f'{T}/{f}_ikon.webp',quality=82,method=6)
    a=min(max(0,x-260),260);s.crop((a,0,a+520,780)).resize((400,600),3).save(f'{T}/{f}_kartu.webp',quality=78,method=6)
print(len(W),sum(os.path.getsize(f'{T}/{f}') for f in os.listdir(T))//1024,'KB')
