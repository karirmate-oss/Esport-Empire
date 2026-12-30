"""Uji singkat di server hidup: dua akun sementara main scrim Moba dan akun dihapus lagi. pakai: python3 tes/asap_online.py URL"""
import sys,json,hashlib,random,time,urllib.request as q
U=sys.argv[1];K=hashlib.sha256(b"asap").hexdigest()
def m(cara,j,isi=None,t=None,h=200):
    r=q.Request(U+j,method=cara,data=None if isi is None else json.dumps(isi).encode(),headers={'content-type':'application/json','user-agent':'EsportsEmpire-uji',**({'authorization':'Bearer '+t} if t else {})})
    try:
        with q.urlopen(r,timeout=30) as x:s,b=x.status,x.read()
    except q.HTTPError as e:s,b=e.code,e.read()
    print(cara,j.split('?')[0],s)
    assert s==h,(cara,j,s,b[:300])
    return json.loads(b)
skuad=lambda n:[{"nama":"Uji %d"%i,"ovr":60} for i in range(n)]
akun=[]
try:
    for i in range(2):
        n="zz%06d%d"%(random.randint(0,999999),i);t=m('POST','/daftar',{'nama':n,'kunci':K},h=201)['token'];akun.append(t)
        m('POST','/online/profile',{"nama":"Klub uji","manajer":"Uji","jabatan":"Pemilik","logo":1,"warna":2,"divisi":{"m":skuad(5),"b":skuad(4)},"trofi":[]},t)
    a,b=akun
    r=m('POST','/online/room/create',{"divisi":"m","nama":"Uji server","privat":True,"maksimum":2,"ronde":1},a)
    m('POST','/online/room/join',{"kode":r['kode']},b)
    s=m('POST','/online/room/start',{"id":r['id']},a)
    assert s['status']=='running' and s['live']['phase']=='draft',s
    time.sleep(25)
    s=m('GET','/online/room?id='+r['id'],t=b)
    assert s['status']=='running',s
    print('pertandingan berjalan, fase',s['live']['phase'],'tahap',s['live'].get('stage'))
    m('GET','/online/state',t=a)
finally:
    for t in akun:m('POST','/hapus',{'kunci':K},t)
print('LOLOS')
