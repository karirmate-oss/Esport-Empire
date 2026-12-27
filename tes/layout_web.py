"""Pengukuran layout game nyata di Chromium. Bukan screenshot Android.
Jalankan dengan python tes/layout_web.py; gambar disimpan di folder kerja.
State pertandingan dibuat hanya di browser tes menggunakan hot-boot yang
sudah ada di game; tidak mengubah save, aset, maupun aplikasi Android.
"""
import functools
import http.server
import json
import shutil
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

CHECK = r"""(kind) => {
 const out = [], check = (ok, msg) => { if (!ok) out.push(msg); };
 const box = e => e.getBoundingClientRect();
 const inside = (e,p) => {
   const r=box(e), s=box(p), t=3;
   return r.left>=s.left-t && r.right<=s.right+t && r.top>=s.top-t && r.bottom<=s.bottom+t;
 };
 const checkWidth = (e, name) => check(e.scrollWidth<=e.clientWidth+2,name+' meluber mendatar');
 if(kind==='road'){
   const grid=document.querySelector('.jlw'), cards=[...grid.children];
   check(cards.length===6,'jumlah tahap bukan enam');
   for(const card of cards) {
     checkWidth(card,card.querySelector('b').textContent);
     for(const child of card.children) check(inside(child,card),card.querySelector('b').textContent+': '+child.tagName+' keluar kartu');
   }
   for(let i=0;i<cards.length;i++)for(let j=i+1;j<cards.length;j++){
     const a=box(cards[i]),b=box(cards[j]);
     check(!(Math.min(a.right,b.right)-Math.max(a.left,b.left)>3&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>3),'kartu tumpang tindih');
   }
   const go=grid.querySelector('.go');
   check(!!go&&inside(go,grid),'tombol tahap aktif tidak terlihat utuh');
   const tips=document.querySelector('.jlc>div');
   checkWidth(tips,'Tips main');check(tips.children.length>=5,'tips tidak lengkap');
   for(const p of tips.children)checkWidth(p,'teks tips');
   grid.scrollTop=grid.scrollHeight;
   check(box(cards.at(-1)).bottom<=box(grid).bottom+3,'tahap akhir tidak dapat digulir');
   grid.scrollTop=0;
 }else if(kind==='hero'){
   const detail=document.querySelector('.cxd');
   checkWidth(detail,'detail hero');
   const rows=[...detail.querySelectorAll('.cxl>div')];
   check(rows.length===3,'kategori hero tidak lengkap');
   for(const row of rows){
      checkWidth(row,'baris counter/sinergi');
      for(const chip of row.querySelectorAll('button')){
        check(inside(chip,row),'chip terpotong: '+chip.textContent.trim());
        checkWidth(chip,'chip '+chip.textContent.trim());
      }
   }
   const label=detail.querySelector('.cxl>b:last-of-type');
   check(label.textContent.includes('Cocok'),'label sinergi hilang');
   detail.scrollTop=detail.scrollHeight;
   check(box(rows[2]).bottom<=box(detail).bottom+3,'sinergi tidak dapat digulir');
   detail.scrollTop=0;
 }else{
   const table=document.querySelector('.stw .klm'), pane=table.parentElement;
   checkWidth(pane,'tabel liga');
   const head=[...table.querySelector('tr').children];
   check(head.length===8&&head.every(e=>getComputedStyle(e).display!=='none'),'kolom liga hilang');
   check(table.querySelectorAll('td:last-child .pil').length>0,'fixture tidak memiliki status');
   for(const chip of table.querySelectorAll('td:last-child .pil')){
     check(inside(chip,chip.parentElement),'status liga terpotong: '+chip.textContent);
     checkWidth(chip,chip.textContent);
   }
   for(const cell of table.querySelectorAll('td:nth-child(2) .who b'))
     checkWidth(cell,'nama tim '+cell.textContent);
   const rnd=document.querySelector('.rnd');
   checkWidth(rnd,'jadwal pekan');
   for(const n of rnd.querySelectorAll('span'))checkWidth(n,'nama lawan '+n.textContent);
   const rows=[...table.querySelectorAll('tr')];
   check(rows.length===17,'KDL tidak berisi 16 tim');
   pane.scrollTop=pane.scrollHeight;
   check(box(rows.at(-1)).bottom<=box(pane).bottom+3,'peringkat terakhir tidak dapat digulir');
   pane.scrollTop=0;
 }
 return out;
}"""

def run():
    handler=functools.partial(Quiet,directory=str(ROOT/'game'))
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/index.html'
    errors=[]
    try:
        with sync_playwright() as pw:
            exe=shutil.which('google-chrome') or shutil.which('chromium')
            opts={'headless':True,'args':['--no-sandbox']}
            if exe:
                opts['executable_path']=exe
            browser=pw.chromium.launch(**opts)
            for w,h in [(2400,1080),(1920,1080)]:
                size=f'{w}x{h}'
                page=browser.new_page(viewport={'width':w,'height':h})
                page.on('pageerror',lambda e: errors.append(f'{size}: JS: {e}'))
                page.add_init_script("""window.claude={hot:{snapshot:f=>window.capture=f,ready:f=>{window.boot=f;f()}}};
                    Math.random=(()=>{let n=148;return()=>((n=Math.imul(1664525,n)+1013904223|0)>>>0)/4294967296})();""")
                page.goto(url,wait_until='load')
                for key in ('new','rec','fill','begin'):
                    page.locator(f'[data-a="{key}"]').first.click(timeout=20000)
                state=page.evaluate("structuredClone(window.capture())")
                def audit(kind, suffix=''):
                    page.evaluate('document.fonts.ready')
                    failure=page.evaluate(CHECK,kind)
                    errors.extend(f'{size} {kind}{suffix}: {x}' for x in failure)
                    print(json.dumps({'size':size,'panel':kind+suffix,'errors':failure}),flush=True)
                def shot(kind):
                    page.screenshot(path=f'mae-web-layout-{kind}-{size}.png',animations='disabled')
                page.evaluate("s=>{s.S.tab='menu';s.S.sub='panduan';window.boot(s)}",state)
                page.locator('.jlw').wait_for()
                audit('road');shot('road')
                page.locator('.jlw').evaluate('(e)=>e.scrollTop=e.scrollHeight')
                shot('road-scroll')
                page.evaluate("s=>{s.S.tab='menu';s.S.sub='hero';window.boot(s)}",state)
                page.locator('.cxd').wait_for()
                audit('hero');shot('hero')
                # Semua hero, termasuk relasi panjang, harus bebas clipping horizontal.
                names=page.evaluate('Match.HR')
                for hero in names:
                    page.evaluate("n=>{const s=window.capture();s.S.hx=n;s.S.hl=Sys.H[n].role;window.boot(s)}",hero)
                    failures=page.evaluate(CHECK,'hero')
                    errors.extend(f'{size} hero {hero}: {x}' for x in failures)
                print(f'{size}: {len(names)} hero dicek',flush=True)
                page.evaluate("""s=>{
                    s.G.tier=1;s.G.free=0;s.G.wk=31;s.S.tab='liga';s.S.lv='c';s.S.sv=0;
                    const names=['Tidal Surge','Nerd Reign','Tidal Muda','Unchained Muda','Halilintar Squad','Obsidian Muda','Merapi Lima','Nerd Muda','Saga Muda','Benteng Lama','Kobra Malam','Kancil Squad','Gerhana Tim','Topan Borneo','Guntur Muda'];
                    const teams=[{n:s.G.name,me:1,o:65,ng:'ID'},...names.map((n,i)=>({n,o:65,ng:'ID',l:i,c:i%7}))];
                    s.G.cup=Cup.make('mdl',teams);
                    for(let i=0;i<4;i++) Cup.play(s.G.cup,[2,i%2]);
                    window.boot(s);
                }""",state)
                page.locator('.stw .klm').wait_for(timeout=20000)
                audit('liga');shot('liga')
                page.locator('.stw>.sc2').evaluate('(e)=>e.scrollTop=e.scrollHeight')
                shot('liga-scroll')
                page.close()
            browser.close()
    finally:
        server.shutdown()
    if errors:
        raise AssertionError('\n'.join(errors[:60])+f'\nTotal kesalahan: {len(errors)}')
    print('LULUS: roadmap, semua relasi hero dan klasemen KDL di 20:9 dan 16:9.',flush=True)

if __name__=='__main__':
    run()
