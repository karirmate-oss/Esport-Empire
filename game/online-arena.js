// Online Arena UI. The server is the authority for memberships, matches and points.
const OnlineArena = (() => {
  const names = { m: "MOBA", b: "Royale" };
  const mapNames = { arena: "Arena", rotasi: "Rotasi map", sawit: "Sawit", macet: "Macet", tambang: "Tambang" };
  const errors = {
 versi_room:"Versi engine berbeda. Gunakan versi aplikasi yang sama.",
    pedoman_belum:"Terima Pedoman Komunitas untuk masuk Online Arena.",
    akun_dibatasi:"Akses Online Arena dibatasi moderator. Karier offline tetap tersedia.",
    pengguna_diblokir:"Tindakan tidak tersedia karena pengguna diblokir.",
    profil_tidak_ada:"Profil tidak tersedia.",
    terlalu_banyak_blokir:"Daftar blokir penuh. Buka blokir salah satu pengguna terlebih dahulu.",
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
    perbaikan: "Online Arena sedang diperbaiki. Coba lagi nanti.",
    fase_berubah:"Fase sudah berubah. Data pertandingan disinkronkan ulang.", perintah_salah:"Pilihan ini tidak tersedia pada fase tersebut.",
    bukan_peserta:"Hanya peserta yang bisa memberi perintah.", sibuk:"Server sedang menyinkronkan pertandingan. Coba lagi."
  };
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const num = value => Number(value || 0).toLocaleString("id-ID");
  const date = ms => new Date(ms).toLocaleString("id-ID", {timeZone:"Asia/Jakarta", day:"numeric", month:"short", hour:"2-digit", minute:"2-digit"}) + " WIB";
  const status = value => ({open:"Pendaftaran",running:"Berlangsung",done:"Selesai",cancelled:"Dibatalkan"}[value] || value);
  const btn = (label, action, value = "", primary = false, disabled = false) =>
    '<button type="button" class="oa-btn'+(primary?' oa-primary':'')+'" data-oa="'+action+'" data-value="'+esc(value)+'"'+(disabled?' disabled':'')+'>'+esc(label)+'</button>';
  // Defensive check before using a server-returned image as markup.
  const identImage=v=>typeof v==="string"&&v.length<=3600&&/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(v)?v:"";
  const identSvg=(v,cls="")=>'<svg class="'+cls+'" viewBox="0 0 80 80" aria-hidden="true"><image href="'+identImage(v)+'" width="80" height="80" preserveAspectRatio="xMidYMid meet"/></svg>';
  const mark = p => {
    const l = Math.max(0, Math.floor(Number(p.logo) || 0)), c = Math.max(0, Math.floor(Number(p.warna) || 0)) % 7;
    const src = identImage(p.logoImage)||(l >= 100 && l <= 9999 ? "l/"+l+".webp" : "l/a"+l%20+"_"+c+".webp");
    return '<span class="oa-crest"><img src="'+src+'" alt="" onerror="this.hidden=true"><b>'+esc(String(p.nama || "?").slice(0,2).toUpperCase())+'</b></span>';
  };
  const presence = value => '<span class="oa-presence '+(value?"is-online":"")+'"><i></i>'+(value?"Online":"Offline")+'</span>';
  const request = (method, path, data) => Akun.onlineRequest(method, "/online/"+path, data);
  let root = null, snapshot = null, timer = null, backgroundTimer = null, backgroundSnapshot = null;
  let policyAccepted="", safety=null, reportTarget=null, safetyOrigin="home", profileOrigin="leaderboard";
  const production=globalThis.EE?.isTestBuild?.()===false;
  let session = "", published = "", publishing = null, lastBackground = 0, badge = 0;
  let page = "home", div = "m", data = null, room = null, viewedProfile = null, history = [], historyAccount = null, historyKind="scrim", historyOrigin="home", roomFocus=null;
  let playback=null,shownResult="",dropChoice=0,dropGaya="seimbang",dropKey="";
  let lastPoll=0,replay=null,replayMatch=0,replayFrame=0;
  let pollJob=null,epoch=0,rendered="",draftSelection="",draftKey="",draftRole=-1,draftAuto=false,autoAttempt="";
  let pendingCommand="", waiting = false, connected = false, error = "", notice = "", inviteTarget = null, previous = "leaderboard";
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
    if (session !== username) { session = username; published = ""; publishing = null; policyAccepted=""; }
    if(production&&policyAccepted!==username){const p=await request("GET","safety");if(!p.accepted)throw{kode:"pedoman_belum"};if(p.suspended)throw{kode:"akun_dibatasi"};policyAccepted=username;}
    const s = await getSnapshot();
    if(Akun.nama()!==username)throw {kode:"belum_masuk"};
    if (!s?.nama || !Object.values(s.divisi || {}).some(a => a.length === 5 || a.length === 4)) throw {kode:"skuad_belum_lengkap"};
    const key = JSON.stringify(s);
    if (publishing) await publishing;
    if(Akun.nama()!==username)throw {kode:"belum_masuk"};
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
  // Mutations already return an authoritative room. Retain only its list
  // metadata locally; never infer participants, scores or tournament points.
  const takeRoom = next => {
    room=next;
    if(!data||!next)return;
    const index=data.rooms.findIndex(r=>r.id===next.id);
    if(!["open","running"].includes(next.status)||next.privat&&!next.inside&&next.host!==data.me.id){
      if(index>=0)data.rooms.splice(index,1);
    }else{
      const fields=["id","jenis","divisi","nama","host","privat","minimum","maksimum","ronde","peta","status","mulai","jumlah","inside"];
      const meta=Object.fromEntries(fields.map(k=>[k,next[k]]));
      if(index>=0)data.rooms[index]=meta;else data.rooms.unshift(meta);
    }
    if(next.inside&&data.undangan.some(i=>i.event===next.id)){
      data.undangan=data.undangan.filter(i=>i.event!==next.id);setBadge(data.undangan.length);
    }
  };
  const refresh = async () => {
    if((page==="room"||page==="inviteList")&&room){
      takeRoom(await request("GET","room?id="+encodeURIComponent(room.id)));return;
    }
    if(page==="history"&&data){await readHistory();return;}
    if(page==="profile"&&viewedProfile){viewedProfile=await request("GET","profile?id="+viewedProfile.id);return;}
    await publish(snapshot);
    data = await request("GET","state");
    connected = true;
    setBadge(data.undangan.length);
    if(page==="home"){
      const recent=data.completed?.find(r=>!globalThis.localStorage?.getItem("oa-result:"+(data?.me?.id||Akun.nama())+":"+r.id));
      if(recent){await openRoom(recent.id)}
    }
  };
  async function run(fn) {
    if(waiting || !alive()) return;
    ++epoch;waiting=true;error="";render();
    try {await fn();connected=true;error="";}
    catch(e){ connected = !["jaringan","belum_masuk","server","tidak_ada"].includes(e.kode);error=errors[e.kode]||"Permintaan gagal. Coba lagi.";if(e.kode==="pedoman_belum"){page="terms";policyAccepted="";}if(e.kode==="akun_dibatasi")page="restricted"; }
    finally {waiting=false;if(alive()){render();maybeAuto();}}
  }
  // Polling is read-only and never owns the user-input lock. Discard responses
  // started before a command, page change or remount (even at the same stage).
  async function poll(){
    if(pollJob||waiting||!alive()||document.hidden||root.querySelector("input:focus,select:focus"))return;
    const token={root,epoch,page,id:room?.id,account:Akun.nama()};pollJob=token;
    const valid=()=>alive()&&root===token.root&&epoch===token.epoch&&page===token.page&&Akun.nama()===token.account;
    try{
      if(!data){await publish(snapshot);if(!valid())return;}
      if((token.page==="room"||token.page==="inviteList")&&token.id){
        const rev=room.status==="running"&&Number.isInteger(room.revision)?"&revision="+room.revision:"";
        const next=await request("GET","room?id="+encodeURIComponent(token.id)+rev);
        if(!valid())return;
        if(next.unchanged){
          if(room.live&&room.revision===next.revision)room={...room,live:{...room.live,now:next.now,deadline:next.deadline}};
        }else takeRoom(next);
        if(page==="inviteList"&&room.status!=="open")page="room";
      }else if(token.page==="profile"&&viewedProfile&&data){
        const next=await request("GET","profile?id="+viewedProfile.id);
        if(!valid())return;viewedProfile=next;
      }else{
        const next=await request("GET","state");
        if(!valid())return;
        if(root.querySelector("input:focus,select:focus"))return;
        data=next;setBadge(next.undangan.length);
      }
      if(!connected)error="";connected=true;render();maybeAuto();
    }catch(e){if(valid()){connected=![ "jaringan","belum_masuk","server","tidak_ada"].includes(e.kode);render()}}
    finally{if(pollJob===token)pollJob=null}
  }
  const selectDiv = () => '<div class="oa-tabs" aria-label="Divisi"><button data-oa="div" data-value="m" aria-pressed="'+(div==="m")+'">MOBA</button><button data-oa="div" data-value="b" aria-pressed="'+(div==="b")+'">ROYALE</button></div>';
  const subhead = (title, extra="") => '<div class="oa-subhead"><h2>'+esc(title)+'</h2>'+extra+'</div>';
  const empty = text => '<div class="oa-empty">'+esc(text)+'</div>';
  const card = (title, desc, image, actions) => '<section class="oa-mode" style="--oa-art:url('+image+')"><div class="oa-mode-copy"><h2>'+title+'</h2><p>'+desc+'</p></div><div class="oa-mode-actions">'+actions+'</div></section>';
  const home = () => ((data?.completed||[]).slice(0,3).map(r=>'<div class="oa-resume"><div><strong>HASIL PERTANDINGAN</strong><small>'+esc(r.nama)+' · #'+r.posisi+'</small></div>'+btn("Lihat Hasil","room",r.id,true)+'</div>').join(""))+((data?.rooms||[]).filter(r=>r.inside&&r.status==="running").map(r=>'<div class="oa-resume"><div><strong>PERTANDINGAN BERLANGSUNG</strong><small>'+esc(r.nama)+' · '+names[r.divisi]+'</small></div>'+btn("Lanjutkan","room",r.id,true)+'</div>').join(""))+selectDiv()+'<div class="oa-modes">'+
    card("SCRIM ONLINE","Latihan melawan organisasi lain.",div==="m"?"g/pms_moba.webp":"g/pms_royale.webp",btn("Cari Room","page","scrim",true)+btn("Buat Room","create"))+
    card("TURNAMEN ONLINE","Kompetisi cup untuk poin organisasi.","g/lt6.webp",btn("Lihat Turnamen","page","cup",true))+
    '</div><div class="oa-links">'+btn("Peringkat Organisasi","page","leaderboard",true)+btn("Riwayat Pertandingan","ownHistory")+btn("Undangan"+(badge?" ("+badge+")":""),"page","inbox")+btn("Keamanan","safety")+'</div>';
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
  const leader = () => subhead("Peringkat Global Organisasi")+
    (data?.ranking?.length?'<div class="oa-table"><div class="oa-rank-row oa-rank-head"><span>Rank</span><span>Organisasi</span><span>Jabatan</span><span>Status</span><span>Total Poin</span></div>'+
      data.ranking.map(p=>'<button type="button" class="oa-rank-row'+(p.id===data.me.id?' oa-mine':'')+'" data-oa="profile" data-value="'+p.id+'"><b>'+p.rank+'</b><span class="oa-club">'+mark(p)+'<span><strong>'+esc(p.nama)+'</strong><small>'+esc(p.manajer)+'</small></span></span><span class="oa-role">'+esc(p.jabatan)+'</span>'+presence(p.online)+'<b class="oa-points">'+num(p.poin)+'</b></button>').join("")+'</div>':empty("Belum ada organisasi terdaftar."));
  const profile = () => {
    const p=viewedProfile;
    if(!p)return empty("Profil belum tersedia.");
    const self=p.id===data?.me.id;
    return '<div class="oa-profile-top">'+mark(p)+(identImage(p.managerPhoto)?identSvg(p.managerPhoto,'oa-ident-photo'):'')+'<div><h2>'+esc(p.nama)+'</h2><span>'+esc(p.manajer)+' · '+esc(p.jabatan)+'</span>'+presence(p.online)+'</div><div class="oa-total"><small>Total poin organisasi</small><strong>'+num(p.poin)+'</strong></div></div>'+
      '<div class="oa-links">'+(self?"":btn("Undang Scrim","inviteProfile","",true)+btn("Laporkan Profil","reportProfile",p.id)+btn("Blokir Pengguna","blockProfile",p.id))+btn("Riwayat Divisi","profileHistory")+'</div>'+
      '<div class="oa-profile-grid">'+Object.entries(p.divisi||{}).map(([d,players])=>'<section class="oa-panel"><h3>'+names[d]+'</h3>'+players.map(pl=>'<div class="oa-player"><span>'+esc(pl.role)+'</span><b class="oa-ident-player">'+(identImage(pl.photo)?identSvg(pl.photo,'oa-ident-photo'):'')+esc(pl.nama)+'</b><strong>'+pl.ovr+'</strong></div>').join("")+'</section>').join("")+
      '<section class="oa-panel"><h3>Trofi</h3><div class="oa-player"><b>Juara Online</b><strong>'+num(p.juara)+'</strong></div>'+((p.trofi||[]).length?p.trofi.map(t=>'<div class="oa-player"><b>'+esc(t.nama)+'</b><strong>'+t.jumlah+'</strong></div>').join(""):'<small>Belum ada trofi karier.</small>')+'</section></div>';
  };
  // Career match history uses .kr1, .who, .seg, .up/.dn and Royale's
  // .pbh / .pbr3 / .pbt. Reuse those structures with frozen online records.
  const teamAt=(teams,key,name)=>teams?.find(t=>t.key===key)||teams?.find(t=>t.nama===name)||{nama:name||"Tim"};
  const club=(t)=>'<span class="who">'+(t.logo!=null?mark(t):"")+'<b>'+esc(t.nama)+'</b></span>';
  const scoreText=z=>Array.isArray(z)?esc(z.join(" – ")):"–";
  const scoreClass=z=>!Array.isArray(z)?"":z[0]>z[1]?"up":z[0]<z[1]?"dn":"";
  const stamp=ms=>new Date(ms).toLocaleString("id-ID",{timeZone:"Asia/Jakarta",day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})+" WIB";
  const historyTable=(headers,rows)=>'<div class="oa-history-scroll"><table class="kr1 oa-history-table"><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(td=>'<td>'+td+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
  const kindTabs=()=>'<div class="gxh oa-history-toolbar"><div class="seg">'+[["scrim","Scrim Online"],["cup","Turnamen Online"]].map(([k,n])=>'<button data-oa="historyKind" data-value="'+k+'" aria-pressed="'+(k===historyKind)+'">'+n+'</button>').join("")+'</div></div>';
  const seriesRows=h=>h.detail?.length?h.detail:[{skor:null,lawan:"Lawan tidak tercatat"}];
  const royaleTotal=details=>(details||[]).reduce((s,x)=>({points:s.points+Number(x.poin||0),kills:s.kills+Number(x.kill||0)}),{points:0,kills:0});
  const historyView = () => {
    const rows=history.filter(h=>h.jenis===historyKind),title=historyAccount&&historyAccount!==data?.me.id?"Riwayat Divisi Organisasi":"Riwayat Pertandingan";
    let body;
    if(!rows.length)body=empty("Belum ada riwayat "+(historyKind==="cup"?"turnamen":"scrim")+" divisi ini.");
    else if(div==="m"){
      body=historyTable(["Waktu","Lawan","Kompetisi","Skor","Hasil"],rows.flatMap(h=>seriesRows(h).map(d=>[
        esc(stamp(h.mulai)),club(teamAt(h.pesertaTim,d.lawanKey,d.lawan)), '<b>'+esc(h.nama)+'</b><small class="ktr">'+esc(d.babak||("BO"+(h.ronde||"")))+(h.jenis==="cup"?" · Posisi #"+esc(h.posisi):"")+'</small>',
        '<b class="'+scoreClass(d.skor)+'">'+scoreText(d.skor)+'</b><small class="ktr">'+(d.menang===true?"Menang":d.menang===false?"Kalah":"")+'</small>',
        btn("Hasil","room",h.id,true)+(h.jenis==="cup"?'<small class="ktr">+'+num(h.poin)+' poin peringkat</small>':'<small class="ktr">Tanpa poin peringkat</small>')
      ])));
    }else{
      body='<div class="pbh oa-royale-history">'+rows.map(h=>{const t=royaleTotal(h.detail);return '<div class="oa-royale-history-row"><b class="'+(h.posisi===1?"up":"")+'">#'+esc(h.posisi)+'</b><span><strong>'+esc(h.nama)+'</strong><small>'+esc(stamp(h.mulai))+' · '+esc(h.ronde||h.detail?.length||0)+' ronde</small></span><em>'+num(t.points)+' poin match<small>'+num(t.kills)+' kill · '+(h.jenis==="cup"?"+"+num(h.poin)+" poin peringkat":"Tanpa poin peringkat")+'</small></em>'+btn("Hasil","room",h.id,true)+'</div>'}).join("")+'</div>';
    }
    return selectDiv()+subhead(title)+kindTabs()+body;
  };
  const inbox = () => subhead("Undangan Scrim")+
    (data?.undangan?.length?'<div class="oa-event-list">'+data.undangan.map(i=>'<article class="oa-event"><div class="oa-event-copy"><strong>'+esc(i.pengirim)+'</strong><small>'+esc(i.nama)+' · '+names[i.divisi]+'</small></div>'+(i.pengirimId?btn("Profil","profile",i.pengirimId):"")+btn("Tolak","reject",i.event)+btn("Terima","accept",i.event,true)+'</article>').join("")+'</div>':empty("Tidak ada undangan baru."));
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
  const liveScreen=r=>{const l=r.live,p=l.pair;if(data?.me?.playVersion===2&&l.engineVersion!==2)return empty("Room ini masih memakai engine lama. Gunakan room baru dengan server Online Arena terbaru.");if(l.engineVersion===2){if(r.divisi==="b"&&l.phase==="prep")return brPrep(l);return empty("Pertandingan berlangsung. Menunggu layar pertandingan.")}return '<div class="oa-live-status"><b>'+esc(phaseLabel(l))+'</b><span>'+countdown(l)+' dtk</span><small>'+esc(r.jenis==="cup"?"CUP · RATING STANDAR":"SCRIM · TANPA POIN")+'</small></div>'+
  (r.divisi==="m"?(p?(l.phase==="draft"?draftScreen(l,p):mobaLive(l,p)):empty("Menunggu babak berikutnya.")):brLive(l));};
  const resultKey=()=>"u:"+(roomFocus||data?.me?.id);
  const resultFocus=r=>r.hasil.find(x=>x.peserta===resultKey())||r.hasil[0];
  const duration=t=>Number.isFinite(t)?Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0"):"";
  const gameSummary=g=> {
    if(g.kind==="m"){
      const left=teamAt(room.peserta,g.keys?.[0]),right=teamAt(room.peserta,g.keys?.[1]),w=teamAt(room.peserta,g.winner);
      const label='Game '+esc(g.game)+(g.time?" · "+duration(g.time):"");
      return '<article class="bxx oa-game-result"><div class="oa-game-heading"><b>'+label+'</b><span class="pil y">'+esc(w.nama)+' Menang</span></div><div class="oa-series-score">'+club(left)+'<strong>'+scoreText(g.wins)+'</strong>'+club(right)+'</div>'+draftLine(g)+
        (g.kills?'<div class="oa-game-kills">'+esc(g.kills[0])+' – '+esc(g.kills[1])+' kill</div>':"")+'<div class="oa-game-actions">'+(g.hasStats?btn("Statistik Game","scoreboardDetail",g.index,true,!room.replay):"")+btn(g.hasStats?"Draft & Replay":"Detail / Replay","matchDetail",g.index,!g.hasStats,!room.replay)+'</div></article>';
    }
    const w=g.placements?.find(x=>x.key===resultKey())||g.placements?.[0],r=room.hasil.find(x=>x.peserta===resultKey())||room.hasil[0],d=w||r?.detail?.find(x=>x.ronde===g.round);
    return '<article class="bxx oa-game-result"><div class="oa-game-heading"><b>Ronde '+esc(g.round)+'</b><small>'+esc(mapNames[g.map]||g.map||"")+'</small></div><div class="pbr3 oa-round-metrics"><div><small>Placement</small><b>'+(d?"#"+esc(d.posisi??d.pos):"–")+'</b></div><div><small>Kill</small><b>'+esc(d?.kill??"–")+'</b></div><div><small>Poin match</small><b>'+esc(d?.poin??"–")+'</b></div></div><div class="oa-game-actions">'+(g.hasStats?btn("Statistik Ronde","scoreboardDetail",g.index,true,!room.replay):"")+btn(g.hasStats?"Replay":"Detail / Replay","matchDetail",g.index,!g.hasStats,!room.replay)+'</div></article>';
  };
  const draftLine=g=>{
    if(!g.picks?.some(x=>x?.length)||!g.keys)return "";
    const heroes=arr=>(arr||[]).filter(h=>typeof h==="string"&&h).map(h=>'<span class="oa-history-hero" title="'+esc(h)+'">'+heroArt(h)+'<small>'+esc(h)+'</small></span>').join("");
    const sides=g.picks.map((p,i)=>'<div class="oa-history-draft-side"><small>'+esc(teamAt(room.peserta,g.keys[i]).nama)+'</small><div class="oa-history-heroes">'+heroes(p)+'</div></div>').join("");
    const bySide=g.draftHistory?.filter(x=>x.action==="ban")||[];
    const sideBans=bySide.length===g.bans?.length&&bySide.length>0?'<div class="oa-history-ban"><small>Hero diban</small><div class="oa-history-draft">'+[0,1].map(i=>'<div class="oa-history-draft-side"><small>'+esc(teamAt(room.peserta,g.keys[i]).nama)+'</small><div class="oa-history-heroes">'+heroes(bySide.filter(x=>x.side===i).map(x=>x.hero))+'</div></div>').join("")+'</div></div>':"";
    const bans=sideBans||(g.bans?.length?'<div class="oa-history-ban"><small>Hero diban</small><div class="oa-history-heroes">'+heroes(g.bans)+'</div></div>':"");
    return '<div class="oa-history-draft">'+sides+bans+'</div>';
  };
  const completedRoom=r=>{
    const focus=resultFocus(r),self=focus?teamAt(r.peserta,focus.peserta):null,all=r.hasil||[],games=r.games||[];
    if(!focus)return empty("Hasil pertandingan belum tersedia.");
    const top=subhead("Hasil "+(r.jenis==="cup"?"Turnamen":"Scrim"),r.replay?btn("Replay","replay","",true):"")+
      '<div class="oa-history-event"><div><h2>'+esc(r.nama)+'</h2><small>'+esc(stamp(r.mulai))+' · '+names[r.divisi]+' · '+(r.divisi==="m"?"BO"+r.ronde:r.ronde+" ronde")+'</small></div>'+club(self)+'<span class="pil '+(focus.posisi===1?"y":"")+'">'+(focus.posisi===1?"Juara":"Posisi #"+esc(focus.posisi))+'</span></div>';
    if(r.divisi==="m"){
      const series=seriesRows(focus).map(d=>'<div class="oa-series-result"><div class="oa-game-heading"><small>'+esc(d.babak||("BO"+r.ronde))+'</small><b class="'+scoreClass(d.skor)+'">'+(d.menang===true?"Menang":d.menang===false?"Kalah":"Hasil")+'</b></div><div class="oa-series-score">'+club(self)+'<strong>'+scoreText(d.skor)+'</strong>'+club(teamAt(r.peserta,d.lawanKey,d.lawan))+'</div></div>').join("");
      const ownGames=games.filter(g=>g.keys?.includes(focus.peserta));
      const detail=ownGames.length?ownGames.map(gameSummary).join(""):r.replay?'<p class="sm">Buka replay untuk data game yang tersimpan pada pertandingan ini.</p>':empty("Detail game tidak tersimpan.");
      return top+series+'<div class="oa-result-section"><h3>Hasil setiap game</h3>'+detail+'</div>'+
        (r.jenis==="cup"?subhead("Klasemen akhir")+historyTable(["Posisi","Organisasi","Poin peringkat"],all.map(x=>["#"+esc(x.posisi),club(teamAt(r.peserta,x.peserta)),num(x.poin)])):"");
    }
    const standings=[...all].sort((a,b)=>a.posisi-b.posisi),ts=royaleTotal(focus.detail);
    return top+'<div class="pbr3 oa-round-metrics"><div><small>Posisi akhir</small><b>#'+esc(focus.posisi)+'</b></div><div><small>Total kill</small><b>'+num(ts.kills)+'</b></div><div><small>Total poin match</small><b>'+num(ts.points)+'</b></div></div>'+
      subhead("Klasemen akhir")+historyTable(["Posisi","Organisasi","Kill","Poin match",...(r.jenis==="cup"?["Poin peringkat"]:[])],standings.map(x=>{const t=royaleTotal(x.detail);return ["#"+esc(x.posisi),club(teamAt(r.peserta,x.peserta)),num(t.kills),num(t.points),...(r.jenis==="cup"?[num(x.poin)]:[])]}))+
      '<div class="oa-result-section"><h3>Hasil setiap ronde</h3>'+(games.length?games.map(gameSummary).join(""):(focus.detail||[]).map(d=>'<div class="pbr3 oa-round-metrics"><div><small>Ronde '+esc(d.ronde)+'</small><b>#'+esc(d.posisi)+'</b></div><div><small>Kill</small><b>'+num(d.kill)+'</b></div><div><small>Poin match</small><b>'+num(d.poin)+'</b></div></div>').join(""))+'</div>';
  };
  const replayScreen=()=>{
    const m=replay?.matches[replayMatch],f=m?.frames?.[replayFrame];
    if(m?.engineVersion===2)return subhead(m.kind==="m"?"Detail Game "+m.game:"Detail Ronde "+m.round,btn("Kembali","back"))+'<div class="oa-links">'+replay.matches.map((x,i)=>btn(x.kind==="m"?teamAt(room.peserta,x.keys?.[0]).nama+" – "+teamAt(room.peserta,x.keys?.[1]).nama+" · G"+x.game:"Ronde "+x.round,"replayMatch",String(i),i===replayMatch)).join("")+'</div>'+
      (m.kind==="m"?'<div class="oa-series-score">'+club(teamAt(room.peserta,m.keys[0]))+'<strong>'+scoreText(m.wins)+'</strong>'+club(teamAt(room.peserta,m.keys[1]))+'</div>'+draftLine(m):"")+
      '<div class="oa-links">'+btn("Statistik Lengkap","viewReplayResult","",true)+btn("Putar Replay","playReplay")+'</div>';
    if(!m||!f)return empty("Replay tidak tersedia.");
    const labels=replay.matches.map((x,i)=>btn(x.kind==="m"?"Match "+(i+1)+" · G"+x.game:"Ronde "+x.round,"replayMatch",String(i),i===replayMatch)).join("");
    const l={teams:replay.teams,you:null,options:[],tick:f.tick,feed:(f.events||[]).map(text=>({text})),zone:f.zone,squads:f.squads,remaining:f.squads?Object.values(f.squads).filter(x=>x.alive).length:0,round:m.round,map:m.map};
    const p=m.kind==="m"?{keys:m.keys,wins:m.wins,game:m.game,score:f.score,picks:m.picks,units:f.units}:null;
    return subhead("REPLAY PERTANDINGAN",btn("Kembali ke Hasil","back"))+'<div class="oa-note">Arsip engine lama: statistik individual tidak direkam pada pertandingan ini.</div><div class="oa-links">'+labels+'</div><div class="oa-replay-nav">'+btn("Sebelumnya","replayFrame",String(replayFrame-1),false,replayFrame===0)+'<b>Frame '+(replayFrame+1)+' / '+m.frames.length+'</b>'+btn("Berikutnya","replayFrame",String(replayFrame+1),true,replayFrame===m.frames.length-1)+'</div>'+(p?mobaLive(l,p):brLive(l));};
  const roomView = () => {
    if(!room)return empty("Room belum tersedia.");
    const r=room;
    if(r.status==="running"&&r.live)return liveScreen(r);
    if(r.status==="done")return completedRoom(r);
    const host=r.jenis==="scrim"&&r.host===data?.me.id, open=r.status==="open", scrim=r.jenis==="scrim";
    const entryActions=!open?"":r.inside?btn(host?"Tutup Room":"Keluar","leave",r.id):btn(scrim?"Gabung":"Daftar","join",r.id,true,r.jumlah>=r.maksimum);
    const inviteControls=host&&open?(r.jumlah<r.maksimum?btn("Undang Tim","inviteList"):"")+btn("Mulai Scrim","start",r.id,true,r.jumlah<r.minimum):"";
    const slots=Array.from({length:r.maksimum},(_,i)=>{
      const t=r.peserta[i],nr=String(i+1).padStart(2,"0");
      if(!t)return '<div class="oa-lobby-slot oa-lobby-empty"><span class="oa-slot-no">'+nr+'</span><span class="oa-empty-crest">+</span><b>Slot kosong</b></div>';
      const caption=t.npc?"NPC":t.id===r.host?"Host":t.id===data?.me.id?"Tim kamu":"Peserta";
      return '<div class="oa-lobby-slot'+(t.id===data?.me.id?" oa-lobby-self":"")+'"><span class="oa-slot-no">'+nr+'</span>'+mark(t)+'<div class="oa-lobby-team"><strong>'+esc(t.nama)+'</strong><small>'+esc(caption)+(t.id===r.host&&t.id===data?.me.id?" · Tim kamu":"")+'</small>'+(t.id&&t.id!==data?.me.id?btn("Profil","profile",t.id):"")+'</div></div>';
    }).join("");
    const art=r.divisi==="m"?"g/pms_moba.webp":"g/pms_royale.webp";
    return '<section class="oa-lobby-hero" style="--oa-art:url('+art+')"><div class="oa-lobby-title"><span>'+names[r.divisi]+' · '+(scrim?"SCRIM ONLINE":"TURNAMEN ONLINE")+'</span><h2>'+esc(r.nama)+'</h2><small>'+esc(status(r.status))+' · '+esc(mapNames[r.peta]||r.peta)+' · '+(r.divisi==="m"?"BO"+r.ronde:r.ronde+" ronde")+(scrim?" · "+(r.privat?"Privat":"Publik"):" · "+date(r.mulai))+'</small></div>'+(r.kode?'<div class="oa-lobby-code"><small>KODE ROOM</small><strong>'+esc(r.kode)+'</strong></div>':'')+'</section>'+
      '<section class="oa-lobby-roster"><div class="oa-lobby-head"><h3>Tim Peserta</h3><b>'+r.jumlah+'/'+r.maksimum+' tim</b></div><div class="oa-lobby-capacity" role="progressbar" aria-valuenow="'+r.jumlah+'" aria-valuemin="0" aria-valuemax="'+r.maksimum+'"><i style="width:'+Math.min(100,100*r.jumlah/Math.max(1,r.maksimum))+'%"></i></div><div class="oa-lobby-grid '+(r.divisi==="m"?"oa-lobby-moba":"oa-lobby-royale")+'">'+slots+'</div></section>'+
      '<div class="oa-lobby-footer"><div><strong>'+(open?(scrim?(r.jumlah<r.minimum?"Menunggu "+(r.minimum-r.jumlah)+" tim lagi":"Siap mulai"):"Pendaftaran terbuka"):esc(status(r.status)))+'</strong><small>'+(scrim?"Scrim tanpa poin peringkat.":"Poin peringkat diberikan setelah turnamen selesai.")+'</small></div><div class="oa-links">'+entryActions+inviteControls+(scrim&&r.host&&r.host!==data?.me.id?btn("Laporkan Room","reportRoom",r.id):"")+'</div></div>';

  };
  const invites = () => subhead("Undang Organisasi",btn("Kembali ke Room","page","room"))+
    '<div class="oa-event-list">'+(data?.ranking||[]).filter(p=>p.id!==data.me.id&&!room?.peserta.some(t=>t.id===p.id)).map(p=>'<article class="oa-event">'+mark(p)+'<div class="oa-event-copy"><strong>'+esc(p.nama)+'</strong><small>'+esc(p.jabatan)+'</small></div>'+presence(p.online)+btn("Undang","invite",p.id,true)+'</article>').join("")+'</div>';
  const terms=()=>subhead("Pedoman Komunitas")+'<section class="oa-panel oa-safety"><h3>Aturan bermain online</h3><ul><li>Gunakan nama dan aset yang Anda berhak gunakan.</li><li>Jangan melecehkan, mengancam, menyamar, menipu, atau membagikan data pribadi orang lain.</li><li>Laporkan konten atau profil yang melanggar; blokir pengguna untuk menghentikan undangan dan scrim.</li><li>Moderator dapat membatasi pengguna dan room yang melanggar.</li></ul><div class="oa-links">'+btn("Baca Pedoman","community")+btn("Saya setuju","acceptTerms","",true)+'</div></section>';
  const safetyView=()=>subhead("Keamanan Online",btn("Pedoman Komunitas","community"))+'<section class="oa-panel oa-safety"><h3>Pengguna diblokir</h3><p>Blokir menghentikan undangan dan pendaftaran scrim baru di antara kedua pengguna; pertandingan yang sudah berjalan dan turnamen resmi tetap mengikuti jadwal.</p>'+((safety?.blocked||[]).map(t=>'<article class="oa-event"><strong>'+esc(t.nama)+'</strong>'+btn("Buka blokir","unblock",t.id)+'</article>').join("")||empty("Belum ada pengguna diblokir."))+'</section>';
  const reportView=()=>subhead(reportTarget?.kind==="room"?"Laporkan Room":"Laporkan Profil")+'<form data-form="report" class="oa-panel oa-safety"><h3>'+esc(reportTarget?.nama)+'</h3><label>Alasan laporan<select name="reason" required><option value="nama_tidak_pantas">Nama atau konten tidak pantas</option><option value="pelecehan">Pelecehan atau ancaman</option><option value="penyamaran">Penipuan atau penyamaran</option><option value="spam">Spam</option><option value="lainnya">Lainnya</option></select></label><div class="oa-links">'+btn("Batal","back")+'<button class="oa-btn oa-primary" type="submit">Kirim Laporan</button></div></form>';
  const blockView=()=>subhead("Blokir pengguna")+'<section class="oa-panel oa-safety"><h3>'+esc(viewedProfile?.nama)+'</h3><p>Undangan dari dan ke pengguna ini akan dihentikan. Anda tidak dapat mendaftar scrim baru bersama pengguna ini.</p><div class="oa-links">'+btn("Batal","back")+btn("Blokir Pengguna","confirmBlock",viewedProfile?.id,true)+'</div></section>';
  const restricted=()=>subhead("Akses Online Dibatasi")+'<section class="oa-panel oa-safety"><p>Karier offline tetap bisa dimainkan. Hubungi dukungan Triple K Studio melalui halaman Pedoman Komunitas.</p>'+btn("Pedoman Komunitas","community")+'</section>';
  const renderers = {home,terms,safety:safetyView,report:reportView,block:blockView,restricted, scrim:()=>events("scrim"), cup:()=>events("cup"), create, leaderboard:leader, profile, history:historyView, inbox, room:roomView, inviteList:invites,replay:replayScreen};
  const stopReplay=()=>{if(playback)clearInterval(playback);playback=null};
  const leaveSharedDraft=()=>{stopReplay();if(typeof Match!=="undefined")Match.leaveOnlineDraft?.();if(typeof BrUI!=="undefined"&&BrUI.remotePlaying?.())BrUI.stop()};
  const crestFor=t=>identImage(t.logoImage)?identSvg(t.logoImage,"cr"):typeof gbL==="function"?gbL((t.logo||0)>=100?"l/"+Math.floor(t.logo)+".webp":"l/a"+((t.logo||0)%20)+"_"+((t.warna||0)%7)+".webp"):mark({nama:t.name,logo:t.logo,warna:t.warna});
  const personFace=p=>identImage(p.photo)?identSvg(p.photo,"oa-ident-photo"):typeof face==="function"?face({...p,id:undefined,n:p.n||p.nama,k:0,a:0,draft:0}):'<svg viewBox="0 0 80 80"><circle cx="40" cy="28" r="16" fill="#9baac2"/><path d="M10 80a30 30 0 0 1 60 0" fill="#9baac2"/></svg>';
  const sendCommand=value=>{
    if(waiting||!room?.live)return;
    pendingCommand=value;
    return run(async()=>{const id=room.id,l=room.live;try{
      takeRoom(await request("POST","command",{id,stage:l.stage,matchId:l.matchId,value}));
    }catch(e){if(["fase_berubah","perintah_salah"].includes(e.kode))takeRoom(await request("GET","room?id="+encodeURIComponent(id)));throw e}
    finally{pendingCommand=""}})
  };
  const cfgFor=l=>({roomId:room.id,revision:room.revision,pending:pendingCommand,notice:error||(!connected?"Koneksi terputus. Menunggu sinkronisasi.":""),rounds:room.ronde,round:room.nama,kind:room.jenis,crest:crestFor,face:personFace,command:sendCommand,colors:(l.pair?.keys||[]).map(k=>typeof COL!=="undefined"?COL[l.teams[k]?.warna||0]?.[0]:null),back});
  function resultScreen(r,teams,cfg,matchId){
    if(!r?.final)return false;
    const you=r.keys?.find(k=>k===resultKey()), l={final:r.final,time:r.time,matchId,teams,you,eval:r.eval,pair:{keys:r.keys,wins:r.wins||[0,0]},teamKeys:r.keys,map:r.map};
    return r.kind==="m"?Match.onlineResult(l,cfg):BrUI.onlineResult(l,cfg);
  }
  function sharedGame(){
    if(page!=="room"||!room)return false;
    const l=room.live,latest=room.lastResult,token=latest?room.id+":"+(latest.keys||[]).join("/")+"/"+(latest.game||latest.round):"";
    if(latest&&token!==shownResult&&!(room.status==="done"&&previous==="history")&&!(room.status==="done"&&globalThis.localStorage?.getItem("oa-result:"+(data?.me?.id||Akun.nama())+":"+room.id))&&(room.status==="done"||l?.phase==="break"||l?.phase==="draft"||l?.phase==="prep"||l?.pair?.gameOver)){
      const teams=l?.teams||Object.fromEntries(room.peserta.map(t=>[t.key,{name:t.nama,logo:t.logo,warna:t.warna,logoImage:t.logoImage}]));
      const cfg={...cfgFor({teams}),back:()=>{shownResult=token;if(room.status==="done")globalThis.localStorage?.setItem("oa-result:"+(data?.me?.id||Akun.nama())+":"+room.id,"1");leaveSharedDraft();render()}};
      return resultScreen(latest,teams,cfg,token);
    }
    if(l?.engineVersion===2&&l.phase==="match"&&l.snapshot){
      return room.divisi==="m"?Match.onlineGame(l,cfgFor(l)):BrUI.onlineGame(l,cfgFor(l));
    }
    return false;
  }
  function brPrep(l){
    const key=room.id+":"+l.matchId;
    if(dropKey!==key){dropKey=key;dropChoice=0;dropGaya="seimbang"}
    const q=l.flightPath,TP=l.dropSites,t=TP[dropChoice],hot=l.dropHot?.[dropChoice]||0;
    if(!q||!t)return empty("Menunggu persiapan peta.");
    const palette=BrUI.onlineTheme(room.jenis),style=palette.map((v,i)=>['--ta','--tp','--td','--tb'][i]+':'+v).join(';');
    return '<div class="ct2 pb cp-cup oa-br-prep" style="'+style+'"><div class="pbk"><div class="pbm"><img src="b/'+esc(l.map)+'/a.webp" alt="Peta"><svg viewBox="0 0 1000 766"><line x1="'+q.x0+'" y1="'+(q.y0*.72+46)+'" x2="'+q.x1+'" y2="'+(q.y1*.72+46)+'" stroke="#fff" stroke-width="5" stroke-dasharray="22 16"/></svg>'+TP.map((p,i)=>'<button data-oa="dropSite" data-value="'+i+'" class="'+(i!==dropChoice?"kc":"")+'" aria-pressed="'+(i===dropChoice)+'" style="left:'+p[1]/10+'%;top:'+((p[2]*.72+46)/7.66)+'%">'+esc(p[0])+'</button>').join("")+'</div><div class="bxx pbj"><strong class="oa-br-event">'+esc(room.nama)+'</strong><b>'+esc(BR.nama(l.map))+' · Ronde '+l.round+'</b><span>'+countdown(l)+' dtk</span></div></div><div class="pbr"><div class="bxx pbi"><div><small>Turun di</small><b>'+esc(t[0])+'</b></div><div><small>Jarahan</small><b>'+(t[4]>1.03?"Banyak":t[4]>.8?"Sedang":"Sedikit")+'</b></div><div><small>Saingan</small><b>'+hot+' tim</b></div></div><div class="pbg">'+BR.GAYA.map(k=>'<button data-oa="dropGaya" data-value="'+k+'" aria-pressed="'+(k===dropGaya)+'"><span><b>'+esc(k)+'</b></span></button>').join("")+'</div><div class="pbs">'+(l.teams[l.you]?.players||[]).map(p=>'<div class="bxx br-player">'+personFace(p)+'<div class="br-player-info"><b>'+esc(p.nama)+'</b><small>Nilai '+p.ovr+'</small></div><span>'+esc(p.role)+'</span></div>').join("")+'</div><div class="pbx">'+btn(l.selected?"Menunggu server":"Terjun","command","drop:"+dropChoice+":"+dropGaya,true,!l.options.length||!!l.selected)+'</div></div></div>';
  }
  function sharedDraft(){
    const l=room?.live;
    if(page!=="room"||room.divisi!=="m"||room.status!=="running"||!["draft","ready"].includes(l?.phase)||typeof Match==="undefined"||typeof Match.onlineDraft!=="function")return false;
    const id=room.id,stage=l.stage,current=()=>alive()&&page==="room"&&room?.id===id&&room?.live?.stage===stage;
    const teamKeys=l.pair?.keys||[],own=teamKeys.indexOf(l.you),keys=own===1?[teamKeys[1],teamKeys[0]]:teamKeys;
    return Match.onlineDraft(l,{
      roomId:id,rounds:room.ronde,kind:room.jenis,selected:draftContext(l),auto:draftAuto,waiting,notice:error||(!connected?"Koneksi terputus. Menunggu sinkronisasi.":""),
      crest:crestFor,
      colors:keys.map(k=>typeof COL!=="undefined"?COL[l.teams[k]?.warna||0]?.[0]:null),
      select:h=>{if(current()&&!waiting&&!l.selected&&l.options.includes(h)){draftSelection=h;++epoch;render()}},
      confirm:h=>{if(current()&&!waiting&&!l.selected&&l.options.includes(h)&&draftContext(l)===h)return run(async()=>{
        try{room=await request("POST","command",{id,stage,value:h})}
        catch(e){if(e.kode==="fase_berubah"||e.kode==="perintah_salah")room=await request("GET","room?id="+encodeURIComponent(id));throw e}
      })},
      toggleAuto:()=>{if(current()&&!waiting){draftAuto=!draftAuto;render();return maybeAuto()}},
      ready:()=>sendCommand("ready"),back
    });
  }
  function render() {
    if(!alive()||playback)return;
    if(sharedGame()||sharedDraft())return;
    leaveSharedDraft();
    const scroll=root.querySelector(".oa-content")?.scrollTop||0;
    const heroScroll=root.querySelector(".oa-hero-array")?.scrollTop||0;
    const html='<header class="oa-header">'+(["home","terms","restricted"].includes(page)?'<button class="oa-back" data-a="oaBack" aria-label="Kembali"'+(waiting?' disabled':'')+'>‹</button>':'<button class="oa-back" data-oa="back" aria-label="Kembali">‹</button>')+
      '<img src="g/competitive-logo.svg" alt="Esports Empire"><h1>ONLINE ARENA</h1>'+'<span class="oa-sync-status">'+presence(connected)+'<small>'+(connected?"Sinkron otomatis":"Menyambung kembali")+'</small></span>'+'</header>'+
      '<main class="oa-content" aria-busy="'+waiting+'">'+(error?'<div role="alert" class="oa-error">'+esc(error)+'</div>':"")+(notice?'<div role="status" class="oa-note">'+esc(notice)+'</div>':"")+
      (waiting&&!data?empty("Menghubungkan ke server…"):(renderers[page]||home)())+'</main>';
    if(html===rendered)return;rendered=html;root.innerHTML=html;
    root.querySelector(".oa-content").scrollTop=scroll;const grid=root.querySelector(".oa-hero-array");if(grid)grid.scrollTop=heroScroll;
  }
  async function readHistory(){ history=(await request("GET","history?divisi="+div+(historyAccount?"&id="+historyAccount:""))).history; }
  const openRoom = async (id,focus=null) => {roomFocus=focus;takeRoom(await request("GET","room?id="+encodeURIComponent(id)));div=room.divisi;page="room";};
  const back = () => {
    if(waiting)return true;
    if(playback){leaveSharedDraft();render();return true}
    if(page==="home")return false;
    ++epoch;
    if(page==="terms"||page==="restricted")return false;
    if(page==="profile")page=profileOrigin;
    else if(page==="safety")page=safetyOrigin;
    else if(page==="report")page=reportTarget?.origin||"home";
    else if(page==="block")page="profile";
    else if(page==="history")page=historyOrigin;
    else if(page==="inviteList"||page==="replay")page="room";
    else if(page==="create")page=inviteTarget?"profile":"scrim";
    else if(page==="room"){if(room?.status==="done")globalThis.localStorage?.setItem("oa-result:"+(data?.me?.id||Akun.nama())+":"+room.id,"1");page=previous==="history"?"history":room?.jenis==="cup"?"cup":"scrim";}
    else page="home";
    notice="";error="";render();return true;
  };
  async function click(event){
    const b=event.target.closest("[data-oa]");
    if(!b||b.disabled||waiting)return;
    const a=b.dataset.oa,v=b.dataset.value;
    ++epoch;
    const l=room?.live;
    if(a==="dropSite"){dropChoice=Number(v);render();return}if(a==="dropGaya"){dropGaya=v;render();return}
    if(a==="playReplay"){
      const m=replay?.matches[replayMatch];if(!m?.config||!m.steps)return;
      leaveSharedDraft();
      const teams=Object.fromEntries(room.peserta.map(t=>[t.key,{name:t.nama,logo:t.logo,warna:t.warna,logoImage:t.logoImage}]));
      const r=NetworkReplay.create(m),keys=m.keys||m.config.keys,cfg={...cfgFor({teams}),replay:true,command:undefined,back:()=>{leaveSharedDraft();render()}};
      const l={teams,you:null,teamKeys:keys,pair:{keys,wins:m.wins?.map((w,i)=>w-(keys[i]===m.winner?1:0))||[0,0]},map:m.map,eval:m.eval,matchId:"replay:"+replayMatch};
      const frame=()=>{if(!alive()||page!=="replay"){leaveSharedDraft();return}r.go(m.kind==="m"?5:3);l.stage=r.step();l.state=r.view();if(r.done()){stopReplay();resultScreen({...m,keys},teams,cfg,room.id+":replay:"+replayMatch);return}if(m.kind==="m")Match.onlineGame(l,cfg);else BrUI.onlineGame(l,cfg)};
      frame();if(!r.done())playback=setInterval(frame,250);return;
    }
    if(a==="scoreboardDetail"){
      await run(async()=>{const rep=await request("GET","replay?id="+encodeURIComponent(room.id)),i=Number(v);if(!rep.matches[i]?.final)throw{kode:"tidak_ada"};replay=rep;replayMatch=i;replayFrame=0;page="replay"});
      if(error||page!=="replay")return;
    }
    if(a==="viewReplayResult"||a==="scoreboardDetail"){const m=replay?.matches[replayMatch];if(!m?.final)return;const teams=Object.fromEntries(room.peserta.map(t=>[t.key,{name:t.nama,logo:t.logo,warna:t.warna,logoImage:t.logoImage}]));resultScreen({...m,keys:m.keys||m.config?.keys},teams,{...cfgFor({teams}),back:()=>{leaveSharedDraft();render()}},room.id+":replay:"+replayMatch);return}
    if(a==="heroSelect"&&l?.phase==="draft"&&!l.selected&&l.options.includes(v)){draftContext(l);draftSelection=v;render();return}
    if(a==="heroRole"){draftRole=Number(v);render();return}
    if(a==="heroAuto"){draftAuto=!draftAuto;render();return maybeAuto()}
    if(a==="heroConfirm"&&(!l||l.phase!=="draft"||!l.options.includes(v)||draftContext(l)!==v))return;
    const priorPage=page;
    notice="";
    if(a==="back")return back();
    if(a==="replayMatch"||a==="replayFrame"){
      const n=Number(v);if(a==="replayMatch"&&replay?.matches[n]){replayMatch=n;replayFrame=0;}
      else if(a==="replayFrame"&&replay?.matches[replayMatch]?.frames?.[n])replayFrame=n;
      render();return;
    }
    if(a==="community"){if(globalThis.EE?.info)globalThis.EE.info("community");else globalThis.open?.("https://esports-empire.ilhamramdhani763-dc9.workers.dev/community","_blank","noopener,noreferrer");return;}
    if(a==="reportProfile"||a==="reportRoom"){reportTarget=a==="reportProfile"?{kind:"profile",target:viewedProfile.id,nama:viewedProfile.nama,origin:page}:{kind:"room",event:room.id,nama:room.nama,origin:page};page="report";render();return;}
    if(a==="blockProfile"){page="block";render();return;}
    if(a==="page"){page=v;render();return;}
    if(a==="create"){inviteTarget=null;page="create";render();return;}
    if(a==="historyKind"){if(["scrim","cup"].includes(v)){historyKind=v;render()}return;}
    if(a==="div"){div=v;if(page==="history")return run(readHistory);render();return;}
    if(a==="ownHistory"){historyAccount=data?.me.id;historyOrigin="home";previous="home";page="history";return run(readHistory);}
    if(a==="profileHistory"){historyAccount=viewedProfile.id;historyOrigin="profile";previous="profile";page="history";return run(readHistory);}
    await run(async()=>{
      switch(a){
        case "refresh": await refresh();break;
        case "room": previous=priorPage;await openRoom(v,priorPage==="history"?historyAccount:null);break;
        case "profile": viewedProfile=await request("GET","profile?id="+v);profileOrigin=priorPage==="profile"?"leaderboard":priorPage;page="profile";break;
        case "safety": safetyOrigin=page;safety=await request("GET","safety");page="safety";break;
        case "acceptTerms": await request("POST","terms",{version:1,accept:true});policyAccepted=Akun.nama();page="home";await refresh();break;
        case "confirmBlock": await request("POST","block",{target:Number(v),block:true});page="leaderboard";viewedProfile=null;await refresh();notice="Pengguna diblokir.";break;
        case "unblock": await request("POST","block",{target:Number(v),block:false});safety=await request("GET","safety");await refresh();notice="Blokir dibuka.";break;
        case "inviteProfile": {
          const p=viewedProfile;
          const shared=Object.keys(p.divisi||{}).filter(d=>data?.me.divisi?.[d]);
          if(!shared.length)throw{kode:"skuad_belum_lengkap"};
          if(!shared.includes(div))div=shared[0];
          const active=data.rooms.find(r=>r.host===data.me.id&&r.status==="open"&&r.divisi===div&&r.jenis==="scrim");
          if(active){await request("POST","room/invite",{id:active.id,target:p.id});notice="Undangan dikirim ke "+p.nama+".";break;}
          inviteTarget=p;page="create";break;
        }
        case "join": takeRoom(await request("POST","room/join",{id:v,kode:room?.kode}));break;
        case "leave": await request("POST","room/leave",{id:v});page=room.jenis==="cup"?"cup":"scrim";room=null;await refresh();break;
        case "start": takeRoom(await request("POST","room/start",{id:v}));break;
        case "matchDetail":
        case "replay": {const rep=await request("GET","replay?id="+encodeURIComponent(room.id)),idx=a==="matchDetail"?Number(v):rep.matches.findIndex(x=>x.kind==="b"||x.keys?.includes(resultKey()));replay=rep;replayMatch=rep.matches[idx]?idx:0;replayFrame=0;page="replay";break;}
        case "heroConfirm":
        case "command": {const id=room.id;try{takeRoom(await request("POST","command",{id,stage:room.live.stage,matchId:room.live.matchId,value:v}));}catch(e){if(e.kode==="fase_berubah"||e.kode==="perintah_salah"){room=await request("GET","room?id="+encodeURIComponent(id));}throw e;}break;}
        case "inviteList": page="inviteList";break;
        case "invite": await request("POST","room/invite",{id:room.id,target:Number(v)});notice="Undangan dikirim.";break;
        case "accept": takeRoom(await request("POST","invite/respond",{id:v,terima:true}));div=room.divisi;page="room";break;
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
      if(form.dataset.form==="report"){await request("POST","report",{kind:reportTarget.kind,target:reportTarget.target,event:reportTarget.event,reason:values.reason});page=reportTarget.origin;notice="Laporan dikirim untuk ditinjau moderator.";return;}
      if(form.dataset.form==="code"){
        takeRoom(await request("POST","room/join",{kode:values.kode.trim()}));div=room.divisi;page="room";
      }else if(form.dataset.form==="create"){
        takeRoom(await request("POST","room/create",{nama:values.nama,divisi:div,maksimum:div==="m"?2:Number(values.maksimum),
          ronde:Number(values.ronde),peta:values.peta||"arena",privat:values.privat==="1"}));
        page="room";
        if(inviteTarget){const target=inviteTarget;inviteTarget=null;await request("POST","room/invite",{id:room.id,target:target.id});notice="Undangan dikirim ke "+target.nama+".";}
      }
    });
  }
  function mount(element,getSnapshot,division){
    if(!element)return;
    if(root===element)return;
    root=element;++epoch;pollJob=null;rendered="";draftKey="";draftAuto=false;autoAttempt="";lastPoll=0;snapshot=getSnapshot;div=division==="b"?"b":"m";page="home";data=null;room=null;viewedProfile=null;
    history=[];historyAccount=null;historyKind="scrim";historyOrigin="home";roomFocus=null;shownResult="";dropKey="";pendingCommand="";waiting=false;connected=false;error="";notice="";inviteTarget=null;
    root.addEventListener("click",click);root.addEventListener("submit",submit);
    clearInterval(timer);
    render();run(refresh);
    timer=setInterval(()=>{
      if(!alive()){leaveSharedDraft();clearInterval(timer);return;}
      if(waiting||pollJob||document.hidden)return;
      if(["create","history","replay","terms","safety","report","block","restricted"].includes(page)||root.querySelector("input:focus,select:focus"))return;
      if(page==="room"&&["done","cancelled"].includes(room?.status))return;
      const live=page==="room"&&room?.status==="running";
      const lobby=(page==="room"||page==="inviteList")&&room?.status==="open";
      const interval=live?2500:lobby?2000:page==="inbox"?4000:10000;
      if(Date.now()-lastPoll<interval)return;
      lastPoll=Date.now();
      return poll();
    },500);
  }
  const unmount = () => {leaveSharedDraft();clearInterval(timer);++epoch;pollJob=null;root=null;};
  return {mount,unmount,back,backgroundStart,badgeText};
})();
