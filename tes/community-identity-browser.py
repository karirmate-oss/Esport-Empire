from playwright.sync_api import sync_playwright
from pathlib import Path
import json
with sync_playwright() as p:
  b=p.chromium.launch(args=["--no-sandbox"])
  page=b.new_page(viewport={"width":980,"height":530},accept_downloads=True)
  errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
  page.add_init_script("window.EE={isCommerceQa:()=>true};localStorage.setItem('ee_beli',JSON.stringify({kustom:1}));")
  page.goto((Path(__file__).resolve().parents[1]/"game/index.html").as_uri(),wait_until="domcontentloaded")
  page.wait_for_timeout(400)
  assert not errors,errors
  page.evaluate("X.new()");page.evaluate("draw()")
  page.evaluate("X.rec();draw()")
  page.evaluate("X.fill();draw()")
  page.evaluate("X.begin();draw()")
  page.wait_for_timeout(300)
  page.evaluate("document.querySelector('#tutor')?.remove();document.querySelector('#mo')?.remove();X.sub2({v:'klub'});draw()")
  page.locator('[data-a="idOpen"]').click()
  assert page.locator('.ee-id-dialog').is_visible()
  old=page.evaluate("JSON.stringify(G.pl)")
  page.locator('[data-idaction="club"]').click()
  page.locator('.ee-id-form input[name="name"]').fill("Juragan Community")
  page.locator('.ee-id-form button[type=submit]').click()
  assert page.locator('.ee-id-dialog').get_by_text("Juragan Community",exact=True).is_visible()
  page.locator('[data-idaction="edit"]').first.click()
  page.locator('.ee-id-form input[name="name"]').fill("Player Custom")
  page.locator('.ee-id-form button[type=submit]').click()
  assert page.locator('.ee-id-dialog').get_by_text("Player Custom",exact=True).is_visible()
  assert page.evaluate("JSON.stringify(G.pl)")==old
  with page.expect_download() as got:page.locator('[data-idaction="export"]').click()
  data=json.loads(Path(got.value.path()).read_text())
  assert data["club"]["name"]=="Juragan Community"
  assert data["players"][0]["name"]=="Player Custom"
  assert "ovr" not in str(data).lower()
  page.locator('[data-idaction="new"][data-div="m"]').click()
  page.locator('.ee-id-form input[name="name"]').fill("Rookie Community")
  page.locator('.ee-id-form select[name="role"]').select_option("2")
  page.locator('.ee-id-form button[type=submit]').click()
  rookie=page.evaluate("G.bs.find(p=>p.n==='Rookie Community')")
  assert rookie and rookie["nonpro"] and rookie["kb"]=="" and rookie["age"]==17 and rookie["xp"]==0
  assert page.evaluate("ovr(G.bs.find(p=>p.n==='Rookie Community'))")<=36
  assert page.evaluate("JSON.stringify(G.pl)")==old
  page.locator('[data-idaction="online"]').click()
  page.locator("#mo .go").click()
  page.locator(".ee-id-dialog").wait_for()
  page.screenshot(path=str(Path(__file__).resolve().parents[2]/"community-identity-ui.png"))
  page.locator('[data-idaction="close"]').click()
  assert page.evaluate("localStorage.getItem(GKEY)").find("Player Custom")>=0
  snap=page.evaluate("onlineSnapshot()")
  assert snap["nama"]=="Juragan Community" and any(x["nama"]=="Player Custom" for x in snap["divisi"]["m"])
  assert not errors,errors
  print("PASS: Chromium: club + player name, unchanged roster, patch export, Non-Pro creation, online snapshot.")
  b.close()
