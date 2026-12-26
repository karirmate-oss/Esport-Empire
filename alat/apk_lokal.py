"""Membuat APK uji tanpa GitHub: isi folder game dimasukkan ke APK lama, nomor versi diganti, lalu ditandatangani (skema v2) dengan kunci uji.
pakai: python3 alat/apk_lokal.py <apk dasar> <nomor> <hasil>     cek saja: python3 alat/apk_lokal.py <apk>"""
import sys,os,struct,hashlib,zipfile,zlib,subprocess,tempfile,re
from cryptography.hazmat.primitives.serialization import pkcs12,Encoding,PublicFormat
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives import hashes
MAGIC=b'APK Sig Block 42';u32=lambda n:struct.pack('<I',n);u64=lambda n:struct.pack('<Q',n);pj=lambda b:u32(len(b))+b
def bagian(d):
    e=d.rfind(b'PK\x05\x06');cd=struct.unpack('<I',d[e+16:e+20])[0];blok=b'';isi=cd
    if d[cd-16:cd]==MAGIC:n=struct.unpack('<Q',d[cd-24:cd-16])[0];isi=cd-n-8;blok=d[isi:cd]
    return d[:isi],blok,d[cd:e],d[e:]
def ringkas(isi,cdir,eocd):# potongan 1 MB; letak daftar isi dianggap di awal blok tanda tangan
    eo=eocd[:16]+u32(len(isi))+eocd[20:];L=[]
    for s in(isi,cdir,eo):
        for i in range(0,len(s),1<<20):c=s[i:i+(1<<20)];L.append(hashlib.sha256(b'\xa5'+u32(len(c))+c).digest())
    return hashlib.sha256(b'\x5a'+u32(len(L))+b''.join(L)).digest()
def baca(b):n=struct.unpack('<I',b[:4])[0];return b[4:4+n],b[4+n:]
def cek(f):
    d=open(f,'rb').read();isi,blok,cd,eo=bagian(d);p=8;v2=None
    while p<len(blok)-24:
        n=struct.unpack('<Q',blok[p:p+8])[0];i=struct.unpack('<I',blok[p+8:p+12])[0]
        if i==0x7109871a:v2=blok[p+12:p+8+n]
        p+=8+n
    s,_=baca(v2);s,_=baca(s);sd,r=baca(s);sg,r=baca(r);pub,_=baca(r);dg,r2=baca(sd);ct,_=baca(r2);ct,_=baca(ct);x,_=baca(dg);alg=struct.unpack('<I',x[:4])[0];h,_=baca(x[4:])
    from cryptography.hazmat.primitives.serialization import load_der_public_key
    y,_=baca(sg);tt,_=baca(y[4:]);load_der_public_key(pub).verify(tt,sd,padding.PKCS1v15(),hashes.SHA256())
    return alg==0x0103 and h==ringkas(isi,cd,eo),hashlib.sha256(ct).hexdigest()[:20]
def versi(m,no):# AndroidManifest biner: string "0.1.N" dan versionCode
    lama=re.search(rb'0\x00\.\x001\x00\.\x00((?:\d\x00)+)\x00\x00',m);u8=False
    if lama is None:lama=re.search(rb'0\.1\.(\d+)\x00',m);u8=True
    a=lama[1].replace(b'\0',b'').decode();b=str(no);assert len(a)==len(b)
    m=m[:lama.start(1)]+(b.encode()if u8 else b.encode('utf-16le'))+m[lama.end(1):]
    # atribut versionCode: nilai bertipe bilangan (0x10) yang sama dengan nomor lama, sumber daya 0x0101021b
    k=[i for i in range(0,len(m)-8,4)if m[i:i+8]==b'\x08\x00\x00\x10'+u32(int(a))];assert len(k)==1,k
    return m[:k[0]+4]+u32(no)+m[k[0]+8:]
def buat(dasar,no,hasil,game='game'):
    z=zipfile.ZipFile(dasar);F={}
    for i in z.infolist():
        if i.filename.startswith('assets/')or i.filename.startswith('META-INF/')and re.search(r'\.(SF|RSA|MF|DSA|EC)$',i.filename):continue
        F[i.filename]=(z.read(i),i.compress_type)
    F['AndroidManifest.xml']=(versi(F['AndroidManifest.xml'][0],no),F['AndroidManifest.xml'][1])
    for r,_,L in os.walk(game):
        for n in sorted(L):p=os.path.join(r,n);F['assets/'+os.path.relpath(p,game).replace(os.sep,'/')]=(open(p,'rb').read(),0 if n.endswith(('.webp','.png','.jpg','.woff2','.mp3','.ogg'))else 8)
    out=bytearray();cd=bytearray()
    for n,(b,t)in F.items():
        nb=n.encode();c=b
        if t==8:o=zlib.compressobj(9,8,-15);c=o.compress(b)+o.flush()
        off=len(out);ex=b''
        if t==0:
            al=16384 if n.endswith('.so')else 4;s=(-(off+30+len(nb)+6))%al;ex=struct.pack('<HHH',0xd935,2+s,al)+b'\0'*s
        h=struct.pack('<HHHHHIII',20,0x800,t,0,0x21,zlib.crc32(b),len(c),len(b))
        out+=b'PK\x03\x04'+h+struct.pack('<HH',len(nb),len(ex))+nb+ex+c;cd+=b'PK\x01\x02'+struct.pack('<H',20)+h+struct.pack('<HHHHHII',len(nb),0,0,0,0,0,off)+nb
    isi=bytes(out);cd=bytes(cd);eo=b'PK\x05\x06'+struct.pack('<HHHHIIH',0,0,len(F),len(F),len(cd),len(isi),0)
    with tempfile.TemporaryDirectory()as t:
        subprocess.run(['keytool','-importkeystore','-srckeystore','android/uji.keystore','-srcstorepass','android','-destkeystore',t+'/k.p12','-deststoretype','PKCS12','-deststorepass','android','-srcalias','uji'],check=True,capture_output=True);kunci,ct,_=pkcs12.load_key_and_certificates(open(t+'/k.p12','rb').read(),b'android')
    A=u32(0x0103);sd=pj(pj(A+pj(ringkas(isi,cd,eo))))+pj(pj(ct.public_bytes(Encoding.DER)))+pj(b'')
    sg=kunci.sign(sd,padding.PKCS1v15(),hashes.SHA256());pub=kunci.public_key().public_bytes(Encoding.DER,PublicFormat.SubjectPublicKeyInfo)
    v2=pj(pj(pj(sd)+pj(pj(A+pj(sg)))+pj(pub)));ps=u64(4+len(v2))+u32(0x7109871a)+v2;n=len(ps)+24;blok=u64(n)+ps+u64(n)+MAGIC
    open(hasil,'wb').write(isi+blok+cd+eo[:16]+u32(len(isi)+len(blok))+eo[20:])
if __name__=='__main__':
    if len(sys.argv)>3:buat(sys.argv[1],int(sys.argv[2]),sys.argv[3]);print('kunci sama dengan APK dasar:',cek(sys.argv[3])[1]==cek(sys.argv[1])[1]);sys.argv[1]=sys.argv[3]
    print(sys.argv[1],'tanda tangan sah, sidik kunci:',cek(sys.argv[1]),os.path.getsize(sys.argv[1])//1024,'KB')
