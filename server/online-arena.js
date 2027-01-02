import {applySharedCommand} from "./online-shared-engine.mjs";
import {safetyRoute,safetyCleanup,blockedIds,blockBetween,suspended,accepted} from "./online-safety.mjs";
// Online Arena: authenticated room membership and server-owned competition results.
// Live manager commands and final scores are resolved on the server.
import {initLive, advanceLive, validCommand, lockDraft, liveResults, liveView, replayView, matchToken} from "./online-live.js";
// Client game scores are never accepted by these routes.
const HOUR = 3600000;
const DAY = 24 * HOUR;
const PRESENCE = 120000;
const SCRIM_TTL = 3 * HOUR;
const MAPS = ["sawit", "macet", "tambang"];
const ROLE = { m: ["EXP", "Jungle", "Mid", "Gold", "Roam"], b: ["IGL", "Fragger", "Support", "Scout"] };
const q = (db, sql, ...params) => db.prepare(sql).bind(...params);
const first = (db, sql, ...params) => q(db, sql, ...params).first();
const all = async (db, sql, ...params) => (await q(db, sql, ...params).all()).results || [];
const changes = result => result.meta?.changes ?? 0;
const json = value => JSON.stringify(value);
const parse = value => JSON.parse(value);
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0];
const code = () => [...crypto.getRandomValues(new Uint8Array(8))].map(x => (x % 32).toString(32).toUpperCase()).join("");
const own = id => "u:" + id;
const clean = (s, limit) => typeof s === "string" ? s.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, limit) : "";
// Only tiny WebP raster thumbnails; never remote URLs, SVG, executable data or attributes.
const webpSize=b=>{
   if(b.length<25||b.slice(0,4)!=="RIFF"||b.slice(8,12)!=="WEBP")return null;
   const u=i=>b.charCodeAt(i),n=(i,k)=>Array.from({length:k},(_,j)=>u(i+j)*2**(8*j)).reduce((a,x)=>a+x,0);
   if(n(4,4)+8!==b.length||n(16,4)>b.length-20)return null;
   const t=b.slice(12,16);
   if(t==="VP8 "&&b.length>=30&&b.slice(23,26)==="\x9d\x01\x2a")return [n(26,2)&16383,n(28,2)&16383];
   if(t==="VP8L"&&u(20)===47){const a=n(21,4);return [(a&16383)+1,((a>>>14)&16383)+1]}
   if(t==="VP8X"&&b.length>=30&&!(u(20)&2))return [n(24,3)+1,n(27,3)+1];
   return null;
 };
const media = v => {
 if(typeof v!=="string"||v.length>3600||!/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(v))return "";
 try{const b=atob(v.split(",")[1]);const d=webpSize(b);return d&&d.every(n=>n>0&&n<=128)?v:""}catch{return ""}
};
const int = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
const readProfile = row => ({ ...parse(row.profil), id: row.akun, online: Date.now() - row.hadir <= PRESENCE });
const stats = p => {
  const a=p.stats||{},out={};
  for(const k of ["mek","mak","lan","tf","sta","mor","kon","fr","age","pf","aim","gs","clo","utl","acc","ref","rcl","gsn","sct","loo","dec","cqb","lrc","clu","tmw","led","adp","cst","men","stm","sur","mov","ldr","rea","com","pos","snp","sup","ig","st","exp","tac","loot","med","smk","grn","aw","rot","team","dis","agg"])if(int(a[k],0,100))out[k]=a[k];
  if(["igl","frag","sup","sct","snp","rus"].includes(a.rl))out.rl=a.rl;
  if(typeof a.tr==="string")out.tr=clean(a.tr,40);
  if(a.ms&&typeof a.ms==="object")out.ms=Object.fromEntries(Object.entries(a.ms).filter(([k,v])=>/^[a-zA-Z0-9 _-]{1,40}$/.test(k)&&Number.isFinite(v)&&v>=0&&v<=100).slice(0,180));
  return out;
};
const publicProfile = (input, account) => {
  const divisi = {};
  for (const div of ["m", "b"]) {
    const squad = input.divisi?.[div];
    if (!Array.isArray(squad) || squad.length !== ROLE[div].length) continue;
    if (!squad.every(p => clean(p?.nama, 28) && int(p?.ovr, 1, 99))) continue;
    divisi[div] = squad.map((p, i) => ({
      nama: clean(p.nama, 28), role: ROLE[div][i], ovr: p.ovr, ...(media(p.photo)?{photo:media(p.photo)}:{}), ...(input.playVersion===2?{stats:stats(p)}:{})
    }));
  }
  return {
    nama: clean(input.nama, 32),
    manajer: clean(input.manajer, 28) || account.nama,
    username: account.nama,
    jabatan: input.jabatan === "Pemilik" ? "Pemilik" : "Manager",
    logo: int(input.logo, 0, 9999) ? input.logo : 0,
    warna: int(input.warna, 0, 6) ? input.warna : 0,
    ...(media(input.logoImage)?{logoImage:media(input.logoImage)}:{}),
    ...(media(input.managerPhoto)?{managerPhoto:media(input.managerPhoto)}:{}),
    divisi,
    playVersion:input.playVersion===2?2:1,
    coach:Object.fromEntries(["chem","alat","tak","draft"].filter(k=>int(input.coach?.[k],0,100)).map(k=>[k,input.coach[k]])),
    trofi: Array.isArray(input.trofi) ? input.trofi.slice(0, 40).map(t => ({
      nama: clean(t?.nama, 48), jumlah: int(t?.jumlah, 1, 999) ? t.jumlah : 0
    })).filter(t => t.nama && t.jumlah) : []
  };
};
const full = (profile, division) => profile.divisi?.[division]?.length === ROLE[division].length;
const cpu = (i, division) => ({
  nama: "Tim Latihan " + String(i + 1).padStart(2, "0"),
  manajer: "AI", jabatan: "Manager", logo: (i + 3) % 20, warna: i % 7,
  divisi: { [division]: ROLE[division].map((role, n) => ({ nama: role + " AI", role, ovr: 54 + (i + n * 3) % 16 })) },
  trofi: []
});
const meta = event => ({
  id: event.id, jenis: event.jenis, divisi: event.divisi, nama: event.nama,
  host: event.host, privat: !!event.privat, minimum: event.minimum,
  maksimum: event.maksimum, ronde: event.ronde, peta: event.peta,
  status: event.status, mulai: event.mulai, jumlah: event.jumlah ?? 0
});
const eventQuery = `SELECT e.*, (SELECT COUNT(*) FROM oa_entry s WHERE s.event=e.id) AS jumlah FROM oa_event e`;
const eventById = (db, id) => first(db, eventQuery + " WHERE e.id=?", id);
const getEntries = (db, id) => all(db, "SELECT * FROM oa_entry WHERE event=? ORDER BY gabung,peserta", id);
const hasEntry = (db, id, akun) => first(db, "SELECT 1 AS yes FROM oa_entry WHERE event=? AND akun=?", id, akun);
const getOrg = (db, akun) => first(db, "SELECT * FROM oa_org WHERE akun=?", akun);
const getStateOrg=(db,akun)=>first(db,"SELECT o.*,EXISTS(SELECT 1 FROM oa_suspension z WHERE z.akun=o.akun) AS restricted, (SELECT json_group_array(CASE WHEN b.blocker=o.akun THEN b.target ELSE b.blocker END) FROM oa_block b WHERE b.blocker=o.akun OR b.target=o.akun) AS blocked_json FROM oa_org o WHERE o.akun=?",akun);
const registration = (db, entry, event, timestamp) =>
  q(db, `INSERT INTO oa_entry(event,peserta,akun,profil,gabung)
    SELECT e.id,?,?,?,? FROM oa_event e
    WHERE e.id=? AND e.status='open' AND (e.jenis='scrim' OR e.mulai>?)
      AND (SELECT COUNT(*) FROM oa_entry WHERE event=e.id)<e.maksimum
      AND NOT EXISTS(SELECT 1 FROM oa_entry x WHERE x.event=e.id AND x.akun IS NOT NULL AND COALESCE(json_extract(x.profil,'$.playVersion'),1)<>?)
      AND (e.jenis<>'scrim' OR NOT EXISTS(SELECT 1 FROM oa_entry x JOIN oa_block b ON (b.blocker=x.akun AND b.target=?2) OR (b.target=x.akun AND b.blocker=?2) WHERE x.event=e.id))
    ON CONFLICT(event,peserta) DO NOTHING`, own(entry.akun), entry.akun, entry.profil, timestamp, event.id, timestamp, parse(entry.profil).playVersion||1);
const calendar = async (db, now) => {
  // Official daily registration closes at 20:00 WIB (13:00 UTC).
  let deadline = Math.floor((now - 13 * HOUR) / DAY) * DAY + 13 * HOUR;
  const upcoming = deadline + DAY;
  const inserts=[];
  for (const time of [deadline, upcoming]) {
    const date = new Date(time + 7 * HOUR).toISOString().slice(0, 10);
    for (const div of ["m", "b"]) {
      inserts.push(q(db, `INSERT INTO oa_event(id,jenis,divisi,nama,minimum,maksimum,ronde,peta,status,mulai,dibuat,seed)
        SELECT ?,'cup',?,?,?,?,?,?,'open',?,?,? WHERE ?>=? OR EXISTS(SELECT 1 FROM oa_event WHERE id=?) ON CONFLICT(id) DO NOTHING`,
        "cup-" + div + "-" + time, div, (div === "m" ? "Moba Masters " : "Royale Championship ") + date,
        4, div === "m" ? 8 : 16, div === "m" ? 3 : 3, div === "m" ? "arena" : "rotasi", time, time - DAY, seed(),time,now,"cup-m-"+time));
    }
  }
  if(inserts.length)await db.batch(inserts);
};
const liveRow = (db,id) => first(db,"SELECT * FROM oa_live WHERE event=?",id);
const settle = async (db, event, now, command = null, fail = null, tickBudget=12) => {
  if(event.status==="done"||event.status==="cancelled"){
    if(command)throw fail("room_ditutup",409);
    return;
  }
  if(event.status==="open"){
    if(command)throw fail("room_ditutup",409);
    const entries=await getEntries(db,event.id);
    if(entries.length<event.minimum){
      if(event.jenis==="cup"&&event.mulai<=now)
        await q(db,"UPDATE oa_event SET status='cancelled' WHERE id=? AND status='open' AND (SELECT count(*) FROM oa_entry WHERE event=?)<minimum",event.id,event.id).run();
      return;
    }
    const engineVersion=entries.some(e=>e.akun!=null&&parse(e.profil).playVersion===2)?2:1;
    const s=initLive({...event,engineVersion},entries,event.jenis==="cup"?event.mulai:now);
    const keys=entries.map(e=>e.peserta),marks=keys.map(()=>"?").join(",");
    await db.batch([
      q(db,`UPDATE oa_event SET status='running' WHERE id=? AND status='open'
       AND (SELECT COUNT(*) FROM oa_entry WHERE event=?)=?
       AND NOT EXISTS(SELECT 1 FROM oa_entry WHERE event=? AND peserta NOT IN (${marks}))`,event.id,event.id,keys.length,event.id,...keys),
      q(db,`INSERT INTO oa_live(event,revision,nonce,deadline,payload)
       SELECT ?,0,?,?,? WHERE EXISTS(SELECT 1 FROM oa_event WHERE id=? AND status='running')
       ON CONFLICT(event) DO NOTHING`,event.id,crypto.randomUUID(),s.deadline,json(s),event.id)
    ]);
    event=await eventById(db,event.id);
    if(event.status!=="running")return;
  }
  // Retry after CAS contention; never accept stale commands against a later tick.
  for(let attempt=0;attempt<6;attempt++){
    const row=await liveRow(db,event.id);
    if(!row){if(command)throw fail("room_ditutup",409);return;}
    const s=parse(row.payload),advanced=advanceLive(s,now,s.engineVersion===2?tickBudget:20000);
    let rejection=null,modified=advanced>0;
    if(command){
      if(s.done||command.stage!==s.stage&&!(command.matchId&&command.matchId===matchToken(s,command.key)&&command.stage<s.stage&&s.stage-command.stage<=3&&s.deadline>now))rejection="fase_berubah";
      else if(!validCommand(s,command.key,command.value))rejection="perintah_salah";
      else if(s.draftFormat===2&&s.phase==="draft"&&s.commands[command.key]&&s.commands[command.key]!==command.value)rejection="perintah_salah";
      else if(s.commands[command.key]!==command.value){
        if(s.engineVersion===2&&s.phase==="match"){
          // Acknowledgement means the command has actually been applied; a
          // second instruction in this tick cannot overwrite the first.
          if(!applySharedCommand(s,command.key,command.value))rejection="perintah_salah";
          else{(s.appliedCommands??={})[command.key]=true;s.commands[command.key]=command.value;modified=true;}
        }else{s.commands[command.key]=command.value;lockDraft(s,now);modified=true;}
      }
    }
    if(!modified){if(rejection)throw fail(rejection,409);return;}
    const nonce=crypto.randomUUID(),write=q(db,`UPDATE oa_live SET revision=revision+1,nonce=?,deadline=?,payload=?
      WHERE event=? AND revision=? AND EXISTS(SELECT 1 FROM oa_event WHERE id=? AND status='running')`,
      nonce,s.deadline,json(s),event.id,row.revision,event.id);
    const statements=[write];
    if(s.done){
      for(const r of liveResults(s))statements.push(q(db,`INSERT INTO oa_result(event,peserta,akun,posisi,poin,detail)
       SELECT ?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM oa_live WHERE event=? AND nonce=?)
       AND EXISTS(SELECT 1 FROM oa_event WHERE id=? AND status='running')
       AND EXISTS(SELECT 1 FROM oa_entry WHERE event=? AND peserta=?)
       ON CONFLICT(event,peserta) DO NOTHING`,
       event.id,r.peserta,r.akun,r.posisi,r.poin,json(r.detail),event.id,nonce,event.id,event.id,r.peserta));
      statements.push(q(db,`UPDATE oa_event SET status='done' WHERE id=? AND status='running'
       AND EXISTS(SELECT 1 FROM oa_live WHERE event=? AND nonce=?)`,event.id,event.id,nonce));
    }
    const [saved]=await db.batch(statements);
    if(changes(saved)){if(rejection)throw fail(rejection,409);return;}
    event=await eventById(db,event.id);
    if(event.status!=="running"){if(command)throw fail("fase_berubah",409);return;}
  }
  if(command)throw fail("sibuk",409);
};
export const maintenance = async (db, now, tickBudget=12, viewer=null) => {
  await calendar(db, now);
  await q(db, "UPDATE oa_event SET status='cancelled' WHERE jenis='scrim' AND status='open' AND dibuat<?", now - SCRIM_TTL).run();
  // Foreground reads/writes catch up cups (global ranking) and the viewer's
  // own scrims. Do not simulate unrelated private/public scrims on a menu
  // request. Room polls and the scheduled worker still advance those rooms.
  const scope=viewer===null?"":" AND (e.jenis='cup' OR e.host=? OR EXISTS(SELECT 1 FROM oa_entry x WHERE x.event=e.id AND x.akun=?))";
  const due = await all(db, `SELECT e.* FROM oa_event e LEFT JOIN oa_live l ON l.event=e.id
    WHERE ((e.status='running' AND l.deadline<=?) OR (e.jenis='cup' AND e.status='open' AND e.mulai<=?))${scope}
    ORDER BY e.mulai LIMIT 12`, now,now,...(viewer===null?[]:[viewer,viewer]));
  for (const event of due) await settle(db, event, now,null,null,tickBudget);
};
const totalSQL = `SELECT o.akun,o.profil,o.hadir,COALESCE(SUM(CASE WHEN e.jenis='cup' AND e.status='done' THEN r.poin ELSE 0 END),0) AS poin,
  COALESCE(SUM(CASE WHEN e.jenis='cup' AND e.status='done' AND r.posisi=1 THEN 1 ELSE 0 END),0) AS juara
  FROM oa_org o LEFT JOIN oa_result r ON r.akun=o.akun LEFT JOIN oa_event e ON e.id=r.event`;
const leaderboard = async (db) => {
  const rows = await all(db, totalSQL + " WHERE NOT EXISTS(SELECT 1 FROM oa_suspension z WHERE z.akun=o.akun) GROUP BY o.akun ORDER BY poin DESC,juara DESC,o.akun LIMIT 200");
  return rows.map((row, i) => {
    const p = readProfile(row);
    return { id: p.id, nama: p.nama, manajer: p.manajer, jabatan: p.jabatan, logo: p.logo, warna: p.warna, ...(p.logoImage?{logoImage:p.logoImage}:{}),
      online: p.online, poin: row.poin, rank: i + 1 };
  });
};
const history = async (db, akun, div, viewer) => (await all(db, `SELECT e.id,e.nama,e.jenis,e.mulai,e.divisi,e.ronde,e.peta,r.peserta,r.posisi,r.poin,r.detail,
  (SELECT json_group_array(json_object('key',x.peserta,'nama',json_extract(x.profil,'$.nama'),'logo',json_extract(x.profil,'$.logo'),'warna',json_extract(x.profil,'$.warna'))) FROM oa_entry x WHERE x.event=e.id) AS peserta_json,
  EXISTS(SELECT 1 FROM oa_live l WHERE l.event=e.id) AS replay
  FROM oa_result r JOIN oa_event e ON e.id=r.event WHERE r.akun=? AND e.divisi=? AND e.status='done' AND (e.jenis='cup' OR r.akun=?)
  ORDER BY e.mulai DESC,e.dibuat DESC LIMIT 100`, akun, div, viewer)).map(({peserta_json,...row}) => ({ ...row, pesertaTim:parse(peserta_json||"[]"), detail: parse(row.detail), replay:!!row.replay }));
// Compact, completed-game index for history. The full engine state and replay
// seed are fetched only through the existing explicit replay route.
const completedGames = ls => (ls?.replay||[]).map((r,index)=>{
  const summary={index,kind:r.kind,game:r.game,round:r.round,map:r.map,winner:r.winner,keys:r.keys||r.config?.keys,wins:r.wins,bans:r.bans,picks:r.picks,draftHistory:r.draftHistory,hasStats:!!r.final,engineVersion:r.engineVersion||1};
  if(r.kind==="m"&&r.final){summary.kills=r.final.kills;summary.time=r.final.t;}
  if(r.kind==="b"&&Array.isArray(r.final)){summary.placements=r.final.map(w=>({key:summary.keys[w.i],pos:w.pos,kill:w.kill,poin:w.poin}));summary.time=r.time;}
  return summary;
});
const viewEvent = async (db, event, akun, now=Date.now(), knownRevision=null, deferDue=false) => {
  const [invited,entries]=await Promise.all([
    event.privat&&event.host!==akun?first(db,"SELECT status FROM oa_invite WHERE event=? AND akun=?",event.id,akun):null,
    getEntries(db,event.id)
  ]);
  const inside = entries.some(e => e.akun === akun);
  if (event.privat && !inside && event.host !== akun && invited?.status !== "pending") return null;
  if(!inside&&event.jenis==="scrim"&&event.host!==akun){const blocks=await blockedIds(db,akun);if(blocks.has(event.host)||entries.some(x=>x.akun!=null&&blocks.has(x.akun)))return null;}
  const live=event.status==="running"&&knownRevision!==null
    ?await first(db,"SELECT revision,deadline,CASE WHEN revision=? AND deadline>? THEN NULL ELSE payload END AS payload FROM oa_live WHERE event=?",knownRevision,now,event.id)
    :event.status==="running"||event.status==="done"?await liveRow(db,event.id):null;
  if(deferDue&&live&&event.status==="running"&&live.deadline<=now)return {due:true};
  if(live&&live.payload===null&&event.status==="running"&&live.revision===knownRevision&&live.deadline>now)return {unchanged:true,revision:live.revision,now,deadline:live.deadline};
  const results = event.status === "done" ? await all(db, "SELECT * FROM oa_result WHERE event=? ORDER BY posisi,peserta", event.id) : [];
  const ls=live?parse(live.payload):null;
  if(ls&&Object.values(ls.teams||{}).some(t=>t.logoImage||t.players?.some(p=>p.photo))){
    const revoked=await all(db,"SELECT s.akun FROM oa_suspension s JOIN oa_entry e ON e.akun=s.akun WHERE e.event=?",event.id);
    for(const row of revoked){const t=ls.teams?.[own(row.akun)];if(t){delete t.logoImage;for(const p of t.players||[])delete p.photo}}
  }
  const last=ls?.engineVersion===2?ls.replay.filter(r=>r.kind==="b"||r.keys?.includes(own(akun))).at(-1):null;
  return {
    ...meta(event),revision:live?.revision??null,
    lastResult:last?{kind:last.kind,final:last.final,keys:last.keys||last.config?.keys,game:last.game,round:last.round,wins:last.wins,eval:last.eval,time:last.time,map:last.map}:null, jumlah: entries.length, kode: inside || event.host === akun ? event.kode : null, inside,
    peserta: entries.map(row => {
      const p = parse(row.profil);
      return { id: row.akun, key: row.peserta, nama: p.nama, logo: p.logo, warna: p.warna, ...(p.logoImage?{logoImage:p.logoImage}:{}),
        jabatan: p.jabatan, npc: row.akun == null };
    }),
    live:live&&event.status==="running"?liveView(ls,akun,now):null,
    replay:!!live&&event.status==="done",
    ...(event.status==="done"?{games:completedGames(ls)}:{}),
    hasil: results.map(row => ({ ...row, detail: parse(row.detail) }))
  };
};
export function cleanupOnline(db, akun) {
  return [
    ...safetyCleanup(db,akun),
    q(db,"UPDATE oa_result SET detail=(SELECT COALESCE(json_group_array(json(CASE WHEN json_extract(x.value,'$.lawanKey')=? OR json_extract(x.value,'$.lawan')=(SELECT json_extract(y.profil,'$.nama') FROM oa_entry y WHERE y.event=oa_result.event AND y.akun=?) THEN json_remove(json_set(x.value,'$.lawan','Tim dihapus'),'$.lawanKey') ELSE x.value END)),'[]') FROM json_each(oa_result.detail) x) WHERE akun IS NOT ? AND event IN (SELECT event FROM oa_entry WHERE akun=?)",own(akun),akun,akun,akun),
    q(db,"UPDATE oa_event SET nama='Room dihapus' WHERE host=?",akun),
    q(db,"UPDATE oa_event SET status='cancelled' WHERE status='running' AND id IN (SELECT event FROM oa_entry WHERE akun=?)",akun),
    q(db,"DELETE FROM oa_live WHERE event IN (SELECT event FROM oa_entry WHERE akun=?)",akun),
    q(db, "UPDATE oa_event SET status='cancelled' WHERE host=? AND status='open'", akun),
    q(db, "UPDATE oa_event SET host=NULL WHERE host=?", akun),
    q(db, "DELETE FROM oa_invite WHERE akun=? OR pengirim=?", akun, akun),
    q(db, "DELETE FROM oa_result WHERE akun=?", akun),
    q(db, "DELETE FROM oa_entry WHERE akun=?", akun),
    q(db, "DELETE FROM oa_org WHERE akun=?", akun)
  ];
}
export async function onlineRoute(request, db, account, { body, fail, now = Date.now(), requireTerms=false }) {
  const url = new URL(request.url), route = request.method + " " + url.pathname;
  const error = (message, status = 400) => { throw fail(message, status); };
  const requireOrg = async () => {
    const row = await getOrg(db, account.id);
    if (!row) error("profil_online_belum", 409);
    return row;
  };
  const requireEvent = async id => {
    const e = typeof id === "string" && await eventById(db, id);
    if (!e) error("room_tidak_ada", 404);
    return e;
  };
  // Safety endpoints remain available to review/undo blocks even for suspended accounts.
  if(["GET /online/safety","POST /online/terms","POST /online/block","POST /online/report"].includes(route)){
    return await safetyRoute(route,request,db,account,{body,error,now,visibleRoom:async id=>{const e=await requireEvent(id);return await viewEvent(db,e,account.id,now)?e:null}});
  }
  // Keep fast live polling unchanged: suspension denies new profile and social actions.
  if(route!=="GET /online/room"&&route!=="POST /online/command"&&route!=="GET /online/replay"&&route!=="GET /online/state"&&await suspended(db,account.id))error("akun_dibatasi",403);
  if(requireTerms&&["POST /online/profile","POST /online/room/create","POST /online/room/join","POST /online/room/invite","POST /online/invite/respond"].includes(route)&&!await accepted(db,account.id))error("pedoman_belum",403);
  const hostOpen = async id => {
    const e = await requireEvent(id);
    if (e.host !== account.id || e.jenis !== "scrim") error("bukan_host", 403);
    if (e.status !== "open") error("room_ditutup", 409);
    return e;
  };
  const join = async (e, org, key, invited) => {
    if (!full(parse(org.profil), e.divisi)) error("skuad_belum_lengkap", 409);
    if (await hasEntry(db, e.id, account.id)) return;
    if (e.status !== "open" || e.jenis === "cup" && e.mulai <= now) error("room_ditutup", 409);
    if (e.privat && e.kode !== key && !invited) error("kode_room_salah", 403);
    const v=parse(org.profil).playVersion||1, others=await getEntries(db,e.id);
    if(e.jenis==="scrim"){const blocks=await blockedIds(db,account.id);if(others.some(x=>x.akun!=null&&blocks.has(x.akun)))error("pengguna_diblokir",403);}
    if(others.some(x=>x.akun!=null&&(parse(x.profil).playVersion||1)!==v))error("versi_room",409);
    const result = await registration(db, org, e, now).run();
    if (!changes(result) && !await hasEntry(db, e.id, account.id)) error("room_penuh", 409);
    await q(db, "UPDATE oa_invite SET status='accepted' WHERE event=? AND akun=?", e.id, account.id).run();
  };
  if (route === "POST /online/profile") {
    const profile = publicProfile(await body(request, 90000), account);
    if (!profile.nama || !Object.keys(profile.divisi).length) error("skuad_belum_lengkap");
    await q(db, `INSERT INTO oa_org(akun,profil,hadir) VALUES(?,?,?) ON CONFLICT(akun)
      DO UPDATE SET profil=excluded.profil,hadir=excluded.hadir`, account.id, json(profile), now).run();
    return { ok: 1, profil: { ...profile, id: account.id, online: true } };
  }
  if (route === "GET /online/inbox") {
    const org = await getOrg(db, account.id);
    if (!org) return { jumlah: 0, registered: false };
    await q(db, "UPDATE oa_org SET hadir=? WHERE akun=?", now, account.id).run();
    const row = await first(db, `SELECT COUNT(*) AS jumlah FROM oa_invite i JOIN oa_event e ON e.id=i.event
      WHERE i.akun=? AND i.status='pending' AND e.status='open' AND e.dibuat>=? AND NOT EXISTS(SELECT 1 FROM oa_block b WHERE (b.blocker=i.akun AND b.target=i.pengirim) OR (b.target=i.akun AND b.blocker=i.pengirim)) AND NOT EXISTS(SELECT 1 FROM oa_suspension z WHERE z.akun=i.pengirim)`, account.id, now-SCRIM_TTL);
    return { jumlah: row.jumlah, registered: true };
  }
  // Frequent match polling only advances the requested authorized room.
  if(route==="GET /online/replay"){
    const e=await requireEvent(url.searchParams.get("id"));
    if(e.status!=="done"||!await viewEvent(db,e,account.id,now))error("room_tidak_ada",404);
    const row=await liveRow(db,e.id);
    if(!row)error("room_tidak_ada",404);
    return replayView(parse(row.payload));
  }
  if(route==="GET /online/room"||route==="POST /online/command"){
    const input=route.startsWith("POST")?await body(request,2048):{id:url.searchParams.get("id")};
    let e=await requireEvent(input.id);
    if(route.startsWith("POST")){
      // Verify membership without decoding/serializing an unused pre-command
      // engine snapshot. Only the committed response becomes a public view.
      const member=await hasEntry(db,e.id,account.id);
      if(!member){
        if(e.privat&&e.host!==account.id){
          const invite=await first(db,"SELECT status FROM oa_invite WHERE event=? AND akun=?",e.id,account.id);
          if(invite?.status!=="pending")error("room_tidak_ada",404);
        }
        if(e.jenis==="scrim"&&e.host!==account.id){
          const blocks=await blockedIds(db,account.id);
          if(blocks.has(e.host)||(await getEntries(db,e.id)).some(x=>x.akun!=null&&blocks.has(x.akun)))error("room_tidak_ada",404);
        }
        error("bukan_peserta",403);
      }
      if(!Number.isSafeInteger(input.stage)||typeof input.value!=="string"||input.value.length>42)error("isi_salah");
      await q(db,"UPDATE oa_org SET hadir=? WHERE akun=? AND hadir<?",now,account.id,now-45000).run();
      await settle(db,e,now,{key:own(account.id),stage:input.stage,value:input.value,matchId:typeof input.matchId==="string"?input.matchId.slice(0,120):null},fail);
    }else{
      const rev=url.searchParams.get("revision");
      const visible=await viewEvent(db,e,account.id,now,rev!==null&&/^\d+$/.test(rev)&&Number.isSafeInteger(Number(rev))?Number(rev):null,true);
      if(!visible)error("room_tidak_ada",404);
      await q(db,"UPDATE oa_org SET hadir=? WHERE akun=? AND hadir<?",now,account.id,now-45000).run();
      if(visible.unchanged)return visible;
      if(!visible.due&&(e.status==="running"&&visible.live?.deadline>now||e.status==="done"||e.status==="cancelled"||e.status==="open"&&(e.jenis!=="cup"||e.mulai>now)))return visible;
      if(e.status==="running"||e.status==="open"&&e.jenis==="cup"&&e.mulai<=now)await settle(db,e,now);
    }
    e=await requireEvent(e.id);
    return await viewEvent(db,e,account.id,now);
  }
  // Presence and tournament processing are tied to authenticated requests.
  await maintenance(db, now,12,account.id);
  if (route === "GET /online/state") {
    const org=await getStateOrg(db,account.id);if(!org)error("profil_online_belum",409);if(org.restricted)error("akun_dibatasi",403);const blocks=new Set(parse(org.blocked_json||"[]"));
    await q(db, "UPDATE oa_org SET hadir=? WHERE akun=?", now, account.id).run();
    const [rows,invites,memberships,ranking]=await Promise.all([all(db, eventQuery + ` WHERE e.status IN ('open','running') AND
      (e.privat=0 OR e.host=? OR EXISTS(SELECT 1 FROM oa_entry s WHERE s.event=e.id AND s.akun=?))
      ORDER BY e.jenis,e.mulai,e.dibuat DESC LIMIT 100`, account.id, account.id),
    all(db, `SELECT i.event,i.pengirim,e.nama,e.divisi,o.profil FROM oa_invite i
      JOIN oa_event e ON e.id=i.event JOIN oa_org o ON o.akun=i.pengirim
      WHERE i.akun=? AND i.status='pending' AND e.status='open' ORDER BY i.dibuat DESC LIMIT 100`, account.id),
    all(db,"SELECT event FROM oa_entry s JOIN oa_event e ON e.id=s.event WHERE s.akun=? AND e.status IN ('open','running')",account.id),leaderboard(db)]);
    const completed=parse(org.profil).playVersion===2?await all(db,"SELECT e.id,e.nama,e.divisi,e.jenis,e.mulai,r.posisi FROM oa_result r JOIN oa_event e ON e.id=r.event WHERE r.akun=? AND e.status='done' ORDER BY e.mulai DESC LIMIT 5",account.id):[];
    const mine=new Set(memberships.map(r=>r.event));
    return { now, completed, me: readProfile({ ...org, hadir: now }), rooms: rows.filter(r=>mine.has(r.id)||!blocks.has(r.host)).map(r=>({...meta(r),inside:mine.has(r.id)})), ranking:ranking.filter(p=>!blocks.has(p.id)),
      undangan: invites.filter(i=>!blocks.has(i.pengirim)).map(i => ({ event: i.event, divisi: i.divisi, nama: i.nama, pengirim: parse(i.profil).nama, pengirimId:i.pengirim })) };
  }
  if (route === "GET /online/profile") {
    const id = Number(url.searchParams.get("id"));
    if(id!==account.id&&(await blockBetween(db,account.id,id)||await suspended(db,id)))error("profil_tidak_ada",404);
    const row = await first(db, totalSQL + " WHERE o.akun=? GROUP BY o.akun", id);
    if (!row) error("profil_tidak_ada", 404);
    const p = readProfile(row);
    return { ...p, poin: row.poin, juara: row.juara };
  }
  if (route === "GET /online/history") {
    const div = url.searchParams.get("divisi"), id = Number(url.searchParams.get("id")) || account.id;
    if (!ROLE[div] || !await getOrg(db, id)) error("isi_salah");
    if(id!==account.id&&(await blockBetween(db,account.id,id)||await suspended(db,id)))error("profil_tidak_ada",404);
    return { history: await history(db, id, div, account.id) };
  }
  if (route === "POST /online/room/create") {
    const org = await requireOrg(), input = await body(request), div = input.divisi;
    if (!ROLE[div] || !full(parse(org.profil), div)) error("skuad_belum_lengkap");
    const maximum = div === "m" ? 2 : input.maksimum, minimum = div === "m" ? 2 : 4;
    const rounds = input.ronde, map = div === "m" ? "arena" : input.peta;
    if (!int(maximum, minimum, div === "m" ? 2 : 16) ||
      !(div === "m" ? [1,3,5] : [1,2,3,4,5,6]).includes(rounds) ||
      !(div === "m" || [...MAPS, "rotasi"].includes(map))) error("isi_salah");
    const id = "scrim-" + crypto.randomUUID(), name = clean(input.nama, 48) || "Room " + parse(org.profil).nama;
    // Conditional insertion prevents parallel creation of multiple active host rooms.
    const create = q(db, `INSERT INTO oa_event(id,jenis,divisi,nama,host,privat,kode,minimum,maksimum,ronde,peta,status,mulai,dibuat,seed)
      SELECT ?,'scrim',?,?,?,?,?,?,?,?,?,'open',?,?,? WHERE NOT EXISTS(
      SELECT 1 FROM oa_event WHERE host=? AND status IN ('open','running') AND jenis='scrim')`,
      id, div, name, account.id, input.privat ? 1 : 0, code(), minimum, maximum, rounds, map, now, now, seed(), account.id);
    const [inserted] = await db.batch([create, registration(db, org, { id }, now)]);
    if (!changes(inserted)) error("room_aktif", 409);
    return await viewEvent(db, await requireEvent(id), account.id);
  }
  if (route === "POST /online/room/join") {
    const org = await requireOrg(), input = await body(request);
    const e = input.id ? await requireEvent(input.id) : await first(db, eventQuery + " WHERE e.kode=?", clean(input.kode, 16).toUpperCase());
    if (!e) error("room_tidak_ada", 404);
    const invite = await first(db, "SELECT 1 AS yes FROM oa_invite WHERE event=? AND akun=? AND status='pending'", e.id, account.id);
    await join(e, org, clean(input.kode, 16).toUpperCase(), !!invite);
    return await viewEvent(db, await requireEvent(e.id), account.id);
  }
  if (route === "POST /online/room/leave") {
    const input = await body(request), e = await requireEvent(input.id);
    if (e.status !== "open" || e.jenis === "cup" && now >= e.mulai) error("room_ditutup",409);
    if (e.host === account.id) {
      await q(db, "UPDATE oa_event SET status='cancelled' WHERE id=? AND status='open'", e.id).run();
    } else {
      await q(db, "DELETE FROM oa_entry WHERE event=? AND akun=? AND EXISTS(SELECT 1 FROM oa_event WHERE id=? AND status='open')", e.id, account.id, e.id).run();
    }
    return { ok: 1 };
  }
  if (route === "POST /online/room/invite") {
    const input = await body(request), e = await hostOpen(input.id), target = Number(input.target);
    if (!int(target, 1, Number.MAX_SAFE_INTEGER) || target === account.id) error("isi_salah");
    if(await blockBetween(db,account.id,target)||await suspended(db,target))error("pengguna_diblokir",403);
    const org = await getOrg(db, target);
    if (!org || !full(parse(org.profil), e.divisi)) error("skuad_belum_lengkap",409);
    if (await hasEntry(db, e.id, target)) return { ok: 1 };
    await q(db, `INSERT INTO oa_invite(event,akun,pengirim,status,dibuat)
      SELECT ?,?,?,'pending',? WHERE EXISTS(SELECT 1 FROM oa_event WHERE id=? AND status='open')
      AND NOT EXISTS(SELECT 1 FROM oa_block b WHERE (b.blocker=?2 AND b.target=?3) OR (b.target=?2 AND b.blocker=?3))
      ON CONFLICT(event,akun) DO UPDATE SET status='pending',dibuat=excluded.dibuat`,
      e.id, target, account.id, now, e.id).run();
    return { ok: 1 };
  }
  if (route === "POST /online/invite/respond") {
    const input = await body(request), invite = await first(db, "SELECT * FROM oa_invite WHERE event=? AND akun=? AND status='pending'", input.id, account.id);
    if (!invite) error("undangan_tidak_ada",404);
    if(await blockBetween(db,account.id,invite.pengirim)||await suspended(db,invite.pengirim))error("pengguna_diblokir",403);
    if (input.terima !== true) {
      await q(db, "UPDATE oa_invite SET status='declined' WHERE event=? AND akun=? AND status='pending'", input.id, account.id).run();
      return { ok: 1 };
    }
    const org = await requireOrg(), e = await requireEvent(input.id);
    await join(e, org, "", true);
    return await viewEvent(db, await requireEvent(e.id), account.id);
  }
  if (route === "POST /online/room/npc") {
    const input = await body(request), e = await hostOpen(input.id);
    const entries = await getEntries(db, e.id);
    const count = int(input.jumlah, 1, e.maksimum) ? input.jumlah : 1;
    let added = 0;
    for (let i = 0; i < e.maksimum && added < count; i++) {
      const key = "npc:" + i;
      if (entries.some(row => row.peserta === key)) continue;
      const result = await q(db, `INSERT INTO oa_entry(event,peserta,akun,profil,gabung)
        SELECT ?,?,NULL,?,? WHERE EXISTS(SELECT 1 FROM oa_event WHERE id=? AND status='open')
        AND (SELECT COUNT(*) FROM oa_entry WHERE event=?)<?
        ON CONFLICT(event,peserta) DO NOTHING`, e.id, key, json(cpu(i, e.divisi)), now, e.id, e.id, e.maksimum).run();
      added += changes(result);
    }
    if (!added) error("room_penuh",409);
    return await viewEvent(db, await requireEvent(e.id), account.id);
  }
  if (route === "POST /online/room/start") {
    const input = await body(request), e = await requireEvent(input.id);
    if (e.host !== account.id || e.jenis !== "scrim") error("bukan_host",403);
    if (e.status === "cancelled") error("room_ditutup",409);
    if (e.jumlah < e.minimum) error("tim_kurang",409);
    if (e.status !== "done") await settle(db, e, now);
    return await viewEvent(db, await requireEvent(e.id), account.id);
  }
  error("tidak_ada",404);
}
