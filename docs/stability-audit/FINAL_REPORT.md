# FM27 Access stability campaign

The controlled campaign is complete. The [handoff](HANDOFF.md) identifies the latest checkpoint. Four hundred and twenty-six confirmed defects have local fixes and regression evidence in the [change record](CHANGE_LOG.md).

## Validated local changes

The campaign started at 573003e in the original checkout. All 30 original audit branches are in the history of codex/stability-audit. The [regression matrix](TEST_MATRIX.md) identifies the tested revisions. The [stress record](STRESS_RESULTS.md) gives the commands, seeds and results.

| Category | Accepted through 0d7225a | Evidence |
| --- | ---: | --- |
| Accessibility | 94 | Keyboard, focus, reading order and feedback |
| Ordering and ownership | 236 | Queues, current screens, native control models and response ordering |
| Stability | 6 | Resource cleanup, lifecycle and recovery |
| Other defects | 90 | Data handling, validation, installation and recovery |
| Total | 426 | Offline and controlled reproduction with regression checks |

The 51 experiments, RACE-003 and six measured optimizations are tracked separately. The ledger and findings each reference the same 484 distinct identifiers.

| Classification | P0 | P1 | P2 | Total |
| --- | ---: | ---: | ---: | ---: |
| Confirmed and corrected with local regression evidence | 26 | 368 | 32 | 426 |
| Integrated experiments awaiting native qualification, including RACE-003 | 16 | 33 | 3 | 52 |
| Measured optimizations | 0 | 0 | 6 | 6 |

The priority counts use the individual finding and the corresponding change record for A11Y-077 through A11Y-079. The P0 cases include acting on the wrong player, stale commands, protected fields, the wrong nation and unintended bulk selection. The [matrix](TEST_MATRIX.md) maps the original experiment revisions to integrations. Actual native control behavior remains a release gate.

Three additional investigations sit outside these totals. OBS-001 measured cursor retention as distinct screen tokens grew. TEST-001 corrected a loopback test to accept a reset on its deliberately interrupted connection. The first-modal mismatch hypothesis was rejected because the injected response bypassed the server's delivery guard.

The latest verified tree 702eeb29e49842ec05ea6ebcb775820afc35bb03 passed 100 commands and Release. The baseline had 1,709 mod, 73 installer and 151 JavaScript tests. The combined candidate passed 1,773 mod, 141 installer and 298 JavaScript tests, alongside nine distribution tests, seven script suites, 20 guide editions and the dedicated offline scenarios. The matrix distinguishes the original branch gates from subsequent verification. See [baseline](BASELINE.md) and [stress results](STRESS_RESULTS.md).

- RACE-001 passed offline dispatcher checks.
- A11Y-001 through A11Y-005, A11Y-007 through A11Y-067, RACE-002, RACE-004 through RACE-007, RACE-009 through RACE-016, RACE-018 through RACE-057 and STAB-001 through STAB-002 passed controlled Companion checks.
- A11Y-006 passed controlled speech checks.
- A11Y-068 through A11Y-070 passed offline cursor checks.
- A11Y-071 through A11Y-076 passed controlled pitch checks.
- RACE-008 passed the loopback lifecycle fixture.
- RACE-017 passed controlled response failures.
- BUG-001 and BUG-002 passed framing and loopback tests.
- BUG-003 and BUG-004 passed controlled Companion checks.
- BUG-005 and BUG-006 passed offline table reader checks.
- BUG-007 passed offline live snapshot checks.
- BUG-008 and BUG-009 passed offline loading lifecycle checks.
- BUG-010 passed offline panel history checks.
- BUG-011 passed controlled live update checks.
- BUG-012 passed offline match-stat formatting checks.
- BUG-013 passed offline paging boundary checks.
- BUG-014 passed controlled score checks.
- BUG-015 through BUG-017 passed controlled audio settings and lookup checks.
- BUG-018 and BUG-019 passed controlled audio level checks.
- BUG-020 passed offline match-event arithmetic checks.
- BUG-021 and BUG-022 passed controlled protected input checks.
- RACE-058 passed offline search readiness checks.
- RACE-059 through RACE-061 passed controlled calendar checks.
- RACE-062 passed controlled slider checks.
- RACE-063 passed controlled popup dispatch checks.
- RACE-064 and RACE-065 passed controlled tactical checks.
- RACE-066 passed offline popup teardown checks.
- RACE-067 and RACE-068 passed controlled player card checks.
- RACE-069 through RACE-074 passed controlled dropdown handoff checks.
- RACE-075 through RACE-077 passed controlled live label and search checks.
- RACE-078 and RACE-079 passed controlled text submission checks.
- RACE-080 passed controlled history checks.
- RACE-081 passed controlled instruction checks.
- RACE-082 passed controlled reconnection checks.
- RACE-083 and RACE-084 passed controlled dropdown preview and close ordering checks.
- RACE-085 and RACE-086 passed controlled condition replacement and adjustment checks.
- RACE-087 passed controlled page-turn checks.
- RACE-088 through RACE-090 passed controlled form, readout and shortcut visit checks.
- RACE-091 passed controlled rebinding checks.
- RACE-092 through RACE-094 passed controlled set-piece, inbox and menu return checks.
- RACE-095 through RACE-097 passed controlled calendar, match command and squad checks.
- RACE-098 passed offline shared possession checks.
- RACE-099 through RACE-101 passed controlled menu and simulation arrival checks.
- RACE-102 passed controlled input ownership checks.
- RACE-103 passed nested control checks.
- BUG-023 and BUG-024 passed controlled value validation checks.
- A11Y-077 through A11Y-080 passed held-key checks.
- RACE-104 through RACE-106 passed controlled inbox visit checks.
- RACE-107 passed provisional history checks.
- RACE-108 and RACE-109 passed sound persistence notice checks.
- RACE-110 through RACE-112 passed controlled stream notification checks.
- RACE-113 through RACE-115 passed form handoff checks.
- BUG-025 through BUG-027 passed mentoring matrix checks.
- BUG-028 through BUG-031 passed match-stat comparison checks.
- BUG-032 through BUG-036 passed player form checks.
- BUG-037 through BUG-039 passed status badge checks.
- BUG-040 passed restart readout checks.
- BUG-041 through BUG-043 passed lobby visibility checks.
- BUG-044 through BUG-046 passed league ownership checks.
- RACE-116 through RACE-118 passed deferred action ownership checks.
- BUG-047 and BUG-048 passed protected field checks.
- RACE-119 passed protected submission ordering checks.
- A11Y-081 passed overlay cursor and ordering checks.
- RACE-120 and RACE-121 passed one-shot name checks.
- RACE-122 through RACE-124 passed player leaf and queued activation checks.
- RACE-125 and RACE-126 passed listener restart checks.
- RACE-127 passed interrupted panel walk checks.
- RACE-128 passed streamed profile ownership checks.
- BUG-049 and BUG-050 passed audio bed recovery checks.
- STAB-003 passed audio startup cleanup checks.
- STAB-004 passed possession cadence checks.
- RACE-129 passed stream cleanup checks.
- BUG-051 and BUG-052 passed playback completion checks.
- RACE-130 through RACE-132 passed multi-client recovery checks.
- RACE-133 through RACE-137 passed possession ordering and replay checks.
- RACE-138 passed numeric submission ordering checks.
- STAB-005 passed bounded sprite diagnostic checks.
- STAB-006 and RACE-139 through RACE-140 passed controlled Companion startup checks.
- RACE-141 through RACE-143 passed compose recovery checks.
- RACE-144 and RACE-145 passed body receipt checks.
- A11Y-082 and A11Y-083 passed controlled slider availability and range checks.
- RACE-146 passed failed screen transition checks.
- BUG-053 and A11Y-084 passed waiting-fragment and focus recovery checks.
- RACE-147 passed idle cooldown recovery checks.
- BUG-054 passed isolated install and update rollback checks.
- BUG-055 and BUG-056 passed logging configuration checks.
- BUG-057 passed semantic version and catalog checks.
- BUG-058 and BUG-059 passed partial download and guide staging checks.
- RACE-148 and RACE-149 passed controlled drop outcome checks.
- RACE-150 through RACE-152 passed modeled player selection and menu cleanup checks.
- A11Y-085 through A11Y-087 and RACE-153 passed controlled Continue and message-return checks.
- BUG-060 and BUG-061 passed isolated installer update recovery checks.
- BUG-062 and BUG-063 passed extraction recovery and cancellation checks.
- BUG-064 passed native preflight refusal checks.
- BUG-065 and BUG-066 passed isolated game discovery checks.
- BUG-067 and BUG-068 passed update helper and receipt checks.
- BUG-069 and BUG-070 passed locked rollback and state staging checks.
- BUG-071 passed cached release response checks.
- BUG-072 through BUG-074 passed malformed installer record checks.
- RACE-154 through RACE-156 passed tactical instruction confirmation checks.
- RACE-157 and RACE-158 passed routine frequency checks.
- RACE-159 and RACE-160 passed interrupted search choice checks.
- A11Y-088 passed Calendar heading and paging checks.
- RACE-161 and RACE-162 passed value adjustment checks.
- RACE-163 and RACE-164 passed row selection readback checks.
- BUG-075 and BUG-076 passed installer startup refresh checks.
- A11Y-089 passed held Continue and mixed navigation checks.
- RACE-165 passed interrupted date confirmation checks.
- BUG-077 and BUG-078 passed language and guide startup checks.
- BUG-079 and BUG-080 passed configuration encoding checks.
- RACE-166 and RACE-167 passed opposition instruction selection checks.
- RACE-168 and RACE-169 passed fixture selection readback checks.
- BUG-081 through BUG-083 passed temporary-file ownership checks.
- BUG-084 and BUG-085 passed inconsistent installer state checks. RACE-170 and RACE-171 passed text edit readback checks. RACE-172 and BUG-086 passed numeric and timeline checks. RACE-173 passed tactical response and settlement checks. RACE-174 and RACE-175 passed substitution observation and cleanup checks. RACE-176 passed interrupted dropdown readback checks. RACE-177 passed bound selection confirmation checks. RACE-178 and RACE-179 passed bulk selection checks. RACE-180 and RACE-181 passed disclosure selection checks. A11Y-090 passed delayed Continue focus checks. RACE-182 passed interrupted Continue checks. RACE-183 and RACE-184 passed routine frequency display checks. RACE-185 and RACE-186 passed tactical summary readback checks. BUG-087 and BUG-088 passed installer recovery availability checks. BUG-089 and BUG-090 passed installer timeout and cancellation checks. RACE-187 and RACE-188 passed interrupted date readback checks. RACE-189 and RACE-190 passed the loading navigation and Continue jump checks. RACE-191 and RACE-192 passed the ordinary and search adjustment readback checks. RACE-193 and RACE-194 passed the delayed pitch and set-piece recovery checks. RACE-195 through RACE-198 passed the eligibility, selection identity, interruption and missing-label checks. RACE-199 and RACE-200 passed the playback gap and replay ownership checks. RACE-201 and RACE-202 passed the ongoing controller and match-exit checks. RACE-203 passed the attached source recovery and bounded retry checks. RACE-204 and RACE-205 passed the public field and rule readback checks. RACE-206 and RACE-207 passed the current selection and disclosure checks. RACE-208 and RACE-209 passed bulk page ownership and live window checks. RACE-210 and RACE-211 passed the inline checkbox and switch checks. RACE-212 and RACE-213 passed the search rule state, availability and ownership checks. RACE-214 and RACE-215 passed row replacement and table owner checks. RACE-216 and RACE-217 passed popup teardown and edit owner checks. RACE-218 and RACE-219 passed numeric and timeline readback checks. RACE-220 and RACE-221 passed playback availability and interrupted callback checks. RACE-222 and RACE-223 passed popup replacement and date owner checks. RACE-224 passed Continue shortcut ownership after popup closure. RACE-225 through RACE-228 passed controlled message activation and history checks. RACE-229 through RACE-231 passed submenu and realized choice checks. RACE-232 passed interrupted match settings checks. A11Y-091 and RACE-233 passed native message arrival checks. A11Y-092 through A11Y-094 passed message and Calendar focus cases. RACE-234 through RACE-237 passed player and Continue recovery checks.

## Integrated experiments

RACE-003 is integrated at f2f425e. The eight-case ownership model and current combined tests passed. Native qualification remains pending. The integration log in TEST_MATRIX.md records the status of each original experiment.

- EXP-001 passed a controlled profile callback fixture on codex/stability-panel-profile at 6f3539b.
- EXP-002 and EXP-003 passed controlled changing-list tests on codex/stability-table-snapshot at 992d926.
- EXP-004 and EXP-005 passed controlled render interruption tests on codex/stability-search-session at 0434ead.
- EXP-006 through EXP-008 passed controlled dropdown ownership tests on codex/stability-dropdown-owner at cffd91c.
- EXP-009 passed controlled name revision tests on codex/stability-name-observation at e46174c.
- EXP-010 passed detached-source checks on codex/stability-live-source at 8e19bd1.
- EXP-011 passed controlled form ordering checks on codex/stability-form-order at 3fbee89.
- EXP-012 passed date ownership checks on codex/stability-date-owner at 8596553.
- EXP-013 and EXP-014 passed panel callback checks on codex/stability-panel-callbacks at 5e52a96.
- EXP-015 passed native history ownership model checks on codex/stability-edit-owner at eb770c0.
- EXP-016 and EXP-017 passed pitch identity checks on codex/stability-pitch-identity at b8a9959.
- EXP-018 and EXP-019 passed paired instruction editor model checks on codex/stability-pair-editor at 14adcbb.
- EXP-020 and EXP-021 passed delayed sort model checks on codex/stability-sort-feedback at 1ce576d.
- EXP-022 and EXP-023 passed disposable chart selection checks on codex/stability-attribute-chart at cbe944b.
- EXP-024 and EXP-025 passed mentoring matrix model checks on codex/stability-mentoring-matrix at 20c9cdb.
- EXP-026 and EXP-027 passed league form model checks on codex/stability-team-form at 57c4f22.
- EXP-028 and EXP-029 passed position picker model checks on codex/stability-position-picker at 4d80b9f.
- EXP-030 and EXP-031 passed match-stat comparison model checks on codex/stability-match-stat-reader at bd0703d.
- EXP-032 and EXP-033 passed chronological player rating model checks on codex/stability-player-form at e65ea4c.
- EXP-034 and EXP-035 passed squad status badge model checks on codex/stability-status-flags at 95a8d8f.
- EXP-036 passed controlled commentary-window checks on codex/stability-event-window at 1cf5502.
- EXP-037 through EXP-039 passed controlled lobby and invitation checks on codex/stability-lobby-visibility at 3301623.
- EXP-040 and EXP-041 passed controlled league ownership checks on codex/stability-league-owner at 8cdad0f.
- EXP-042 passed controlled overlapping dispatch checks on codex/stability-deferred-owner at 92e8e54.
- EXP-043 and EXP-044 passed controlled protected-field checks on codex/stability-protected-entry at 3e1006d.
- EXP-045 passed bounded fallback cursor checks on codex/stability-cursor-cache at 37b2909.
- EXP-046 and EXP-047 passed controlled name callbacks on codex/stability-name-callbacks at 15480d8.
- EXP-048 through EXP-051 passed controlled player leaf and queued action checks on codex/stability-card-leaf at 2817c7a. These experiments are outside the 426 accepted fixes.

## Measured optimizations

PERF-001 through PERF-006 are separately measured optimizations outside the defect count. They preserve generated identities, live snapshot output, exact event payloads and stable native history. The fourth change limits temporary overlay positions to the 512 most recent keys. The fifth avoids a redundant HTTP header byte copy. The sixth avoids repeated writes to the document language.

## Verification and remaining risk

The local candidate is `0d7225a4071f8ff95a14071ba6e51c27ca517c99` on `codex/stability-audit` in the original checkout. The initial revision is `573003e63d116bca7c04c57ed9e33f91f88d8418`. All 30 original experiment tips and the subsequent tested local changes are reachable on this branch. The eight pre-existing branch references were preserved. The final 100-command run and Release build passed on clean checkpoint `9cdab147f18645efb0349cc166645902fc7f269c`, tree `80763a2de4ce3e7a83cda0b75afb4a44d48f773c`. An earlier complete repeat passed at `5dd1374`. Changes after the code revision are limited to these audit records. The [change record](CHANGE_LOG.md) identifies individual commits and rollback commands. The [matrix](TEST_MATRIX.md) lists the branch tips and their tests.

### Player reports after 0.10.0

- **Messages and Continue.** A provisional identity could look like a new arrival. A previously visible subject could become actionable and be mistaken for a new message. The reading pane could also re-open an existing message when its identifier finished binding. The controlled checks now preserve the original position, accept a confirmed arrival and respect a later user movement. The 42 browser cases, 33 native-action models and two 10000-advance workloads passed. Verify the original player's filters, cursor order, resulting message and announcement in a disposable career.
- **Substitution feedback.** The picker and quick menu can change the player before a callback, read or cleanup fails. The models now check the person in the original slot, preserve a confirmed result and avoid replaying the selection. Lost replies remain explicitly uncertain until the lineup is refreshed. The browser also recovers after queued Alt+P and a refused Continue. The 102 player cases, 34 native selection checks and 31 move cases passed. Native validation still needs the direct pitch move, quick menu, picker, refusal and pending-change paths with actual speech.
- **Calendar, Matches and H.** A blank kick-off time preserved all 38 future fixtures in the controlled schedule. A played-only filter and the first page of 50 completed matches in a 53-match schedule each reproduced the reported view. Page two contained the three upcoming matches. A partial result binding could remove the headings and a removed fixture could strand focus. The heading and schedule corrections passed 14 cases, six axe scans and eight focus transitions. Confirm the active window, filters, pagination, native competition, date and NVDA browse mode in the reported session. The exact cause remains open.

### Long runs and performance

| Controlled workload | Duration | Result |
| --- | ---: | --- |
| Dispatcher, seed 2713 | 7200.013 s | 296944 actions, empty queue |
| Browser, seed 3151 | 7200.482 s | 14993 transitions and 1860 of 1860 activations |
| Navigation, seed 4651 | 21600.326 s | 45120 transitions, 5564 of 5564 activations, 84561 reads, 5625 injected failures, 705 samples with empty queues |
| Mixed browser, seed 5099 | 3600.009 s | 6244 transitions, 5229 of 5229 actions, 36 ordered pairs, 1006 injected failures |
| Dispatcher, 32 producers, seed 5131 | 3600.014 s | 3381632 of 3381632 actions, 421152 expiries, 425920 refusals, empty queue |
| Integrated browser, seed 5231 | 1800.317 s | 3770 transitions, 474 of 474 activations, 7069 reads and 59 samples with empty queues |
| Integrated journey, seed 5261 | 900.015 s | 1568 transitions, 1350 of 1350 actions, 36 ordered pairs and 244 injected faults |

These durations overlap. The [stress record](STRESS_RESULTS.md) contains the commands, actual revisions, seeds, timing distributions, resource measurements and failure logs. The six-hour comparison used a frozen client at 8188e25. The integrated 30-minute run used 0d7225a. The same 30-minute windows show lower browser private-memory growth in the second run. The seeds and other concurrent workloads differ. Renderer allocations during full document replacement remain a concern for longer sessions. The controlled comparison isolated redundant language assignments and removed them without changing real language transitions.

In the registry test, 2000 repeated IDs took a median of 56.286 ms and 146604032 allocated bytes on the reference, versus 0.131 ms and 318392 bytes on the candidate. All identities matched. The 200-row Chromium tests measured lower p95 latency through an accessibility read in both orders at normal and 4× emulated CPU slowdown. The 50-row normal-speed result varied by order. This is offline timing evidence. Native game timing, WebView2 and spoken onset remain unmeasured.

### Production and qualification

The local Release payload at `9e5beaed64fd69bbbc567bbc10db054062f78a50` used the same verified source, with 32 verified files and developer tools disabled. The native reference guard checked 471 types and 5341 members against Steam 27314995. The isolated clean install and synthetic upgrade, repair and removal passed with 36 receipt entries. The rollback matrix preserved the original bytes at 82 interruption points. The 0.10.0 metadata identifies the test payload. No installation in the real game, publication or remote integration took place.

The prior compiler conflict is recorded with its original failed run and the complete serialized repeat. The cumulative checks also covered modal return, input ownership, audio lifecycle, connection recovery, protected fields and localization. The experiments are classified separately from confirmed defects. The regression matrix also records the scope of each controlled experiment. Synthetic accessibility trees and keyboard actions are evidence for the rendered document. A disposable career, real native callbacks, actual Companion startup and manual NVDA remain critical checks. The 52 experimental findings retain their qualification status. No native save, career or online session was exercised during this campaign. The final candidate is available for maintainer review within the verified scope.

## Campaign duration and closeout

The audit began at 2026-12-29 23:05:20 UTC−03. The final review reached approximately 24 active hours over 24 hours and 11 minutes of wall time. Overlapping tests counted once. The final handoff records the active time at closeout. The working tree was clean at the last cumulative gate. All 30 original audit tips remained ancestors of the sole audit branch. The candidate retained all previous source changes, and the final record lists the separate tests, experiments and remaining release checks.

**Not recommended for release until native validation is complete.** The outstanding player checks require an authorized disposable game session and manual NVDA.
