# Alur baru: Pusat klub dulu, baru masuk divisi. Klik ke halaman divisi atau ke tombol pekan otomatis pindah tempat.
import re
from playwright.sync_api import Page
_k=Page.click
KSB=("kas","sponsor","klub","inv","pemilik","fasilitas","trofi","riwayat")
def _click(self,sel,**a):
    m=re.search(r"\[data-a=sub\]\[data-v=\"?(\w+)",sel)
    if m and m[1] in KSB and not self.locator("#mo").count():
        ke_pusat(self);_k(self,".rl [data-v=%s]"%(m[1] if m[1] in("kas","sponsor") else "klub"))
        if m[1] in("kas","sponsor"):return
        return _k(self,f".tabs [data-a=sub][data-v={m[1]}]",**a)
    if m and m[1]=="latihan" and not self.locator("#mo").count():
        ke_divisi(self);_k(self,".rl [data-v=roster]");return _k(self,"[data-a=sub][data-v=lt]",**a)
    if m and m[1]=="sf":return _k(self,"[data-a=sub][data-v=co]",**a)
    if re.search(r"data-a=fl[u]?\]",sel):return self.evaluate("s=>document.querySelector(s).click()",sel.split(" >>")[0])
    if not self.locator("#mo").count() and self.locator(".sh").count():
        if self.locator(".shp").count() and any(f".rl [data-v={v}]" in sel for v in("home","roster","liga","match","menu")) or self.locator(".psw").count() and any(x in sel for x in("[data-a=mulai]","[data-a=lokal]","[data-a=daftar]","[data-a=train]","[data-a=kelat]","[data-a=retri]")):
            _k(self,".rl [data-v=pusat]") if not self.locator(".pkm").count() else None;_k(self,".pkm")
        elif("[data-a=pekan]" in sel or "[data-a=lompat]" in sel)and not self.locator(sel).count() and self.locator(".rl [data-v=pusat]").count():_k(self,".rl [data-v=pusat]")
    return _k(self,sel,**a)
Page.click=_click
def ke_divisi(g):
    g.wait_for_timeout(60);g.evaluate("()=>document.querySelector('.pkm')?.click()")
def ke_pusat(g):
    if not g.locator(".psw").count():_k(g,".rl [data-v=pusat]")
