# Online Arena

## Runtime
- Existing WebView entrypoint: Online Arena in Pusat klub. Account/online requests use existing authentication.
- Room types: MOBA scrim 2 clubs, Royale scrim 4–16, public/private and offline invitation persisted until the room expires (three hours). NPC fillers are scrim-only. Daily official cups close registration at 20:00 WIB; MOBA cup 4–8 and Royale cup 4–16.
- Live online manager mode is a server-authoritative **separate lightweight tactical simulation**, not a network port of the existing offline 2.5D engines. It uses a 122-hero catalog derived from the original project, the offline 20-step draft (five bans and five picks per side), role-filtered picks, tactical orders, bracket progression, hero positions, kill/gold/turret/base telemetry, Royale drop and zone, squad eliminations, placement and kill points. Commands are processed at deadlines; NPCs and disconnected users use defaults for unsubmitted choices. Mobile client polls the same server state. No client-generated score endpoint.
- Draft 11 s per choice, Royale prep 15 s, live steps 8 s, inter-game break 10 s. Timings are provisional; no real-world or tournament rule claim.
- CUP equalizes official match squad ratings to 65 as a fairness baseline; scrim freezes submitted career ratings. Public career OVR/roles and trophies are not crypto-verified. Official results are solely based on server state. MOBA position/BR tournament placement points accumulate into total organizational leaderboard, while scrim/other offline results never score. Points by division appear in respective histories.
- A durable live state row stores stage, deadline, serialized state, revision and unique writer token; CAS prevents overwrite/lost updates. Completion writes result keys and event status transactionally. Replay is an ordered tactical timeline, not video or existing offline-engine animation. Match progress catches up to the server clock after reconnection/idle periods.
- Presence while active is refreshed from the account and room endpoints. Account deletion cancels ongoing matches the user entered and deletes corresponding replay/live state.

## Local checks
From the complete repository on Node 24+:
```sh
node --test tes/online-*.test.mjs
node tes/online-local-server.mjs 8799 --test-clock
```
In a second terminal:
```sh
python server/tes.py http://127.0.0.1:8799
python tes/online-layar.py 8799 ./online-screenshots
```
The clock endpoint is test-only and only in the loopback fixture server; it is not part of the Worker. Install Playwright/Chromium beforehand, optionally set CHROMIUM_PATH. The browser test uses the actual game entrypoint and two isolated contexts. Review all generated screenshots including draft, tactical match and final replay. Do not claim a visual pass if the browser is unavailable.

## Deployment checklist
1. Back up the existing D1 database; create a staging database and Worker with a DB binding. Ensure the Worker build includes akun.js, online-arena.js, online-live.js and online-heroes.js as ES modules. Do not paste only akun.js into a single-file production editor.
2. Apply server/skema.sql to staging before deploying the Worker. It is additive/idempotent; existing account tables are preserved by CREATE IF NOT EXISTS. Verify old account login, save sync and deletion in staging.
3. Test two real Android devices on staging, first install and upgrade, app restart/reconnection, active cups from different divisions, slow network/timeouts and concurrency. Test Worker CPU, D1 quotas/read/write costs, database persistence, load limits, and cleanup of aged completed events under actual traffic. Staging and production Worker deployment must not be assumed from SQLite test results.
4. Check Android app assets (Gradle sources the game/ folder directly), generate a signed test APK with existing CI, inspect actual screens at 1280x600 and 915x412. Run career regression and confirm update compatibility. Only merge/release after checks and user approval.
5. For production, confirm official point table, cup schedule and fairness normalization with owner. Implement operational data retention and monitoring appropriate to the deployed database plan. The shared network-authoritative 2.5D engine described below must pass performance and device testing before release.


## Draft / account revision
- New draft states carry `draftFormat: 2`; legacy live states continue with 12 steps until the next game. New games use the offline 20-step sequence. The server validates available heroes and role slots, prevents bans that would exhaust a required role, and locks confirmed choices. A ready draft step advances after at most 1 second; all-NPC turns wait 2 seconds. Clients still need to poll; server remains authoritative.
- Update the Worker and client together. Older client UI does not know the new draft phase sequence. Verify compatibility with installed APKs before changing production. No schema migration is required by this patch.
- New accounts start empty. Account switching archives old local data before restoring the authenticated account's own remote save; confirmed account IDs distinguish reused usernames. An interrupted legacy cross-owner session requests login again rather than uploading the wrong career.
- New careers show tutorial once per division. Existing careers are not forced to show tutorials.
- `node --test tes/online-*.test.mjs` covers backend/DOM-harness behavior; run the real browser test and Android regression before release.

## Shared engine revision (playVersion 2)
- New matching-version human rooms use the original Sim/Sys and BR engines on the server. Existing serialized matches are not converted halfway; version-mixed new joins are rejected. Older client rooms stay legacy. Deploy server and client together.
- Server owns drafts, ready/drop selection, simulation ticks, decisions, replay commands and final outcomes. Clients render the public graph (no RNG state) in the existing Match and BrUI live/scoreboard renderers; the client cannot submit final scores. Official cups still normalize squad ratings by design, whereas scrims use the frozen uploaded squad attributes.
- Royale preparation shares the offline map, flight line, named drop locations and play styles; online speed/pause/skip controls are deliberately unavailable because time is shared. Results and replay work with the authoritative server record. The completed replay uses the final seed and command log to reconstruct the same outcome.
- Configure the deployment's scheduled trigger (e.g. every minute) to call the exported Worker scheduled handler; it advances due rooms and daily cups with bounded catch-up even if every manager is absent. Verify actual deployment config; merely adding the handler does not activate a cron trigger.
- Development tests use SQLite D1 emulation and actual engine/renderer JS, with DOM/canvas stubs; they are not device screenshot tests. Local full-cup simulation (8 MOBA, 16 Royale) completed. Payload peaks observed about 494 kB MOBA and 273 kB Royale; UI snapshots about 85 kB and 179 kB respectively. Peak single-tick execution on this host was about 253 ms and 179 ms. These are local probes, not production guarantees. Full match updates every 2.5 seconds can miss some transient visual effects and need real-network tuning.
- RELEASE BLOCKERS: stage the Worker with cron and check actual CPU/database/network quota and simultaneous user load, build the Android APK with the complete packaged game assets and signing, and verify on two real Android clients from ready/draft through results (including reconnect), both divisions and daily cup. Do not mark complete or publish without those checks.

## Online history parity
- The MOBA history list uses the career match table pattern with opponent crests, date, stage, series score and result; Royale uses the career tournament history / ranking layout and per-round metrics. Scrim and official cup history are separate tabs; Royale match points are distinct from official organization ranking points.
- Results now open a completed-match overview instead of the room lobby. Per-game/round detailed statistics use the actual original offline result renderer. Draft picks, recorded side bans, each game winner and series score, standings and recorded placement/kill/round points are visible, with replay available per game/round. Older records lacking player-stat snapshots are explicitly labeled as legacy; missing KDA/damage are never fabricated.
- History identity metadata comes from the saved room entrant profile, not the current club name/crest. Completed game indexes omit seeds/commands and are returned only on authorized completed-room views. Actual replay remains separately fetched with existing authorization.

## Lobby and automatic synchronization
- Room lobby uses a two-team MOBA layout or a 4-column Royale roster, capacity indicator, room code and host/participant actions. Client UI no longer offers manual Refresh or NPC fill/add actions. Legacy NPC API remains for compatibility and local fixtures; official cups keep their existing server behavior.
- Pending invitations do not occupy slots. Only an accepted/joined membership changes the roster or minimum-to-start condition. An open lobby polls every two seconds; an active match every 2.5 seconds; inbox every four seconds and other hub screens every ten seconds. These are foreground HTTP polls, not WebSocket push. Local input and a newer command take precedence over stale polls.
- An authorized active-room poll may send its last known revision. Before the phase deadline, a matching revision returns only the revision and server clock. The server does not return the snapshot again until its revision changes or deadline expires. Authorization remains enforced. This minimizes unchanged snapshot downloads; no claim of improved production latency until measured on two devices.
