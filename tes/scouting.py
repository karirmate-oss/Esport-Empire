"""Saringan scouting: role, umur, dan permintaan ke scout. pakai: scouting.py <folder> [lebar tinggi]"""
import sys,os
O=sys.argv[1];os.makedirs(O,exist_ok=True);W,H=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (915,411)
src=open('tes/kill_layar.py').read().split('with P() as '+'p:')[0];exec(src);O=sys.argv[1]
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':W,'height':H},device_scale_factor=2);e=[];g.on('pageerror',lambda x:e.append(x.stack[:400]));g.goto(U)
    for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(q)
    g.click('.rl [data-v=roster]');g.click('[data-v=tr]');R=['EXP','Jungle','Mid','Gold','Roam'];baris=lambda:g.evaluate("()=>[...document.querySelectorAll('.sc2 tr[data-a=sel]')].map(r=>[r.querySelector('.ro1').textContent.trim(),+r.children[1].textContent])")
    g.wait_for_timeout(300);g.screenshot(path=f'{O}/semua.png');print('semua',len(baris()))
    for r in range(5):
        g.click(f'[data-a=flr][data-v="{r}"]');A=baris();assert A and all(x[0]==R[r] for x in A),A;print(R[r],len(A),'umur',sorted(x[1] for x in A))
        for k,(a,z) in enumerate([(15,17),(18,20),(21,24),(25,99)]):
            g.click(f'[data-a=flu][data-v="{k}"]');B=baris();assert all(a<=x[1]<=z and x[0]==R[r] for x in B),B
            if not B and g.locator('[data-a=minta]:not([disabled])').count():g.screenshot(path=f'{O}/kosong.png');g.click('[data-a=minta]');B=baris();print('  minta scout',R[r],a,z,'->',len(B));assert len(B)>=4 and all(a<=x[1]<=z and x[0]==R[r] for x in B),B;g.wait_for_timeout(200);g.screenshot(path=f'{O}/hasil.png')
        g.click('[data-a=flu][data-v=""]')
    g.click('[data-a=flr][data-v="0"]');g.wait_for_timeout(200);g.screenshot(path=f'{O}/exp.png')
    # posisi kosong: tombol Cari langsung menyaring role itu
    g.evaluate('k=>{const G=JSON.parse(localStorage[k]);const id=G.line[3];G.pl=G.pl.filter(p=>p.id!==id);G.line[3]=null;localStorage[k]=JSON.stringify(G)}',K);g.reload();(g.click('[data-a=cont]'),alur.ke_divisi(g));g.locator('[data-a=cari]').first.click();A=baris();print('Cari dari posisi Gold kosong:',set(x[0] for x in A));assert set(x[0] for x in A)=={'Gold'};print('error',e)
