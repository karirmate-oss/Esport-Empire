"""Potong lembar magenta dan siapkan aset peta 2.5D. pakai: python3 alat/aset_25d.py <folder unggahan>
Nama berkas unggahan diawali kode 8 huruf seperti di daftar L."""
import cv2,numpy as np,sys,os,glob
U=sys.argv[1];O='game/m';os.makedirs(O,exist_ok=True)
L={'peta':'3c9e5dca','tower':'a7ee72fe','monster':'f8e45592','minion':'85deb256','badan':'6046aa34','sawit':'6f3ca86f','sawitB':'2dcc5c14','alam':'2a1c4dbb','tambang':'145d060c','tambangB':'b0e9cc66','macet':'dc096b2a','macetB':'201257d0','lindung':'c9dc3f19','mobil':'ff013a3c','tekstur':'3a476761'}
baca=lambda k:cv2.imread(glob.glob(f'{U}/{L[k]}*')[0]).astype(np.float32)
def kunci(I,semua=1):
    B,G,R=I[...,0],I[...,1],I[...,2];m=np.clip((np.minimum(R,B)-G)/250,0,1)*(np.abs(R-B)<70)
    # latar: magenta yang tersambung ke tepi, ditambah lubang yang benar benar magenta
    k=(m>.62).astype(np.uint8);n,lb=cv2.connectedComponents(k);tepi=set(np.unique(np.r_[lb[0],lb[-1],lb[:,0],lb[:,-1]]))-{0}
    bg=np.isin(lb,list(tepi))|(m>(.62 if semua else .93));dk=np.ones_like(bg)if semua else cv2.dilate(bg.astype(np.uint8),np.ones((3,3)),iterations=9)>0
    a=np.where(dk,1-np.clip((m-.05)/.8,0,1),1.);a[bg&(m>.9)]=0
    M=np.array([255,0,255],np.float32);F=(I-(1-a[...,None])*M)/np.maximum(a[...,None],.04);F=np.clip(F,0,255)
    # sisa semburat magenta di pinggir
    t=dk&(np.minimum(F[...,0],F[...,2])>F[...,1]+18)&(a<.97);g=F[...,1];
    for c in(0,2):F[...,c]=np.where(t,np.minimum(F[...,c],g+18),F[...,c])
    return np.dstack([F,a*255])
def potong(k,kol,brs,nama,tinggi,q=86):
    I=kunci(baca(k),k!='monster')
    # daun: sisa magenta di sela daun dibuat hijau, bukan cokelat
    if k=='alam':
        d=(I[...,3]<235)&(I[...,3]>8);
        for c in(0,2):I[...,c]=np.where(d,np.minimum(I[...,c],I[...,1]*.86),I[...,c])
    H,W=I.shape[:2];o=[]
    # bagian utuh dibagi menurut titik tengahnya, jadi gambar yang melewati garis sel tidak terpotong
    c,lb,st,ct=cv2.connectedComponentsWithStats((I[...,3]>40).astype(np.uint8));sel=[(int(ct[z][1]*brs/H),int(ct[z][0]*kol/W))for z in range(c)];bsr=[max([st[z,4]for z in range(1,c)if sel[z]==(j,i)]or[1])for j in range(brs)for i in range(kol)];tb=np.full(c,-1);
    for z in range(1,c):
        w=sel[z][0]*kol+sel[z][1]
        if st[z,4]>bsr[w]*.0008:tb[z]=w
    pt=tb[lb]
    for j in range(brs):
        for i in range(kol):
            n=nama[j*kol+i]
            if not n:continue
            mk=pt==j*kol+i;y,x=np.where(mk);d=cv2.dilate(mk.astype(np.uint8),np.ones((3,3)),iterations=4);s=I.copy();s[...,3]*=d
            s=s[y.min():y.max()+1,x.min():x.max()+1].copy();t=tinggi[j*kol+i]if isinstance(tinggi,list)else tinggi;f=t/max(s.shape[:2]);P=s.copy();P[...,:3]*=P[...,3:]/255;P=cv2.resize(P,None,fx=f,fy=f,interpolation=cv2.INTER_AREA);al=np.maximum(P[...,3:],1);P[...,:3]=P[...,:3]*255/al;cv2.imwrite(f'{O}/{n}.webp',np.clip(P,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q]);o.append((n,P.shape[1],P.shape[0]))
    return o
A=[]
A+=potong('tower',4,2,['tb1','tb2','tb3','tb4','tm1','tm2','tm3','tm4'],[230,230,180,300]*2)
A+=potong('monster',3,2,['lord','kura','bara','beku','kadal','celeng'],[260,240,170,170,170,150])
A+=potong('minion',4,2,['nb1','nb2','nb3','nb4','nm1','nm2','nm3','nm4'],110)
# badan hero (6046aa34) tidak dipakai: di peta hero memakai foto wajah bulat
A+=potong('sawitB',4,3,[f'sb{i}'for i in range(12)],230);A+=potong('tambangB',4,3,[f'tg{i}'for i in range(12)],230);A+=potong('macetB',4,3,[f'mc{i}'for i in range(12)],250)
A+=potong('alam',4,3,[f'al{i}'for i in range(12)],190);A+=potong('lindung',4,3,[f'ld{i}'for i in range(12)],150)
A+=potong('mobil',4,3,[f'kd{i}'for i in range(12)],130)
I=baca('peta');cv2.imwrite(f'{O}/arena.webp',I.astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,80])
for k in('sawit','tambang','macet'):cv2.imwrite(f'{O}/{k}.webp',baca(k).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,76]);cv2.imwrite(f'{O}/{k}_k.webp',cv2.resize(baca(k),(640,640),interpolation=cv2.INTER_AREA).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,78])
print(len(A),'potongan',sum(os.path.getsize(f)for f in glob.glob(O+'/*'))//1024,'KB')
