"""UI-only QA for the club-management stylesheet. Run from the repository root.

Static:  python tes/ui_manajemen.py --static-only
Browser: python -m pip install playwright
         python -m playwright install chromium
         python tes/ui_manajemen.py --output hasil-ui-manajemen

No production data is accessed. Every browser context starts with a new game.
"""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CSS = ROOT / "game" / "club-management.css"
HTML = ROOT / "game" / "index.html"


def check_static():
    html = HTML.read_text(encoding="utf-8")
    css = CSS.read_text(encoding="utf-8")
    assert html.count('href="club-management.css"') == 1
    assert html.index('href="club-management.css"') < html.index("</head>")
    assert html.index('href="club-management.css"') > html.index("</style>")
    body = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    assert body.count("{") == body.count("}")
    assert body.count("(") == body.count(")")
    assert not re.search(r"(?m)^\s*(?::root|html|body|\*)\b", body)
    selectors = re.findall(r"(?:^|\})\s*([^{}]+)\{", body)
    for selector in selectors:
        selector = selector.strip()
        if selector.startswith("@media"):
            continue
        assert selector.startswith(("#mg ", "#mg:has(>.sh.shp)")), f"Unscoped selector: {selector}"
        # Match classes must never be directly selected by this management layer.
        assert not re.search(r"#(?:draft|live|brl|end)\b", selector)
    assert not re.search(r"--(?:tp|ta|tb|td|c|c2)\s*:", body)
    print("PASS: external stylesheet linked once; no global or match palette overrides")


def check_browser(output: Path):
    from playwright.sync_api import sync_playwright
    output.mkdir(parents=True, exist_ok=True)
    reports = []

    with sync_playwright() as play:
        browser = play.chromium.launch()
        for width, height in ((915, 411), (640, 360), (1280, 800)):
            page = browser.new_page(viewport={"width": width, "height": height})
            page.set_default_timeout(12000)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            # Use identical deterministic inputs at all tested resolutions.
            page.add_init_script("""
                let seed=10283;
                Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;
                                  return seed/4294967296;};
            """)
            page.goto(HTML.as_uri())
            for action in ("new", "rec", "fill", "begin"):
                page.locator(f"[data-a={action}]").first.click()
            page.locator(".psw").wait_for()
            assert page.evaluate("""() => [...document.styleSheets]
              .some(s=>s.href?.endsWith('/club-management.css'))""")
            # file:// stylesheets can be opaque to CSSOM inspection in Chromium.
            # Verify the custom token AND actual rendered background, not cssRules.
            assert page.evaluate("""() => {
              const shell=document.querySelector('#mg .sh.shp');
              const panel=document.querySelector('#mg .shp .psw .pwj');
              return getComputedStyle(shell).getPropertyValue('--club-panel').trim()==='#263946'
                && getComputedStyle(panel).backgroundColor==='rgb(38, 57, 70)';
            }""")

            def screenshot(name):
                page.evaluate("document.fonts.ready")
                page.screenshot(path=str(output / f"{width}-{height}-{name}.png"))

            screenshot("pusat")
            page.locator(".pkm").click()
            page.locator(".hm").wait_for()
            screenshot("home")
            rows = page.locator(".hm > .bxx:nth-child(2) .li")
            assert rows.count() == 5
            problems = rows.evaluate_all("""rows => {
                const out=[];
                const panel=rows[0].parentElement.getBoundingClientRect();
                for(const [i,row] of rows.entries()){
                    const r=row.getBoundingClientRect();
                    const next=rows[i+1]?.getBoundingClientRect();
                    if(r.height<=0 || r.bottom>panel.bottom+2) out.push('row outside panel '+i);
                    if(next && r.bottom>next.top+2) out.push('row overlap '+i);
                    if(!row.classList.contains('ksg')){
                        for(const kid of row.children){
                            const k=kid.getBoundingClientRect();
                            if(k.width && (k.top<r.top-2||k.bottom>r.bottom+2))
                                out.push('cell outside row '+i+': '+kid.className);
                        }
                    }
                }
                return out;
            }""")
            assert not problems, f"{width}x{height}: {problems}"
            page.locator(".rl [data-v=roster]").click()
            page.locator(".ro .sc2 table").wait_for()
            screenshot("roster")
            page.locator(".ro .sc2 tr[data-a=sel]").first.click()
            assert page.locator(".ro .sc2 tr.on").count() == 1
            page.locator(".rl [data-v=menu]").click()
            page.locator(".mnu .mg8").wait_for()
            screenshot("menu")
            page.locator(".rl [data-v=pusat]").click()
            page.locator(".rl [data-v=kas]").click()
            page.locator(".qks").wait_for()
            screenshot("finance")
            assert not errors, str(errors)
            reports.append({"viewport": f"{width}x{height}", "screens": 5,
                            "row_overflow": problems, "js_errors": errors})
            page.close()
        browser.close()
    (output / "report.json").write_text(json.dumps(reports, indent=2), encoding="utf-8")
    print(json.dumps(reports, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--static-only", action="store_true")
    parser.add_argument("--output", type=Path, default=Path("hasil-ui-manajemen"))
    args = parser.parse_args()
    check_static()
    if not args.static_only:
        check_browser(args.output)
