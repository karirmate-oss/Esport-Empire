"""Real game entrypoint, two isolated browser contexts and local Worker API."""
import os, sys, tempfile, urllib.parse, urllib.request, json, uuid, time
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
    if value is not None:
        page.wait_for_function("([selector,value]) => [...document.querySelectorAll(selector)].some(e=>e.getClientRects().length && e.innerText.toLowerCase().includes(value.toLowerCase()))",arg=[selector,value],timeout=20000)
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
    a.locator('[data-oa=page][data-value=leaderboard]').click()
    rank=a.locator('.oa-rank-row',has_text="Garuda Gaming")
    rank.wait_for(state="visible",timeout=20000)
    assert 'Poin MOBA' not in a.locator('.oa-content').inner_text()
    assert rank.count()==1
    assert a.locator('[data-oa=refresh]').count()==0
    save(a,"03-leaderboard")
    rank.click();idle(a);expect('.oa-profile-top',a,"Garuda Gaming");save(a,"04-profile")
    a.locator('[data-oa=inviteProfile]').click();idle(a)
    expect('[data-form=create]',a)
    a.locator('[name=nama]').fill("Scrim Juragan")
    a.locator('[name=ronde]').select_option("1")
    a.locator('[data-form=create] button[type=submit]').click()
    idle(a)
    expect('.oa-lobby-title',a,"Scrim Juragan")
    expect('.oa-lobby-head',a,"1/2")
    assert a.locator('[data-oa=npc], [data-oa=refresh]').count()==0
    assert a.locator('[data-oa=start]').is_disabled()
    rid=next(r["id"] for r in api("GET","/online/state",ta)["rooms"] if r["nama"]=="Scrim Juragan")
    roompath="/online/room?id="+urllib.parse.quote(rid,safe="")
    save(a,"05-room-waiting")
    b.locator('[data-oa=page][data-value=inbox]').click()
    expect('.oa-event',b,"Juragan Esport")
    save(b,"06-invite")
    b.locator('[data-oa=accept]').click();idle(b)
    expect('.oa-lobby-head',b,"2/2")
    expect('.oa-lobby-head',a,"2/2")
    save(a,"07-room-ready")
    a.locator('[data-oa=start]').click()
    expect('#draft',a);expect('#draft',b)
    assert a.locator('#mg').is_hidden() and b.locator('#mg').is_hidden()
    save(a,"08-draft");save(b,"08b-draft-small")
    a_live=api("GET",roompath,ta)["live"]
    active,token=(a,ta) if a_live["options"] else (b,tb)
    assert a_live["engineVersion"]==2
    first=active.locator('#draft .hr:not([disabled])').first
    first.click()
    active.locator('#draft #lock').click()
    active.wait_for_function("document.querySelector('#draft #lock')?.disabled")
    assert active.locator("#draft .hr span").evaluate_all("els => els.every(e => e.scrollWidth <= e.clientWidth + 1 && getComputedStyle(e).textOverflow !== 'ellipsis')")
    save(active,"09-draft-choice")
    # Advance only test-server clock, checking actual authoritative stages. No UI refresh.
    for _ in range(25):
        v=api("GET",roompath,ta)["live"]
        if v["phase"]=="ready":break
        assert v["phase"]=="draft",v["phase"]
        api("POST","/__test/advance",data={"ms":max(1,v["deadline"]-v["now"]+1)})
    else:raise AssertionError("Draft never reached ready")
    expect('#draft #start',a);expect('#draft #start',b)
    a.locator('#draft #start').click()
    b.locator('#draft #start').click()
    v=api("GET",roompath,ta)["live"]
    if v["phase"]=="ready":api("POST","/__test/advance",data={"ms":max(1,v["deadline"]-v["now"]+1)})
    expect('#live #cv',a);expect('#live #cv',b)
    for p in [a,b]:
        assert p.locator('#live .plr').count()==10
        assert p.locator('#mg').is_hidden()
    save(a,"10-live-moba");save(b,"10b-live-moba-small")
    api("POST","/__test/advance",data={"ms":3600000})
    deadline=time.monotonic()+150
    while time.monotonic()<deadline:
        r=api("GET",roompath,ta)
        if r["status"]=="done":break
    else:raise AssertionError("Authoritative match never finished")
    assert r["games"][0]["hasStats"]
    for p in [a,b]:
        p.locator("#end").wait_for(state="visible",timeout=30000)
        assert p.locator("#end .er").count()==10
    save(a,"11-result");save(b,"11b-result-small")
    a.locator('#end #nx').click()
    expect('.oa-history-event',a,"Scrim Juragan")
    expect('.oa-game-result',a)
    save(a,"12-history-result")
    a.locator('[data-oa=matchDetail]').first.click();idle(a)
    expect('[data-oa=playReplay]',a)
    a.locator('[data-oa=viewReplayResult]').click()
    expect('#end',a)
    assert a.locator("#end .er").count()==10
    save(a,"12b-replay-scoreboard")
    # Back to room summary, then history in the actual career hub.
    b.locator('#end #nx').click()
    expect('.oa-history-event',b)
    b.locator('.oa-header [data-oa=back]').click()
    b.locator('.oa-header [data-oa=back]').click()
    b.locator('[data-oa=ownHistory]').click();idle(b)
    expect('.oa-history-table',b,"Scrim Juragan")
    assert "Tanpa poin peringkat" in b.locator('.oa-history-table').inner_text()
    save(b,"13-history")
    assert not ERRORS,ERRORS
    print("PASS: two accounts, career entry, automatic lobby sync, original draft/canvas/scoreboard, completed history and replay stats; no uncaught JS errors.")
    browser.close()
