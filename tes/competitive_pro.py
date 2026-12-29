"""Competitive Pro visual evidence in a real Chromium renderer.
Uses the existing hot-boot interface for test-only view fixtures. No release,
production account, purchases, or user's save is touched.
"""
from pathlib import Path
import json
import os
import sys
import tempfile
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else "competitive-pro-evidence")
OUT.mkdir(parents=True, exist_ok=True)
# Production app.js deliberately uses a private block scope. Only the temporary
# Chromium fixture exports the private functions needed for palette assertions.
# Do not add any debug interface to the shipped Android/HTML files.
FIXTURE = tempfile.TemporaryDirectory(prefix="competitive-pro-test-")
GAME = Path(FIXTURE.name)
for item in (ROOT / "game").iterdir():
    if item.name!="app.js":
        (GAME/item.name).symlink_to(item, target_is_directory=item.is_dir())
source=(ROOT/"game/app.js").read_text()
before, sep, after=source.rpartition("\n}")
assert sep and not after.strip()
(GAME/"app.js").write_text(before+"""
window.__cpAudit={TMR,temaT,temaBR,BRCP,LKB,LQ,brMark,opsiM,opp,lgo,crest,face,tkB,latT0,metaR,mtT,
                  Match,BrUI,get G(){return G},get S(){return S}};
"""+sep+after)
URL = (GAME / "index.html").as_uri()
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

def check_color(page, selector, expected, prop="backgroundColor"):
    got=page.evaluate("""([sel, color, prop])=>{
       const el=document.querySelector(sel);
       const c=document.createElement("span");c.style.color=color;document.body.append(c);
       const expected=getComputedStyle(c).color;c.remove();
       return {actual:el?getComputedStyle(el)[prop]:null,expected};
    }""",[selector,expected,prop])
    assert got["actual"]==got["expected"], f"{selector}: expected {expected}, got {got['actual']}"

def check_draft_header(page):
    """Check geometry of the exact screen where the dark triangle appeared."""
    result=page.locator("#draft #h0").evaluate("""h=>{
      const [l,c,r]=h.children, a=l.getBoundingClientRect(), b=c.getBoundingClientRect(), d=r.getBoundingClientRect(), z=h.getBoundingClientRect();
      const css=[l,c,r].map(e=>({clip:getComputedStyle(e).clipPath,marginLeft:parseFloat(getComputedStyle(e).marginLeft),marginRight:parseFloat(getComputedStyle(e).marginRight)}));
      const logo=c.querySelector('.lgt'), text=c.querySelector('.n'), sub=c.querySelector('small'), q=text.getBoundingClientRect(), k=sub.getBoundingClientRect(), g=logo?.getBoundingClientRect();
      const inside=(x,y)=>x.x>=y.x-1&&x.right<=y.right+1&&x.y>=y.y-1&&x.bottom<=y.bottom+1;
      return {css,gaps:[a.left-z.left,b.left-a.right,d.left-b.right,z.right-d.right],logoInside:!!g&&inside(g,b),nameInside:inside(q,b)&&inside(k,b),noOverlap:!g||g.right<=Math.min(q.left,k.left)+1};
    }""")
    assert all(abs(g)<=1.5 for g in result["gaps"]),result
    assert all(x["clip"]=="none" and x["marginLeft"]==0 and x["marginRight"]==0 for x in result["css"]),result
    assert result["logoInside"] and result["nameInside"] and result["noOverlap"],result

def check_broadcast_hud(page):
    """All three scoreboard sections must fit without extending over the map."""
    result=page.locator("#live #h1.broadcast-hud").evaluate("""h=>{
      const r=h.getBoundingClientRect(), children=[...h.children], [a,c,b]=children;
      const inside=e=>{const q=e.getBoundingClientRect();return q.left>=r.left-1&&q.right<=r.right+1&&q.top>=r.top-1&&q.bottom<=r.bottom+1};
      const logo=c.querySelector('.hud-event-logo .lgt'),clock=c.querySelector('.hud-time'),odds=c.querySelector('.hud-odds');
      return {count:children.length,allInside:children.every(inside)&&[logo,clock,odds].filter(Boolean).every(inside),
        noGap:Math.abs(a.getBoundingClientRect().right-c.getBoundingClientRect().left)<1.5&&Math.abs(c.getBoundingClientRect().right-b.getBoundingClientRect().left)<1.5,
        noClip:children.every(e=>getComputedStyle(e).clipPath==='none'),
        logoCompact:!logo||logo.getBoundingClientRect().height<=r.height*.55,
        stats:[...h.querySelectorAll('.hud-stats')].map(e=>e.scrollWidth<=e.clientWidth+2),
        oddsPrinted:odds?.textContent?.trim(),clock:clock?.textContent};
    }""")
    assert result["count"]==3 and result["allInside"] and result["noGap"] and result["noClip"] and result["logoCompact"],result
    assert all(result["stats"]) and result["clock"] and result["oddsPrinted"],result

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
    page.goto(URL,wait_until="load")
    assert page.locator(".cp-title").inner_text().replace("\n"," ").strip()=="ESPORTS EMPIRE"
    assert page.locator(".ti .tx").get_by_text("COMPETITIVE PRO",exact=True).count()==0
    assert page.locator(".ti .tx").get_by_text("Juragan Esports",exact=True).count()==0
    shot(page,size,"opening")
    click(page,'[data-a=new]')
    assert page.locator('.lg20 image').evaluate_all("els=>new Set(els.map(e=>e.getAttribute('href').split('_')[1])).size")>=6
    click(page,'.lg20 [data-v="1"]')
    assert page.locator('.sw [data-v="3"]').get_attribute("aria-pressed")=="true"
    click(page,'.lg20 [data-v="0"]')
    flag=page.locator(".ngb .bdr")
    assert flag.locator('rect').count()==2 and flag.locator('rect').nth(1).get_attribute("y")=="8"
    assert abs(flag.evaluate("e=>e.getBoundingClientRect().width/e.getBoundingClientRect().height")-1.5)<.08
    shot(page,size,"career")
    click(page,'[data-a=rec]');click(page,'[data-a=fill]');shot(page,size,"recruitment")
    click(page,'[data-a=begin]');shot(page,size,"club-hub")
    state=page.evaluate("structuredClone(window.capture())")
    # Actual nav clicks; all original pages remain accessible.
    assert page.locator(".sh>nav").count()==1
    expect(page.locator(".cp-back")).to_be_visible()
    click(page,'.pkm')
    assert page.locator(".sh>nav").count()==1 and page.locator(".cp-nav [aria-current=page]").count()==1
    shot(page,size,"home-single-nav")
    click(page,'.cp-nav [data-v=roster]');expect(page.locator('.ro .sc2')).to_be_visible();shot(page,size,"squad")
    click(page,'.cp-nav [data-v=lt]');expect(page.locator('.ql')).to_be_visible();shot(page,size,"training")
    click(page,'.cp-nav [data-v=pusat]');click(page,'.cp-nav [data-v=jadwal]');expect(page.locator('.kal')).to_be_visible();shot(page,size,"calendar")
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
           ("menu","fasilitas","facilities"),("menu","inv","inventory"),("menu","gear","equipment"),("menu","hero","hero-catalog"),("menu","meta","meta-hero"),
           ("menu","trofi","trophies"),("menu","riwayat","history"),("menu","pemilik","owner"),("menu","panduan","roadmap"),("menu","timnas","national-team"),("menu","siaran","broadcast-menu"),("menu","","menu-home")]
    for tab,sub,name in pages:
        try:
            view(page,state,tab,sub);shot(page,size,name)
        except Exception as ex:errors.append(f"{size}/{name}: {ex}")
    for code,name in [("k","schedule"),("t","tournaments"),("r","region-rank"),("d","world-rank")]:
        view(page,state,"liga",lv=code);shot(page,size,"moba-league-"+name)
    view(page,state,"jadwal")
    assert page.locator(".cal-week").count()==24
    shot(page,size,"calendar-all-first-part")
    page.locator(".cal-grid").evaluate("e=>e.scrollTop=e.scrollHeight")
    shot(page,size,"calendar-all-later-part")
    view(page,state,"menu","meta")
    for role in range(5):
        click(page,f'.cp-meta-tabs [data-v="{role}"]')
        expected=page.evaluate("""r=>{const {metaR,mtT}=window.__cpAudit;return ["S","A","C","D"].map(t=>metaR(r,v=>mtT(v)?.[0]===t).length)}""",role)
        assert page.locator(".cp-meta-tier").evaluate_all("es=>es.map(e=>e.querySelectorAll('.cp-meta-hero').length)")==expected
        shot(page,size,"meta-role-"+str(role))
    view(page,state,"home")
    click(page,'.cp-back');expect(page.locator('.pkm')).to_be_visible()
    click(page,'.cp-back');expect(page.locator('.cp-title')).to_be_visible()
    for k,n in [("s","player-profile"),("r","player-statistics"),("h","player-heroes")]:
        view(page,state,"roster",dt=k);shot(page,size,n)
    view(page,state,"pusat");click(page,'[data-a=pfb]');shot(page,size,"manager-profile")
    for k,n in [("p","trophies"),("s","stats"),("k","collection"),("o","online")]:
        click(page,f'.pf nav [data-v={k}]');shot(page,size,"manager-"+n)
        if k=="p":
            assert page.locator(".trophy-section").count()==2
            assert page.locator(".trophy-section").nth(1).locator(".trophy-card").count()>=6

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
    page.reload()
    saved=page.evaluate("JSON.parse(localStorage['esports-empire-1']).name")
    assert page.locator('[data-a=cont] small').inner_text()==saved
    shot(page,size,"opening-continue")
    click(page,'[data-a=cont]')
    if page.locator('.pkm').count():click(page,'.pkm')
    click(page,'[data-a=mulai]')
    expect(page.locator(".cp-event-card .lbg")).to_be_visible()
    assert page.locator(".cp-event-card .lbg").evaluate("e=>getComputedStyle(e).backgroundImage.includes('lt')")
    shot(page,size,"active-tournament-home")
    click(page,'.cp-nav [data-v=match]')
    assert page.locator(".cmp .ch2>div b").first.evaluate("e=>getComputedStyle(e).color")=="rgb(255, 255, 255)"
    shot(page,size,"active-match-prep")
    click(page,'[data-a=play]')
    expect(page.locator('#draft')).to_be_visible()
    palette=page.evaluate("window.__cpAudit.temaT()")
    check_color(page,"#draft .hd .c",palette[1])
    check_color(page,"#draft .bn",palette[1])
    check_color(page,"#draft .cl",palette[2])
    check_color(page,"#draft .cl.R",palette[2])
    check_color(page,"#draft .pk",palette[1])
    check_color(page,"#draft .cl.R .pk",palette[1])
    check_draft_header(page)
    shot(page,size,"draft-manual")
    if page.get_attribute('#auto','aria-pressed')=='false':click(page,'#auto')
    page.wait_for_selector('#start',timeout=120000);check_draft_header(page);shot(page,size,"draft-auto")
    click(page,'#start')
    if page.locator('#pln').count():click(page,'#pln [data-pl]');click(page,'#start')
    page.wait_for_selector('#live:not([hidden])');page.wait_for_timeout(1500)
    shot(page,size,"moba-live");assert page.locator('#cv').count()==1
    check_color(page,"#live #h1 .hud-center",palette[1])
    check_broadcast_hud(page)
    # Reuse the exact real draft renderer and test each stored tournament palette.
    themes=page.evaluate("window.__cpAudit.TMR")
    assert len(themes)==29
    for k,colors in themes.items():
        if w<900 and k not in ("micc","mdl","mpl","msc","m","l2"):continue
        page.evaluate("""k=>{const {Match,opsiM,opp,TMR,lgo}=window.__cpAudit;Match.start({...opsiM(opp()),tema:TMR[k],logo:lgo(k),
           tonton:true,resume:null,skin:{peta:0,fx:[0,0],rc:[-1,-1]},save:()=>{},end:()=>{}})}""",k)
        expect(page.locator("#draft")).to_be_visible()
        check_color(page,"#draft .hd .c",colors[1])
        check_color(page,"#draft .bn",colors[1])
        check_color(page,"#draft .cl",colors[2])
        check_color(page,"#draft .cl.R",colors[2])
        check_color(page,"#draft .pk",colors[1])
        check_color(page,"#draft .cl.R .pk",colors[1])
        check_color(page,"#draft .hd .c",colors[0],"borderBottomColor")
        check_draft_header(page)
        shot(page,size,"tournament-moba-"+k)
        if k in ("mdl","mpl","m"):
            click(page,"#cpt");click(page,"#start")
            page.wait_for_selector("#live:not([hidden])")
            check_color(page,"#live #h1 .hud-center",colors[1])
            check_broadcast_hud(page)
            shot(page,size,"tournament-moba-"+k+"-live")
    # A paid skin must still set its actual match renderer/class.
    page.evaluate("""()=>{const {Match,opsiM,opp,TMR,lgo}=window.__cpAudit;Match.start({...opsiM(opp()),tema:TMR.m,logo:lgo("m"),
       tonton:true,resume:null,skin:{peta:"moba",fx:[1,0],rc:[0,-1]},save:()=>{},end:()=>{}})}""")
    assert page.locator("#st.skn").count()==1
    check_color(page,"#draft .hd .c","#20284f")
    check_draft_header(page)
    shot(page,size,"tournament-moba-skin")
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
    check_color(page,"#brl .bl1",page.evaluate("window.__cpAudit.temaBR(null)[2]"))
    # Test all existing leagues and local cups without changing any saved careers.
    themes=page.evaluate("""()=>{const {BRCP,LKB}=window.__cpAudit;return [...Object.keys(BRCP).map(k=>[k,k==="kl"?{kl:1}:{lq:k}]),
        ...LKB.map((t,i)=>["lok"+i,{n:t[0],s:t[1]}])]}""")
    assert len(themes)==16
    for k,event in themes:
        if w<900 and k not in ("kl","1","2","4","6","lok3"):continue
        colors=page.evaluate("e=>window.__cpAudit.temaBR(e)",event)
        page.evaluate("""([e,k])=>{const {S,G,BrUI,temaBR,crest,face,tkB}=window.__cpAudit;const b=S.brs,C=b.T;BrUI.start({
          tema:temaBR(e),judul:e.n||"Tournament "+k,seed:b.sd,mp:b.mp,
          T:C.map((t,i)=>i?t:{...t,pl:G.br.pl,gaya:G.br.gy,tk:tkB(),turun:b.tm}),
          crest:i=>C[i].me?crest(G.logo,G.col):crest(C[i].l,C[i].c),face:p=>face(p),end:()=>{},
          skin:{peta:0,fx:0}})}""",[event,k])
        check_color(page,"#brl .bl1",colors[2])
        check_color(page,"#brl .bpl",colors[1])
        shot(page,size,"tournament-royale-"+k)
        if k=="1":
            click(page,"#b_ak")
            expect(page.locator("#brl .bhs")).to_be_visible(timeout=30000)
            check_color(page,"#brl .bh2 .tot",colors[0])
            shot(page,size,"tournament-royale-"+k+"-result")
    page.evaluate("""()=>{const {S,G,BrUI,temaBR,crest,face}=window.__cpAudit;const b=S.brs,C=b.T;BrUI.start({
        tema:temaBR({lq:1}),judul:"Skin Royale",seed:b.sd,mp:b.mp,T:C,
        crest:i=>C[i].me?crest(G.logo,G.col):crest(C[i].l,C[i].c),face:p=>face(p),end:()=>{},
        skin:{peta:"royale",fx:1}})}""")
    assert page.locator("#brl.skx").count()==1
    check_color(page,"#brl .bl1","#0b1424")
    shot(page,size,"tournament-royale-skin")
    page.close()

def royale_management(browser,w,h):
    size=f"{w}x{h}"
    page=browser.new_page(viewport={"width":w,"height":h})
    page.on("pageerror",lambda e:errors.append(f"{size} royale-management: {e}"))
    state=start(page)
    # Isolated fixture, no purchase or change to any actual player's save.
    page.evaluate("""s=>{const t=structuredClone(s);t.G.uang=25;window.boot(t)}""",state)
    click(page,'[data-a=dvb]')
    for i in (0,3,6,9):click(page,f'[data-a=pbs][data-v="{i}"]')
    expect(page.locator('[data-a=pbo]')).to_be_enabled()
    shot(page,size,"royale-selected-players")
    click(page,'[data-a=pbo]');page.wait_for_timeout(250)
    if page.locator("#mo").count():click(page,"#mo .go")
    state=page.evaluate("structuredClone(window.capture())")
    assert state["G"]["pb"] is not None
    pages=[("home","","home"),("roster","","squad"),("roster","tr","scouting"),("roster","co","coach"),("roster","lt","training"),("roster","ng","transfer"),
           ("match","","match"),("menu","","menu"),("menu","taktik","tactics"),("menu","rumah","drop-zones"),("menu","lawan","opponent-scout"),("menu","siar","broadcast-menu"),("menu","harga","awards"),("menu","jalan","roadmap")]
    for tab,sub,name in pages:
        view(page,state,tab,sub,dv="b");shot(page,size,"royale-management-"+name)
    for dt in ("","f","s","r"):
        view(page,state,"roster",dv="b",dt=dt);shot(page,size,"royale-player-"+(dt or "attributes"))
    for lq in ("k","t","c","p","r","g","d"):
        view(page,state,"liga",dv="b",lq=lq);shot(page,size,"royale-league-"+lq)
    view(page,state,"jadwal",dv="");shot(page,size,"calendar-both-divisions")
    page.close()

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None,args=["--no-sandbox","--allow-file-access-from-files"])
    for w,h in [(1536,691),(915,411),(640,360)]:
        for fn in (management,moba,royale,royale_management):
            try:fn(browser,w,h)
            except Exception as ex:errors.append(f"{w}x{h}/{fn.__name__}: {ex}")
    browser.close()
(OUT/"report.json").write_text(json.dumps({"screens":report,"failures":errors},ensure_ascii=False,indent=2))
if errors:raise AssertionError("\n".join(errors))
print("All exercised screens rendered; review screenshots and clipped-text flags before merging.")
