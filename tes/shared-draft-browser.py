"""Real game DOM: online draft must use the offline draft screen and server confirmation."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
ROOT=Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),args=["--no-sandbox","--allow-file-access-from-files"])
    for w,h in [(1280,600),(915,412)]:
        page=b.new_page(viewport={"width":w,"height":h})
        page.goto((ROOT/"game/index.html").as_uri())
        page.wait_for_function("typeof Match !== 'undefined'")
        assert page.evaluate("typeof Match.onlineDraft === 'function'"), "offline draft renderer has no server-driven entry point"
        init="""() => {
          const players=Sys.RL.map((role,i)=>({nama:'Pemain '+role,ovr:65,role:i}));
          const h=Sys.HR[0];
          window.draftCalls=[];
          window.draftLive={phase:'draft',stage:1,deadline:Date.now()+15000,now:Date.now(),draft:0,draftTotal:20,draftAction:'ban',you:'u:1',options:Sys.HR,recommended:[h],selected:null,teams:{'u:1':{name:'Juragan Esport',logo:1,warna:1,players},'u:2':{name:'Garuda Muda',logo:2,warna:2,players}},pair:{keys:['u:1','u:2'],turn:'u:1',game:1,wins:[0,0],draftHistory:[],bans:[],picks:[[],[]]}};
          window.draftConfig={rounds:1,kind:'scrim',selected:'',auto:false,waiting:false,crest:()=>'<span>TEST</span>',select:h=>{draftCalls.push(['select',h]);draftConfig.selected=h;Match.onlineDraft(draftLive,draftConfig)},confirm:h=>draftCalls.push(['confirm',h]),filter:()=>{},back:()=>{},toggleAuto:()=>{}};
          return Match.onlineDraft(draftLive,draftConfig);
        }"""
        assert page.evaluate(init)
        page.locator("#draft").wait_for(state="visible")
        assert page.locator("#mg").is_hidden()
        assert page.locator("#draft #b0 .bx").count()==5
        assert page.locator("#draft #c1 .pk").count()==5
        assert page.locator("#draft .hr").count()==122
        page.locator("#draft .hr").first.click()
        page.locator("#draft #lock").click()
        assert page.evaluate("draftCalls.map(c=>c[0])")==["select","confirm"]
        assert page.locator("#draft #b0 .bx img").count()==0, "client must not insert an unconfirmed hero"
        page.evaluate("""() => {const h=draftConfig.selected;draftLive.draft=1;draftLive.stage++;draftLive.pair.draftHistory=[{side:0,action:'ban',hero:h}];draftLive.pair.turn='u:2';draftLive.options=[];draftConfig.selected='';Match.onlineDraft(draftLive,draftConfig)}""")
        assert page.locator("#draft #b0 .bx img").count()==1
        assert page.locator("#draft #lock").is_disabled()
        page.evaluate("Match.leaveOnlineDraft()");assert page.locator("#mg").is_visible()
        page.close()
    b.close()
print("PASS: shared draft DOM, server confirmation, 1280x600 and 915x412")
