"""Competitive Pro visual evidence in a real Chromium renderer.
Uses the existing hot-boot interface for test-only view fixtures. No release,
production account, purchases, or user's save is touched.
"""
from pathlib import Path
import json
import os
import sys
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else "competitive-pro-evidence")
OUT.mkdir(parents=True, exist_ok=True)
URL = (ROOT / "game/index.html").as_uri()
errors, report = [], []
INIT = """window.claude={hot:{snapshot:f=>window.capture=f,ready:f=>{window.boot=f;f()}}};
Math.random=(()=>{let n=148;return()=>((n=Math.imul(1664525,n)+1013904223|0)>>>0)/4294967296})();"""
AUDIT = """() => {
 const st=document.querySelector('#st'), r=st.getBoundingClientRect();
 const visible=e=>e.getClientRects().length&&e.offsetWidth&&e.offsetHeight;
 const outside=[], clipped=[];
 for(const d of document.querySelectorAll('#mo:not(.jua)>div,#pln>div')){
   if(!visible(d))continue;const q=d.getBoundingClientRect();
   if(q.x<r.x-2||q.y<r.y-2||q.right>r.right+2||q.bottom>r.bottom+2)outside.push('dialog outside stage: '+d.innerText.slice(0,50));
 }
 for(const b of document.querySelectorAll('#mg button,#draft button,#live button,#brl button')){
   if(!visible(b)||b.closest('[hidden],.sc2,.mnx,.rcg,.tkm,.cxa,.cp-nav,.pf nav,.pbm button.kc'))continue;
   if(b.scrollWidth>b.clientWidth+3&&getComputedStyle(b).textOverflow!=='ellipsis'&&b.textContent.trim())clipped.push(b.textContent.trim().slice(0,60));
 }
 return {outside,clipped:[...new Set(clipped)],theme:getComputedStyle(document.documentElement).getPropertyValue('--cp-blue').trim()};
}"""
def click(page, selector):
    page.locator(selector).first.click(timeout=15000)

def shot(page, size, name):
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(130)
    page.screenshot(path=str(OUT/f"{size}-{name}.png"), animations="disabled")
    result=page.evaluate(AUDIT)
    report.append({"size": size, "page": name, **result})
    errors.extend(f"{size}/{name}: {e}" for e in result["outside"])
    errors.extend(f"{size}/{name}: clipped: {e}" for e in result["clipped"])
    if result["theme"].upper()!="#1649D8":errors.append(f"{name}: missing theme")
    print(size,name,json.dumps(result),flush=True)

def view(page, state, tab, sub="", **extra):
    page.evaluate("""([state,tab,sub,extra])=>{
      const s=structuredClone(state); Object.assign(s.S,{v:'shell',dv:'',tab,sub,sel:null},extra);
      window.boot(s);
    }""",[state,tab,sub,extra])
    page.locator("#mg .ct2").wait_for()

def start(page):
    page.add_init_script(INIT)
    page.goto(URL,wait_until="load")
    for key in ("new","rec","fill","begin"):click(page,f'[data-a={key}]')
    expect(page.locator(".cp-nav")).to_be_visible()
    return page.evaluate("structuredClone(window.capture())")

def management(browser,w,h):
    size=f"{w}x{h}"
    page=browser.new_page(viewport={"width":w,"height":h})
    page.set_default_timeout(12000)
    page.on("pageerror",lambda e:errors.append(f"{size}: {e}"))
    page.add_init_script(INIT)
    page.goto(URL,wait_until="load");shot(page,size,"opening")
    click(page,'[data-a=new]');shot(page,size,"career")
    click(page,'[data-a=rec]');click(page,'[data-a=fill]');shot(page,size,"recruitment")
    click(page,'[data-a=begin]');shot(page,size,"club-hub")
    state=page.evaluate("structuredClone(window.capture())")
    # Actual nav clicks; all original pages remain accessible.
    click(page,'.cp-nav [data-v=roster]');expect(page.locator('.ro .sc2')).to_be_visible();shot(page,size,"squad")
    click(page,'.cp-nav [data-v=lt]');expect(page.locator('.ql')).to_be_visible();shot(page,size,"training")
    click(page,'.cp-nav [data-v=jadwal]');expect(page.locator('.kal')).to_be_visible();shot(page,size,"calendar")
    click(page,'.cp-nav [data-v=klub]');expect(page.locator('.qi')).to_be_visible();shot(page,size,"club-settings")
    click(page,'[data-a=ugb][data-v=logo]');expect(page.locator('.cp-dialog')).to_be_visible();shot(page,size,"customization-popup")
    click(page,'.cp-close');expect(page.locator('#mo')).to_have_count(0)
    click(page,'[data-a=ugb][data-v=logo]');click(page,'#mo .go');expect(page.locator('.sk-toko')).to_be_visible()
    for k,n in [("s","profile-skin"),("m","match-skin"),("r","recall"),("x","mix"),("f","features"),("p","packs")]:
        click(page,f'.pf nav [data-v={k}]');shot(page,size,"store-"+n)
        if k=="r":
            assert page.locator(".rcv").count()>0
            # Check the real animated canvas changes over time.
            a=page.locator(".rcv").first.evaluate("e=>e.toDataURL()")
            page.wait_for_timeout(600)
            assert a!=page.locator(".rcv").first.evaluate("e=>e.toDataURL()"),"recall preview did not animate"
    click(page,'[data-a=tkr]');expect(page.locator('#mo')).to_be_visible();shot(page,size,'store-restore-popup')
    click(page,'#mo .go');expect(page.locator('#mo')).to_have_count(0)
    click(page,'[data-a=tkx]')
    pages=[("home","","moba-home"),("roster","tr","scouting"),("roster","co","coach"),("roster","ak","academy"),("roster","ng","transfer"),
           ("liga","","league"),("match","","match-prep"),("menu","taktik","tactics"),("menu","kas","finance"),("menu","sponsor","sponsor"),
           ("menu","fasilitas","facilities"),("menu","inv","inventory"),("menu","gear","equipment"),("menu","hero","hero-catalog"),
           ("menu","trofi","trophies"),("menu","riwayat","history"),("menu","pemilik","owner"),("menu","panduan","roadmap")]
    for tab,sub,name in pages:
        try:
            view(page,state,tab,sub);shot(page,size,name)
        except Exception as ex:errors.append(f"{size}/{name}: {ex}")
    for k,n in [("s","player-profile"),("r","player-statistics"),("h","player-heroes")]:
        view(page,state,"roster",dt=k);shot(page,size,n)
    view(page,state,"pusat");click(page,'[data-a=pfb]');shot(page,size,"manager-profile")
    # Save remains the original schema and roster.
    assert page.evaluate("()=>JSON.parse(localStorage['esports-empire-1']).pl.length")>=5
    page.close()

def moba(browser,w,h):
    size=f"{w}x{h}"
    page=browser.new_page(viewport={"width":w,"height":h})
    page.on("pageerror",lambda e:errors.append(f"{size} moba: {e}"))
    start(page)
    # Same local test fixture used by tes/kill_layar.py.
    page.evaluate("""()=>{const k='esports-empire-1',G=JSON.parse(localStorage[k]);
      G.wk=7;G.reg.micc=1;delete G.kj;G.tier=0;G.free=1;G.lok=[];delete G.dn.micc;localStorage[k]=JSON.stringify(G)}""")
    page.reload();click(page,'[data-a=cont]')
    if page.locator('.pkm').count():click(page,'.pkm')
    click(page,'[data-a=mulai]');click(page,'.rl [data-v=match]');click(page,'[data-a=play]')
    expect(page.locator('#draft')).to_be_visible();shot(page,size,"draft-manual")
    if page.get_attribute('#auto','aria-pressed')=='false':click(page,'#auto')
    page.wait_for_selector('#start',timeout=120000);shot(page,size,"draft-auto")
    click(page,'#start')
    if page.locator('#pln').count():click(page,'#pln [data-pl]');click(page,'#start')
    page.wait_for_selector('#live:not([hidden])');page.wait_for_timeout(1500)
    shot(page,size,"moba-live");assert page.locator('#cv').count()==1
    page.close()

def royale(browser,w,h):
    size=f"{w}x{h}"
    page=browser.new_page(viewport={"width":w,"height":h})
    page.on("pageerror",lambda e:errors.append(f"{size} royale: {e}"))
    start(page)
    click(page,'[data-a=dvb]');shot(page,size,"royale-division")
    click(page,'[data-a=pbc]');shot(page,size,"royale-prepare")
    click(page,'[data-a=bmu]');page.wait_for_selector('#brl');page.wait_for_timeout(1500)
    shot(page,size,"royale-live");assert page.locator('#brl canvas').count()>=1
    page.close()

with sync_playwright() as p:
    browser=p.chromium.launch(args=["--no-sandbox","--allow-file-access-from-files"])
    for w,h in [(915,411),(640,360)]:
        for fn in (management,moba,royale):
            try:fn(browser,w,h)
            except Exception as ex:errors.append(f"{w}x{h}/{fn.__name__}: {ex}")
    browser.close()
(OUT/"report.json").write_text(json.dumps({"screens":report,"failures":errors},ensure_ascii=False,indent=2))
if errors:raise AssertionError("\n".join(errors))
print("All exercised screens rendered; review screenshots and clipped-text flags before merging.")
