"""Actual game renderer, isolated test-only state. No account or real save."""
from pathlib import Path
import json, sys, tempfile
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(sys.argv[1] if len(sys.argv)>1 else "tournament-evidence")
OUT.mkdir(parents=True,exist_ok=True)
TMP=tempfile.TemporaryDirectory(prefix="tournament-visual-")
GAME=Path(TMP.name)
for item in (ROOT/"game").iterdir():
    if item.name!="app.js":
        (GAME/item.name).symlink_to(item,target_is_directory=item.is_dir())
source=(ROOT/"game/app.js").read_text()
before,sep,after=source.rpartition("\n}")
assert sep and not after.strip()
(GAME/"app.js").write_text(before+"""
window.__qa={
 TMR, BRCP, LKB, temaT, temaBR,
 moba(k){
   S.dv="m";S.tab="home";S.sub="";G.lv=null;
   if(k==="l10"){const e=mkL(LOK[10]);newCup("l"+e.N,e)}
   else{G.tier=2;newCup(k)}
   draw()
 },
 royale(t){
   if(!G.pb){S.dv="b";bukaB();dirikanB([0,3,6,9].map(i=>S.pbk[i]));delete S.pbk}
   const b=G.pb;b.tg=t;const c=b.rk.find(x=>x.t===t&&!x.lu);if(c)c.lu=1;
   baruQ();G.wk=5;bkQ(5);S.dv="b";S.tab="home";S.sub="";S.brs=null;S.brp=0;draw()
 },
 get G(){return G},get S(){return S},draw
};
"""+sep+after)
INIT="""window.claude={hot:{snapshot:f=>window.capture=f,ready:f=>{window.boot=f;f()}}};Math.random=(()=>{let n=148;return()=>((n=Math.imul(1664525,n)+1013904223|0)>>>0)/4294967296})();"""
URL=(GAME/"index.html").as_uri()
report=[]; errors=[]
def start(browser,w,h):
    p=browser.new_page(viewport={"width":w,"height":h},device_scale_factor=1)
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.add_init_script(INIT)
    p.goto(URL,wait_until="load")
    for k in ("new","rec","fill","begin"):p.locator(f'[data-a={k}]').first.click()
    expect(p.locator(".cp-nav")).to_be_visible()
    return p
def shot(p,name):
    p.evaluate("document.fonts.ready")
    p.screenshot(path=str(OUT/f"{name}.png"),animations="disabled")
    r=p.evaluate("""()=>{
      const card=document.querySelector('.hm .cp-event-card'),art=card?.querySelector('.lbg'),head=document.querySelector('.sh.cp-active-event');
      const a=art?.getBoundingClientRect(),b=card?.getBoundingClientRect();
      return {event:card?.querySelector('.nh')?.innerText??null,art:a?[a.width,a.height]:null,card:b?[b.width,b.height]:null,artBackground:art?getComputedStyle(art).backgroundImage:null,artSize:art?getComputedStyle(art).backgroundSize:null,
      shellPalette:head?['--ta','--tp','--td','--tb'].map(k=>getComputedStyle(head).getPropertyValue(k).trim()):null,
      roster:document.querySelectorAll('.hm>:nth-child(2) .li').length,
      rosterScroll:(()=>{let q=document.querySelector('.hm>:nth-child(2)');return q?{height:q.clientHeight,content:q.scrollHeight}:null})(),
      palette:[...document.querySelectorAll('#draft:not([hidden]),#live:not([hidden]),#brl')].map(x=>x.id)
      }
    }""")
    report.append({"shot":name,**r})
    print(name,json.dumps(r),flush=True)
    return r
def verify_card(r,palette):
    assert r["shellPalette"]==palette,r
    assert r["artSize"]=="cover" and r["artBackground"]!="none",r
    assert max(abs(a-b) for a,b in zip(r["art"],r["card"]))<=4,r
def moba(browser,k,w,h,play=False):
    p=start(browser,w,h)
    try:
      p.evaluate("k=>__qa.moba(k)",k)
      palette=p.evaluate("__qa.temaT()")
      name=f"{w}x{h}-moba-{k}"
      r=shot(p,name+"-home")
      verify_card(r,palette)
      assert r["roster"]==5,r
      assert p.locator(".cp-event-card .lgt").count()>0
      assert p.locator(".cp-event-card .lgt").first.evaluate("e=>e.complete && e.naturalWidth>0")
      if play:
        p.locator('.cp-nav [data-v=match]').click()
        shot(p,name+"-prep")
        p.locator('[data-a=play]').first.click()
        expect(p.locator('#draft')).to_be_visible()
        shot(p,name+"-draft")
        if p.locator('#auto').get_attribute('aria-pressed')=='false':p.locator('#auto').click()
        p.wait_for_selector('#start',timeout=120000)
        p.locator('#start').click()
        if p.locator('#pln').count():
          p.locator('#pln [data-pl]').first.click()
          p.locator('#start').click()
        p.wait_for_selector('#live:not([hidden])')
        p.wait_for_timeout(1500)
        shot(p,name+"-live")
        assert p.locator('#cv').count()==1
    finally:p.close()
def royale(browser,k,w,h,play=False):
    p=start(browser,w,h)
    try:
      p.evaluate("k=>__qa.royale(k)",k)
      palette=p.evaluate("k=>__qa.temaBR({lq:k})",k)
      name=f"{w}x{h}-royale-{k}"
      r=shot(p,name+"-home")
      verify_card(r,palette)
      assert r["roster"]==4,r
      if play:
        p.locator('.cp-nav [data-v=match]').click()
        shot(p,name+"-prep")
        p.locator('[data-a=pbp]').first.click()
        p.locator('[data-a=bmu]').first.click()
        p.wait_for_selector('#brl')
        p.wait_for_timeout(1500)
        shot(p,name+"-live")
        assert p.locator('#brl canvas').count()==1
    finally:p.close()
def store(browser):
    p=start(browser,1280,600)
    try:
      p.locator('[data-a=sgr][data-v=store]').first.click()
      for k,name in [('x','mix'),('f','features'),('p','packs')]:
        p.locator(f'.pf nav [data-v={k}]').click()
        shot(p,'store-'+name)
    finally:p.close()
with sync_playwright() as pw:
    b=pw.chromium.launch(args=["--no-sandbox","--allow-file-access-from-files"])
    for fn,args in [(moba,('l10',1280,600,True)),(moba,('mpl',1280,600,False)),(royale,(3,1280,600,True)),(royale,(1,1280,600,True)),(moba,('l10',915,411,False)),(store,())]:
      try:fn(b,*args)
      except Exception as e:errors.append(f"{fn.__name__}{args}: {e}");print(errors[-1],flush=True)
    b.close()
(OUT/"report.json").write_text(json.dumps({"screens":report,"failures":errors},ensure_ascii=False,indent=2))
if errors:raise AssertionError("\n".join(errors))
