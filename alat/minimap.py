# Peta taktis datar, tata letak dan bentuk dinding buatan sendiri, simetris untuk dua tim
import numpy as np,cv2
N=1480;yy,xx=np.mgrid[0:N,0:N].astype(np.float32);U=xx/N*100;V=yy/N*100
r=np.random.default_rng(21)
def noise(c,s):
    g=np.random.default_rng(s).random((c,c)).astype(np.float32);g=(g+g.T)/2;return cv2.resize(g,(N,N),interpolation=cv2.INTER_CUBIC)
def seg(P):
    d=np.full((N,N),1e9,np.float32)
    for(a,b),(c,e)in zip(P,P[1:]):
        q=np.clip(((U-a)*(c-a)+(V-b)*(e-b))/((c-a)**2+(e-b)**2),0,1);d=np.minimum(d,np.hypot(U-a-q*(c-a),V-b-q*(e-b)))
    return d
S=lambda a,b,x:np.clip((x-a)/(b-a),0,1)
hx=lambda h:np.array([int(h[i:i+2],16)for i in(1,3,5)],np.float32);mix=lambda a,b,t:a+(b-a)*t[...,None]
lane=np.minimum.reduce([seg(p)for p in([(9,91),(9,24),(24,9),(91,9)],[(9,91),(91,9)],[(9,91),(76,91),(91,76),(91,9)])])
riv=seg([(20,20),(80,80)]);pit=np.minimum(np.hypot(U-34,V-34),np.hypot(U-66,V-66))
camp=np.minimum.reduce([np.hypot(U-a,V-b)for a,b in[(24,62),(27,46),(40,74),(56,78),(76,38),(73,54),(60,26),(44,22)]])
bb,br=np.hypot(U,V-100),np.hypot(U-100,V)
A=.045
I=np.broadcast_to(hx('#44677f'),(N,N,3)).copy()
out=np.minimum(np.minimum(U,100-U),np.minimum(V,100-V))
I=mix(I,hx('#6a8ea6'),S(5.6+A,5.6-A,lane));I=mix(I,hx('#7a9db3'),S(3.4+A,3.4-A,np.abs(lane))*.35)
w=np.minimum(riv,pit-3.6);I=mix(I,hx('#4a9abb'),S(4.6+A,4.6-A,w));I=mix(I,hx('#66b2cf'),S(2.7+A,2.7-A,w)*.7)
fo=S(4.4+A,4.4-A,seg([(9,91),(91,9)]));I=mix(I,hx('#7fa9bd'),fo*S(4.6+A,4.6-A,w))
I=mix(I,hx('#3d87a8'),S(5+A,5-A,pit));I=mix(I,hx('#b5dfec'),S(.32,.2,np.abs(pit-5)))
# dinding hutan: bidang halus dipotong menjadi bentuk membulat
f=noise(17,3)*.62+noise(31,8)*.38;f=cv2.GaussianBlur(f,(0,0),9);f=(f-f.mean())/f.std()
free=np.minimum.reduce([lane-5.6,riv-5,pit-9,camp-4.4,bb-37,br-37])
m=np.minimum(f*2.1+.25,(free-1.1)*1.3);wall=cv2.GaussianBlur((m>0).astype(np.float32),(0,0),10)>.5
n,lab,st,_=cv2.connectedComponentsWithStats(wall.astype(np.uint8));wall=np.isin(lab,[i for i in range(1,n)if st[i,4]>2600])
wf=cv2.GaussianBlur(wall.astype(np.float32),(0,0),1.3);sh=np.roll(wf,(7,5),(0,1))
I=mix(I,hx('#38586e'),sh*.8);I=mix(I,hx('#2a4557'),wf);inn=cv2.erode(wf,np.ones((13,13)));I=mix(I,hx('#324f62'),cv2.GaussianBlur(inn,(0,0),2))
# tepi luar
e=np.minimum(np.where((U+V)<60,(U+V)-17,99),np.where((U+V)>140,183-(U+V),99));I=mix(I,hx('#2a4557'),S(A,-A,e))
# wilayah markas
for d,c,c2 in((bb,'#4f79c4','#a3c2f5'),(br,'#b06468','#f3b3b7')):
    I=mix(I,hx(c),S(35+A,35-A,d)*.62);ang=np.arctan2(np.minimum(np.abs(V-100),V),np.minimum(U,np.abs(U-100)))
    dash=((np.abs(np.arctan2(V-(100 if d is bb else 0),U-(0 if d is bb else 100)))*180/np.pi)%9)<5.6
    I=mix(I,hx(c2),S(.34,.22,np.abs(d-35))*dash);I=mix(I,hx(c2),S(17+A,17-A,d)*.16)
cv2.imwrite('land/map.png',cv2.cvtColor(np.clip(cv2.resize(I,(1110,1110),interpolation=cv2.INTER_AREA),0,255).astype(np.uint8),cv2.COLOR_RGB2BGR),[cv2.IMWRITE_PNG_COMPRESSION,9])
