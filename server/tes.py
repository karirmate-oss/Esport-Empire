"""Uji server akun di alamat lokal. pakai: python3 server/tes.py http://127.0.0.1:8799"""
import sys,json,hashlib,urllib.request as q,random
U=sys.argv[1];n0="uji%05d"%random.randint(0,99999);k=lambda s:hashlib.sha256(s.encode()).hexdigest();S=0
def m(cara,j,isi=None,t=None,mentah=None):
    r=q.Request(U+j,method=cara,data=mentah if mentah is not None else json.dumps(isi).encode() if isi is not None else None,headers={'content-type':'application/json','user-agent':'EsportsEmpire-uji',**({'authorization':'Bearer '+t} if t else {})})
    try:
        with q.urlopen(r) as x:return x.status,json.loads(x.read() or b'{}')
    except q.HTTPError as e:
        b=e.read()
        try:return e.code,json.loads(b or b'{}')
        except ValueError:raise SystemExit('bukan JSON: %s %r'%(e.code,b[:300]))
def cek(n,a,h):
    global S;ok=a[0]==h[0] and(len(h)<2 or a[1].get('galat')==h[1]);S+=not ok;print('OK   ' if ok else 'SALAH',n,a[0],a[1].get('galat',''))
    return a[1]
cek('nama pendek',m('POST','/daftar',{'nama':'ab','kunci':k('x')}),(400,'nama_salah'));cek('nama terlarang',m('POST','/daftar',{'nama':'Admin','kunci':k('x')}),(409,'nama_dipakai'));cek('kunci mentah ditolak',m('POST','/daftar',{'nama':n0,'kunci':'rahasia'}),(400,'kunci_salah'))
a=cek('daftar',m('POST','/daftar',{'nama':n0.capitalize(),'kunci':k('satu')}),(201,));t=a['token'];cek('nama kembar beda huruf',m('POST','/daftar',{'nama':n0,'kunci':k('x')}),(409,'nama_dipakai'))
cek('masuk salah',m('POST','/masuk',{'nama':n0,'kunci':k('zz')}),(401,'salah'));cek('masuk akun tidak ada',m('POST','/masuk',{'nama':'tidakada9','kunci':k('zz')}),(401,'salah'));t2=cek('masuk HP kedua',m('POST','/masuk',{'nama':n0.upper(),'kunci':k('satu')}),(200,))['token']
cek('tanpa token',m('GET','/simpan'),(401,'belum_masuk'));cek('token palsu',m('GET','/simpan',t='a'*64),(401,'belum_masuk'));assert cek('simpanan kosong',m('GET','/simpan',t=t),(200,))=={'ver':0}
cek('ver ngawur saat kosong',m('PUT','/simpan',{'ver':5,'data':'x','ket':''},t),(409,'beda'));assert cek('simpan 1',m('PUT','/simpan',{'ver':0,'data':'satu','ket':'Musim 1'},t),(200,))['ver']==1
cek('HP kedua menimpa buta ditolak',m('PUT','/simpan',{'ver':0,'data':'dua','ket':''},t2),(409,'beda'));assert cek('HP kedua ambil',m('GET','/simpan',t=t2),(200,))['data']=='satu';assert cek('HP kedua simpan',m('PUT','/simpan',{'ver':1,'data':'dua','ket':'Musim 2'},t2),(200,))['ver']==2;cek('HP pertama kini tertinggal',m('PUT','/simpan',{'ver':1,'data':'tiga','ket':''},t),(409,'beda'));assert 'data' not in cek('ringkas',m('GET','/simpan?ringkas',t=t),(200,))
cek('simpanan 1,5 MB',m('PUT','/simpan',{'ver':2,'data':'a'*1500000,'ket':''},t),(200,));cek('simpanan terlalu besar',m('PUT','/simpan',{'ver':3,'data':'a'*1700000,'ket':''},t),(413,'terlalu_besar'));cek('isi rusak',m('PUT','/simpan',t=t,mentah=b'{'),(400,'isi_salah'));cek('suntikan sql',m('POST','/masuk',{'nama':"a' OR 1=1--",'kunci':k('x')}),(400,'nama_salah'))
# akun lain tidak bisa membaca
o=cek('akun lain',m('POST','/daftar',{'nama':n0+'b','kunci':k('lain')}),(201,))['token'];assert m('GET','/simpan',t=o)[1]=={'ver':0};print('OK    akun lain tidak melihat simpanan')
cek('ganti sandi, lama salah',m('POST','/sandi',{'lama':k('no'),'kunci':k('baru')},t),(403,'salah'));cek('ganti sandi',m('POST','/sandi',{'lama':k('satu'),'kunci':k('baru')},t),(200,));cek('HP lain keluar',m('GET','/simpan',t=t2),(401,'belum_masuk'));cek('sandi lama mati',m('POST','/masuk',{'nama':n0,'kunci':k('satu')}),(401,'salah'))
cek('kode pulih salah',m('POST','/pulih',{'nama':n0,'kode':'AAAA','kunci':k('p')}),(401,'kode_salah'));p=cek('pulihkan',m('POST','/pulih',{'nama':n0,'kode':a['pulih'].lower().replace('-',' '),'kunci':k('p')}),(200,));cek('kode lama hangus',m('POST','/pulih',{'nama':n0,'kode':a['pulih'],'kunci':k('q')}),(401,'kode_salah'));t=p['token'];assert len(m('GET','/simpan',t=t)[1]['data'])==1500000
cek('keluar',m('POST','/keluar',{},o),(200,));cek('token mati sesudah keluar',m('GET','/simpan',t=o),(401,'belum_masuk'))
cek('hapus, sandi salah',m('POST','/hapus',{'kunci':k('x')},t),(403,'salah'));cek('hapus akun',m('POST','/hapus',{'kunci':k('p')},t),(200,));cek('akun hilang',m('POST','/masuk',{'nama':n0,'kunci':k('p')}),(401,'salah'));cek('nama bebas lagi',m('POST','/daftar',{'nama':n0,'kunci':k('r')}),(201,))
L=[m('POST','/masuk',{'nama':n0+'b','kunci':k(str(i))})[0] for i in range(13)];print('OK   ' if L[-1]==429 and L[0]==401 else 'SALAH','tebak sandi dibatasi',L);S+=L[-1]!=429
print('jumlah salah',S);sys.exit(S>0)
