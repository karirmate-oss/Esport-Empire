"""Regression checks for trophy divisions, Royale signing, staging and calendar."""
from pathlib import Path
import json, os, sys, tempfile
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(sys.argv[1] if len(sys.argv)>1 else "evidence")
OUT.mkdir(parents=True,exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    game=Path(tmp)
    for item in (ROOT/"game").iterdir():
        if item.name!="app.js": (game/item.name).symlink_to(item.resolve(),target_is_directory=item.is_dir())
    source=(ROOT/"game/app.js").read_text()
    before,sep,after=source.rpartition("\n}")
    assert sep and not after.strip()
    (game/"app.js").write_text(before+"""
    window.__audit={get G(){return G},get S(){return S},pialaP,hrB,HBU,ovr,wk,calMoba,calRoyale,draw};
    """+sep+after)
    errors=[]; missing=set(); results=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None,args=["--no-sandbox","--allow-file-access-from-files"])
        for w,h in [(1536,691),(1280,600),(854,480)]:
            page=browser.new_page(viewport={"width":w,"height":h})
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.on("requestfailed",lambda r:missing.add(r.url.split(tmp+"/")[-1]))
            page.on("console",lambda m:errors.append(m.text) if m.type=="error" and "ERR_FILE_NOT_FOUND" not in m.text else None)
            page.add_init_script("""window.claude={hot:{snapshot:f=>window.capture=f,ready:f=>{window.boot=f;f()}}};
Math.random=(()=>{let n=148;return()=>((n=Math.imul(1664525,n)+1013904223|0)>>>0)/4294967296})();""")
            page.goto((game/"index.html").as_uri())
            def click(sel): page.locator(sel).first.click(timeout=7000)
            def shot(name):
                page.evaluate("document.fonts.ready")
                page.wait_for_timeout(100)
                page.screenshot(path=str(OUT/f"{w}x{h}-{name}.png"))
            for key in ("new","rec","fill","begin"): click(f"[data-a={key}]")
            base=page.evaluate("structuredClone(window.capture())")
            click("[data-a=dvb]")
            expect(page.locator(".bkp button")).to_have_count(12)
            prices=page.evaluate("window.__audit.S.pbk.map(p=>window.__audit.hrB(p))")
            assert len(set(prices))>=3 and min(prices)>=.2,prices
            assert page.locator(".br-price").evaluate_all("es=>es.every(e=>getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0)")
            shot("royale-recruit")
            click("[data-a=pbc]")
            expect(page.locator(".br-player")).to_have_count(4)
            page.evaluate("""()=>{let a=window.__audit; a.G.br.pl[0].n='Rizal Muhammad';a.draw()}""")
            details=page.locator(".br-player").evaluate_all("""es=>es.map(e=>{let b=e.querySelector('b'),s=e.querySelector('small'),r=b.getBoundingClientRect(),q=s.getBoundingClientRect(),t=e.querySelector('button').getBoundingClientRect();return {name:b.innerText,full:b.clientHeight>=b.scrollHeight&&b.clientWidth>=b.scrollWidth,nonoverlap:r.bottom<=q.top+1&&q.bottom<=t.top+1,button:t.bottom<=e.getBoundingClientRect().bottom+1}})""")
            assert all(x["full"] and x["nonoverlap"] and x["button"] for x in details),details
            shot("royale-prepare")
            page.evaluate("s=>window.boot(structuredClone(s))",base)
            click(".cp-nav [data-v=jadwal]")
            expect(page.locator(".cal-month")).to_have_count(6)
            expect(page.locator(".cal-week")).to_have_count(24)
            assert page.locator(".cal-event b").count()>15
            assert page.locator(".cal-event").evaluate_all("es=>es.every(e=>e.querySelector('b').innerText.trim()&&e.querySelector('b').scrollHeight<=e.querySelector('b').clientHeight+1)")
            shot("calendar")
            page.locator(".cal-grid").evaluate("e=>e.scrollTop=e.scrollHeight")
            shot("calendar-later")
            click("[data-a=pfb]")
            click(".pf nav [data-v=p]")
            expect(page.locator(".trophy-section")).to_have_count(2)
            assert page.locator(".trophy-section").nth(1).locator(".trophy-card").count()==6
            shot("trophies-empty")
            page.evaluate("""()=>{let a=window.__audit;a.G.tro.push(['Juara KMPL Indonesia Spring',1,1],['Juara KMPL Indonesia Fall',2,1,'b'],['Juara Community Championship Spring',1,1],['Juara Kampung Royale',1,1],['Juara KML',1,0]);a.draw()}""")
            counts=page.evaluate("window.__audit.pialaP().filter(x=>x.q).map(x=>[x.n,x.d,x.q])")
            assert ['KMPL','b',2] in counts and ['Community Championship','b',1] in counts and ['Kampung Royale','b',1] in counts and ['KML','m',1] in counts,counts
            shot("trophies-won")
            # Pay the exact sum from displayed fees and ensure roster is created.
            page.evaluate("s=>window.boot(structuredClone(s))",base)
            click("[data-a=dvb]")
            page.evaluate("()=>{let a=window.__audit;a.G.uang=25;a.draw()}")
            for i in [0,3,6,9]:click(f'[data-a=pbs][data-v="{i}"]')
            expected=page.evaluate("Math.round((window.__audit.HBU()+[0,3,6,9].reduce((s,i)=>s+window.__audit.hrB(window.__audit.S.pbk[i]),0))*100)/100")
            click("[data-a=pbo]")
            page.wait_for_timeout(250)
            state=page.evaluate("({money:window.__audit.G.uang,players:window.__audit.G.pb.pl.length})")
            assert state['players']==4 and abs((25-state['money'])-expected)<1e-7,(state,expected)
            if page.locator("#mo").count(): click("#mo .go")
            page.evaluate("()=>{let a=window.__audit;a.S.tab='jadwal';a.S.dv='';a.draw()}")
            expect(page.locator(".cal-month")).to_have_count(6)
            shot("calendar-active-royale")
            results.append(dict(size=[w,h],prices=prices,charged=expected,trophies=counts,player_cards=details))
            page.close()
        browser.close()
    (OUT/"report.json").write_text(json.dumps(dict(results=results,errors=errors,missing=sorted(missing)),indent=2))
    assert not errors,errors
    print(json.dumps(results,indent=2))
