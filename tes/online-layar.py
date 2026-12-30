"""Real game entrypoint, two isolated browser contexts and local Worker API."""
import os, sys, tempfile, urllib.parse, urllib.request, json, uuid, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
PORT=int(sys.argv[1]) if len(sys.argv)>1 else 8799
SERVER=f"http://127.0.0.1:{PORT}"
URL=(ROOT/"game/index.html").as_uri()+"?server="+urllib.parse.quote(SERVER,safe="")
OUT=Path(sys.argv[2]) if len(sys.argv)>2 else Path(tempfile.mkdtemp(prefix="online-arena-"))
OUT.mkdir(exist_ok=True,parents=True)
SFX=uuid.uuid4().hex[:6]
ERRORS=[]
def save(page,name):
    page.screenshot(path=str(OUT/(name+".png")))
def expect(selector,page,value=None):
    loc=page.locator(selector).first
    loc.wait_for(state="visible",timeout=12000)
    if value is not None: assert value.casefold() in loc.inner_text().casefold(), (selector,loc.inner_text(),value)
    return loc
def assert_live_layout(page):
    """Tactical map stays inside its own grid, never above score/status HUD."""
    e=page.locator('.oa-moba-map, .oa-br-map').first
    e.wait_for(state="visible")
    m=e.bounding_box(); layout=page.locator('.oa-live-layout').bounding_box()
    assert m and layout
    assert m["y"] >= layout["y"]-1, ("map overlaps previous HUD",m,layout)
    assert m["y"]+m["height"] <= layout["y"]+layout["height"]+1, ("map overflows layout",m,layout)
    assert abs(m["width"]-m["height"]) <= 2, ("map is distorted",m)
    stats=page.locator('.oa-live-stats').bounding_box()
    assert m["x"]+m["width"] <= stats["x"]+1, ("map overlaps statistics",m,stats)

def api(method,path,token=None,data=None):
    req=urllib.request.Request(SERVER+path,method=method,data=json.dumps(data).encode() if data is not None else None,
        headers={"content-type":"application/json",**({"authorization":"Bearer "+token} if token else {})})
    with urllib.request.urlopen(req) as response:return json.load(response)
def signup(page,username,name):
    # Register through the real account UI.
    page.goto(URL)
    expect('[data-a=akm][data-v=daftar]',page).click()
    page.fill('[data-ak=n]',username);page.fill('[data-ak=p]','lokal-uji-123');page.fill('[data-ak=p2]','lokal-uji-123')
    page.locator('[data-kirim]').click()
    expect('.mskk',page)
    page.locator('#mo button',has_text='Sudah').click()
    expect('[data-a=new]',page).click()
    page.locator('#nm').fill(name)
    page.locator('[data-a=rec]').click()
    page.locator('[data-a=fill]').click()
    page.locator('[data-a=begin]').click()
    expect('#tutor',page); page.locator('#tutor [data-t=tutup]').click()
    expect('[data-a=sgr][data-v=online]',page)
    page.locator('[data-a=sgr][data-v=online]').click()
    expect('.oa-mode',page)
    page.wait_for_function("document.querySelector('.oa-content').getAttribute('aria-busy')==='false'")
    assert page.locator('.oa-error').count()==0, page.locator('.oa-shell').inner_text()
    return page.evaluate("JSON.parse(localStorage.ee_akun).t")
def idle(p):
    p.wait_for_function("document.querySelector('.oa-content')?.getAttribute('aria-busy')==='false'")
    assert p.locator('.oa-error').count()==0,p.locator('.oa-shell').inner_text()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=["--no-sandbox","--allow-file-access-from-files","--no-proxy-server"])
    def open_page(w,h):
        context=browser.new_context(viewport={"width":w,"height":h},device_scale_factor=1)
        p=context.new_page();p.set_default_timeout(12000);p.on("pageerror",lambda e:ERRORS.append(str(e)))
        return p
    a=open_page(1280,600)
    ta=signup(a,"ArenaA"+SFX,"Juragan Esport")
    save(a,"01-online-arena")
    b=open_page(915,412)
    tb=signup(b,"ArenaB"+SFX,"Garuda Gaming")
    save(b,"02-online-arena-small")
    a.locator('.oa-header [data-oa=refresh]').click();idle(a)
    a.locator('[data-oa=page][data-value=leaderboard]').click()
    expect('.oa-rank-row',a)
    assert 'Poin MOBA' not in a.locator('.oa-content').inner_text()
    rank=a.locator('.oa-rank-row',has_text="Garuda Gaming")
    assert rank.count()==1
    save(a,"03-leaderboard")
    rank.click();idle(a);expect('.oa-profile-top',a,"Garuda Gaming");save(a,"04-profile")
    a.locator('[data-oa=inviteProfile]').click();idle(a)
    expect('[data-form=create]',a)
    a.locator('[name=nama]').fill("Scrim Juragan")
    a.locator('[data-form=create] button[type=submit]').click()
    idle(a)
    expect('.oa-subhead',a,"Scrim Juragan")
    save(a,"05-room-waiting")
    b.locator('.oa-header [data-oa=refresh]').click();idle(b)
    b.locator('[data-oa=page][data-value=inbox]').click()
    expect('.oa-event',b,"Juragan Esport")
    save(b,"06-invite")
    b.locator('[data-oa=accept]').click();idle(b)
    expect('.oa-room-summary',b,"2/2")
    a.locator('.oa-header [data-oa=refresh]').click();idle(a)
    expect('.oa-room-summary',a,"2/2")
    save(a,"07-room-ready")
    a.locator('[data-oa=start]').click();idle(a)
    expect('.oa-live-status',a,"BAN HERO")
    save(a,"08-draft")
    b.locator('.oa-header [data-oa=refresh]').click();idle(b)
    expect('.oa-live-status',b,"BAN HERO")
    active=a if a.locator('[data-oa=heroSelect]').count() else b
    active.locator('[data-oa=heroSelect]').first.click();
    active.locator('[data-oa=heroConfirm]').click();idle(active)
    assert active.locator(".oa-hero small").evaluate_all("els => els.every(e => e.scrollWidth <= e.clientWidth + 1 && getComputedStyle(e).textOverflow !== 'ellipsis')")
    save(active,"09-draft-choice")
    # The local server must be started with --test-clock. No production endpoint.
    api("POST","/__test/advance",data={"ms":303000})
    a.locator('.oa-header [data-oa=refresh]').click();idle(a)
    expect('.oa-live-status',a,"LIVE MATCH")
    assert_live_layout(a)
    save(a,"10-live-moba")
    b.locator('.oa-header [data-oa=refresh]').click();idle(b)
    expect('.oa-live-status',b,"LIVE MATCH")
    assert_live_layout(b)
    save(b,"10b-live-moba-small")
    api("POST","/__test/advance",data={"ms":3600000})
    a.locator('.oa-header [data-oa=refresh]').click();idle(a)
    expect('.oa-result-row',a)
    assert 'poin peringkat' in a.locator('.oa-note').inner_text().casefold()
    save(a,"11-result")
    a.locator('[data-oa=replay]').click();idle(a)
    expect('.oa-replay-nav',a)
    assert_live_layout(a)
    save(a,"12-replay")
    a.locator('[data-oa=replayFrame]').last.click();idle(a)
    a.locator('.oa-header [data-oa=back]').click()
    b.locator('.oa-header [data-oa=refresh]').click();idle(b)
    expect('.oa-result-row',b)
    # Back navigation goes through the current room list, then home and career.
    for _ in range(3):
        b.evaluate("window.kembali()")
        b.wait_for_timeout(100)
    expect('[data-a=sgr][data-v=online]',b)
    b.locator('[data-a=sgr][data-v=online]').click();idle(b)
    b.locator('[data-oa=ownHistory]').click();idle(b)
    expect('.oa-history-row',b,"Scrim Juragan")
    assert "+0 poin" in b.locator('.oa-history-row').inner_text().casefold()
    save(b,"13-history")
    assert not ERRORS,ERRORS
    print("PASS: two accounts, normal career entrypoint, ranking, clickable profile, private invite, room, scrim result, history, Android back; no uncaught JS errors.")
    browser.close()
