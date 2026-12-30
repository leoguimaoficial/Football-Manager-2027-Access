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
