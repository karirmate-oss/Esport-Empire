# Esports Empire — management UI and transfer checkpoint
Base: main a14d04c7790592d5a8bb38e34f7b17dc9170ef2c (0.1.113). Cumulative with the earlier store/gameplay checkpoint. Not a release or signed AAB.

## Changes
- Shared management components: division home starter lineup, training shortcuts, assistant cards, training header/player cards, menu grid, seven league navigation tabs, regional/world ranking panel and region comparison. Existing shared squad/scouting/negotiation/coach views remain shared. Each division still uses its own competition rules, player roles, event art, match gameplay, and recorded statistics. Moba gains player career stats and regional comparison links. Moba regional/world news and invitation info remain accessible.
- A separate non-scrolling ranking header eliminates the structural overlap in the screenshots. Scrolling is limited to row container. Region/league labels use high-contrast dark text. Other legacy Royale table headers receive a solid surface and higher stacking order.
- Removed automatic player and staff refusal gates. Scouting shows offers, active negotiations, cooldown or real roster/cash constraints. Interest from club tier, reputation, relative strength, competition for position, recent trophy and morale affects wage demand and acceptance; negotiations can accept, counter, or actually reject. Loan fees can be negotiated, with odds depending on fee and interest. Shared staff protection remains cross-division.
- Home's Royale rest action now routes to Royale training, not MOBA. Scrim and team training share navigation; division-specific training content remains.
- Career instructions no longer tell players to advance time from the hub.
- Previous checkpoint changes retained (cash store, entitlement, no public QA/demo, recall interruption, division time advance, Royale tournament theme, online identity).

## Local QA
68 tests passed in the latest full Node regression (including 9 new UI/negotiation tests); JS syntax and Python Android QA script compile checks. New test covers ranking tabs, headers, row count/region data, shared home controls, and strong/weak transfer and loan offers in both divisions. Actual Android QA steps added for rank scroll and scouting.

## Not verified yet
No Android SDK/Gradle/emulator or full game asset tree available here; screenshot and touch layout testing on actual Android, AAB signing, and deployment remain pending. Tests exercise real source functions with controlled fixtures, not a built APK. No push or published release. Before merging, verify actual current main base and reconcile any newer changes. AdMob/Play purchase live testing still requires configured provider accounts/products.
