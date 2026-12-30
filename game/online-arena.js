// Online Arena UI. The server is the authority for memberships, matches and points.
const OnlineArena = (() => {
  const names = { m: "MOBA", b: "Royale" };
  const mapNames = { arena: "Arena", rotasi: "Rotasi map", sawit: "Sawit", macet: "Macet", tambang: "Tambang" };
  const errors = {
    jaringan: "Koneksi terputus. Periksa internet dan coba lagi.",
    belum_masuk: "Masuk ke akun Esports Empire untuk bermain online.",
    tidak_ada: "Online Arena belum tersedia pada server ini.",
    profil_online_belum: "Profil organisasi belum terdaftar.",
    skuad_belum_lengkap: "Lengkapi skuad inti divisi ini terlebih dahulu.",
    room_penuh: "Room sudah penuh.", room_tidak_ada: "Room sudah tidak tersedia.",
    room_ditutup: "Room atau pendaftaran sudah ditutup.",
    kode_room_salah: "Kode room salah atau kamu belum diundang.",
    bukan_host: "Hanya host scrim yang dapat menjalankan tindakan ini.",
    room_aktif: "Kamu masih memiliki room aktif. Buka room tersebut dahulu.",
    tim_kurang: "Jumlah tim belum mencapai batas minimum.",
    undangan_tidak_ada: "Undangan sudah tidak berlaku.",
    terlalu_sering: "Terlalu banyak permintaan. Coba lagi nanti.",
    server: "Server Online Arena belum dapat dihubungi.",
    fase_berubah:"Fase sudah berubah. Data pertandingan disinkronkan ulang.", perintah_salah:"Pilihan ini tidak tersedia pada fase tersebut.",
    bukan_peserta:"Hanya peserta yang bisa memberi perintah.", sibuk:"Server sedang menyinkronkan pertandingan. Coba lagi."
  };
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const num = value => Number(value || 0).toLocaleString("id-ID");
  const date = ms => new Date(ms).toLocaleString("id-ID", {timeZone:"Asia/Jakarta", day:"numeric", month:"short", hour:"2-digit", minute:"2-digit"}) + " WIB";
  const status = value => ({open:"Pendaftaran",running:"Berlangsung",done:"Selesai",cancelled:"Dibatalkan"}[value] || value);
  const btn = (label, action, value = "", primary = false, disabled = false) =>
    '<button type="button" class="oa-btn'+(primary?' oa-primary':'')+'" data-oa="'+action+'" data-value="'+esc(value)+'"'+(disabled?' disabled':'')+'>'+esc(label)+'</button>';
  const mark = p => {
    const l = Math.max(0, Math.floor(Number(p.logo) || 0)), c = Math.max(0, Math.floor(Number(p.warna) || 0)) % 7;
    const src = l >= 100 && l <= 9999 ? "l/"+l+".webp" : "l/a"+l%20+"_"+c+".webp";
    return '<span class="oa-crest"><img src="'+src+'" alt="" onerror="this.hidden=true"><b>'+esc(String(p.nama || "?").slice(0,2).toUpperCase())+'</b></span>';
  };
  const presence = value => '<span class="oa-presence '+(value?"is-online":"")+'"><i></i>'+(value?"Online":"Offline")+'</span>';
  const request = (method, path, data) => Akun.onlineRequest(method, "/online/"+path, data);
  let root = null, snapshot = null, timer = null, backgroundTimer = null, backgroundSnapshot = null;
  let session = "", published = "", publishing = null, lastBackground = 0, badge = 0;
  let page = "home", div = "m", data = null, room = null, viewedProfile = null, history = [], historyAccount = null;
  let lastPoll=0,replay=null,replayMatch=0,replayFrame=0;
  let pollJob=null,epoch=0,rendered="",draftSelection="",draftKey="",draftRole=-1,draftAuto=false,autoAttempt="";
  let waiting = false, connected = false, error = "", notice = "", inviteTarget = null, previous = "leaderboard";
  const alive = () => root?.isConnected;
  const setBadge = n => {
    badge = n;
    document.querySelectorAll("[data-oa-notif]").forEach(el => {
      el.textContent = n ? n+" undangan" : "Buka";
      el.classList.toggle("oa-notif", n > 0);
    });
  };
  const badgeText = () => badge ? badge+" undangan" : "Buka";
  async function publish(getSnapshot) {
    const username = Akun.nama();
    if (!username || !getSnapshot) throw {kode:"belum_masuk"};
    if (session !== username) { session = username; published = ""; publishing = null; }
    const s = getSnapshot();
    if (!s?.nama || !Object.values(s.divisi || {}).some(a => a.length === 5 || a.length === 4)) throw {kode:"skuad_belum_lengkap"};
    const key = JSON.stringify(s);
    if (publishing) await publishing;
    if (published === key) return;
    const account = username;
    const job = request("POST", "profile", s);
    publishing = job;
    try { await job; if (session === account) published = key; }
    finally { if (publishing === job) publishing = null; }
  }
  async function background() {
    if (alive() || document.hidden || !backgroundSnapshot || !Akun.nama() || Date.now()-lastBackground<25000) return;
    lastBackground=Date.now();
    try {
      await publish(backgroundSnapshot);
      const inbox=await request("GET","inbox");
      setBadge(inbox.jumlah);
    } catch { /* Offline career must still work without the Online Arena. */ }
  }
  function backgroundStart(getSnapshot) {
    backgroundSnapshot = getSnapshot;
    if (!backgroundTimer) {
      backgroundTimer=setInterval(background,45000);
      addEventListener("online",background);
      document.addEventListener("visibilitychange",()=>{if(!document.hidden)background()});
    }
    background();
    setBadge(badge);
  }
  const refresh = async () => {
    await publish(snapshot);
    data = await request("GET","state");
    connected = true;
    setBadge(data.undangan.length);
    if(page==="room" && room) room=await request("GET","room?id="+encodeURIComponent(room.id));
    if(page==="history") await readHistory();
    if(page==="profile" && viewedProfile) viewedProfile=await request("GET","profile?id="+viewedProfile.id);
  };
  async function run(fn) {
    if(waiting || !alive()) return;
    ++epoch;waiting=true;error="";render();
    try {await fn();connected=true;error="";}
    catch(e){ connected = !["jaringan","belum_masuk","server","tidak_ada"].includes(e.kode);error=errors[e.kode]||"Permintaan gagal. Coba lagi."; }
    finally {waiting=false;if(alive()){render();maybeAuto();}}
  }
  // Polling is read-only and never owns the user-input lock. Discard responses
  // started before a command, page change or remount (even at the same stage).
  async function poll(){
    if(pollJob||waiting||!alive())return;
    const token={root,epoch,page,id:room?.id,account:Akun.nama()};pollJob=token;
    const valid=()=>alive()&&root===token.root&&epoch===token.epoch&&page===token.page&&Akun.nama()===token.account;
    try{
      if(token.page==="room"&&token.id){
        const next=await request("GET","room?id="+encodeURIComponent(token.id));
        if(!valid())return;
        room=next;
      }else{
        const next=await request("GET","state");
        if(!valid())return;
        if(root.querySelector("input:focus"))return;
        data=next;setBadge(next.undangan.length);
      }
      connected=true;render();maybeAuto();
    }catch(e){if(valid()){connected=![ "jaringan","belum_masuk","server","tidak_ada"].includes(e.kode);render()}}
    finally{if(pollJob===token)pollJob=null}
  }
  const selectDiv = () => '<div class="oa-tabs" aria-label="Divisi"><button data-oa="div" data-value="m" aria-pressed="'+(div==="m")+'">MOBA</button><button data-oa="div" data-value="b" aria-pressed="'+(div==="b")+'">ROYALE</button></div>';
  const subhead = (title, extra="") => '<div class="oa-subhead"><h2>'+esc(title)+'</h2>'+extra+'</div>';
  const empty = text => '<div class="oa-empty">'+esc(text)+'</div>';
  const card = (title, desc, image, actions) => '<section class="oa-mode" style="--oa-art:url('+image+')"><div class="oa-mode-copy"><h2>'+title+'</h2><p>'+desc+'</p></div><div class="oa-mode-actions">'+actions+'</div></section>';
  const home = () => ((data?.rooms||[]).filter(r=>r.inside&&r.status==="running").map(r=>'<div class="oa-resume"><div><strong>PERTANDINGAN BERLANGSUNG</strong><small>'+esc(r.nama)+' · '+names[r.divisi]+'</small></div>'+btn("Lanjutkan","room",r.id,true)+'</div>').join(""))+selectDiv()+'<div class="oa-modes">'+
    card("SCRIM ONLINE","Latihan melawan organisasi lain.",div==="m"?"g/pms_moba.webp":"g/pms_royale.webp",btn("Cari Room","page","scrim",true)+btn("Buat Room","create"))+
    card("TURNAMEN ONLINE","Kompetisi cup untuk poin organisasi.","g/lt6.webp",btn("Lihat Turnamen","page","cup",true))+
    '</div><div class="oa-links">'+btn("Peringkat Organisasi","page","leaderboard",true)+btn("Riwayat Pertandingan","ownHistory")+btn("Undangan"+(badge?" ("+badge+")":""),"page","inbox")+'</div>';
  const events = kind => {
    const rows=(data?.rooms||[]).filter(r=>r.jenis===kind&&r.divisi===div);
    return selectDiv()+subhead(kind==="scrim"?"Room Scrim":"Turnamen Online",kind==="scrim"?btn("Buat Room","create","",true):"")+
      (kind==="scrim"?'<form class="oa-inline" data-form="code"><label>Kode room <input name="kode" maxlength="16" placeholder="Masukkan kode" required></label><button class="oa-btn oa-primary" type="submit">Gabung</button></form>':"")+
      (rows.length?'<div class="oa-event-list">'+rows.map(r=>'<article class="oa-event"><div class="oa-event-copy"><strong>'+esc(r.nama)+'</strong><small>'+esc(status(r.status))+' · '+r.jumlah+'/'+r.maksimum+' tim'+(kind==="cup"?' · '+date(r.mulai):' · '+(r.privat?'Privat':'Publik'))+'</small></div>'+btn("Buka","room",r.id,true)+'</article>').join("")+'</div>':empty("Belum ada "+(kind==="scrim"?"room yang tersedia.":"turnamen yang dibuka.")));
  };
  const create = () => selectDiv()+subhead("Buat Room Scrim")+
      (inviteTarget?'<div class="oa-note">Undang '+esc(inviteTarget.nama)+' setelah room dibuat.</div>':"")+
      '<form class="oa-form" data-form="create"><label>Nama room<input name="nama" maxlength="48" placeholder="Room latihan"></label>'+
      (div==="b"?'<label>Kapasitas tim<select name="maksimum">'+Array.from({length:13},(_,i)=>'<option value="'+(i+4)+'"'+(i===12?' selected':'')+'>'+(i+4)+' tim</option>').join("")+'</select></label>':'<label>Kapasitas tim<input value="2 tim" disabled></label>')+
      '<label>Format<select name="ronde">'+(div==="m"?[1,3,5]:[1,2,3,4,5,6]).map(i=>'<option value="'+i+'"'+(i===3?' selected':'')+'>'+(div==="m"?'BO'+i:i+' ronde')+'</option>').join("")+'</select></label>'+
      (div==="b"?'<label>Map<select name="peta">'+Object.entries(mapNames).filter(([k])=>k!=="arena").map(([k,n])=>'<option value="'+k+'">'+n+'</option>').join("")+'</select></label>':'')+
      '<label>Tipe room<select name="privat"><option value="0">Publik</option><option value="1"'+(inviteTarget?' selected':'')+'>Privat</option></select></label><div class="oa-form-end"><button class="oa-btn oa-primary" type="submit">Buat Room</button></div></form>';
  const leader = () => subhead("Peringkat Global Organisasi",btn("Refresh","refresh"))+
    (data?.ranking?.length?'<div class="oa-table"><div class="oa-rank-row oa-rank-head"><span>Rank</span><span>Organisasi</span><span>Jabatan</span><span>Status</span><span>Total Poin</span></div>'+
      data.ranking.map(p=>'<button type="button" class="oa-rank-row'+(p.id===data.me.id?' oa-mine':'')+'" data-oa="profile" data-value="'+p.id+'"><b>'+p.rank+'</b><span class="oa-club">'+mark(p)+'<span><strong>'+esc(p.nama)+'</strong><small>'+esc(p.manajer)+'</small></span></span><span class="oa-role">'+esc(p.jabatan)+'</span>'+presence(p.online)+'<b class="oa-points">'+num(p.poin)+'</b></button>').join("")+'</div>':empty("Belum ada organisasi terdaftar."));
  const profile = () => {
    const p=viewedProfile;
    if(!p)return empty("Profil belum tersedia.");
    const self=p.id===data?.me.id;
    return '<div class="oa-profile-top">'+mark(p)+'<div><h2>'+esc(p.nama)+'</h2><span>'+esc(p.manajer)+' · '+esc(p.jabatan)+'</span>'+presence(p.online)+'</div><div class="oa-total"><small>Total poin organisasi</small><strong>'+num(p.poin)+'</strong></div></div>'+
      '<div class="oa-links">'+(self?"":btn("Undang Scrim","inviteProfile","",true))+btn("Riwayat Divisi","profileHistory")+'</div>'+
      '<div class="oa-profile-grid">'+Object.entries(p.divisi||{}).map(([d,players])=>'<section class="oa-panel"><h3>'+names[d]+'</h3>'+players.map(pl=>'<div class="oa-player"><span>'+esc(pl.role)+'</span><b>'+esc(pl.nama)+'</b><strong>'+pl.ovr+'</strong></div>').join("")+'</section>').join("")+
      '<section class="oa-panel"><h3>Trofi</h3><div class="oa-player"><b>Juara Online</b><strong>'+num(p.juara)+'</strong></div>'+((p.trofi||[]).length?p.trofi.map(t=>'<div class="oa-player"><b>'+esc(t.nama)+'</b><strong>'+t.jumlah+'</strong></div>').join(""):'<small>Belum ada trofi karier.</small>')+'</section></div>';
  };
  const historyView = () => selectDiv()+subhead(historyAccount&&historyAccount!==data?.me.id?"Riwayat Divisi Organisasi":"Riwayat Divisi")+
    (history.length?'<div class="oa-history">'+history.map(h=>'<article class="oa-history-row"><div><strong>'+esc(h.nama)+'</strong><small>'+date(h.mulai)+' · '+(h.jenis==="cup"?"Turnamen online":"Scrim")+' · Posisi '+h.posisi+'</small></div><b class="oa-points">+'+num(h.poin)+' poin</b>'+btn("Hasil","room",h.id)+'</article>').join("")+'</div>':empty("Belum ada riwayat kompetisi divisi ini."));
  const inbox = () => subhead("Undangan Scrim",btn("Refresh","refresh"))+
    (data?.undangan?.length?'<div class="oa-event-list">'+data.undangan.map(i=>'<article class="oa-event"><div class="oa-event-copy"><strong>'+esc(i.pengirim)+'</strong><small>'+esc(i.nama)+' · '+names[i.divisi]+'</small></div>'+btn("Tolak","reject",i.event)+btn("Terima","accept",i.event,true)+'</article>').join("")+'</div>':empty("Tidak ada undangan baru."));
  const actionLabels={seimbang:"Seimbang",serbu:"Serbu",objektif:"Ambil Objektif",bertahan:"Bertahan",split:"Split Push",zona:"Rotasi Zona",mundur:"Mundur",utara:"Utara",timur:"Timur",selatan:"Selatan",barat:"Barat",tengah:"Tengah"};
  const roles=["EXP","Jungle","Mid","Gold","Roam"];
  const roleOf=(l,h)=>l.heroRoles?.[h]??(typeof Sys!=="undefined"?Sys.H[h]?.role:undefined);
  const heroArt=(h,big=false)=>typeof Match!=="undefined"&&Match.HR?.includes(h)?Match.pic(Match.HR.indexOf(h),"oa-art",big):'<span>'+esc(h.slice(0,2).toUpperCase())+'</span><img src="h/'+esc(h.toLowerCase())+'_'+(big?'kartu':'ikon')+'.webp" alt="" onerror="this.remove()">';
  const heroTile=(h,actionable=false,selected=false,recommended=false)=>'<button type="button" title="'+esc(h)+'" class="oa-hero'+(selected?' oa-selected':'')+(recommended?' oa-recommended':'')+'"'+(actionable?' data-oa="heroSelect" data-value="'+esc(h)+'" aria-pressed="'+selected+'"':' disabled')+'><div class="oa-hero-face">'+heroArt(h)+'</div><small>'+esc(h)+'</small>'+(recommended?'<i>Saran</i>':'')+'</button>';
  const countdown=l=>Math.max(0,Math.ceil((l.deadline-l.now)/1000));
  const banPhase=l=>l.draftAction?l.draftAction==="ban":l.draft<2;
  const phaseLabel=l=>({draft:banPhase(l)?"BAN HERO":"PILIH HERO",prep:"PILIH AREA TURUN",match:"LIVE MATCH",break:"JEDA PERTANDINGAN"}[l.phase]||"PERTANDINGAN");
  const feedView=l=>'<section class="oa-live-feed"><h3>LOG PERTANDINGAN</h3>'+((l.feed||[]).slice().reverse().map(f=>'<p>'+esc(f.text)+'</p>').join(""))+'</section>';
  const tacticButtons=l=>'<div class="oa-tactics">'+l.options.map(x=>'<button type="button" class="oa-btn'+(l.selected===x?' oa-active':'')+'" data-oa="command" data-value="'+esc(x)+'">'+esc(actionLabels[x]||x)+'</button>').join("")+'</div>';
  const matchHeader=(l,p)=>'<div class="oa-broadcast"><div class="oa-side-blue"><b>'+esc(l.teams[p.keys[0]].name)+'</b><small>'+p.score[0].kills+' kill · '+num(p.score[0].gold)+' G</small></div><div class="oa-series"><strong>'+p.wins[0]+' : '+p.wins[1]+'</strong><small>GAME '+p.game+'</small></div><div class="oa-side-red"><b>'+esc(l.teams[p.keys[1]].name)+'</b><small>'+p.score[1].kills+' kill · '+num(p.score[1].gold)+' G</small></div></div>';
  const draftContext=l=>{
    const key=room.id+":"+l.stage;
    if(draftKey!==key){draftKey=key;draftSelection="";draftRole=-1}
    if(draftSelection&&!l.options.includes(draftSelection))draftSelection="";
    return draftSelection||l.selected||"";
  };
  const draftScreen=(l,p)=>{
    const selected=draftContext(l),isBan=banPhase(l),action=isBan?"Ban":"Pick",bySide=p.bansBySide||[p.bans.filter((_,i)=>i%2===0),p.bans.filter((_,i)=>i%2===1)];
    const side=i=>'<section class="oa-draft-side oa-draft-'+i+(p.turn===p.keys[i]?' oa-turn':'')+'"><h3>'+esc(l.teams[p.keys[i]].name)+'</h3><div class="oa-ban-slots" aria-label="Ban">'+Array.from({length:5},(_,n)=>bySide[i]?.[n]?'<div title="'+esc(bySide[i][n])+'">'+heroArt(bySide[i][n])+'</div>':'<div class="oa-ban-empty">×</div>').join("")+'</div><div class="oa-picks">'+roles.map((r,n)=>'<div class="oa-pick-slot'+(p.picks[i][n]?' oa-filled':'')+'">'+(p.picks[i][n]?'<div class="oa-pick-face">'+heroArt(p.picks[i][n],true)+'</div>':'<div class="oa-pick-face oa-pick-empty">+</div>')+'<span><b>'+esc(p.picks[i][n]||r)+'</b><small>'+esc(r)+'</small></span></div>').join("")+'</div></section>';
    const options=l.options.filter(h=>draftRole<0||roleOf(l,h)===draftRole);
    const filters=['Semua',...roles].map((r,i)=>'<button class="oa-filter" data-oa="heroRole" data-value="'+(i-1)+'" aria-pressed="'+(draftRole===i-1)+'">'+r+'</button>').join("");
    const choices=l.options.length?'<div class="oa-role-tabs">'+filters+'</div><div class="oa-hero-array">'+(options.map(h=>heroTile(h,!l.selected,selected===h,l.recommended?.includes(h))).join("")||empty("Tidak ada hero yang tersedia untuk role ini."))+'</div><div class="oa-draft-footer"><span>'+ (l.selected?'Pilihan: '+esc(l.selected):selected?'Dipilih: '+esc(selected):'Pilih hero dahulu')+'</span>'+btn(selected?action+" "+selected:"Konfirmasi","heroConfirm",selected,true,!selected||!!l.selected)+ '<button class="oa-btn" data-oa="heroAuto" aria-pressed="'+draftAuto+'">Otomatis '+(draftAuto?"ON":"OFF")+'</button></div>':'<div class="oa-draft-wait">'+(p.gameOver?"Menunggu seri lain selesai.":'Menunggu pilihan '+esc(l.teams[p.turn]?.name||"lawan")+'.')+'<button class="oa-btn" data-oa="heroAuto" aria-pressed="'+draftAuto+'">Otomatis '+(draftAuto?"ON":"OFF")+'</button></div>';
    return matchHeader(l,p)+'<div class="oa-draft-board">'+side(0)+'<section class="oa-draft-center"><div class="oa-draft-step"><b>'+action.toUpperCase()+' · '+(l.draft+1)+' / '+(l.draftTotal||12)+'</b><span>'+esc(l.teams[p.turn]?.name||"")+'</span></div>'+choices+'</section>'+side(1)+'</div>';
  };
  async function maybeAuto(){
    const l=room?.live;
    if(!draftAuto||waiting||!alive()||page!=="room"||l?.phase!=="draft"||!l.options.length||l.selected)return;
    const selected=l.recommended?.[0]||l.options[0],id=room.id,stage=l.stage;
    const key=id+":"+stage;if(autoAttempt===key)return;autoAttempt=key;
    draftSelection=selected;
    await run(async()=>{room=await request("POST","command",{id,stage,value:selected})});
  }
  const mobaMap=(l,p)=>'<div class="oa-moba-map" aria-label="Peta taktis MOBA"><div class="oa-map-caption">PETA TAKTIS</div>'+p.keys.map((k,i)=>{const blue=i===0,x=blue?12:88,y=blue?88:12;return '<div class="oa-map-base oa-color-'+i+'" style="left:'+x+'%;top:'+y+'%"><span>'+Math.round(p.score[i].base)+'%</span></div>'+[0,1,2].flatMap(lane=>[0,1,2].map(n=>{const slot=lane*3+n,progress=(n+1)*.18;let px=lane===0?12:lane===1?12+76*progress:12+76*progress,py=lane===0?88-76*progress:lane===1?88-76*progress:88;if(!blue){px=100-px;py=100-py;}return '<i class="oa-map-tower oa-color-'+i+(slot>=9-p.score[1-i].towers?' oa-destroyed':'')+'" style="left:'+px+'%;top:'+py+'%"></i>';})).join("")}).join("")+(p.units||[]).map((team,i)=>team.filter(u=>u.hp>0).map(u=>{const h=p.picks?.[i]?.[u.role];return '<div class="oa-map-hero oa-color-'+i+'" style="left:'+u.x+'%;top:'+u.y+'%" title="'+esc(h||"Hero")+' · '+u.kills+'/'+u.deaths+'"><span>'+esc((h||"?").slice(0,2))+'</span>'+(h?'<img src="h/'+esc(h.toLowerCase())+'_ikon.webp" alt="" onerror="this.remove()">':"")+'<i style="width:'+u.hp+'%"></i></div>';}).join("")).join("")+'</div>';
  const mobaLive=(l,p)=>matchHeader(l,p)+'<div class="oa-live-layout">'+mobaMap(l,p)+'<section class="oa-live-stats"><h3>STATISTIK GAME</h3>'+["towers","objectives","base"].map((k,i)=>'<div class="oa-stat-line"><b>'+p.score[0][k]+(k==="base"?"%":"")+'</b><span>'+["Turret","Objektif","Base HP"][i]+'</span><b>'+p.score[1][k]+(k==="base"?"%":"")+'</b></div>').join("")+'<small>Menit '+Math.min(18,Math.floor(l.tick*1.5))+' · Simulasi taktis tersinkron</small></section>'+feedView(l)+'</div>'+(l.options.length?'<div class="oa-live-action"><strong>Instruksi tim</strong>'+tacticButtons(l)+'</div>':'<div class="oa-live-action">Mode penonton</div>');
  const brMap=l=>'<div class="oa-br-map" aria-label="Peta taktis Royale"><div class="oa-map-caption">'+esc(mapNames[l.map]||l.map||"Royale").toUpperCase()+'</div><div class="oa-zone" style="width:'+(l.zone*2)+'%;height:'+(l.zone*2)+'%"></div>'+Object.entries(l.squads).filter(([k,q])=>q.alive).map(([k,q])=>'<div class="oa-br-marker'+(k===l.you?' oa-own':'')+'" style="left:'+q.x+'%;top:'+q.y+'%" title="'+esc(l.teams[k].name)+'">'+esc(l.teams[k].name.slice(0,3).toUpperCase())+'<small>'+q.alive+'</small></div>').join("")+'</div>';
  const brLive=l=>'<div class="oa-br-head"><strong>RONDE '+l.round+'</strong><span>'+l.remaining+' TIM TERSISA</span><span>'+esc(mapNames[l.map]||l.map)+'</span></div><div class="oa-live-layout">'+brMap(l)+'<section class="oa-live-stats"><h3>KLASEMEN RONDE</h3>'+Object.entries(l.squads).sort((a,b)=>(b[1].alive-a[1].alive)||(b[1].kill-a[1].kill)).map(([k,q])=>'<div class="oa-br-row'+(k===l.you?' oa-own-row':'')+'"><b>'+esc(l.teams[k].name)+'</b><span>'+q.alive+'/4</span><strong>'+q.kill+' K</strong></div>').join("")+'</section>'+feedView(l)+'</div>'+(l.options.length?'<div class="oa-live-action"><strong>'+(l.phase==="prep"?"Tentukan area turun":"Instruksi regu")+'</strong>'+tacticButtons(l)+'</div>':'<div class="oa-live-action">Mode penonton</div>');
  const liveScreen=r=>{const l=r.live,p=l.pair;return '<div class="oa-live-status"><b>'+esc(phaseLabel(l))+'</b><span>'+countdown(l)+' dtk</span><small>'+esc(r.jenis==="cup"?"CUP · RATING STANDAR":"SCRIM · TANPA POIN")+'</small></div>'+
  (r.divisi==="m"?(p?(l.phase==="draft"?draftScreen(l,p):mobaLive(l,p)):empty("Menunggu babak berikutnya.")):brLive(l));};
  const matchDetails = (p, result) => room.divisi==="m"?result.detail.map(r=>'<span>'+esc(r.lawan)+' '+esc(r.skor.join("–"))+'</span>').join(" · "):
    result.detail.map(r=>'<span>R'+r.ronde+': #'+r.posisi+' / '+r.kill+' kill</span>').join(" · ");
  const replayScreen=()=>{
    const m=replay?.matches[replayMatch],f=m?.frames[replayFrame];
    if(!m||!f)return empty("Replay tidak tersedia.");
    const labels=replay.matches.map((x,i)=>btn(x.kind==="m"?"Match "+(i+1)+" · G"+x.game:"Ronde "+x.round,"replayMatch",String(i),i===replayMatch)).join("");
    const l={teams:replay.teams,you:null,options:[],tick:f.tick,feed:(f.events||[]).map(text=>({text})),zone:f.zone,squads:f.squads,remaining:f.squads?Object.values(f.squads).filter(x=>x.alive).length:0,round:m.round,map:m.map};
    const p=m.kind==="m"?{keys:m.keys,wins:m.wins,game:m.game,score:f.score,picks:m.picks,units:f.units}:null;
    return subhead("REPLAY PERTANDINGAN",btn("Kembali ke Hasil","back"))+'<div class="oa-links">'+labels+'</div><div class="oa-replay-nav">'+btn("Sebelumnya","replayFrame",String(replayFrame-1),false,replayFrame===0)+'<b>Frame '+(replayFrame+1)+' / '+m.frames.length+'</b>'+btn("Berikutnya","replayFrame",String(replayFrame+1),true,replayFrame===m.frames.length-1)+'</div>'+(p?mobaLive(l,p):brLive(l));};
  const roomView = () => {
    if(!room)return empty("Room belum tersedia.");
    const r=room;
    if(r.status==="running"&&r.live)return liveScreen(r);
    const host=r.host===data?.me.id, open=r.status==="open";
    const entryActions = !open?"":r.inside?btn(host?"Tutup Room":"Keluar","leave",r.id,false):btn(r.jenis==="cup"?"Daftar":"Gabung","join",r.id,true);
    const inviteControls = host&&open?btn("Undang Tim","inviteList","",true)+btn("Tambah NPC","npc","1")+btn("Isi NPC","npc",String(Math.max(1,r.maksimum-r.jumlah)))+btn("Mulai Scrim","start",r.id,true,r.jumlah<r.minimum):"";
    const results=r.hasil.length?subhead("Hasil "+(r.jenis==="cup"?"Turnamen":"Scrim"),r.replay?btn("Replay","replay","",true):"")+'<div class="oa-result">'+r.hasil.map(x=>{
      const p=r.peserta.find(p=>p.key===x.peserta)||{nama:"Tim"};
      return '<article class="oa-result-row"><b>#'+x.posisi+'</b>'+mark(p)+'<div><strong>'+esc(p.nama)+'</strong><small>'+matchDetails(p,x)+'</small></div><strong>'+(r.jenis==="cup"?"+"+num(x.poin)+" poin":"")+'</strong></article>';
    }).join("")+'</div>':"";
    return subhead(r.nama,btn("Refresh","refresh"))+'<div class="oa-room-summary"><span>'+names[r.divisi]+' · '+esc(status(r.status))+'</span><span>'+r.jumlah+'/'+r.maksimum+' tim (min '+r.minimum+')</span><span>'+esc(mapNames[r.peta]||r.peta)+' · '+(r.divisi==="m"?"BO"+r.ronde:r.ronde+" ronde")+'</span>'+
      (r.jenis==="cup"?'<span>'+date(r.mulai)+'</span>':'')+(r.kode?'<span>Kode <b>'+esc(r.kode)+'</b></span>':'')+'</div>'+
      '<div class="oa-note">Pertandingan taktis online. '+(r.jenis==="scrim"?"Scrim tidak memberikan poin peringkat.":"Cup menggunakan rating skuad standar; poin masuk ke total organisasi setelah turnamen selesai.")+'</div><div class="oa-links">'+entryActions+inviteControls+'</div>'+
      (!results?'<div class="oa-team-grid">'+r.peserta.map(p=>'<div class="oa-team">'+mark(p)+'<span><b>'+esc(p.nama)+'</b><small>'+(p.npc?'NPC':esc(p.jabatan))+'</small></span></div>').join("")+
      Array.from({length:Math.max(0,r.maksimum-r.jumlah)},()=>'<div class="oa-team oa-slot">Slot kosong</div>').join("")+'</div>':results);
  };
  const invites = () => subhead("Undang Organisasi",btn("Kembali ke Room","page","room"))+
    '<div class="oa-event-list">'+(data?.ranking||[]).filter(p=>p.id!==data.me.id&&!room?.peserta.some(t=>t.id===p.id)).map(p=>'<article class="oa-event">'+mark(p)+'<div class="oa-event-copy"><strong>'+esc(p.nama)+'</strong><small>'+esc(p.jabatan)+'</small></div>'+presence(p.online)+btn("Undang","invite",p.id,true)+'</article>').join("")+'</div>';
  const renderers = {home, scrim:()=>events("scrim"), cup:()=>events("cup"), create, leaderboard:leader, profile, history:historyView, inbox, room:roomView, inviteList:invites,replay:replayScreen};
  function render() {
    if(!alive())return;
    const scroll=root.querySelector(".oa-content")?.scrollTop||0;
    const heroScroll=root.querySelector(".oa-hero-array")?.scrollTop||0;
    const html='<header class="oa-header">'+(page==="home"?'<button class="oa-back" data-a="oaBack" aria-label="Kembali"'+(waiting?' disabled':'')+'>‹</button>':'<button class="oa-back" data-oa="back" aria-label="Kembali">‹</button>')+
      '<img src="g/competitive-logo.svg" alt="Esports Empire"><h1>ONLINE ARENA</h1>'+presence(connected)+btn("Refresh","refresh","",false,waiting)+'</header>'+
      '<main class="oa-content" aria-busy="'+waiting+'">'+(error?'<div role="alert" class="oa-error">'+esc(error)+'</div>':"")+(notice?'<div role="status" class="oa-note">'+esc(notice)+'</div>':"")+
      (waiting&&!data?empty("Menghubungkan ke server…"):(renderers[page]||home)())+'</main>';
    if(html===rendered)return;rendered=html;root.innerHTML=html;
    root.querySelector(".oa-content").scrollTop=scroll;const grid=root.querySelector(".oa-hero-array");if(grid)grid.scrollTop=heroScroll;
  }
  async function readHistory(){ history=(await request("GET","history?divisi="+div+(historyAccount?"&id="+historyAccount:""))).history; }
  const openRoom = async id => {room=await request("GET","room?id="+encodeURIComponent(id));div=room.divisi;page="room";};
  const back = () => {
    if(waiting)return true;
    if(page==="home")return false;
    ++epoch;
    if(page==="profile")page="leaderboard";
    else if(page==="history"&&historyAccount&&viewedProfile?.id===historyAccount&&previous==="profile")page="profile";
    else if(page==="inviteList"||page==="replay")page="room";
    else if(page==="create")page=inviteTarget?"profile":"scrim";
    else if(page==="room")page=previous==="history"?"history":room?.jenis==="cup"?"cup":"scrim";
    else page="home";
    notice="";error="";render();return true;
  };
  async function click(event){
    const b=event.target.closest("[data-oa]");
    if(!b||b.disabled||waiting)return;
    const a=b.dataset.oa,v=b.dataset.value;
    ++epoch;
    const l=room?.live;
    if(a==="heroSelect"&&l?.phase==="draft"&&!l.selected&&l.options.includes(v)){draftContext(l);draftSelection=v;render();return}
    if(a==="heroRole"){draftRole=Number(v);render();return}
    if(a==="heroAuto"){draftAuto=!draftAuto;render();return maybeAuto()}
    if(a==="heroConfirm"&&(!l||l.phase!=="draft"||!l.options.includes(v)||draftContext(l)!==v))return;
    const priorPage=page;
    notice="";
    if(a==="back")return back();
    if(a==="replayMatch"||a==="replayFrame"){
      const n=Number(v);if(a==="replayMatch"&&replay?.matches[n]){replayMatch=n;replayFrame=0;}
      else if(a==="replayFrame"&&replay?.matches[replayMatch]?.frames[n])replayFrame=n;
      render();return;
    }
    if(a==="page"){page=v;render();return;}
    if(a==="create"){inviteTarget=null;page="create";render();return;}
    if(a==="div"){div=v;if(page==="history")return run(readHistory);render();return;}
    if(a==="ownHistory"){historyAccount=data?.me.id;previous="home";page="history";return run(readHistory);}
    if(a==="profileHistory"){historyAccount=viewedProfile.id;previous="profile";page="history";return run(readHistory);}
    await run(async()=>{
      switch(a){
        case "refresh": await refresh();break;
        case "room": previous=priorPage;await openRoom(v);break;
        case "profile": viewedProfile=await request("GET","profile?id="+v);page="profile";break;
        case "inviteProfile": {
          const p=viewedProfile;
          const shared=Object.keys(p.divisi||{}).filter(d=>data?.me.divisi?.[d]);
          if(!shared.length)throw{kode:"skuad_belum_lengkap"};
          if(!shared.includes(div))div=shared[0];
          const active=data.rooms.find(r=>r.host===data.me.id&&r.status==="open"&&r.divisi===div&&r.jenis==="scrim");
          if(active){await request("POST","room/invite",{id:active.id,target:p.id});notice="Undangan dikirim ke "+p.nama+".";break;}
          inviteTarget=p;page="create";break;
        }
        case "join": room=await request("POST","room/join",{id:v,kode:room?.kode});await refresh();break;
        case "leave": await request("POST","room/leave",{id:v});page=room.jenis==="cup"?"cup":"scrim";room=null;await refresh();break;
        case "npc": room=await request("POST","room/npc",{id:room.id,jumlah:Number(v)});await refresh();break;
        case "start": room=await request("POST","room/start",{id:v});await refresh();break;
        case "replay": replay=await request("GET","replay?id="+encodeURIComponent(room.id));replayMatch=0;replayFrame=0;page="replay";break;
        case "heroConfirm":
        case "command": {const id=room.id;try{room=await request("POST","command",{id,stage:room.live.stage,value:v});}catch(e){if(e.kode==="fase_berubah"||e.kode==="perintah_salah"){room=await request("GET","room?id="+encodeURIComponent(id));}throw e;}break;}
        case "inviteList": page="inviteList";break;
        case "invite": await request("POST","room/invite",{id:room.id,target:Number(v)});notice="Undangan dikirim.";break;
        case "accept": room=await request("POST","invite/respond",{id:v,terima:true});page="room";await refresh();break;
        case "reject": await request("POST","invite/respond",{id:v,terima:false});await refresh();break;
      }
    });
  }
  async function submit(event){
    const form=event.target.closest("[data-form]");if(!form)return;
    event.preventDefault();event.stopPropagation();
    if(waiting)return;
    const values=Object.fromEntries(new FormData(form));
    await run(async()=>{
      if(form.dataset.form==="code"){
        room=await request("POST","room/join",{kode:values.kode.trim()});div=room.divisi;page="room";await refresh();
      }else if(form.dataset.form==="create"){
        room=await request("POST","room/create",{nama:values.nama,divisi:div,maksimum:div==="m"?2:Number(values.maksimum),
          ronde:Number(values.ronde),peta:values.peta||"arena",privat:values.privat==="1"});
        page="room";
        if(inviteTarget){const target=inviteTarget;inviteTarget=null;await request("POST","room/invite",{id:room.id,target:target.id});notice="Undangan dikirim ke "+target.nama+".";}
        await refresh();
      }
    });
  }
  function mount(element,getSnapshot,division){
    if(!element)return;
    if(root===element)return;
    root=element;++epoch;pollJob=null;rendered="";draftKey="";draftAuto=false;autoAttempt="";lastPoll=0;snapshot=getSnapshot;div=division==="b"?"b":"m";page="home";data=null;room=null;viewedProfile=null;
    history=[];historyAccount=null;waiting=false;connected=false;error="";notice="";inviteTarget=null;
    root.addEventListener("click",click);root.addEventListener("submit",submit);
    clearInterval(timer);
    render();run(refresh);
    timer=setInterval(()=>{
      if(!alive()){clearInterval(timer);return;}
      if(waiting||pollJob||document.hidden)return;
      const live=page==="room"&&room?.status==="running";
      const interval=live?2500:15000;
      if(Date.now()-lastPoll<interval)return;
      lastPoll=Date.now();
      if(live||page!=="create"&&page!=="profile"&&page!=="history"&&page!=="inviteList"&&page!=="replay"&&!root.querySelector("input:focus"))poll();
    },2500);
  }
  const unmount = () => {clearInterval(timer);++epoch;pollJob=null;root=null;};
  return {mount,unmount,back,backgroundStart,badgeText};
})();
