# Regression matrix

| Area | Required observation | Current evidence |
| --- | --- | --- |
| Startup, shutdown, reconnect | Single owner, no stale work, recovery after failure | Dispatcher and startup unit tests. Live lifecycle pending. |
| Inbox, portal, news, profiles | Full content, read state, exact history origin | JS return tests and Chromium modal, unread reorder and reopened message checks. Native round trips pending. |
| Squad, database, tactics, training | Row identity, selection, paging, keyboard and focus | Existing contracts. Preserve the validated table slicing and timing. |
| Search, offers, contracts, interviews | Current query, correct targets, one action, cancel and return | Controlled JS and C# suites. Chromium covers active rule replacement and stale search replies. Native results pending. |
| Dialogs, dropdowns, player cards | Focus isolation, Escape, late replies, correct action owner | Controlled browser and unit coverage of player cards, menu closes, search, tabs, calendar and tactical choices. Native validation pending. |
| Matches and processing | Score, goal, VAR, audio, substitutions and Continue | Controlled score ordering, audio settings, cue bounds, replay, possession and match shortcuts. The isolated event-window reader passed 10,000 modeled windows. Native incident timing, real speech and audio pending. |
| League setup and lobbies | Exact row ownership, disabled controls and visible captions | Isolated models checked recycled league controls, changing selection anchors, lobby search ownership and invitation labels. Native qualification pending. |
| Protected inputs | Local draft ownership, private confirmation and protected POST | Chromium checked type changes, replacement labels, disabled fields and unchanged drafts. A separate candidate checked eleven native text-handler scenarios with synthetic inputs. |
| Transport and session changes | Complete framing, no replay, FIFO, cancellation, new session isolation | Seeded HTTP and dispatcher cases, listener restart, delayed client, lost quick-save response and Chromium EventSource retry on loopback. Native reconnect and prolonged slow readers pending. |
| Resources | Bounded queues, handles, latency and memory | Five-minute, 30-minute and two-hour dispatcher runs passed. Four controlled browser profiles covered CPU slowdown and a 128 MiB V8 old-space limit. The paced browser pilot passed with process and handle sampling. The two-hour browser run remains in progress. |
| Installation and updates | Ownership, rollback, compatible API and exact payload | Installer and script fixtures. Candidate package pending. |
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
