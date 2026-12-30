# Regression matrix

| Area | Required observation | Current evidence |
| --- | --- | --- |
| Startup, shutdown, reconnect | Single owner, no stale work, recovery after failure | Dispatcher and startup unit tests. The controlled navigation timer passed 1,000 retry cycles with stale completions. The standalone Companion project compiled in Release. Live lifecycle pending. |
| Inbox, portal, news, profiles | Full content, read state, exact history origin | JS return tests and Chromium modal, unread reorder and reopened message checks. REPORT-001 covered 24 Continue scenarios on cb81560 and 10,000 repeated advances on 4f72d7e. Seventeen native-action model cases covered the button and shortcut at af54a0d. The mixed journey fixture also exercised held shortcuts across five screen families. Native list position and manual NVDA pending. |
| Squad, database, tactics, training | Row identity, selection, paging, keyboard and focus | Fifteen bulk selection cases at ab1d507, 18 disclosure and toggle checks at 3b47eec, and 12 opposition instruction cases at 7618b68. The bulk fixture verified a three-row last page, a refused anchor, one call for a single row and a capped native count. Real table selection and native rebinding remain pending. |
| Search, offers, contracts, interviews | Current query, correct targets, one action, cancel and return | Controlled JS and C# suites. Chromium covers active rule replacement and stale search replies. Native results pending. |
| Dialogs, dropdowns, player cards | Focus isolation, Escape, late replies, correct action owner | Controlled browser and unit coverage of player cards, menu closes, search, tabs, calendar and tactical choices. Native validation pending. |
| Matches and processing | Score, goal, VAR, audio, substitutions and Continue | Controlled score ordering, audio settings, cue bounds, replay, possession and match shortcuts. REPORT-002 covered 19 drop results and 34 player-picker, quick substitution and ordinary-control cases. Native substitution timing, actual confirmation and speech pending. REPORT-003 covered 14 calendar schedules, six axe scans and a controlled page turn. The actual filters and NVDA heading sequence remain open. |
| League setup and lobbies | Exact row ownership, disabled controls and visible captions | The combined candidate checked recycled league controls, changing selection anchors, lobby search ownership and invitation labels. Native qualification pending. |
| Protected inputs | Local draft ownership, private confirmation and protected POST | Chromium checked type changes, replacement labels, disabled fields and unchanged drafts. The combined candidate passed 32 text-handler scenarios at 084db62 and 10,000 mixed form interactions with synthetic inputs. All 2,487 permitted activations were sent exactly once. |
| Transport and session changes | Complete framing, no replay, FIFO, cancellation, new session isolation | Seeded HTTP and dispatcher cases, listener restart, delayed client, lost quick-save response and Chromium EventSource retry on loopback. Eight simultaneous local readers received one refresh each after a synthetic source invalidation. Native reconnect and prolonged slow readers pending. |
| Resources | Bounded queues, handles, latency and memory | Five-minute, 30-minute and two-hour dispatcher runs passed. Four controlled browser profiles covered CPU slowdown and a 128 MiB V8 old-space limit. The paced browser pilot passed with process and handle sampling. Two-hour paced browser run passed on client 6dcacb4 with harness 1f7e956, seed 3151, artifacts/stability-paced2h.log. The integrated 30-minute run passed on client 4f72d7e and harness 138c036 with seed 3992. A longer run remains scheduled. |
| Installation and updates | Ownership, rollback, compatible API and exact payload | 141 installer tests and seven script suites passed at c0ad73e. Eighty-two rollback boundaries preserved prior bytes. Four locked-file cases and eight update failures accepted a retry. Five invalid native inputs triggered managed refusal. Four synthetic installations remained discoverable independently. Six malformed catalog responses preserved the previous release list. Eleven malformed records were refused. Six configuration encoding cases verified safe handling and exact restoration. Three scratch-file collisions and nine inconsistent logging or recovery records preserved existing bytes. The 32-file local production payload passed on a125310 with 36 verified receipt files for installation and update. Repeat packaging on the final candidate. |
| Language and accessibility | Unicode, names, roles, live regions, keyboard, NVDA | Guide and synthetic Companion Chromium checks. WebView2 and manual NVDA pending. |

Use disposable offline fixtures for all action tests. See [baseline](BASELINE.md) for commands. Do not infer native behavior from unit tests.

## Local consolidation

The maintainer requested testing every audit branch and ending with one local candidate. Keep the original baseline at 573003e and use codex/stability-audit as the single integration line. Keep historical evidence and use the tested branch tip for each integration. Inspect each delta against its own fork point, preserve the current source and test contracts during conflict resolution, and verify the result with its dedicated fixture and the full cumulative gate. A passing isolated model does not qualify real game behavior. Keep any unverified native scenarios explicitly pending. Repeat cumulative checks on the final combined candidate, including all previously isolated fixtures, native-dependent risk review and a fresh frozen stress run. Historical branch names in the change record refer to original tests. Track integrations below.

- codex/stability-stream-stamps at fd83bc0. Integrated by fast-forward. Gate 70 passed 34 commands, Release and the independent 800,000-publication check.

- RACE-003 from codex/stability-player-ownership at 0316705 integrated at f2f425e. 34 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The origin token is included on both card opening and role refresh. Conflict resolution retained the newer pending promise and adoption checks. An outdated URL expectation failed once and was corrected to require the screen token. All 54 player cases and the eight-case player-owner fixture at 7577966 passed.

- EXP-001 from codex/stability-panel-profile at 6f3539b integrated at 5da0f9c. 36 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The profile fixture passed normal and quiet closes, unrelated panels, unregistered profiles, an empty panel name and a restored home panel. The selected profile is resolved through the existing navigation delegate.

- EXP-002 and EXP-003 from codex/stability-table-snapshot at 992d926 integrated at 5667dca. 37 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 20 table and schedule cases passed, including a last page of 47 rows at the maximum integer count, a shrink to 20 rows and a two-change fallback.

- EXP-004 and EXP-005 from codex/stability-search-session at 0434ead integrated at 3926d6d. 38 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All eight search cases passed. A native and a legacy query each selected once. Six controlled interruptions during visibility, text, retry, read or publication left zero selection calls and no retained choices or null reads.

- EXP-006 through EXP-008 from codex/stability-dropdown-owner at cffd91c integrated at b5ecc5b. 39 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Twelve dropdown cases passed, covering disabled choices, a lost owner during scroll, a late popup and a valid name-only retry. The player ownership fixture initially lacked the adapter availability method. It now checks all eight original screen cases and rejects a disabled card before ShowPopup.

- EXP-009 from codex/stability-name-observation at e46174c integrated at 8034805. 40 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All eight controlled name observation cases passed. A trailing filter or Navigator preserves the name answer time. A changed owner, changed filter, older revision or misleading numeric prefix uses the current sample time.

- EXP-010 from codex/stability-live-source at 8e19bd1 integrated at de986e7. 41 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The production snapshot and stream decision handled a detached marker and a detached read failure with one refresh each. An attached failure remained a logged warning without a spurious structural refresh. All three cases passed.

- EXP-011 from codex/stability-form-order at 3fbee89 integrated at e737e49. 41 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The combined fixture preserved distinct clicks and waited for the edited form. A pending command crossed a body-only departure and return on the first merge. The transport now checks the exact visit, keeps the gate through the post-edit body and refuses a failed read. A stale-reply test now dispatches its independent action before the text write, preserving the intended lost-response check. The added cases prove no activation after a visit change, replacement or failed read.

- EXP-012 from codex/stability-date-owner at 8596553 integrated at 0545cf2. 42 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Seven date cases passed. The ordinary and condition paths confirmed once. A departed screen, closed popup, disabled date, replacement widget or changed condition produced zero confirmations. Only the still-owned disabled date was cancelled.

- EXP-013 and EXP-014 from codex/stability-panel-callbacks at 5e52a96 integrated at 5a86f04. 44 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The callback fixture handled the destroyed first panel and announced the next one. It drained both deferred workers twice and left no queued panels. All 15 back-window observations passed, including expiry, explicit clearing and frame reset. The earlier profile restoration remains verified.

- EXP-015 from codex/stability-edit-owner at eb770c0 integrated at 667e807. 45 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All ten editor models passed. Undo, Redo and an observed clean Revert renewed the values once. A changed command, detached button, moved control, changed panel or pending Revert issued no renewal.

- EXP-016 and EXP-017 from codex/stability-pitch-identity at b8a9959 integrated at 4bbdd53. 46 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All fourteen pitch identity cases passed. A combined pitch without a movement phase still exposes a validated role or instructions command. Movement requires a known phase. Changed players, slots, tactics and absent identities were rejected. Controlled pitch keyboard and accessibility checks passed.

- EXP-018 and EXP-019 from codex/stability-pair-editor at 14adcbb integrated at 98aa9b9. 47 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All seven paired-editor cases passed. Replacement, rebind and disabled options prevented the wrong click. A replacement after dispatch withheld success and left the replacement editor alone. The normal and unchanged paths retained their original focus and closure behavior.

- EXP-020 and EXP-021 from codex/stability-sort-feedback at 1ce576d integrated at 7aebab4. 48 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Eight controlled sort cases passed. Two clicks produced one announcement for the most recent direction. Detached, hidden, relabelled and departed headers performed no late state read. Valid name-only refresh and unsorted feedback remain audible in the speech model.

- EXP-022 and EXP-023 from codex/stability-attribute-chart at cbe944b integrated at ade7d24. 49 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The chart fixture passed all six selection cases and its ordinary unbound control check. A replaced row, already cleared toggle, changed target or departed screen caused no click. The original chart survivor remained selected and the loader reread the chart after a reduction attempt.

- EXP-024 and EXP-025 from codex/stability-mentoring-matrix at 20c9cdb integrated at 914ef53. 50 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All fifteen mentoring cases passed. The integration exposed hidden container, incomplete player and deep relationship errors. It retains the original controls for unresolved links or incomplete graphs and still recognizes a deep decorative leaf.

- EXP-026 and EXP-027 from codex/stability-team-form at 57c4f22 integrated at 53ab9ad. 51 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All twelve form cases passed. Numeric gaps, missing values and multiple readings retain unavailable positions. A duplicate, negative or excessively sparse index falls back safely. Hidden results are excluded and the ordinary Portuguese streak labels survive.

- EXP-028 and EXP-029 from codex/stability-position-picker at 4d80b9f integrated at e88b2e2. 52 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All eight picker cases passed. Valid and hidden cases retained the correct DC and DCR controls, empty slots stayed empty and duplicate or unrecognized visible controls retained their original controls.

- EXP-030 and EXP-031 from codex/stability-match-stat-reader at bd0703d integrated at 8588d26. 53 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The original eleven cases passed, then five additional scenarios exposed partial tables and ambiguous attribution. All eighteen cases passed on the corrected tree, including ratios, missing headers, hidden values, competing visible blocks and a deep value. A second complete gate covered the corrected source.

- EXP-032 and EXP-033 from codex/stability-player-form at e65ea4c integrated at dae2d87. 54 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 29 form cases passed. Eight new failures involved hidden switches, competing sources, invalid chronology falling back to a partial window, competing rating values and truncated reads. Unbound lists still use realized pips. A 30-point series preserved all positions.

- EXP-034 and EXP-035 from codex/stability-status-flags at 95a8d8f integrated at 9a0b4c6. 55 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All twenty badge cases passed. Additional cases reproduced foreign and sibling owners, hidden widgets, duplicate flag records, multiple roots and hidden captions. A nested valid stop and a hidden sibling retained both expected flags.

- EXP-036 from codex/stability-event-window at 1cf5502 integrated at 853d766. 56 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Five playback scanners and the on-demand restart reader passed 10,000 windows at seed 3154. A separate probe exposed an incomplete tail naming a stale corner. All directed cases passed after requiring the complete played window.

- EXP-037 through EXP-039 from codex/stability-lobby-visibility at 3301623 integrated at 6142740. 57 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 32-case model passed. Ten additional failures involved overlapping status switches, a hidden results table, competing headings and hidden frames. A transient switch retains the previous observation only for its own display, preserving the subsequent ready transition.

- EXP-040 and EXP-041 from codex/stability-league-owner at 8cdad0f integrated at b172b43. 58 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 36 league cases passed. Additional checks covered nine failures in hidden and competing lists, nation and action controls, duplicate display indices and recovery. The model retained the other valid row and refused a foreign removal.

- EXP-042 from codex/stability-deferred-owner at 92e8e54 integrated at ba913c2. 59 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 26 cases and 10,000 overlaps at seed 3175 passed. Three stale actions now check the originating screen before dispatch. The first Release build caught CS0272 in SingleAttributeChart. Its reduction now uses ForAction and the chart model exercises the production guard. All six chart checks, the repeated full gate and Release passed.

- EXP-043 and EXP-044 from codex/stability-protected-entry at 3e1006d integrated at 4e11e11. 60 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 14 route cases and both controlled browser submits passed. The original field could be replaced by a second protected field or accept an ordinary request. A subsequent Join could also overtake the edit. A field-specific context and the shared write barrier now protect both paths.

- EXP-045 from codex/stability-cursor-cache at 37b2909 integrated at c3e5c94. 64 commands and Release passed. 1755 mod, seven script suites, 73 installer, 239 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 66 history and focus checks passed. Name-only revisions before an overlay now preserve cursor identity. The 10,000-report run at seed 3198 kept 512 positions and 19 exact history entries with zero queued reads. Three manual drivers passed syntax checks only.

- EXP-046 and EXP-047 from codex/stability-name-callbacks at 15480d8 integrated at 13ce68d. 65 commands and Release passed. 1755 mod, seven script suites, 73 installer, 239 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 23 checks and 10,000 shuffled callback answers passed at seed 3211. Three additional failures involved the same record and key across roots and two simultaneous readers. The current scope shares verified names. An ambiguous key reused during the five-second retention interval stays unnamed.

- EXP-048 through EXP-051 from codex/stability-card-leaf at 2817c7a integrated at 0997581. 65 commands and Release passed. 1755 mod, seven script suites, 73 installer, 270 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 85 player command cases and the full browser suite passed. Thirteen extra failures involved a changed action with the same text, a re-bound or disabled card, or a stale leaf. The owner is rechecked after waits, and an obsolete root is closed without a selection.

## Consolidated checkpoint — 0997581

The production source and fixtures at 0997581 match the tested Git tree 4d735985de529f632f698142020327692015e585. The final integration ran 65 commands and a Release build. All 1755 mod, seven script suites, 73 installer, 270 JS, nine distribution and 20 guide languages passed. The controlled Chromium runs included the protected submit and player card handoffs. The EventSource fixture launches its own loopback browser. The three live drivers were checked for syntax only.

On 2026-12-30 the 30 original branch tips below were each verified with `git merge-base --is-ancestor` against 9e80d9e. All matched their recorded hash and had no upstream or other checkout. Removed the merged local references with `git branch -d` after a clean diff check. All commits remain reachable on codex/stability-audit. The eight pre-existing local branches, including main at 573003e, were preserved.

| Original branch | Integrated tip |
| --- | --- |
| codex/stability-attribute-chart | `cbe944bf73820fc472bd1ac7a373361d3a8ac0ed` |
| codex/stability-card-leaf | `2817c7ac0a28e41aa78a10ff2cc5dae9fe5e39d2` |
| codex/stability-cursor-cache | `37b29091c8a73a7f304e6da94c1b88d9ff59a197` |
| codex/stability-date-owner | `8596553e5d0dd96726b316157707cb756d09b68a` |
| codex/stability-deferred-owner | `92e8e54578bd39e1c2ebe7254afb26f3fd5a50ab` |
| codex/stability-dropdown-owner | `cffd91c03416e5ec7dda9d45b21b89d157556de8` |
| codex/stability-edit-owner | `eb770c0d89176d42746b4fad93c9b39748af95ad` |
| codex/stability-event-window | `1cf55024cbf0109c4bf2f946ff32d171c0406e45` |
| codex/stability-form-order | `3fbee89908ebe911210d715b709338683ed84af0` |
| codex/stability-league-owner | `8cdad0fdb9b52f42eee8c573b58b29a04536b1ac` |
| codex/stability-live-source | `8e19bd1d776b6eba754700ad10fc66e86564856e` |
| codex/stability-lobby-visibility | `330162325976713de4b91bd7134086aa34ea931c` |
| codex/stability-match-stat-reader | `bd0703de1cc63523b9fff23c7e36fdded6ba9092` |
| codex/stability-mentoring-matrix | `20c9cdbb15d5d60c21c627f7aa12251caf720f8e` |
| codex/stability-name-callbacks | `15480d80706a8e1e1230933e0e75b1fe7c5c562b` |
| codex/stability-name-observation | `e46174cbe139f0e37df0b91defd9535b6423a245` |
| codex/stability-pair-editor | `14adcbbeef798ace474b0cf1df77322c8a2e20f6` |
| codex/stability-panel-callbacks | `5e52a96435261312e2cc0bf94b0118752d5cb8de` |
| codex/stability-panel-profile | `6f3539b0b4b26cd910bd328145f7fdb083d6c087` |
| codex/stability-pitch-identity | `b8a9959c08fe055b332edc8dbbc62c519bb3e7c9` |
| codex/stability-player-form | `e65ea4c5a277cf843cb65fda3b8bb110f6660024` |
| codex/stability-player-ownership | `031670552142545b6e986584bffa415dc35df03f` |
| codex/stability-position-picker | `4d80b9fb61afd1e4ca07622c44950c2c61e6cb1c` |
| codex/stability-protected-entry | `3e1006d3a167c2966be20af01bb451287b6ac2f4` |
| codex/stability-search-session | `0434ead13742591e3c75b7fd9d8c96db1dc48a23` |
| codex/stability-sort-feedback | `1ce576ddca3e5c6921a1fd744ebf1fc08b630b3f` |
| codex/stability-status-flags | `95a8d8ffbffd8e474232ffeb10acddb442f396e4` |
| codex/stability-stream-stamps | `fd83bc0e5af31f40eec403fd4444325ff748ce40` |
| codex/stability-table-snapshot | `992d9269770d9c5492f1abfd6abfdd645cd62eea` |
| codex/stability-team-form | `57c4f229abf735cf2a833fe096a9a8d33d22735c` |
