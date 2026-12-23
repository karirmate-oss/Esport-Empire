from PIL import Image,ImageDraw,ImageFont,ImageOps
im=Image.open('/mnt/user-data/uploads/fee1a6e3-image.jpg').convert('RGB');W,H=im.size;print(W,H)
k=W/2352
X=[(19,775),(797,1555),(1577,2334)];Y=[(18,773),(795,1550)]
N=['Bakso','Gerobak','Kurma','Gatot','Esteh','Rujak']
# pusat wajah dan lebar kepala pada gambar
F=[(445,212,240),(1178,215,290),(1945,215,280),(385,990,290),(1195,1000,280),(1975,1010,290)]
C=[]
for i,n in enumerate(N):
    x,y=X[i%3],Y[i//3]
    b=[int(v*k) for v in (x[0],y[0],x[1],y[1])];cell=im.crop(b)
    cx,cy,w=F[i];cx=cx*k-b[0];cy=cy*k-b[1];w*=k
    def cut(cw,ch,top):
        l=min(max(0,cx-cw/2),cell.width-cw);t=min(max(0,cy-ch*top),cell.height-ch)
        return cell.crop((int(l),int(t),int(l+cw),int(t+ch)))
    s=cell.height
    face=cut(w,w,.5);card=cut(s*2/3,s,.3)
    cell.save(f'heroes/{n.lower()}.webp',quality=90)
    face.resize((256,256),3).save(f'heroes/{n.lower()}_ikon.webp',quality=88)
    card.resize((512,768),3).save(f'heroes/{n.lower()}_kartu.webp',quality=88)
    C.append((n,face,card,cell.size))
print([c[3] for c in C])
S=Image.new('RGB',(1440,1130),'#eef1ff');d=ImageDraw.Draw(S)
fb=lambda z:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',z)
d.text((24,16),'Kartu pick',fill='#0c1330',font=fb(26))
for i,(n,f,c,_) in enumerate(C):
    x=24+i*235;col='#1747ff' if i<3 else '#e3173a'
    S.paste(c.resize((217,326),3),(x,60));d.rectangle((x,342,x+216,386),fill=col);d.text((x+10,350),n,fill='white',font=fb(22))
d.text((24,410),'Ikon hero dan ban',fill='#0c1330',font=fb(26))
for i,(n,f,c,_) in enumerate(C):
    x=24+i*235;a=f.resize((104,104),3);S.paste(a,(x,452))
    g=ImageOps.grayscale(a).point(lambda v:v*.6).convert('RGB');ImageDraw.Draw(g).line((0,104,104,0),fill='#ff3b57',width=8);S.paste(g,(x+112,452))
d.text((24,580),'Ukuran sebenarnya di map',fill='#0c1330',font=fb(26))
m=Image.new('RGB',(1392,480),'#1f7a43');q=ImageDraw.Draw(m);q.line((0,400,1392,80),fill='#7a5a2c',width=130);q.line((0,400,1392,80),fill='#dcb877',width=110)
for i,(n,f,c,_) in enumerate(C):
    r=44;x=130+i*225;y=int(400-320*x/1392);z=r*4
    a=f.resize((z*2,z*2),3);mk=Image.new('L',a.size,0);ImageDraw.Draw(mk).ellipse((0,0,z*2,z*2),fill=255)
    ring=Image.new('RGBA',(z*2+48,)*2);ImageDraw.Draw(ring).ellipse((0,0,z*2+47,z*2+47),fill='#1747ff' if i<3 else '#e3173a');ring.paste(a,(24,24),mk);ring=ring.resize((r*2+12,)*2,3)
    m.paste(ring,(x-r-6,y-r-6),ring);q.rectangle((x-40,y-r-22,x+40,y-r-12),fill='#0c1330');q.rectangle((x-38,y-r-20,x+30-i*8,y-r-14),fill='#5ee06f' if i<3 else '#ff5a72')
S.paste(m,(24,622));S.save('uji-hero-roam.png')
