"""Potong lembar hero dari user menjadi sel, cari wajah, simpan kartu dan ikon.  pakai: potong_semua.py <folder unggahan> <folder kerja>"""
import cv2,sys,json,os,numpy as np
U,K=sys.argv[1],sys.argv[2]
L={"ccde6408":"Bakso Gerobak Kurma Gatot Esteh Rujak","eaf8a86f":"Hansip Aman Gusi Nolen Joyo Sunsun","a49ec623":"Nanas Lunak Sikelop Kagu Gorden Cicil","a5b1f191":"Brodi Klint Granjer Melis Popol Hanab","3bc978ed":"Akay Atalas Barat Belerik Chiki Edit","752ff91c":"Perangko Gluko Hilos Jonsen Lolit Mino","d2768c0c":"Tiga-ril Uras Arlot Esmer Predrin Hida","1db20ba0":"Masak Terios Aldos Alpa Alukart Agus","63a79925":"Aulos Almond Banez Bendera Cowo Cicin","892cd591":"Dirot Preya Guin Jualan Kaleng Leomor","abd17963":"Luka Marti Sitar Poveus Rojer Silvi","c3f27b10":"Sore Sunat Suyup Eksborg Ying Yujong","1205e107":"Silong Fani Harli Busa Helkur Hira","526558dc":"Kadi Kari Lansel Lingling Matil Natal","8d885b3e":"Selen Beatrik Brun Lesli Mya Moskof","352642cf":"Obsid Wanwan Auro Cange Eudor Paramis","d139268a":"Harit Kimia Luoyi Lili Vaken Valenti","aaf6af7b":"Valira Veksa Savier Yven Zeti Jask","6c62ba63":"Juxin Anjel Karmila Diggi Florin Kalen","2ca08187":"Marsel Rapa"}
C=[cv2.CascadeClassifier(cv2.data.haarcascades+f) for f in("haarcascade_frontalface_alt2.xml","haarcascade_frontalface_default.xml","haarcascade_profileface.xml")]
def tepi(g,ax):   # baris/kolom yang gelap merata = pembatas
    m=g.mean(1-ax);s=g.std(1-ax);return (m<46)&(s<14)
W={}
for f,ns in L.items():
    im=cv2.imread(f"{U}/{f}-image.jpg");g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY);ns=ns.split();nc=3 if len(ns)==6 else 2;nr=len(ns)//nc;H,Wd=g.shape
    for i,n in enumerate(ns):
        c,r=i%nc,i//nc;x0,x1,y0,y1=Wd*c//nc,Wd*(c+1)//nc,H*r//nr,H*(r+1)//nr;q=g[y0:y1,x0:x1];tx,ty=tepi(q,1),tepi(q,0)
        a=0
        while a<60 and tx[a:a+1].any() or (a<20 and tx[a:60].any()):a+=1
        b=q.shape[1]
        while q.shape[1]-b<60 and tx[b-1] or (q.shape[1]-b<20 and tx[-60:b].any()):b-=1
        t=0
        while t<60 and ty[t] or (t<20 and ty[t:60].any()):t+=1
        d=q.shape[0]
        while q.shape[0]-d<60 and ty[d-1] or (q.shape[0]-d<20 and ty[-60:d].any()):d-=1
        s=im[y0+t+3:y0+d-3,x0+a+3:x0+b-3];s=cv2.resize(s,(780,780),interpolation=cv2.INTER_AREA);cv2.imwrite(f"{K}/sel/{n}.png",s)
        G=cv2.equalizeHist(cv2.cvtColor(s,cv2.COLOR_BGR2GRAY)[:470]);best=None
        for k,cs in enumerate(C):
            for (x,y,w,h) in cs.detectMultiScale(G,1.05,4,minSize=(60,60),maxSize=(260,260)):
                cx,cy=x+w/2,y+h/2;sc=w/150-abs(cx-400)/260-abs(cy-190)/200-k*.35
                if best is None or sc>best[0]:best=(sc,cx,cy,w)
            if best:break
        W[n]=[round(v) for v in best[1:]] if best else None
json.dump(W,open(f"{K}/wajah.json","w"));print(len(W),"tanpa wajah:",[n for n in W if not W[n]])
