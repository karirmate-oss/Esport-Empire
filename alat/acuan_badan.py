"""Lembar acuan hero (4x3) untuk prompt badan penuh. pakai: acuan_badan.py <folder>  -> acuan + urutan.json"""
import sys,json,subprocess
from PIL import Image,ImageDraw,ImageFont
O=sys.argv[1];F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',34)
D=json.loads(subprocess.check_output(['node','-e',"const S=require('./game/sys.js');console.log(JSON.stringify([0,1,2,3,4].flatMap(r=>S.HR.filter(h=>S.H[h].role===r))))"]))
def berkas(n):return f"game/h/{n.lower().replace(' ','')}_kartu.webp"
L=[D[i:i+12] for i in range(0,len(D),12)]
for k,l in enumerate(L,1):
    im=Image.new('RGB',(min(len(l),4)*400,(len(l)+3)//4*600),(24,32,40));d=ImageDraw.Draw(im)
    for i,n in enumerate(l):
        x,y=i%4*400,i//4*600;im.paste(Image.open(berkas(n)).convert('RGB').resize((392,588)),(x+4,y+4));d.ellipse((x+12,y+12,x+68,y+68),fill=(20,28,36));d.text((x+40,y+40),str(i+1),font=F,fill='white',anchor='mm')
    im.save(f'{O}/Acuan hero {k:02}.jpg',quality=88)
json.dump(L,open('alat/urutan_badan.json','w'),ensure_ascii=False);print(len(L),[len(l) for l in L])
