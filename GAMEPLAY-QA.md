# Esports Empire — Store + Gameplay Revision

Source checkpoint against main commit a14d04c7790592d5a8bb38e34f7b17dc9170ef2c (v0.1.113). This is a source overlay, not an installable APK/AAB, and does not contain the full game asset catalog.

## Changes
- Removed public Royale trial match and its pre-unlock demo roster/actions; locked Royale offers Store cash and normal division unlock.
- Existing Store changes are included: reward ad +Rp1M, consumable cash Rp25M/Rp100M/Rp500M, explicit Elite + Customization Pack entitlements, no unrestricted balance or simulated payments publicly. Real provider setup remains pending; see STORE-ACTIVATION.md.
- Only the private commerce QA build can open the test login bypass and simulated purchase path. Public sideload APK and Play AAB cannot activate them via the launch intent.
- New MOBA recall is stationary for the full seven simulation seconds; no attacking, skills or movement during the channel. Positive enemy damage, damaging/CC abilities, turret and Lord damage interrupt it. Failed recall cannot instantly restart; 1.5 simulation seconds without damage required before retry, in addition to normal safe-to-recall checks. Completion resolves after the current combat tick so a same-tick hit wins over teleport. Visual collision offsets no longer move recalling heroes; an interrupted recall does not trigger the arrival animation. New online matches inherit the exact same shared engine. Historical online replays and in-flight engine checkpoints lacking the new rule marker retain legacy simulation to keep old authoritative results consistent.
- Next week button is on Moba / unlocked Royale division pages, not Pusat or other hub pages. The club's calendar remains shared; advancing on either division moves one common week. Pending mandatory fixtures retain navigation/complete or simulate options; insufficient Royale lineup retains its existing calendar handling.
- All 9 local and 6 league Royale tournament palettes, plus qualifier, follow the actual event from home and pre-match through broadcast and result; spectator sessions use resolved event identity. Online room is themed by Cup or Scrim. Custom map and effects remain; tournament overlay palette takes precedence over skin HUD chrome. Local palettes were chosen to give each fictional event a distinct identity.
- CI requires passing Node regressions before Android build and publish. Signed AAB workflow uses explicit unique versionCode >113 rather than obsolete static 111; verify the current highest Play Console build before choosing final version. Android emulator checks updated for new day button placement and removal of demo and free test cash.

## Verification
- Run `node --test tes/online-*.test.mjs`. Includes existing online regressions and 13 new tests for recall channel, damage/basic/skill/CC/turret/final tick, checkpoint, both division controls and event palettes, public QA gating and minimum AAB version.
- All game/server JavaScript syntax checks, Python test syntax and CI YAML parsing are checked locally.
- No Android SDK/Gradle, complete asset checkout or real Android emulator exists in this workspace. No genuine screenshot, Android build or Play-signed bundle is claimed. Do not publish until Android QA succeeds, then deploy updated shared server engine and Android client together for new online matches. Provider billing/ads must remain disabled until actual credentials and integration QA are completed.
- Existing user preference: no partial/untested pushes. Nothing has been pushed or deployed.
