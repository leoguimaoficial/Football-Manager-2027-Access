# Correction records

## RACE-001 — Release expired dispatcher entries

- Priority and component — P1, Plugin dispatcher. Origin 573003e, candidate f9037e7.
- Impact — stalled frames retain old requests and their captured screen objects. No late execution observed in the original test.
- Reproduction — run `./.tools/dotnet/dotnet.exe test FM27Access.Tests --filter FullyQualifiedName~MainThreadDispatcherTests --nologo` with the new regression on the original dispatcher. Exit 1, three passed, one failed. Expected zero pending, observed 128. See artifacts/stability-red.log.
- Cause — cancellation marked the ticket but could not unlink its queue entry.
- Change — MainThreadDispatcher uses a linked FIFO under the existing queue gate. Remove only the caller's pending node on timeout. Reject invalid wait budgets before queuing. Keep execution outside the lock and preserve running-ticket cancellation, shutdown rejection, inline invocation and frame budget.
- Regression — MainThreadDispatcherTests covers 128 timeouts, zero subsequent calls, valid command order and invalid budget. Five focused cases passed, then scripts/test.ps1 exited 0 with 1711 cases and seven script suites. Release scripts/build.ps1 with the Steam root exited 0, pinned inputs matched, zero warnings and errors.
- Review — dequeue and timeout compete under one gate. A removed node cannot be removed twice. Already executing actions retain the original cancellation behavior. Queue locking adds a small per-frame cost requiring measurement.
- Scope — offline verification only. Native game and NVDA checks pending. See [stress results](STRESS_RESULTS.md).
- Rollback — revert f9037e7 on the audit branch. Decision — local candidate, pending prolonged stress and native qualification. Next check delayed player panel ownership.

## A11Y-001 — Preserve focus after a stale role response

- Priority and component — P1, Companion FM.player.panelRefresh. Origin f9037e7, candidate 485026d.
- Impact — the old menu can replace current content, steal focus and prevent subsequent updates.
- Reproduction — in match-player-change.test.cjs commit a role, hold the panel response, then change screen with a reused card id or complete Escape. Deliver the old HTML. Both cases inserted the old role. Expected empty panel and no active dropdown. The controlled tests exercise actual app.js functions with synthetic DOM and fetch.
- Cause — the callback resolved a card by id after the original interaction ended.
- Change — verify player ownership, dropdown generation, screen identity and the original connected button before handling success or failure. Keep confirmed current role refresh and focus return.
- Evidence — `node --test tests/companion/match-player-change.test.cjs` exited 1 with 26 passing and two failing before correction, then 0 with 28 passing. The positive control checks the new role and card focus. See artifacts/stability-panel-red2.log and stability-panel-green.log.
- Verification — node syntax check, 153 Companion, 9 distribution, 1711 mod, seven script suites and 73 installer tests passed using baseline commands. Release build with pinned Steam inputs passed without warnings. Diff reviewed. No game or NVDA run. Native session ownership after a late server reply needs separate investigation.
- Rollback — revert 485026d on the audit branch. Decision — isolated candidate pending live checks. Next test overlapping opens and delayed failures.

## A11Y-002 — Recover a lost player panel reply

- P1, Companion, origin 485026d and candidate 8f9cce6. A confirmed role selection followed by a rejected panel request left the old controls and no uncertainty announcement.
- Reproduction — `node --test tests/companion/match-player-change.test.cjs` with the new lost-response case. Exit 1, 28 passed and one failed. The only announcement was “Role selected”. See artifacts/stability-lost-red.log.
- Cause — panelRefresh passed the card id to dropdown.failed after the commit cleared dd. Its owner comparison suppressed the failure.
- Fix — use the existing screen, card and generation guard. Announce the uncertainty, collapse stale panels, return focus only from inside the removed menu, close the original session once and resync. Preserve a newer interaction and never retry the selection.
- Regression — 30 focused tests passed including the stale failure case. Full JS 155, distribution 9, mod 1711 and seven script suites passed. Release build matched the Steam pin with zero warnings and errors. Browser fixture and 10,000 seeded responses passed. See [stress results](STRESS_RESULTS.md).
- Review — the native close is owner-scoped. An already superseded reply sends no close. Real gameplay, NVDA and native popup lifecycle remain unverified. Rollback with git revert 8f9cce6. Next examine deferred dispatch and server ownership.

## RACE-002 — Cancel obsolete popup dispatch

- P1, Companion requestText. Origin 8f9cce6, candidate de06e7e. A pending opening can outlive a screen change and send a POST for a recycled handle.
- Reproduce with `node --test tests/companion/match-player-change.test.cjs`. Hold the body read, request a player menu, abandon the interaction, then resolve the body with or without an updated token. One unwanted POST in each case. Exit 1, 31 passed and two failed. See artifacts/stability-defer-red.log.
- Cause — the deferred continuation unconditionally re-entered requestText. The downstream adoption check only guarded the response.
- Change — check the original screen identity and the pending opening before transport. A names-only refresh still dispatches once. Unrelated commands and already dispatched requests retain the original semantics.
- Evidence — 33 focused, 158 JS, 9 distribution, 1711 mod and seven script suites passed. Release build with pinned references passed without warnings and errors. Four browser scenarios and 10,000 controlled responses with seed 2706 passed.
- Review — a rejected stale opening cannot start a new popup. The guard does not authorize a different control. No game or NVDA run. Rollback with git revert de06e7e. Next investigate in-flight native request ownership separately.

## RACE-003 — Isolated ownership candidate

- P1 potential. Source 5d0427f, experimental 0316705 on codex/stability-player-ownership. A player menu POST can be delayed until the server holds another screen. The caller omitted its original token and the server closed the current popup without comparing that token.
- Reproduction — controlled request and role refresh on the original client. Three checks failed on missing screen parameter, 31 passed. See artifacts/stability-ownership-red.log. The existing IdRegistry tests prove that repeated keys retain ids. No real misdirected action observed.
- Candidate — pass the screen on /player/panel and check ServerHandles.ValidateScreen before closing the active session in DropdownSessionManager.OpenPanel. Preserve id-only callers and the existing names-only exception.
- Results — 34 focused tests, 159 JS, 9 distribution, 1711 mod and seven script suites passed. Release build zero warnings and errors. Four controlled Chromium cases and seed 2707 passed. The original failure checks were moved after response settlement so a failed assertion cannot leave a transport timer running.
- Decision — isolated pending native testing. Verify actual menu open, role selection, substitutions, delayed requests, focus and Escape with an authorized disposable match. The audit branch excludes this change. Rollback by returning to the audit branch.

## A11Y-003 — Resume deferred updates

- P1, Companion dropdown.load. Origin 5d0427f, candidate 2e8692c. An update during opening sets ddpend. The failed or cancelled opening leaves no active control to drain it, potentially leaving the screen stale.
- Reproduce with `node --test tests/companion/match-player-change.test.cjs`. Invoke actual core.refresh during the opening, then refuse, reject or press Escape before the reply. All three left ddpend true. Exit 1, 33 passed and three failed. See artifacts/stability-pending-red2.log.
- Fix — resume the deferred read on refusal or after the owned close completes, only if no newer menu or opening is active. The successful case keeps the refresh deferred during browsing.
- Verification — 37 focused, 162 JS, 9 distribution, 1711 mod, seven script suites and 73 installer cases passed. Release build matched the Steam pin with no warnings or errors. Four browser cases and 10,000 seeded responses passed. Game and NVDA pending. Rollback with git revert 2e8692c. Next investigate stale pending refresh state and keyboard cancellation.

## A11Y-004 — Preserve the requested full replace

- P1, core.refresh. Origin 2e8692c, candidate 46118d4. A morph can leave the focused reader's text stale where a fresh node is required.
- Reproduction — `node --test tests/companion/core-history.test.cjs`. Start an ordinary body read, queue a hard one, open a popup before the response, then resume. Expected replacement, observed morph. Exit 1 with 58 passing and one failing. See artifacts/stability-hard-red.log.
- Cause — discarding a body left the pending hard flag behind while clearing the pending marker. The first actual read ignored the hard flag.
- Change — preserve the hard requirement for a queued or interrupted full read, consume once when the next actual read begins, and clear stale pending metadata. Soft refreshes still morph. No changes to native commands.
- Verification — 61 focused cases, 165 JS, 9 distribution, 1711 mod and seven script suites passed. Release build zero warnings and errors. Chromium panel fixture and seeded 2709 run passed. The new regression checks the next ordinary read and the soft-only case. Native and NVDA checks pending.
- Rollback with git revert 46118d4. Next investigate speech and duplicate actions during an interrupted screen refresh.

## RACE-004 — Single tactical instruction commit

- P1, origin 46118d4, candidate 4f6444b. The loaded instruction select accepted repeated commits before the response and cleared the new dropdown on a late reply.
- Reproduce with `node --test tests/companion/team-instructions.test.cjs`. Original exit 1, two failed. Three requests instead of one. An old success cleared the new owner. See artifacts/stability-ti-red.log.
- Cause — committing tracked an id only for focusout. No in-flight key or reply ownership guard.
- Fix — use an object for the individual selection. Block competing key actions during that commit, reject stale callbacks, and invalidate pending loads and commits on screen change. Retain focusout handling and confirmed feedback.
- Verification — four focused, 169 JS, 9 distribution, 1711 mod and seven script suites passed. Release build clean. Four Chromium panel cases and seed 2710 passed. No native actions or NVDA. Rollback with git revert 4f6444b. Next inspect set-piece moves.

## RACE-005 — Wait for the confirmed set-piece move

- P1, origin 4f6444b, candidate 223571a. Repeated Enter sent two move commands and focus could jump to the destination before confirmation or after navigation.
- Reproduce with `node --test tests/companion/set-piece-move.test.cjs`. Exit 1, one passed and three failed. See artifacts/stability-sp-red.log. Hold the response, repeat Enter, deliver an unrelated refresh or navigate before the reply.
- Cause — FM.spmove stored the destination before confirmation, and its in-flight select was used only for blur handling.
- Fix — guard the commit and invalidate it on screen change. Only a confirmed reply produces a focus target, consumed by a later body on the same screen. Refusal restores the original option.
- Verification — four focused, 173 JS, 9 distribution, 1711 mod and seven script suites passed. Release build clean. Panel fixture and seed 2711 passed. Controlled transport only. Native set-piece handoff pending. Rollback with git revert 223571a. Next exercise both selectors with repeated input and delayed replies.

## A11Y-005 — Follow the next unread record

- P1, origin 223571a, candidate 19c5e57. After an unread message is removed, the replacement row can move or disappear during a later refresh. The user could land on a different message.
- Reproduce with `node --test tests/companion/message-return-focus.test.cjs`. Return from message 22 to unread 33. Reuse the DOM id for 44, remove focus, and move or remove 33. Both original cases wrongly focused 44. Exit 1, 35 passed and two failed. See artifacts/stability-unread-red.log.
- Cause — the fallback stored only a DOM id. The original-message path already used the actual native record.
- Fix — store the identity from the row that received focus. Preserve the existing first landing, next unread position, ambiguity protection and explicit user choice cancellation.
- Verification — 37 focused, 175 JS, 9 distribution, 1711 mod and seven script suites passed. Release build clean. Six tactics browser cases and seed 2712 passed. Native inbox and NVDA pending. Rollback with git revert 19c5e57. Next investigate message close and delayed replies.

## A11Y-006 — Speech acceptance and elapsed time

- P1, origin e63fa3b, candidate 221bb94. A repeat could be silently dropped even when the initial call failed.
- Reproduce with `./.tools/dotnet/dotnet.exe test FM27Access.Tests --filter FullyQualifiedName~FilterChainEndToEndTests --nologo`. Fail the first output and explicitly repeat at the same time. Expected two backend calls, observed one. A backward clock jump also dropped an expected call. Exit 1, nine passed and two failed. See artifacts/stability-speech-red.log.
- Cause — dedup history and diagnostics were written before output. The wall clock could move backward.
- Fix — use monotonic elapsed time and retain only successful output. Keep the 50 ms window, filtering, queued versus interrupt behavior and exception propagation. No automatic retry.
- Verification — 11 focused, 1713 mod, seven script suites, 175 JS and nine distribution cases passed. Release build clean. The regression checks 49 ms, 50 ms, a backward jump, failure, repeat and the observer. Real Prism and NVDA pending. Rollback with git revert 221bb94.

## STAB-001 — Keep the screen stream available on audio faults

- P1, origin e928484, candidate abadd64. A synchronous audio startup exception interrupted the remaining client startup, preventing screen updates.
- Reproduce with `node --test tests/companion/audio-startup.test.cjs` using the production startup block and a failing constructor. Exit 1, one passed and one failed. The exception occurred before the stream opened. See artifacts/stability-audio-red.log.
- Cause — FM.audio.init ran before EventSource without isolating device and routing construction.
- Fix — build the routing graph before publishing the context. Log errors, close a partial context and leave the screen stream available. Preserve all gain nodes, decoded buffer names and active gesture listeners.
- Verification — four focused, 179 JS, nine distribution, 1713 mod and seven script suites passed. Release build clean. Ten Chromium interaction cases passed. Simulated failure and routing only, real device and NVDA pending. Rollback with git revert abadd64. Next check reconnect and late audio buffers.

## RACE-006 — Reconnect after a missed stop

- P1, origin a986178, candidate 43ebcf1. A new stream defaults the two sustained channels to off. If the stop was missed, the old source remained active.
- Reproduction — `node --test tests/companion/audio-startup.test.cjs` with a controlled EventSource and simulated audio nodes. Deliver on for both channels and reconnect without off. Original exit 1, four passed, one failed. Two active sources instead of zero. See artifacts/stability-reconnect-red.log.
- Fix — reset the two channel states when the stream opens. The existing fresh on events can start the current cue once. Repeated on remains idempotent.
- Verification — five focused, 180 JS, nine distribution, 1713 mod and seven script suites passed. Release build and ten browser cases passed. Native audio and NVDA pending. Rollback with git revert 43ebcf1.

## RACE-007 — Late buffer readiness

- P1, origin 43ebcf1, candidate 930e7ff. An active cue could be silent until its next state change.
- Reproduction — hold decode promises, send on and off for air, on for contested and fast-forward, then resolve the buffers. Expected two sources, observed zero. Original exit 1, five passed and one failed. See artifacts/stability-buffer-red.log.
- Cause — a missing buffer ended the start attempt, with no way for the loader to restore a still-active state.
- Fix — track the latest sustained state in FM.loop and use the existing FM.ff.active. Start only the currently active channel when its buffer arrives. Never replay one-shots or ended cues.
- Verification — six focused, 181 JS, nine distribution, 1713 mod and seven script suites passed. Release build clean, ten browser cases passed. Audio routing simulated. Live timing and NVDA pending. Rollback with git revert 930e7ff. Next test audio state transitions with seeded input.

## STAB-002 — Recover after rejected audio resume

- P2, origin 251128d, candidate fbbf275. Multiple gestures and playback paths could open overlapping resume calls without reporting rejection.
- Reproduce with `node --test tests/companion/audio-startup.test.cjs`. Reject the first resume, send two gestures before it settles and then a later gesture. Exit 1, six passed, one failed. See artifacts/stability-resume-red.log.
- Cause — every playback path called resume directly without handling the asynchronous result.
- Fix — one in-flight resume, one logged failure per unsuccessful interval, and a later gesture can try again. Preserve the original playback trigger and all routing. No automatic retry.
- Verification — seven focused, 182 JS, nine distribution, 1713 mod, seven script suites and 73 installer cases passed. Release build clean. Ten browser cases and 20 guide languages passed. No real audio or NVDA. Rollback with git revert fbbf275.

## RACE-008 — Reject retired listener connections

- P1, origin f1175d2, candidate 3fce625. A late connection can survive a stop and enter a worker belonging to a retired session.
- Reproduce with `pwsh -NoProfile -File tests/stability/server-lifecycle.ps1`. The harness uses the production listener lifecycle with an ephemeral loopback port and a controlled trace barrier. A test handler replaces native dispatch. Before correction, Stop returned and a worker then started. Exit 1, see artifacts/stability-server-red.log.
- Cause — accept and client registration were separated by a window where Stop could drain the registry. The accept thread also used a mutable listener reference.
- Fix — bind each accept loop to the listener it started with. Under the existing client gate reject and close a connection if that listener retired. Preserve concurrent request handling.
- Verification — two runs passed stop and immediate restart, with zero late workers, zero registered clients, a closed connection and successful acceptance on the replacement listener. 1713 mod, seven script suites, 182 JS and nine distribution tests passed. Release build clean. No live reload or NVDA. Rollback with git revert 3fce625.

## BUG-001 — Reject malformed request controls

- P2, origin 3f993ba, candidate 52b7db9. Invalid target and header bytes could reach routing instead of returning a protocol error.
- Reproduction — `./.tools/dotnet/dotnet.exe test FM27Access.Tests --filter FullyQualifiedName~HttpRequestReaderTests --nologo`. Four malformed inputs reached the reader without rejection. Exit 1, 40 passing and four failing. See artifacts/stability-framing-red.log.
- Cause — an incomplete target control check and trimming all whitespace before validation.
- Fix — reject raw control characters before trimming optional spaces and tabs. Preserve encoded Unicode, ordinary horizontal whitespace, body limits and framing.
- Verification — 44 focused, 1718 mod, seven script suites, 182 JS and nine distribution cases passed. Release build clean. Seeded 10,000-frame stress passed. No live game or NVDA. Rollback with git revert 52b7db9.

## RACE-009 — Shared close for messages

- P1, origin a39f276, candidate aefc68c. Repeated Escape can issue multiple closes, and a late refusal can erase another inbox's search return.
- Reproduce with `node --test tests/companion/message-return-focus.test.cjs`. Hold the close response, issue three Escape events, then exercise a delayed refusal after navigation. Exit 1, 37 passed and two failed. See artifacts/stability-close-red.log.
- Cause — Escape bypassed the button guard and the response took ownership of the current search unconditionally.
- Fix — share the close request across button and keyboard. Ignore key repeats, release the pending request on settlement and scope refusal feedback to the original screen. Keep the authoritative refresh.
- Verification — 40 focused, 185 JS, nine distribution, 1718 mod and seven script suites passed. Release build clean, ten browser fixtures passed. The extra regression combines button and Escape. Real inbox and NVDA pending. Rollback with git revert aefc68c.

## RACE-010 — One search cancellation

- P1, origin f58a897, candidate a1a1d92. A close can be sent twice while the first reply is pending or lost, even after a screen change.
- Reproduction — `node --test tests/companion/match-player-change.test.cjs`. Repeat cancellation, reject the close response, or change screens before rejection. Two requests in each case. Exit 1, 37 passed and three failed. See artifacts/stability-search-red.log.
- Cause — each cancellation queued another job and failed closes entered a recovery path that sent another close.
- Fix — share the same pending cancellation for the current input and use the common failure handler to resync after releasing ownership. Do not send a second close after an uncertain response. Preserve distinct searches and the separate selection recovery.
- Verification — 40 focused, 188 JS, nine distribution, 1718 mod and seven script suites passed. Release build clean, ten browser cases passed. Real combobox and NVDA pending. Rollback with git revert a1a1d92.

## RACE-011 — Discard obsolete refresh retries

- P1, origin 59c7059, candidate 86e7860. A failed full refresh could replace a newer screen after the user's recovery, risking lost reading position.
- Reproduction — `node --test tests/companion/core-history.test.cjs`. Fail a hard refresh, complete a newer read before the old timer, advance the clock to 1500 ms. Three reads instead of two. See artifacts/stability-retry-red.log.
- Cause — the scheduled retry did not verify its fetch sequence.
- Fix — check the original sequence at the timer boundary and retain the required full replace for the next actual read. Preserve the existing three retries on persistent failure.
- Verification — 63 focused, 190 JS, nine distribution, 1718 mod, seven script suites and 73 installer tests passed. Release build clean. Ten browser tests and 20 guide editions passed. No native game or NVDA. Rollback with git revert 86e7860.

## RACE-012 — Wait for a confirmed history position

- P1, origin 9240ba1, candidate 20fef8a. A failed read left the previous index eligible for a new navigation command.
- Reproduce with `node --test tests/companion/core-history.test.cjs`. Start with index 8, fail the body, request Back. The original client sent once before a new observation. Expected zero. See artifacts/stability-history-red.log.
- Cause — the failure handler released refreshing but kept historyReady true.
- Fix — invalidate history readiness on failure, keeping the cursor memory. Existing wait and deadline logic accepts the next confirmed position. The regression confirms one dispatch from index 4.
- Verification — 64 focused, 191 JS, nine distribution, 1718 mod and seven script suites passed. Release build clean. Eleven controlled browser cases passed. Native game and NVDA pending. Rollback with git revert 20fef8a.

## RACE-013 — Context menu opening ownership

- P1, origin 323e299, candidate 54d46ea. Repeated gestures could issue duplicate open requests and an older response replaced the current menu stash.
- Reproduce with `node --test tests/companion/context-menu-focus.test.cjs`. Hold the open reply, repeat or change screen. Two requests instead of one, wrong stash owner. Exit 1, two passed and two failed. See artifacts/stability-context-red.log.
- Cause — no pending open owner and unconditional adoption of the originating HTML.
- Fix — one opening per originating screen and a response guard. Keep SSE-delivered focus and stash intact. Existing queued Back semantics remain.
- Verification — five focused, 194 JS, nine distribution, 1718 mod and seven script suites passed. Release build clean. Eleven browser cases passed. No game or NVDA. Rollback with git revert 54d46ea.

## RACE-014 — Bound standalone message polling

- P1, origin 54d46ea, candidate 721d552. Overlapping polls could consume the retry budget, refresh the wrong screen or focus another message.
- Reproduce with `node --test tests/companion/message-return-focus.test.cjs`. Interleave two refreshes and a reply, then try a changed screen and an old reply after a second open. Three timers instead of one, wrong focus and obsolete poll. Exit 1, 40 passed and three failed. See artifacts/stability-pane-red.log.
- Cause — the reading pane scheduled every poll independently and shared the same intent across screens.
- Fix — retain one timer for the last request, scope callbacks to its owner, cancel timers and release old text on completion and screen change. Preserve the 120 ms cadence and existing attempt cap.
- Verification — 43 focused, 197 JS, nine distribution, 1718 mod and seven script suites passed. Release build clean. Eleven browser cases passed. No game or NVDA. Rollback with git revert 721d552.

## A11Y-007 — Preserve double-tap detail

- P1, origin 8603c9b, candidate 270472b. A delayed first tap could interrupt the latest, more detailed readout.
- Reproduce with `node tests/stability/companion-browser.cjs`. Press Alt+1 twice, deliver the detail first, then the previous summary. The first run sent both speech requests in the wrong order. Expected only the detailed request after the first tap became obsolete.
- Cause — response processing ignored the relationship between the two taps and the originating screen.
- Fix — track the pair and suppress only the stale first readout after its own detail arrives. Keep both requests when delivered in order and preserve separate playback commands. Reject stale menu tokens from other screens.
- Verification — seven focused, 198 JS, nine distribution, 1718 mod and seven script suites passed. Release build clean. Full client, search, player and tactics Chromium fixtures passed. No actual match or NVDA. Rollback with git revert 270472b.

## A11Y-008 — Scope Alt+I responses to the current request

- P1, origin 96244d2, candidate c0e7b8c. The previous description request could fail after a newer successful response and interrupt its speech.
- Reproduce with `node tests/stability/companion-browser.cjs`. Press Alt+I twice, send the second description, then reject the first. An extra error announcement was sent. Exit 1.
- Cause — focus and screen checks alone did not distinguish requests for the same control.
- Fix — require the current description generation, screen and focused element before speaking. Preserve diagnostic logging, explicit repeats and the existing speech failure alert.
- Verification — full client fixture passed including an actual rejected speech request, focus preservation and removal of the alert on recovery. 198 JS, nine distribution, 1718 mod, seven script suites and 73 installer cases passed. Release build clean. All 20 guide editions passed. No native or NVDA run. Rollback with git revert c0e7b8c.

## A11Y-009 — Keep live revisions within one screen

- P1, origin b1c75f0, candidate a822972. Reused identifiers could carry the previous selection or an unavailable command into another screen.
- Reproduce with `node --test tests/companion/checkbox-activation.test.cjs` and `node tests/stability/companion-browser.cjs`. Switch owners with the same IDs and outgoing revision 12, incoming 11. Nine passed and two failed before the change. Chromium also observed a checked row instead of an unchecked one.
- Cause — revision comparison ignored the native owner. Guard both handlers in app.js with screenIdentity and pass the incoming token through both rendering paths. Preserve same-owner optimistic changes and revisions across name-only updates.
- Verification — 11 focused, 200 JS, nine distribution, 1718 mod and seven script suites passed. Release clean. Controlled Chromium passed both rendering paths. No native play, NVDA or timing claim. Rollback with git revert a822972.

## A11Y-010 — Sound settings during delayed writes

- P1, origin 077a6ef, candidate e931ed2. Run `node tests/stability/companion-browser.cjs` with controlled fetch. Press Left on Master and Space on Pressure. Hold the first write, deliver an older body and load the earlier settings. Before correction the slider reverted from 95 to 100 and the switch reverted to off. A failed write followed by closing and reopening also lost the switch state.
- Cause — the client protected only edits begun after load, and the renderer applied old server values to edited controls. Restore the edited controls after both rendering paths, including freshly inserted nodes. Respect local changes during audio startup. Preserve unedited groups, save ordering, live gain and failure feedback.
- Verification — the first candidate failed four core-only tests when the sound module was absent. Added a module guard. Seven focused, 200 JS, nine distribution, 1718 mod and seven script suites then passed. Release clean. Chromium passed the stale read, both refresh modes, failure notice, reopening and exactly two writes. Native match audio and NVDA pending. Rollback with git revert e931ed2.

## RACE-015 — Suppress repeated quick-save dispatch

- P1, origin 2bdcc8a, candidate 411b18e. Run `node tests/stability/companion-browser.cjs` with the in-memory transport. Hold Alt and send three successive S keydowns without releasing. Three POSTs before correction, expected one. Exit 1. The client previously submitted every matching keydown.
- In app.js, suppress auto-repeat and overlapping requests for this chord only. Release the guard after settlement. Preserve the native availability gate and failure feedback. An uncertain result never triggers a replay.
- Verification — Chromium passed one request for the held chord and no additional request during the pending operation. A new press after a reply worked. A lost reply prompted recovery and a subsequent explicit press worked. The sixth cumulative gate passed. No real saves, native writes or NVDA. Rollback with git revert 411b18e.

## A11Y-011 — Recover the keyboard after an empty Navigator search

- P1, origin 6358b12, candidate e192456. Run `node tests/stability/companion-browser.cjs` on the two-entry Squad and Inbox tree. The initial probe with x matched Inbox. Typing z produced zero results and focus on the document body. Expected the query field.
- Cause — applyTreeQuery only focused a replacement tree item. Focus the search box when no destination remains. Keep the first surviving match and Escape behavior.
- Verification — Chromium passed the empty result announcement, Escape, Down and matching query cases. 200 JS, nine distribution, 1718 mod and seven script suites passed. Release clean. Native menus and NVDA pending. Rollback with git revert e192456.

## A11Y-012 — Scope delayed search counts

- P1, origin d165ebd, candidate ebaa67a. Run `node tests/stability/companion-browser.cjs` and switch to Inbox before the Navigator's 400 ms timer expires. The count of speech requests increased from eight to nine. Expected no increase.
- The delayed callback lacked ownership checks. Require the same screen identity, arrival revision and a current search field. Preserve debounce, cancellation and the current query's announcement.
- Verification — the same fixture confirmed both the current announcement and suppression after departure. 200 JS, nine distribution, 1718 mod and seven script suites passed. Release clean. No native speech or NVDA run. Rollback with git revert ebaa67a.

## RACE-016 — Serialize Navigator destination requests

- P1, origin 29d84bb, candidate 8b5197c. Run `node tests/stability/companion-browser.cjs`. Hold Enter on a tree item, then press it again before the reply. Three requests reached the fixture instead of one. The same action was available from the search box.
- Cause — both paths submitted on every keydown. Ignore keyboard repeats and guard goEl until the request settles. Keep selection by the current destination address, refusal speech and recovery.
- Verification — Chromium passed both entry points, a refused destination, a successful new request, and a lost reply with no replay. Seventh cumulative gate passed. Native navigation and NVDA pending. Rollback with git revert 8b5197c.

## BUG-002 — Classify idle sockets independently of language

- P2, origin 0ad25f9, candidate 08d6722. Run `pwsh -NoProfile -File tests/stability/loopback.ps1 -Seed 2724 -Rounds 2`. Connect without sending bytes. After 2017 ms the Portuguese timeout was logged as a request failure. Expected an idle close. The red run exited 1.
- Cause — English message matching. Use the socket error code and the reader's per-request progress in AccessibilityServer and HttpRequestReader. Keep incomplete commands, response write failures and timeouts after partial input distinct.
- Verification — identical seed passed with idle and stalled reads classified separately. Seed 2725 passed 5376 unique echo requests, zero duplicates and zero retained clients, plus partial headers, body, shutdown and restart. Seed 2726 passed 50,000 frames. 1719 mod, seven script suites, 200 JS, nine distribution and listener lifecycle passed. Release clean. No gameplay or NVDA. Rollback with git revert 08d6722.

## RACE-017 — Preserve follow-up when a response is lost

- P1, origin 2ae02d7, candidate 8741a81. Run `pwsh -NoProfile -File tests/stability/settle.ps1`. The fixture runs the production route handler, response writer and settle arm with a synthetic action. The first fixture build required explicit default route fields. After that correction a failed response write left two completed actions and only one arm. Expected two.
- Cause — a write exception skipped the post-action notification. Arm in finally after the handler returns. Preserve the pre-action baseline, original success ordering, propagated write failure and no retry. Read-only routes remain unaffected.
- Verification — five scenarios passed with header and body failures, normal success and two read-only requests. 1719 mod, seven script suites, 200 JS, nine distribution, listener lifecycle, Chromium client and 1280 loopback requests passed. Release clean. No live game or NVDA. Rollback with git revert 8741a81.

## A11Y-013 — Preserve initial audio levels until ready

- P1, origin af7dc7b, candidate 5c6b633. Run `node --test tests/companion/audio-startup.test.cjs`. Send wing and pressure values before decoding completes, then finish decoding without another event. The first run started zero of five sources. A delayed settings read showed the same symptom. An intermediate candidate started all five after the previous stream had ended.
- Cause — the client discarded current levels during initialization, while the server sends only changes. Hold one pending reading per bed and consume it when settings and buffers are ready. Clear on explicit disable and stream replacement. Preserve silence by default, the existing pressure thresholds and common stem start.
- Verification — 12 focused checks passed including both loading orders, disabled settings, reconnect, no duplicate sources and synchronized starts. Eighth cumulative gate passed. Synthetic audio graph only. No live game or NVDA. Rollback with git revert 5c6b633.

## RACE-018 — Guard an older visit to a reused screen

- P1, origin 28530ad, candidate a58aab5. Run `node tests/stability/navigation-browser.cjs 2731 32`. At iteration 23, read Page9, observe Report2 then Page9, and deliver the previous Page9 body. The superseded response changed the DOM before recovery. Expected no intermediate change.
- Cause — the current token matched the earlier visit. When an arrival overtakes the read, also check the complete body's observation time against the most recent screen event. Keep provisional reads, hard refreshes, name updates and newer responses intact.
- Verification — same seed passed. Seed 2733 passed 10,000 transitions. 64 focused, 205 JS, nine distribution, 1719 mod, seven script suites and the full Companion fixture passed. Release clean. No native gameplay or NVDA. Rollback with git revert a58aab5.

## A11Y-014 — Respect focus during player menu recovery

- P1, origin f3b6e5b, candidate 85387a8. Run `node tests/stability/player-panel-browser.cjs`. Commit a role and focus Next before the menu returns. The successful response moved focus to the card. With a refusal and focus inside the menu the document body took focus instead.
- Cause — unconditional focus on success and incomplete cleanup on refusal. Restore the card only when focus was inside the retiring menu. Collapse and refresh after a refusal. Keep the native text, single role submission and separate lost-response recovery.
- Verification — six Chromium cases and axe passed, including a confirmed menu after a user focus change and a refused menu. Seed 2734 passed 10,000 responses including 1686 moved-focus cases. 40 focused, 205 JS, nine distribution, 1719 mod and seven script suites passed. Release clean. No native play or NVDA. Rollback with git revert 85387a8.

## RACE-019 — Retire outdated menu close callbacks

- P1, origin e766c4f, candidate 30ac428. Run `node --test tests/companion/match-player-change.test.cjs`. Start a collapse, cancellation or card switch and deliver the reply after navigation to a screen reusing the card ID. The three callbacks erased the new menu. A fourth case restored focus after the user had moved on. Forty passed and four failed.
- Cause — asynchronous close callbacks lacked the current interaction guard. Use the dropdown generation, screen identity and active session. Advance the generation on departure and return focus only from the removed panel. Preserve native URLs, close ordering and the current owner's deferred refresh.
- Verification — 45 focused tests passed including a newer menu on the same screen. Chromium confirmed a delayed close left the replacement menu and focus intact. Ninth cumulative gate passed. Native session arbitration and manual NVDA remain pending. Rollback with git revert 30ac428.

## RACE-020 — Preserve the original history handoff

- P1, origin 990623b, candidate cf55d72. Run `node tests/stability/companion-browser.cjs`. Hold Alt and repeat the left bracket keydown twice. The fixture received three Back requests. Expected one.
- Cause — the global listener cleared the pending handoff before handling keyboard repeats. Consume repeated history chords and history button keydowns before that reset. Keep new presses, ordinary keys and native direction handling.
- Verification — Chromium passed the held chord, a new Forward press, the native history button and the dialog Back button. Seed 2739 passed 2000 navigation transitions. 64 focused, 210 JS, nine distribution, 1719 mod and seven script suites passed. Release clean. Native history and NVDA pending. Rollback with git revert cf55d72.

## RACE-021 — Prevent repeated navigation from a held shortcut

- P1, origin 7a057c4, candidate 3be57ba. Run `node tests/stability/companion-browser.cjs`. Send three keydowns before release for Alt+H, Alt+C and Ctrl+1 separately. Each produced three requests instead of one.
- Cause — keyboard repeats reached the regular handlers. Extend the early check to those shortcuts and the existing bookmark slot mapping. Preserve navigation on separate presses and leave all server commands unchanged.
- Verification — Chromium recorded one request per held shortcut. Seed 2740 passed 1000 transitions. Seven focused, 210 JS, nine distribution, 1719 mod and seven script suites passed. Release clean. No real vacation, bookmark or game action. Rollback with git revert 3be57ba.

## RACE-022 — Retire a pending calendar opening

- P1, origin ff8e5d9, candidate cb5a02f. Run `node --test tests/companion/match-player-change.test.cjs`. Open a calendar over a menu, hold the close response, then navigate or open another calendar. The late response opened the old picker in both cases. Forty-five passed and two failed.
- Cause — the callback reused a field identifier after its owning interaction ended. Reuse the guarded close and retain the separate regular and searchable close routes. A new calendar takes ownership before its first read.
- Verification — 49 focused tests passed including both normal close routes and the two stale cases. Tenth cumulative gate passed. No native calendar or NVDA run. Rollback with git revert cb5a02f.

## A11Y-015 — Respect a later focus choice during calendar loading

- P1, origin 88c67ab, candidate fdec5bd. Build Release and run `node tests/stability/calendar-browser.cjs`. The fixture first needed an explicit Chromium context for axe. From February 29, 2028, move right and focus Next before March arrives. The original client moved focus to March 1.
- Cause — every successful month callback assigned focus unconditionally. Check ownership before replacing the grid. Preserve the current control after a late opening, month change or refusal. Keep the normal day, month and Escape handoffs.
- Verification — the real CalendarGrid renderer and browser fixture passed leap-day labels, disabled-day refusal, month boundaries in both directions, delayed answers, Escape and axe. 49 focused, 214 JS, nine distribution, 1719 mod and seven script suites passed. Release clean. No native calendar or NVDA. Rollback with git revert fdec5bd.

## RACE-023 — Separate opening and committing a choice

- P1, origin af43818, candidate 5ce6ab2. Run `node tests/stability/tactics-browser.cjs` and `node tests/stability/companion-browser.cjs`. Hold Enter to open an instruction or dropdown and emit a repeated keydown after the options appear. Both paths submitted one unwanted command instead of zero.
- Cause — the loaded list treated the repeat as confirmation. Ignore repeated Enter only for the commit. Keep the ordinary opening, arrow browsing, Escape and a fresh Enter.
- Verification — both fixtures passed, including a fresh selection and a single request. Calendar browser passed. 53 focused, 214 JS, nine distribution, 1719 mod and seven script suites passed. Release clean. No native play or NVDA. Rollback with git revert 5ce6ab2.

## A11Y-016 — Resume deferred updates after cancelling a tactical choice

- P1, origin 992e206, candidate e8f374f. Run `node tests/stability/tactics-browser.cjs`. Open an instruction, queue a structure update, then press Escape. The session cleared but the pending flag remained true with zero reads. Expected one read.
- Cause — restore cleared the owner without releasing its deferred work. Drain once after the replacement and its focusout guard finish, only for the owning select. Preserve a later focus choice and avoid an extra read on a commit.
- Verification — Chromium passed Escape and focus loss with exactly one refresh each, plus all six previous action cases and axe. Eleventh cumulative gate passed. Native play and NVDA pending. Rollback with git revert e8f374f.

## A11Y-017 — Refresh the confirmed instruction and preserve later focus

- P1, origin 3672330, candidate 4f0c3cc. Run `node tests/stability/companion-browser.cjs` and `node tests/stability/tactics-browser.cjs`. Select Press, return a body with only Press, and inspect the options. The two long descriptions remained. Moving to Next before the reply restored the old field, and moving before the body arrived left focus on the document.
- Cause — active edit protection preserved a closed native select. The reply restored focus unconditionally and a global blur flag targeted whichever field was active at refresh. Update the closed instruction from the game, restore only the owning focus, and retain the intended control ID for the shared browse-mode exit.
- Verification — Chromium passed the short value, ordinary browse-mode return, moved focus before the response and before the body, refusal and search checks. Seed 2749 passed 2000 transitions. 117 focused, 214 JS, nine distribution, 1719 mod and seven script suites passed. Release clean. Native and NVDA pending. Rollback with git revert 4f0c3cc.

## RACE-024 — Separate filtering from confirming a search result

- P1, origin edbe3f3, candidate dadc603. Run `node tests/stability/search-browser.cjs`. Hold Enter while loading Lisbon results, return the list and press the held key again. The seventh request selected the highlighted result. Expected six requests until a fresh press.
- Cause — the search handler accepted an auto-repeat as a new choice. Skip that repeat and keep normal highlight movement and explicit confirmation.
- Verification — Chromium preserved the highlighted result until a fresh press selected Lisboa once. The full client passed. 49 focused, 214 JS, nine distribution, 1719 mod and seven script suites passed. Release clean. No native play or NVDA. Rollback with git revert dadc603.

## RACE-025 — Keep failed search recovery within its interaction

- P1, origin bfe93bc, candidate a992be8. Run `node tests/stability/search-browser.cjs`. Reject the Port filter after typing Rio. The older failure added one announcement and one refresh. Reject the Braga filter after moving focus away. Two close requests were sent.
- Cause — the generic failure handler only checked screen identity, and recovery competed with an already queued close. Allow a stale search to decline generic feedback while retaining logging and required cleanup. Reuse the queued close for the same field and owner.
- Verification — Chromium passed the stale error, focus loss, switching from city to country and a lost current selection. Current uncertainty feedback and a fresh read remained available, with no replay. Twelfth cumulative gate passed. No game or manual NVDA. Rollback with git revert a992be8.

## RACE-026 — Guard tab activation until the confirmed body

- P1, origin e67db8f, candidate 450cf14. Build Release and run `node tests/stability/tabs-browser.cjs`. The fixture uses production TabBarHtml, which matches FM26 4d38a025 after the namespace rename. Hold Enter and press again while the tab is pending. Three activation requests arrived instead of one.
- Cause — the ordinary button guard excluded all role-bearing buttons. Include the existing role=tab activation path. Retain disabled tabs, arrow browsing, the original Tab sequence and actions on other controls.
- Verification — Chromium passed the held key, repeated presses before and after the reply, a fresh Space press on another tab, changed focus, selection and axe. 71 focused, 214 JS, nine distribution, 1719 mod and seven script suites passed. Release clean. No native play or NVDA. Rollback with git revert 450cf14.

## RACE-027 — Guard context menu actions

- P1, origin c0b2aa3, candidate 12d7563. Run `node tests/stability/companion-browser.cjs`. Open a menu with an unavailable option and a checked Compare action. Hold Enter on Compare, release and press again while waiting. Three requests were sent instead of one.
- Cause — the button guard excluded menu actions. Include menu items and checked menu items with native activation. Keep the independent folder and Back queue, unavailable-item reading and Escape behavior.
- Verification — Chromium passed a single activation, movement through the unavailable item, preserved focus and Escape. The tab fixture also passed. 69 focused, 214 JS, nine distribution, 1719 mod and seven script suites passed. Release clean. Native play and NVDA pending. Rollback with git revert 12d7563.

## RACE-028 — Cancel stale Unread follow-up

- P1, origin e107eac, candidate d27a42e. Run `node --test tests/companion/message-return-focus.test.cjs` with the selected Unread button. Leave before its reply, leave during the 400 ms timer or open another message first. The original code triggered a hard refresh and a row return in all three cases. The fixture was corrected to settle the initial open before testing the next visit. Rechecking the original code confirmed all three failures.
- Cause — the reply and timer lacked an owner check. Verify the originating screen, event revision and absence of a newer message before feedback, deferred refresh or failure recovery. Preserve the inherited filter action and the same-inbox return.
- Verification — 47 focused tests passed. `node tests/stability/inbox-browser.cjs` passed three modal opens, two closes, two Unread actions, the exact row after ID reuse and three axe checks. The thirteenth cumulative gate passed. No native play or NVDA. Rollback with git revert d27a42e.

## A11Y-018 — Keep reading pane focus with the current page

- P1, origin d523fd5, candidate 7a8a308. Run `node --test tests/companion/message-return-focus.test.cjs`. Open an email, move focus to another action, then deliver the changed body. The body took focus. Reuse the old email ID on another surface and press Alt+Left. The old ID won over the current list. Forty-seven passed and two failed.
- Cause — the button memory lacked its owner and the read ignored a later focus choice. Retain the originating screen and apply body focus only when the original intent still owns it. Keep the existing list fallback.
- Verification — 49 focused, 220 JS, nine distribution, 1719 mod and seven script suites passed. The inbox and full client fixtures verified keyboard focus and the current list fallback. Release clean. No native play or NVDA. Rollback with git revert 7a8a308.

## RACE-029 — Bind queued shortcut keys to the originating field

- P1, origin 7319b67, candidate ca142af. Run `node tests/stability/companion-browser.cjs`. Hold Control, queue K, change screens with the same field ID and release the first response. The old K arrived as a new-screen request. Expected only the original Control request.
- Cause — the queue evaluated the current token at dispatch. Check original screen, arrival revision, DOM field, label and availability before dispatch, and scope response effects. Preserve modifier ordering, Escape and the rendered native capture value.
- Verification — Chromium rejected the stale key and preserved a new Control+J sequence and Escape. The first positive fixture waited for only one of two body reads and timed out. It now supplies both responses. Seven focused, 220 JS, nine distribution, 1719 mod and seven script suites passed. Release clean. No actual binding changes, gameplay or NVDA. Rollback with git revert ca142af.

## RACE-030 — Scope unfinished edits to the current screen

- P1, origin 1d85adb, candidate f5d2244. Run `node tests/stability/companion-browser.cjs`. Type São Paulo on the first form, refresh it, then switch to a second form with the same input ID. The new Club field displayed São Paulo instead of Porto.
- Cause — active-value preservation excluded cross-screen edits only for passwords. Apply the same owner check to all protected edits. Keep the existing same-screen behavior.
- Verification — the draft survived the first refresh. The second form displayed Porto and submitted Porto FC once with the new token. A third form with the same native value discarded the obsolete draft without sending an action. Gate 14 passed. Native play and manual NVDA pending. Rollback with git revert f5d2244.

## A11Y-019 — Keep edit confirmations on their own screen

- P1, origin 6830092, candidate 64d2754. Run `node tests/stability/companion-browser.cjs`. Submit a text change with Tab, navigate and deliver the first response after the next form. The client sent /speak with the old club and started /body again. Expected no additional requests.
- Cause — the shared confirmation used the current screen at reply time. Check the initiating screen identity before speech or refresh. Preserve results across name revisions.
- Verification — controlled Chromium passed for a delayed text reply, a slider confirmation after a name update and a late stepper reply. The fixture first needed an explicit evaluation argument, encoded token headers and the production slider query order. Seven focused, 220 JS, nine distribution, 1719 mod and seven script suites passed. Release clean. Native speech and NVDA pending. Rollback with git revert 64d2754.

## A11Y-020 — Recover dialog focus after a background update

- P1, origin 06205a8, candidate 68413e8. Run `node tests/stability/companion-browser.cjs`. Tab to Save in the editor and deliver a neutral body with Done instead. The focused ID was empty. Expected focus on the editor heading and Tab to Done.
- Cause — the dialog hook tracked only arrivals and returns. Record whether focus was inside the dialog before the patch. Restore the title when the body takes focus and no return is pending.
- Verification — the controlled browser passed removal, disabled control, surviving focus and intentionally unfocused refresh. A nested confirmation through a loading screen returned first to Save and then to Edit. Sixty-four focused, 220 JS, nine distribution, 1719 mod and seven script suites passed. Release clean. Native play and manual NVDA pending. Rollback with git revert 68413e8.

## RACE-031 — Keep ordinary button and radio feedback on the originating screen

- P1, origin be572da, candidate af20d32. Run `node tests/stability/companion-browser.cjs`. Activate a button and a radio, change screens and activate the new button before both original errors arrive. Observed two old speech requests and a new body read. Expected no old feedback or disturbance to the new action.
- Cause — the response handlers used current global action state. Capture the dispatch owner, finish original button and checkbox bookkeeping, and skip obsolete feedback and focus changes. Retain menu and message close resynchronization.
- Verification — the new button remained focused and sent once. A current radio error spoke once and restored its unchecked state. The browser also verified hard modal replacement, an error reply and both directions of Tab in a dialog with no enabled controls. The initial zero-stop expectation was corrected to the dialog itself. 113 focused cases and gate 15 passed. Native and manual NVDA pending. Rollback with git revert af20d32.

## A11Y-021 — Order pager feedback without dropping deliberate page turns

- P1, origin 801f153, candidate 20ef4fd. Run `node tests/stability/pager-browser.cjs` with the Release Navigation DLL. Use actual TablePagerHtml buttons and controlled responses. Press Next twice and deliver the second reply before the first. The first reply issued /speak for page 2 after the page 3 body. Expect a current read without obsolete speech.
- Cause — the pager spoke every reply without checking the original owner or newer completed turns. Track outstanding requests per screen and button pair. Keep both deliberate steps and reread the actual page on same-screen uncertainty. Never replay a command.
- Verification — Chromium passed reversed and ordered replies, both edge directions, a lost earlier response, a different screen, empty outstanding set and axe. The fixture needed a separate browser context for axe and the correct order for the recovery read and diagnostic. Sixty-four focused, 220 JS, nine distribution, 1719 mod and seven script suites passed. Release clean. Native page ordering and manual NVDA pending. Rollback with git revert 20ef4fd.

## A11Y-022 — Connect both pagers to the table they control

- P1, origin be419f4, candidate 624cc1c. Run `node tests/stability/pager-browser.cjs` using the Release Navigation DLL. Press Next and deliver a single-page table with no pager. The browser focused the document body. Expected the remaining table.
- Cause — FM.tablepager.go accepted a third argument for the table but TablePagerHtml passed only the button pair. Use the renderer's shared ID registry for the exact table on both pages. The first schedule group owns the shared anchor. Keep the four-argument builder for existing callers.
- Verification — six pager cases, 1720 mod, seven script suites, 220 JS and nine distribution checks passed. Chromium returned to the table from both pagers even with a separate summary table before it. Axe passed. Release clean. The renderer compiled against local interop. Actual streamed tables and manual NVDA pending. Rollback with git revert 624cc1c.

## RACE-032 — Protect pending checkbox changes against live snapshots

- P1, origin c77a30a, candidate 56c4041. Run `node tests/stability/companion-browser.cjs`. Press Space on a checkbox, then deliver the previous unchecked state at revision 11 before the activation reply. The checked state became false before the native result.
- Cause — the values event bypassed the guard used by body refreshes. Reuse that guard for checkboxes during pending commands and pre-reply reads. Let the fresh body reconcile the selection.
- Verification — Chromium retained a single press and the second of two rapid presses, then accepted a later native update and a current refusal without losing keyboard focus. Gate 16 passed. Native squad selection and manual NVDA pending. Rollback with git revert 56c4041.

## A11Y-023 — Preserve the latest native value during option browsing

- P1, origin b352bf9, candidate 8d9de99. Run `node tests/stability/companion-browser.cjs`. Open a dropdown. Deliver a newer native value while browsing, then Escape. The old caption returned. The value stream sends changes only.
- Cause — syncValue discarded the event along with the option-list update. Update the active root's cancellation value and revision only. Preserve its browsed selection and reject older revisions.
- Verification — Chromium retained both options and focus, ignored revision 49 after revision 50 and restored the new caption on Escape. A subsequent commit still worked. Forty-nine focused, 220 JS, nine distribution, 1720 mod and seven script suites passed. Player and search browser cases passed. Release clean. Native options and manual NVDA pending. Rollback with git revert 8d9de99.

## RACE-033 — Bind level changes to the current dropdown session

- P1, origin f08ba30, candidate 36c911e. Run `node tests/stability/dropdown-browser.cjs` with the Release Navigation DLL. Use actual DropdownHtml options, press End and Enter twice before the first reply. Two /dropdown/more requests were recorded. Expected one.
- Cause — continuation, expand and collapse lacked an outstanding request guard. Bind them to the active generation and attached select. Release the request on completion or cancellation. Keep Escape available.
- Verification — controlled Chromium sent one request per pending operation, retained all four options and restored parent focus. A response after Escape and same-ID reopen was ignored. Lost expansion remained cancellable without replay. Forty-nine focused, 220 JS, nine distribution, 1720 mod and seven script suites passed. Full client, player and search checks passed. Release clean. Native popup lifecycle and manual NVDA pending. Rollback with git revert 36c911e.

## A11Y-024 — Recover from an unavailable dropdown session

- P1, origin a6bdd22, candidate 02fa7c0. Run `node tests/stability/dropdown-browser.cjs`. Expand, press Left and return the actual missing-session message. The original code removed the child without feedback or a fresh read.
- Cause — back ignored the collapse response. Require the server confirmation before using the parent. Otherwise announce the error and use the existing uncertain-session close and full read.
- Verification — Chromium issued one error announcement, one owner close and a fresh read. Focus returned to the updated root with Europe displayed and no active session. The normal collapse still passed. Gate 17 passed after correction of the loopback fixture. Native dropdowns and manual NVDA pending. Rollback with git revert 02fa7c0.

## TEST-001 — Recognize both terminal outcomes for the interrupted request

- Origin a6bdd22, candidate 4b16343. Seed 2775 failed in gate 17. The unchanged Debug fixture passed. Holding the disposable worker before its first read reproduced 10054 at the pending read after Stop. The first diagnostic kept the worker paused after restart and timed out. Releasing the pause before restart confirmed the reset and successful recovery.
- Accept ConnectionReset only on that deliberately stopped connection. Preserve the other EOF checks, listener join, uniqueness and client count assertions. Both the forced reset and normal fixture returned exit 0 with 3328 distinct requests, zero duplicates and no live clients. No production change. Rollback with git revert 4b16343.

## A11Y-025 — Maintain the selected report order on value updates

- P1, origin a3e0103, candidate 4b7721e. Run `node tests/stability/companion-browser.cjs`. Sort a report by Stat, then change Pace from 11 to 13 through a value event. Passing 12 stayed first under a descending header.
- Cause — only the button sorted rows. Apply the selected direction once per affected report after each update batch. Move only rows out of place. Preserve the full-body reset.
- Verification — Chromium passed ascending and descending changes, associated monthly change text, retained keyboard focus and reset on refresh. 220 JS, nine distribution, 1720 mod, seven script suites and the pager fixture passed. Release clean. Native reporting and manual NVDA pending. Rollback with git revert 4b7721e.

## RACE-034 — Require a fresh session after a lost level response

- P1, origin bf6690d, candidate 58f86f2. Run `node tests/stability/dropdown-browser.cjs`. Reject a continuation response, press Enter again and observe another /dropdown/more request. The server's next slice starts at its current harvested count.
- Cause — a level request failure cleared the pending flag while leaving the session actionable. Mark it uncertain and use the existing Escape recovery with a fresh body. Do not dispatch more choices against that session.
- Verification — no second continuation, one explicit cancellation, current Asia value and restored focus. Lost expansion also recovered. Forty-nine focused, 220 JS, nine distribution, 1720 mod and seven script suites passed. Full client, player and search fixtures passed. Release clean. Native popup recovery and manual NVDA pending. Rollback with git revert 58f86f2.

## A11Y-026 — Expire a closed result list without clearing the query

- P1, origin 625661a, candidate 473d804. Run `node tests/stability/search-browser.cjs`. Filter Madrid, press Escape, then Enter. The request count stayed at 24 instead of opening the next session.
- Cause — clearList removed the options while retaining the query marker. Clear both together. Preserve the text and record a current empty result only when the server has confirmed it.
- Verification — Chromium reopened Madrid and highlighted its first option without selecting it. An empty result kept the marker until Escape and retained the typed text. Axe, 49 focused cases and gate 18 passed. Live search and manual NVDA pending. Rollback with git revert 473d804.

## A11Y-027 — Honor keyboard navigation during player-card opening

- P1, origin 82b9fc4, candidate 23bffd0. Run `node tests/stability/companion-browser.cjs`. Press Enter on the player card and Tab before the reply. Focus moved back from Other to the card. Pressing Escape during a second open also failed to cancel it.
- Cause — opening focused the card unconditionally and Escape only recognized an already expanded card. Retain the initial focus and use the pending request's cancellation flag. Close the original session if it opened after cancellation.
- Verification — Chromium kept the new focus, cancelled a delayed open, ignored a repeated press during cancellation and reopened normally. Seed 2781 passed 10,000 controlled panel responses. Forty-nine focused, 220 JS, nine distribution, 1720 mod and seven script suites passed. Dropdown and player browser cases passed. Release clean. Native match cards and manual NVDA pending. Rollback with git revert 23bffd0.

## BUG-003 — Preserve the player card context when changing submenus

- P1, origin 65aaa22, candidate 7846d4c. Run `node tests/stability/companion-browser.cjs`. Open Role at index 2 and then Duty at index 4 on a card. The rebuilt Role lost its data-player-sub marker. The ordinary dropdown route would have been used when reopening it.
- Cause — restore copied general attributes only. Preserve the native submenu marker, parent card and root index on the new select.
- Verification — Chromium returned to Role through the correct card and index, restored Duty and kept focus. Seed 2787 passed 10,000 panel responses. Forty-nine focused, 220 JS, nine distribution, 1720 mod, seven script suites and both dropdown and player browser checks passed. Release clean. Live player selection and manual NVDA pending. Rollback with git revert 7846d4c.

## RACE-035 — Keep player leaf feedback with the originating card

- P1, origin b48033a, candidate b224120. Run `node tests/stability/companion-browser.cjs`. Choose Profile on a player card, deliver the profile screen and move to Back before the original reply. The old response sent /speak and another /body.
- Cause — the leaf callback ignored the initiating screen and used any outstanding dropdown. Require the active player card and route feedback through the existing owner-aware command. Keep the native return anchor.
- Verification — no old requests after navigation. A current refusal spoke once, closed the panel and restored the card. Gate 19 passed. Actual native profile navigation and NVDA pending. Rollback with git revert b224120.

## RACE-036 — Keep pitch move dispatch and focus tied to one active request

- P1, origin ae63747, candidate 2f74f7e. Run `node tests/stability/pitch-browser.cjs`. Choose Change pitch position, move from MC to MCR and hold Enter, then press Enter again before the reply. Three identical /tactics/move calls appeared. Tab after the reply but before the fresh body also lost the new focus.
- Cause — grid keys lacked a pending operation guard. Scope the request to the original screen and source, and confirm focus intent before restoring it. Retain the full replace for an updated pitch, including recovery from a lost reply.
- Verification — Chromium passed cancellation, repeated keys, swap, refusal, lost response, moved focus before and after the reply, a different screen and axe. Six deliberate moves yielded six commands. Forty-three focused pitch cases, 1720 mod, seven script suites, 220 JS, nine distribution and the tactics and full-client browser cases passed. Release clean. Native movement and manual NVDA pending. Rollback with git revert 2f74f7e.

## A11Y-028 — Preserve a pitch choice across background reads

- P1, origin 8815537, candidate 82fd0a3. Run `node tests/stability/pitch-browser.cjs`. Choose a target and deliver a restructure event with the same source. The move table became hidden and lost focus.
- Cause — each new body starts in browse mode. Restore the choice, labels and roving focus only when the same source handle is available. Otherwise return to the source slot or the browse grid if the slot is gone.
- Verification — a neutral update and a full replacement preserved the target and labels. A replaced handle or missing slot retired the choice without dispatch, and Tab reached the remaining player. Forty-three pitch cases, 1720 mod, seven script suites, 220 JS, nine distribution and the pitch, tactics and full-client fixtures passed. Release clean. Native movement and manual NVDA pending. Rollback with git revert 82fd0a3.

## A11Y-029 — Preserve the active pitch action on refresh

- P1, origin 32f7e7a, candidate 4b6a127. Run `node tests/stability/pitch-browser.cjs`. Highlight Change pitch position, then deliver a neutral formation update. The action disappeared and focus left the menu.
- Cause — the local action menu is hidden by default in each body. Record the focused action and original handle before replacement. Restore only the matching menu for the same source and screen. Reuse the browse fallback if the source changes.
- Verification — Chromium preserved the selected action on neutral and hard reads, returned to the origin on Escape, and recovered when the handle changed or the player disappeared. Gate 20 passed. Native and manual NVDA pending. Rollback with git revert 4b6a127.

## A11Y-030 — Keep a reachable tab stop and choose the visible child

- P1, origin ecdb2e0, candidate f17c003. Run `node tests/stability/navigator-browser.cjs`. Filter for Training, go to the parent, then press Right. The browser stayed on the parent because Overview was hidden. From a different focused leaf, filtering and pressing Tab skipped the tree.
- Cause — the tree used the first DOM child regardless of visibility. Its single tab stop remained on a hidden item. Select a visible child and repair the entry point without moving focus from the input.
- Verification — Chromium passed filtered arrows, Tab, hidden items, zero matches, clearing, expansion, refresh and axe. Seed 2797 passed 2000 transitions. Sixty-four focused, 220 JS, nine distribution, 1720 mod and seven script suites passed. Release clean. Native menu and manual NVDA pending. Rollback with git revert f17c003.

## A11Y-031 — Restore tree focus by native destination

- P1, origin 8085aac, candidate 6953dbf. Run `node tests/stability/navigator-browser.cjs`. Focus Units as the third child, reorder it to first, and refresh. The original retained the ID of the third child, now Training.
- Cause — menu IDs represent display order. Capture the original native UID and object on same-screen reads and restore among visible items after expansion. Disambiguate with the path, falling back to the parent or search when the exact destination is missing.
- Verification — Chromium selected the original UID after reordering, distinguished shared UIDs by object, and avoided ambiguous duplicates. The missing child returned to its parent. Axe, 64 focused, 220 JS, nine distribution, 1720 mod and seven script suites passed. Seed 2798 passed 2000 transitions. Release clean. Native history and manual NVDA pending. Rollback with git revert 6953dbf.

## RACE-037 — Scope pending navigator requests to their screen

- P1, origin 3fbd90d, candidate 7c5b6ea. Run `node tests/stability/navigator-browser.cjs`. Send a navigation request, deliver a new screen, then activate its own menu. The second request was absent.
- Cause — a shared pending flag blocked later screens. Associate each request with its screen and release only that request. Ignore obsolete replies.
- Verification — the second screen accepted its command. The old refusal produced no speech or refresh and could not release the new request. The full client regression required preserving false for an idle navigator. Gate 21 passed. Native and manual NVDA pending. Rollback with git revert 7c5b6ea.

## A11Y-032 — Avoid repeated search announcements during refresh

- P2, origin d321c25, candidate 5a29f4b. Run `node tests/stability/navigator-browser.cjs`. Filter for tra, wait for the count, and deliver another identical body. The speech total rose from two to three. Expected no additional announcement.
- Cause — body restoration invoked the input path and scheduled new speech on every refresh. Retain the previous result count and only announce a changed count on restoration. Explicit input still schedules feedback.
- Verification — Chromium kept the query and produced one new announcement when the result count increased. A pending keystroke announcement survived a background read. The fixture now waits for the actual debounce to finish before checking requests. Sixty-four focused, 220 JS, nine distribution, 1720 mod and seven script suites passed. Seed 2803 passed 2000 transitions. Release clean. Manual NVDA pending. Rollback with git revert 5a29f4b.

## RACE-038 — Limit navigator modal actions to one pending request

- P1, origin 9484f30, candidate 22ad796. Run `node tests/stability/navigator-browser.cjs`. Press Alt+M twice before the browser opens and observe two /navigator/open requests. Exercise repeated Escape and a late failure after navigation.
- Cause — the old one-shot focus flag did not track outstanding operations. Bind the open or close to its screen and expire stale focus requests on unrelated arrivals.
- Verification — Chromium recorded one open and one close, focused the first menu item and discarded the stale open. The test uses encoded token headers and polls the debounce completion directly after an initial timeout. Sixty-four focused, 220 JS, nine distribution, 1720 mod and seven script suites passed. Seed 2804 passed 2000 transitions. Release clean. Native and manual NVDA pending. Rollback with git revert 22ad796.

## BUG-004 — Use the control under the pointer for a right-click

- P1, origin 5b479c4, candidate bf3a838. Run `node tests/stability/companion-browser.cjs`. Keep Ana focused and send a right-button context event to Bia’s label. The client requested Ana. A right-click on a plain button also risked intercepting the browser menu.
- Cause — the focused control always won. Use the actual event target and its menu-bearing ancestor for a right-button gesture. Keep the focused-control path for keyboard requests.
- Verification — Chromium recorded the correct target, preserved the plain button's default event, opened the keyboard menu and returned focus on Escape. A separate Playwright right-click also targeted Bia. The fixture dispatches a MouseEvent to supply the intended button. Five focused cases and gate 22 passed. Native actions and manual NVDA pending. Rollback with git revert bf3a838.

## RACE-039 — Protect the outgoing context menu during a level change

- P1, origin 987212c, candidate 2d4f087. Run `node tests/stability/companion-browser.cjs`. Open Reports with Right and press Down and Enter before the new body. The client sent Compare from the outgoing menu.
- Cause — only folder changes had a pending guard. Suppress outgoing actions for the same owner and level during the bounded transition, preserving Back and dismissal.
- Verification — Chromium rejected the extra request, reached the first action in the child and allowed its activation. The controlled child menu starts with the intended actionable item. Return focus after right-click also passed. Sixty-nine focused, 220 JS, nine distribution, 1720 mod and seven script suites passed. Seed 2809 passed 2000 transitions. Release clean. Native menus and manual NVDA pending. Rollback with git revert 2d4f087.

## RACE-040 — Preserve popup ownership across Continue replies

- P1, origin 594facb, candidate d8a4449. Run `node tests/stability/companion-browser.cjs`. Press Alt+Enter, move to a new screen and open a dropdown before the original reply. The old response cleared the owner and orphaned the choices.
- Cause — the successful callback unconditionally reset active sessions. Check the issuing screen and arrival revision, then release only pre-existing interactions. Defer a current read behind a newer popup on the same screen.
- Verification — Chromium kept the later dropdown both across navigation and on the same screen. An older popup still closed on a new Continue. Repeated Alt+Enter submitted once. Eighteen focused, 220 JS, nine distribution, 1720 mod and seven script suites passed. Dropdown and search fixtures passed. Release clean. Native Continue and manual NVDA pending. Rollback with git revert d8a4449.

## A11Y-033 — Keep the newest Continue status audible

- P1, origin 397613a, candidate 3fece5b. Run `node tests/stability/companion-browser.cjs`. Press Alt+Backslash twice and return 10:00 before 09:00. Both announcements were sent. A late result also remained eligible after the native ribbon changed.
- Cause — the read checked only the screen. Match the newest read and the actual ribbon context before speech or failure feedback.
- Verification — Chromium issued only the newest status, ignored an outdated reply after the Processing change and announced the next explicit request. Gate 23 passed. Actual native dates and manual NVDA pending. Rollback with git revert 3fece5b.

## A11Y-034 — Tie Alt+I to the current native command

- P1, origin 739adef, candidate f800156. Run `node tests/stability/companion-browser.cjs`. Request Alt+I and update the native ribbon context while retaining the focused node. The old reply requested speech for Advance to tomorrow.
- Cause — the read checked only the node and screen. Check the original command context as well.
- Verification — Chromium ignored the old response and announced the current message description on the next explicit read. Eighteen focused, 220 JS, nine distribution, 1720 mod and seven script suites passed. Seed 2814 passed 2000 transitions. Release clean. Native speech and manual NVDA pending. Rollback with git revert f800156.

## RACE-041 — Stop sustained cues when the stream drops

- P1, origin 49408c4, candidate e7fff73. Run `node tests/stability/companion-browser.cjs` and `node --test tests/companion/audio-startup.test.cjs`. Start possession or fast-forward and lose the stream before the stop. Chromium retained a timer and the simulated audio graph had no error handler.
- Cause — only selected channels were reset on open. Reset the match state on error and open, stopping both metronomes and the old fast-forward source. Normal highlight transitions retain their playback tail.
- Verification — the first rerun exposed redundant gain operations for idle fast-forward. Guarded the idle path. Both possession channels restarted from new events, repeat errors were harmless and the current loop ended normally. Thirteen focused, 221 JS, nine distribution, 1720 mod and seven script suites passed. Seed 2815 passed 2000 transitions. Release clean. Real device and match pending. Rollback with git revert e7fff73.

## A11Y-035 — Preserve current match speech across shortcuts and visits

- P1, origin 86b4265, candidate 1bad0bc. Run `node tests/stability/companion-browser.cjs`. Press Alt+7 then Alt+5, deliver possession before distance. The earlier reading generated the 38th speech request instead of stopping at 37.
- Cause — only the original double tap was tracked. Use an ordered read number and screen event revision. Keep the successful navigation refresh and independent playback actions.
- Verification — reverse delivery, previous visit, late failure, normal double tap and separate playback presses passed. Gate 24 passed with 221 JS, nine distribution, 1720 mod, seven script suites, 73 installer, all 20 guide languages, Release build, lifecycle and all browser fixtures. Seeds 2816–2819 passed 50000 frames, 10000 player transitions, 3328 distinct loopback requests and 2000 navigation transitions. Native speech and manual NVDA pending. Rollback with git revert 1bad0bc.

## A11Y-036 — Bound the simulation focus handoff to the intended arrival

- P1, origin 9be1b1a, candidate ef5ac39. Run `node tests/stability/companion-browser.cjs`. Deliver screen and simarrive, interrupt the body with a different panel, then revisit the panel. The heading received focus without a new simulation.
- Cause — the intent lived until a matching token appeared, even across new visits. Clear it on navigation, user input or stream replacement. Compare native identity across name revisions.
- Verification — direct and deferred arrivals, return after interruption, keyboard movement, name resolution and reconnect passed. During fixture review, used the native heading tabindex and moved focus to the action before checking reconnect to distinguish ordinary focus preservation from forced landing. Seventy-seven focused, 221 JS, nine distribution, 1720 mod and seven script suites passed. Seed 2820 passed 2000 transitions. Release clean. Native simulations and manual NVDA pending. Rollback with git revert ef5ac39.

## A11Y-037 — Keep bookmark and vacation feedback on its own visit

- P1, origin 8975b59, candidate 5782e4a. Run `node tests/stability/companion-browser.cjs`. Hold Ctrl+2 and Alt+H responses across a screen change. Deliver both refusals. Speech requests rose from 37 to 39.
- Cause — the two callbacks spoke and refreshed unconditionally. Share the existing failure path, apply the issuing visit check and preserve successful navigation and history handling.
- Verification — late refusals and a failed request after a return were quiet. Current refusals remained audible. A fixture timeout was traced to a rejected promise still marked pending. The corrected fixture passed. Seventy-one focused, 221 JS, nine distribution, 1720 mod and seven script suites passed. Seed 2821 passed 2000 transitions. Release clean. Native shortcuts and manual NVDA pending. Rollback with git revert 5782e4a.

## A11Y-038 — Use the native radio group as a single keyboard stop

- P1, origin 309f00d, candidate 77430fc. Run `node tests/stability/companion-browser.cjs`. Use a dialog with Close followed by a two-option native radio group. Select the first radio and press Tab. Focus left the dialog instead of cycling to Close.
- Cause — the edge check treated every radio as a separate Tab stop. Match a group by name and form. When wrapping to a group, prefer the checked option.
- Verification — both directions, either edge and no unintended selection passed. A standalone Chromium check reproduced return to the last focused radio in an unchecked group, so the fixture follows this native behavior. Gate 25 passed. WebView2 and manual NVDA pending. Rollback with git revert 77430fc.

## A11Y-039 — Keep reply focus through suppressed keyboard input

- P1, origin 7df4810, candidate 2962a4f. Run `node tests/stability/inbox-browser.cjs`. Hold Enter on the conversation answer and deliver an updated question. The old answer retained focus instead of the new question.
- Cause — the capture handler removed the pending handoff before the common keyboard handler could filter repeat keys and modifiers. Move cancellation to the shared input path after those checks.
- Verification — held Enter and Shift preserved the reply, a rich replacement regained focus, and deliberate Tab preserved the new control. Three requests for three answers and a clean axe scan. Seventy-five focused, 221 JS, nine distribution, 1720 mod and seven script suites passed. Seed 2826 passed 2000 transitions. Release clean. Native conversation and manual NVDA pending. Rollback with git revert 2962a4f.

## A11Y-040 — Tie Alt+Left to the displayed email

- P1, origin 3090390, candidate 6df3dd5. Run `node tests/stability/inbox-browser.cjs`. Open the first message. Refuse a second message while keeping the first body. Alt+Left returned to the second item.
- Cause — the last requested button replaced the confirmed reading position before any body update. Commit the new return target on a changed body and stop polling after an explicit refusal.
- Verification — Alt+Left returned to the first item and the pending read cleared. The refusal was spoken and the pane refreshed once. 113 focused, 221 JS, nine distribution, 1720 mod and seven script suites passed. Seed 2827 passed 2000 transitions. Release clean. Native message behavior and manual NVDA pending. Rollback with git revert 6df3dd5.

## A11Y-041 — Follow the focused record through a second binding change

- P1, origin c08dd35, candidate 7c6358c. Run `node tests/stability/inbox-browser.cjs`. Return to 22, then retain the focused button while rebinding it to 44 and moving 22 to a new button. The focused id remained new instead of moved.
- Cause — the earlier repair required the document body to have focus. Recheck the actual record when the returned button stays focused. If the record is missing or ambiguous, use the available filter.
- Verification — Enter opened the correct subject after the second reorder. Missing and duplicated records returned to the filter. Gate 26 passed. Native message bindings and manual NVDA pending. Rollback with git revert 7c6358c.

## A11Y-042 — Honor the latest focus choice in an open message

- P1, origin 373f060, candidate ab89e06. Run `node tests/stability/inbox-browser.cjs`. Open a message with a delayed body, Tab from Close to Attachment and deliver the complete page. The reading pane took focus.
- Cause — user input cancelled the pending open and return but left the body handoff active. Clear it after the modal is visible, retaining the normal close path.
- Verification — attachment focus, return to the next unread item and uninterrupted email focus passed. A 2048-repeat multilingual paragraph with escaped text matched exactly in the DOM and Chromium accessibility tree. Axe clean. 114 focused, 222 JS, nine distribution, 1720 mod and seven script suites passed. Seed 2832 passed 2000 transitions. Release clean. Native rendering and manual NVDA pending. Rollback with git revert ab89e06.

## A11Y-043 — Keep the new position after the unread filter settles

- P1, origin 1282d92, candidate b1ac8f1. Run `node tests/stability/inbox-browser.cjs`. Close a message, accept the native Unread filter and Tab to Later before the 400 ms callback. The new body reset focus to the older message.
- Cause — the callback tracked only the screen and open state. Record the focus revision and retire the handoff on input, retaining the required filter read.
- Verification — ordinary return, deliberate movement and the pending filter callback passed. 115 focused, 223 JS, nine distribution, 1720 mod and seven script suites passed. Seed 2833 passed 2000 transitions. Release clean. Native filter timing and manual NVDA pending. Rollback with git revert b1ac8f1.

## A11Y-044 — Respect the latest calendar navigation

- P1, origin e5020d4, candidate 72da38e. Run `node tests/stability/calendar-browser.cjs`. Open, cancel and reopen the picker. Reject the old request. The transport count rose from 12 to 14 with diagnostic and speech requests.
- Cause — the failure path did not suppress obsolete feedback and local movement did not retire a pending month. Match the generation on failure, invalidate a superseded flip and guard selection during a month change.
- Verification — the cancelled request retained its diagnostic only. The reversed move stayed on 28 February, pending selection sent no date, and March remained available after a refusal. Gate 27 passed. Native dates and manual NVDA pending. Rollback with git revert 72da38e.

## A11Y-045 — Require an available current option for remote tactics

- P1, origin dc60fee, candidate fabb8d2. Run `node tests/stability/companion-browser.cjs`. Cancel a remote read and reject the response. Speech rose from 17 to 18. An out-of-range index would fall back to the first option.
- Cause — the error path overlooked cancellation. Check the live select and request ownership, validate the index before population and release deferred reads on failure.
- Verification — cancellation, movement, malformed and unavailable indices, a valid setting and Escape passed. 53 focused, 223 JS, nine distribution, 1720 mod and seven script suites passed. Tactics fixture and seed 2838 passed. Release clean. Native editor and manual NVDA pending. Rollback with git revert fabb8d2.

## RACE-042 — Keep taker commands tied to the original activation

- P1, origin d3c1b42, candidate 618845f. Run `node tests/stability/companion-browser.cjs` and press Enter twice on Bia’s Up action before delivery. Two requests reached the controlled transport.
- Cause — taker and panel buttons bypassed the normal pending-action lifetime. Share its guard through the authoritative read, respect the originating visit and retire the handoff on new input.
- Verification — one command across the response and body boundary, logical player priority and status, removal, panel activation, later cursor movement and late refusal passed. 113 focused, 223 JS, nine distribution, 1720 mod and seven script suites passed. Seed 2839 and tactics fixture passed. Release clean. Native taker commands and manual NVDA pending. Rollback with git revert 618845f.

## A11Y-046 — Match the complete set-piece destination

- P1, origin 3f6ddb8, candidate 0911a07. Run `node tests/stability/tactics-browser.cjs` and `node --test tests/companion/set-piece-move.test.cjs`. Put Box Threats Extra before Box Threats and move an instruction. Focus landed on the similar category. Moving to Next during a pending transfer also lost the user’s chosen focus.
- Cause — the lookup matched the first prefix and ignored intervening focus. Require a unique complete name with an optional category count and verify the cursor before and after the body read.
- Verification — five focused cases, nine tactics browser paths and gate 28 passed. Native labels, moves and manual NVDA pending. Rollback with git revert 0911a07.

## A11Y-047 — Wait for the new condition order before restoring focus

- P1, origin 455ff09, candidate bded835. Run `node tests/stability/companion-browser.cjs`. Move a search condition and deliver a neutral body before confirmation. Focus moved to the table instead of staying on Move up.
- Cause — the handoff ran before the command’s authoritative body. Retain it while the existing button guard is live and the original control can still take focus.
- Verification — early refresh, disabled edge action, deletion and response preceding the old body passed. 75 focused, 224 JS, nine distribution, 1720 mod and seven script suites passed. Search and seed 2844 passed. Release clean. Native filter and manual NVDA pending. Rollback with git revert bded835.

## A11Y-048 — Synchronize the slider and its accessible value

- P1, origin 07161ac, candidate c8aed1b. Run `node tests/stability/companion-browser.cjs`. Focus a slider at position 2 and deliver position 3 with the 1.5x label. The position remained 2 while the caption changed.
- Cause — the value stream treated ordinary focus as a pending edit. Apply position and caption together, protect in-flight keyboard changes through the existing checkbox guard and clear stale text on local input.
- Verification — focused native updates, stale events, pending changes through both morph and replacement, confirmation and refusal passed. 82 focused, 224 JS, nine distribution, 1720 mod and seven script suites passed. Seed 2845 and inbox fixture passed. Release clean. Native sliders and manual NVDA pending. Rollback with git revert c8aed1b.

## RACE-043 — Guard the slider before its change event

- P1, origin b960597, candidate 4a5cd8c. Run `node tests/stability/companion-browser.cjs`. Drag playback from 4 to 1, then deliver native position 4 before releasing the pointer. Position jumped back to 4.
- Cause — the edit guard started only on change. Track the pressed slider and pointer through release or cancellation and clear it on blur or navigation.
- Verification — drag, release, cancellation, actual submitted value and subsequent live update passed. Gate 29 passed. Native slider and manual NVDA pending. Rollback with git revert 4a5cd8c.

## RACE-044 — Retire a rejected history handoff

- P1, origin 537919e, candidate 349ea5e. Run `node tests/stability/companion-browser.cjs`. Refuse Alt+BracketLeft with back not available and deliver the current body. A completed Back intent remained in the client with index 4.
- Cause — command settlement handled transport completion without consulting the history reply. Retire the issuing intent on a nonempty server refusal, retaining the existing deferred read and the empty success path.
- Verification — both shortcut directions and the native Back button spoke their refusals and cleared the intent. A later successful press kept the normal return. 115 focused, 224 JS, nine distribution, 1720 mod and seven script suites passed. Seed 2852 and inbox fixture passed. Release clean. Native history and manual NVDA pending. Rollback with git revert 349ea5e.

## RACE-045 — Scope a context-menu request to its visit

- P1, origin dab54ab, candidate cc878e2. Run `node tests/stability/companion-browser.cjs`. Request Ana’s menu, visit another profile, return and request Bia’s menu. Only four of five expected total gestures reached transport.
- Cause — the guard used the screen identity alone. Include the visit revision in duplicate suppression and feedback ownership.
- Verification — the new menu opened. The original refusal and an old failed response were quiet. A fixture edit was initially inserted before an existing count assertion. Moving that new case to the end preserved the original check and the full fixture passed. 69 focused, 224 JS, nine distribution, 1720 mod and seven script suites passed. Seed 2853 and player panel fixture passed. Release clean. Native menu and manual NVDA pending. Rollback with git revert cc878e2.

## RACE-046 — Validate the visit before handling command feedback

- P1, origin 32e6ccd, candidate 2f14d0e. Run `node tests/stability/companion-browser.cjs`. Start a button, radio and text action, navigate away and return. Deliver all three responses. Speech requests rose from 49 to 52 and refresh began.
- Cause — callbacks checked only the native token. Require its current event revision for feedback while still releasing each command’s own bookkeeping.
- Verification — the stale responses and transport failure were quiet. A current answer after a names update remained audible. Gate 30 passed. Native form behavior and manual NVDA pending. Rollback with git revert 2f14d0e.

## A11Y-049 — Honor cancellation during popup and submenu loads

- P1, origin 2e86847, candidate 25fe55c. Run `node tests/stability/dropdown-browser.cjs`. Press Enter, Escape and deliver an unavailable response. There were 30 requests instead of 29. Then reject the cancelled open. Only one native close should follow.
- Cause — the refusal and failed-response paths ignored the cancelled or departed control. Check current intent before feedback or submenu population. Preserve orphaned native session closure and deferred screen recovery.
- Verification — both cancelled cases and a player submenu after Tab passed. The first rerun timed out waiting for an extra speech request that had been eliminated. The final fixture verifies the exact remaining calls. 53 focused, 224 JS, nine distribution, 1720 mod and seven script suites passed. Seed 2858 and panel fixture passed. Release clean. Native interactions and manual NVDA pending. Rollback with git revert 25fe55c.

## RACE-047 — Respect the current visit during search recovery

- P1, origin 68de64f, candidate bf3f57b. Run `node tests/stability/search-browser.cjs`. Hold a filter, change visits and return to the same panel with another field under the same id. Reject the old filter. The next request was /searchdropdown/close instead of the new open.
- Cause — recovery and queued close checked the panel token alone. Carry the screen revision through the original request and check it before adopting a session or sending cleanup.
- Verification — a new search rendered its own result, and the queued old close was discarded. Same-visit cancellation and recovery passed. 56 focused, 224 JS, nine distribution, 1720 mod and seven script suites passed. Seed 2859, search and dropdown fixtures passed. Release clean. Native search and manual NVDA pending. Rollback with git revert bf3f57b.

## RACE-048 — Invalidate a confirmation when its selection loses ownership

- P1, origin 9db73c6, candidate 6745803. Run `node --test tests/companion/match-player-change.test.cjs`. Queue confirmation behind a substitution, leave and return to the same screen, then deliver the selection response. Two transport requests instead of one. Original exit 1 with 49 passed and one failed. The first driver left the unexpected request unresolved until timeout. The reduced test settles it before checking the count.
- Cause — the response marked a dropped selection accepted before its ownership check. The queued command compared only screen identity. Check the issuing visit and mark acceptance only for the currently owned commit.
- Verification — the confirmation remained undispatched. The same test before the new token prevented playback. The current successful selection retained its legitimate follow-up. Gate 31 passed. Native match commands and manual NVDA pending. Rollback with git revert 6745803.

## A11Y-050 — Preserve focus when a settled squad row changes

- P1, origin 6745803, candidate 1b459fc. Run `node tests/stability/companion-browser.cjs`. Hold the two-second callback, commit a table choice, move away and Shift+Tab back. Before, exit 1, expected slot but received an empty id (artifacts/stability-tablebefore.log).
- The callback explicitly blurred the active selector although the closed data-dd value can already morph. Keep the neutral refresh, scope it to the visit and allow name revisions. No timing change.
- After, the selector retained focus, the value and player changed together and an old timer issued no read after leaving and returning. Browser, dropdown and seed 2864 passed. 115 focused, 226 JS, nine distribution, 1720 mod and seven script suites passed. Release clean. Native squad and manual NVDA pending. Rollback with git revert 1b459fc.

## RACE-049 — Reject unowned player commands while a panel reopens

- P1, origin 1b459fc, candidate 442853d. Run `node tests/stability/companion-browser.cjs`. Select Defender and hold the panel reply. Press Enter again and move to Duty and press Enter. Exit 1 with two ownerless requests, select and expand (artifacts/stability-playerbefore.log).
- The commit ended the native session while the old controls remained actionable. Use the pending-open lifecycle for the panel, reject ownerless selection, expansion and back, and route Escape to the card. This also parks a simultaneous body refresh.
- After, no extra command or body read. Fresh Duty works, Escape clears pending and releases one deferred read. Six panel variants, dropdown, full browser and seed 2870 passed. 115 focused, 226 JS, nine distribution, 1720 mod and seven script suites passed. Release clean. Native player cards and manual NVDA pending. Rollback with git revert 442853d.

## RACE-050 — Respect condition command context during editing

- P1, origin 442853d, candidate 5905bfa. Run `node tests/stability/companion-browser.cjs`. Edit age 18 to 22. Replace the rule with age 30 and a new command context. Exit 1, displayed 22 and sent /settext?id=age&screen=rules&value=22&context=new on Tab. See artifacts/stability-conditionbefore.log and stability-conditionblur.log.
- The active edit survived the native context change. The first candidate restored the value but blur still posted 30 (stability-conditionafter.log). Restore the incoming default and value on context changes and skip an unchanged contextual text submission.
- After, focus and same-context editing survived. The updated field displayed 30 and blur sent nothing. The next explicit edit sent 25 once under the new context. Gate 32 passed. Actual conditions and NVDA pending. Rollback with git revert 5905bfa.

## RACE-051 — Scope optimistic checks to the initiating condition

- P1, origin 5905bfa, candidate b7473d0. Run `node tests/stability/companion-browser.cjs`. Toggle Age enabled, hold the reply and replace the command context with an unchecked rule. Exit 1, true instead of false (artifacts/stability-togglebefore.log).
- The guard followed the id. Invalidate it on context replacement and keep the new native value. The new rule can be toggled independently and its optimistic state survives the earlier reply.
- After, exact keyboard focus and both correct contexts verified. 75 focused, 226 JS, nine distribution, 1720 mod and seven script suites passed. Dropdown, full browser and seed 2875 passed. Release clean. Native search and manual NVDA pending. Rollback with git revert b7473d0.

## RACE-052 — Order progress values across HTTP and SSE

- P1, origin b7473d0, candidate bd46b27. Run `node tests/stability/companion-browser.cjs`. Hold a 25% body, send a 70% progress update, then deliver the older body. Exit 1, Loading 25% instead of Preparing 70% (artifacts/stability-progressbefore.log).
- The progress renderer had no read stamp and the client applied arrivals unconditionally. Use the existing NativeValueRevision for the rendered element, check it during live updates and preserve the newer caption, description and text during both refresh paths.
- After, both paths retained 70%, discarded an older push and accepted a fresh 95% and a new owner's 0%. 75 focused, 226 JS, nine distribution, 1720 mod and seven script suites passed. Browser, dropdown, seed 2876 and Release passed. Native progress and manual NVDA pending. Rollback with git revert bd46b27.

## RACE-053 — Apply the latest observed match score to the current heading

- P1, origin bd46b27, candidate f6e1378. Run `node tests/stability/companion-browser.cjs`. Begin a match body read, send a 1–0 score and deliver the older 0–0 heading. Exit 1, 0–0 instead of 1–0 (artifacts/stability-scorebefore.log).
- The client patched only an existing node. Stamp both score render paths with NativeValueRevision and carry the read order in the score event id. Keep one observation for the current visit. Compare it against the displayed heading on event delivery and after each body. Preserve the silent score and separate commentary channels.
- After, initial arrival, morph and replacement retained the latest observation. A fresh body replaced it, a stale event lost, explicit clears worked and a different match started empty of old state. 77 focused checks, Release, seeds 2877–2878 and gate 33 passed. Native clock, match audio and manual NVDA pending. Rollback with git revert f6e1378.

## RACE-054 — Clear obsolete spatial readings on disconnect

- P1, origin f6e1378, candidate 68ab064. Run `node --test tests/companion/audio-startup.test.cjs`. Use a one-metre distance, right pan and maximum height. Disconnect and reconnect. Exit 1 with 13 passes and one failure, 111.54 ms rather than the base 700 ms (artifacts/stability-panbeforefull.log).
- Only sources and pending levels were reset. Restore the default cadence, centre pan and minimum height on the same lifecycle. The fixture now loads production tick, loop and height controls together.
- After, 14 audio cases passed, including the next fresh position and cadence. 78 focused, 227 JS, nine distribution, 1720 mod and seven script suites passed. Release, browser, dropdown and seed 2883 passed. Real devices and native cues pending. Rollback with git revert 68ab064.

## A11Y-051 — Clear stale play-by-play on a fresh stream

- P1, origin 68ab064, candidate a8b4012. Run `node tests/stability/companion-browser.cjs`. Report a goal, disconnect, reconnect on the same match and return the current body with no commentary. Exit 1, Goal instead of empty (artifacts/stability-commentarybefore.log).
- Each server connection starts with no last commentary. Silence has no clear event in that state. Reuse the existing live-region clear on open. The first version placed it outside the core and broke four isolated body tests. Move it into the core and use the production core in the audio fixture.
- After, the stale line cleared, a new sentence arrived normally and the explicit clear still worked. 78 focused, 227 JS, nine distribution, 1720 mod and seven script suites passed. Browser, dropdown, seed 2884 and Release passed. Native commentary and manual NVDA pending. Rollback with git revert a8b4012.

## A11Y-052 — Restore the paired step control at the native minimum

- P1, origin a8b4012, candidate 08b0ea8. Run `node tests/stability/companion-browser.cjs`. Press Enter on the plain decrease button at €1 and deliver €0 with the button disabled. Exit 1, empty focus id instead of fee_up (artifacts/stability-stepbefore.log).
- The non-preset decrease button owns the unqualified id. Register the existing paired increase button as a fallback for that shape only.
- After, minimum and maximum handoffs, intentional focus movement to another term and the preset list return all passed. Gate 34 passed. Native negotiation and manual NVDA pending. Rollback with git revert 08b0ea8.

## A11Y-053 — Reconcile the submitted value after native adjustment

- P1, origin 08b0ea8, candidate c8ae96b. Run `node tests/stability/companion-browser.cjs`. Enter 42 in a day field with maximum 30. Return Set to 30 and a fresh body. Exit 1, 42 instead of 30 (artifacts/stability-numberbefore.log).
- The active-edit override treated a confirmed number as a draft. Track the submitted value using the existing body sequence guard. Allow reconciliation once the reply is covered, unless a newer value is being entered.
- After, the older body preserved the draft, the confirmed body displayed 30 and a new edit survived an intervening response. A refusal restored the authoritative value. Focused cases, 227 JS, nine distribution, 1720 mod and seven script suites passed. Browser, dropdown, seed 2889 and Release passed. Native numeric controls and manual NVDA pending. Rollback with git revert c8ae96b.

## A11Y-054 — Keep conversation focus with the corresponding answer

- P1, origin c8ae96b, candidate 3da1de6. Run `node tests/stability/companion-browser.cjs`. Select the first answer, then Tab and select the next. Refuse the first, accept the second and update the question. Exit 1, second instead of question (artifacts/stability-conversationbefore.log).
- Any refusal cleared the shared handoff. Retain the initiating answer object and clear it only if still current. Keep explicit failure feedback.
- After, the next question received focus, Tab reached its first choice and the original refusal was reported. 115 focused, 227 JS, nine distribution, 1720 mod and seven script suites passed. Browser, dropdown, seed 2890 and Release passed. Native interview and manual NVDA pending. Rollback with git revert 3da1de6.

## RACE-055 — Keep one activation per pending message

- P1, origin 3da1de6, candidate afbea2a. Run `node tests/stability/inbox-browser.cjs`. Press Enter twice and hold it while a standalone email opens. Exit 1, four activations instead of one (artifacts/stability-mailbefore.log).
- The standalone handler bypassed the repeat guard and replaced its own pending read. Reject a repeated open for that id and screen until the read settles. Apply the keyboard repeat guard to native message buttons.
- After, one activation even between the reply and body. A later intentional open still worked. 115 focused, 227 JS, nine distribution, 1720 mod and seven script suites passed. Inbox, browser, dropdown, seed 2891 and Release passed. Native mailbox and manual NVDA pending. Rollback with git revert afbea2a.

## A11Y-055 — Wait for the latest message activation before adopting the pane

- P1, origin afbea2a, candidate 25f4b30. Run `node tests/stability/inbox-browser.cjs`. Activate two different labels. Return the first message while the second operation is pending. Exit 1, content instead of second (artifacts/stability-overlapbefore.log).
- A change in the pane was sufficient regardless of read order. Capture the body sequence on settlement and require a later read. The focused unit fixture also delivers a pre-acknowledgement body after the reply.
- After, focus stayed on the second label through the first body. The second message received focus and Alt+Left returned to its own label. Gate 35 passed. Native reading-pane identity and manual NVDA pending. Rollback with git revert 25f4b30.

## A11Y-056 — Retire return targets across visits

- P1, origin 25f4b30, candidate 34d0478. Run `node tests/stability/inbox-browser.cjs`. Open an email, visit a different panel and return to a reading pane reusing the label id. Press Alt+Left. Exit 1, mail instead of list (artifacts/stability-returnbefore.log).
- The label survived departure. Clear it when the screen changes through either notification or body delivery. The current visit still returns to its selected email.
- After, 115 focused, 227 JS, nine distribution, 1720 mod and seven script suites passed. Browser, inbox, dropdown, seed 2896 and Release passed. Native message return and manual NVDA pending. Rollback with git revert 34d0478.

## RACE-056 — Release the modal request with the departing screen

- P1, origin 34d0478, candidate 3ce89d7. Run `node tests/stability/navigator-browser.cjs`. Hold the second menu open, leave, return and press Alt+M again. Exit 1 with only two requests instead of three (artifacts/stability-navmodalbefore.log).
- The modal guard outlived its originating visit. Retire that request on screen or body transition. Preserve the pending focus handoff into an actual modal.
- After, the old refusal produced no speech or read. The new modal received focus, closed normally and retained duplicate guards within a visit. 71 focused, 227 JS, nine distribution, 1720 mod and seven script suites passed. Navigator, browser, dropdown, seed 2897 and Release passed. Native browser and manual NVDA pending. Rollback with git revert 3ce89d7.

## RACE-057 — Guard acknowledged menu navigation through the first fresh body

- P1, origin 3ce89d7, candidate af1e3b3. Run `node tests/stability/navigator-browser.cjs`. Acknowledge a destination change and press Enter before delivering the body. Exit 1, four requests instead of three (artifacts/stability-navigatorbefore.log).
- Keep the acknowledged request until a body started after the reply is applied or the visit ends. Refusals and uncertain commands retain their existing recovery.
- After, the duplicate destination, open and close commands were absent. Fresh visits and later actions worked. Gate 36 passed. Native menu and manual NVDA pending. Rollback with git revert af1e3b3.

## A11Y-057 — Restore the menu browser search when no items are visible

- P1, origin af1e3b3, candidate 743af9f. Run `node tests/stability/navigator-browser.cjs`. Filter for xyz, Tab beyond the tree and press Alt+M. Exit 1, next instead of fmnavq (artifacts/stability-filteredbefore.log).
- The shortcut tested visible entries instead of widget presence. Focus the existing input when all entries are hidden. Apply the same fallback on a modal that restores a zero-result filter.
- After, the query remained editable, no unnecessary modal opened, Escape cleared the filter and Down reached the tree. 71 focused, 227 JS, nine distribution, 1720 mod and seven script suites passed. Browser, navigator, dropdown, seed 2902 and Release passed. Native menu and manual NVDA pending. Rollback with git revert 743af9f.

## A11Y-058 — Reveal a collapsed search result before moving focus

- P1, origin 743af9f, candidate cbc9ecd. Run `node tests/stability/navigator-browser.cjs`. Filter for Training, collapse Team, Shift+Tab to the input and press Down. Exit 1, fmnavq instead of fmnav-t2 (artifacts/stability-branchbefore.log).
- The stored result survived the collapse. Reveal only its ancestors for the explicit focus move without persisting the temporary expansion.
- After, the first result was visible and focused with one tab stop. Escape and browse expansions passed. 71 focused, 227 JS, nine distribution, 1720 mod and seven script suites passed. Navigator, browser, dropdown, seed 2903 and Release passed. Native menu and manual NVDA pending. Rollback with git revert cbc9ecd.

## A11Y-059 — Keep shortcut readings within their issuing visit

- P1, origin cbc9ecd, candidate 5f5da47. Run `node tests/stability/companion-browser.cjs`. Request Alt+I and Alt+Backslash. Leave and return to the same control, then deliver both old responses. Exit 1, 48 speech calls instead of 46 (artifacts/stability-statusbefore.log).
- The unchanged node, command context and screen identity passed the old checks. Capture the screen event revision for each read. Use the same guard for success and failure.
- After, both old responses were quiet and the next explicit status request was spoken. Gate 37 passed. Native status and manual NVDA pending. Rollback with git revert 5f5da47.

## BUG-005 — Report gaps without changing native row indices

- P1, origin 5f5da47, candidate 1036e2f. Run `dotnet test FM27Access.Tests -c Release --filter FullyQualifiedName~StreamedTableReaderTests`. Simulate a missing middle row in the ready and pending paths. The first test definition used a non-nullable string and failed compilation. The corrected nullable model gave 15 passes and two failures, Incomplete false in both cases (artifacts/stability-rowred.log).
- The reader treated a null model as a successful row and the end-of-list result discarded earlier omissions. Preserve the incomplete flag and retain the position. The first candidate compacted rows. Review found consumers with index-bound actions, so the final candidate keeps null placeholders, counts readable rows in the notice, avoids dereferencing a missing injury row and propagates the gap during table folding.
- After, 18 focused tests passed including the page boundary with both a gap and a next page. Existing budget, positioning and continuation checks passed. Gate 38 passed. Actual streamed panels and manual NVDA pending. Rollback with git revert 1036e2f.

## BUG-006 — Check an early end against the observed list size

- P1, origin 1036e2f, candidate 3457c59. Run `dotnet test FM27Access.Tests -c Release --filter FullyQualifiedName~StreamedTableReaderTests`. Give the reader a total of 250 and start at 200. End at 200 or 217. The optional count supplied to the fixture exposed two failures and 21 passing cases (artifacts/stability-shortbefore.log).
- A negative readiness result could mean an unrealized row. Use the known count from the existing loader reads to flag a short page. The unknown-count end and the actual final page retain their previous semantics. No extra scroll or polling delay.
- After, all 23 focused cases passed. Release clean, 1728 mod, seven script suites, 227 JS, nine distribution, browser, pager, calendar, dropdown and seed 2913 passed. Actual native harvesting and manual NVDA pending. Rollback with git revert 3457c59.

## RACE-058 — Require consecutive valid observations of the partial result window

- P1, origin 3457c59, candidate 71a2a5d. Run `dotnet test FM27Access.Tests -c Release --filter FullyQualifiedName~SearchFilterProgressTests`. Interleave two equal active counts with zero, an impossible count or a changed total. Three passed and three failed (artifacts/stability-windowbefore.log).
- The tracker remembered only the previous active count and pointer. Compare the full observation and reset on invalid counts, pending queries and missing native windows. Preserve immediate completion for a full list.
- After, six focused checks passed. Release clean, 1731 mod, seven script suites, 227 JS, nine distribution, browser, navigator, dropdown, search and seed 2914 passed. Native timing and manual NVDA pending. Rollback with git revert 71a2a5d.

## A11Y-060 — Keep the second field's latest query until the first choice settles

- P1, origin 71a2a5d, candidate 0f2b250. Run `node tests/stability/search-browser.cjs`. Choose Coimbra and hold the acknowledgement, type Por in Country and press Down. Exit 1, no country open after confirmation (artifacts/stability-nextquerybefore.log).
- The pending selection blocked input across both controls. Retain the most recent query for a different field and its explicit result request. Resume only after a confirmed selection, on the same visit and focused field. Discard on Escape or focus loss.
- After, the first selection remained committed, Portugal received the active descendant and both cancellation paths issued no additional command. Gate 39 passed. Native search and manual NVDA pending. Rollback with git revert 0f2b250.

## A11Y-061 — Keep the user's focus during a dropdown response

- P1, origin 0f2b250, candidate aa41aee. Run `node tests/stability/dropdown-browser.cjs`. Request more options, Tab to a second selector and return the continuation. Exit 1, the second field had lost focus (artifacts/stability-levelbefore.log).
- Each response explicitly focused its own select. Remove redundant focus on the continuation and move to the parent or child only while the source still owns focus.
- After, continuation, expansion and collapse completed with the second field focused. Ordinary menu traversal still passed. 115 focused, 227 JS, nine distribution, 1731 mod and seven script suites passed. Browser, player panel, dropdown, search, seed 2919 and Release passed. Native menus and manual NVDA pending. Rollback with git revert aa41aee.

## RACE-059 — Keep the selection owner until the calendar can safely open

- P1, origin aa41aee, candidate b6afa12. Run `node tests/stability/calendar-browser.cjs`. Commit a dropdown item, Tab to the date button and press Enter before its reply. Exit 1, unexpected /dropdown/close?id=role (artifacts/stability-datebefore.log).
- The calendar released the committed choice's owner before the reply. Wait for the selection and its body, checking the visit and focus. The request is cancellable with Escape. A failed selection cannot authorize a new popup.
- After, the selection completed and the calendar opened once with its day focused. Escape and Tab cancelled the pending calendar. 115 focused, 227 JS, nine distribution, 1731 mod and seven script suites passed. Calendar, browser, dropdown, search, seed 2920 and Release passed. Native calendars and manual NVDA pending. Rollback with git revert b6afa12.

## RACE-060 — Wait for the existing search close before opening the calendar

- P1, origin b6afa12, candidate 38091fe. Run `node tests/stability/calendar-browser.cjs`. Open a city search, Tab to a date disclosure and press Enter before the blur close returns. Exit 1, two closes instead of one (artifacts/stability-dateclosebefore.log).
- The calendar interpreted the search id as an open session during its close. Use its existing promise and the same visit and focus checks as the selection handoff.
- After, a single search close completed, its body settled and the calendar opened with day 29 focused. Gate 40 passed. Native search and calendar and manual NVDA pending. Rollback with git revert 38091fe.

## A11Y-062 — Route modified calendar keys to their shortcut handlers

- P1, origin 38091fe, candidate 5236a59. Run `node tests/stability/calendar-browser.cjs`. Focus February 29 and press Alt+Enter. Exit 1, /date/set instead of /continue/press (artifacts/stability-dateglobalbefore.log). Alt+Left moved focus to day 28 (artifacts/stability-datearrowsbefore.log).
- The date handler ran before global shortcuts and matched the unmodified physical code. Return control to the other handlers for Alt, Control and Meta. The fixture uses Playwright Control syntax after an initial driver error with Ctrl.
- After, modified arrows and Control/Meta+Enter kept the same day, Alt+Enter sent only Continue and the calendar closed. Ordinary arrows, Escape and day activation remained covered. 115 focused, 227 JS, nine distribution, 1731 mod and seven scripts passed. Calendar, dropdown, search, Companion, seed 2925 and Release passed. Native gameplay and manual NVDA pending. Rollback with git revert 5236a59.

## A11Y-063 — Require a fresh date activation after refusal

- P1, origin 5236a59, candidate 6a18f7f. Run `node tests/stability/calendar-browser.cjs`. Hold Enter on March 1, return the refusal and send another keydown without keyup. Exit 1, two /date/set requests (artifacts/stability-dateheldbefore.log).
- A refused date remains focused. The pending guard expires on reply and the grid treated an auto-repeat as a fresh choice. Consume repeats only for Enter and Space in day cells.
- After, each held activation sent one request. A new press still worked, the refusal remained audible and the day retained focus. Arrow navigation was preserved. 115 focused, 227 JS, nine distribution, 1731 mod and seven scripts passed. Calendar, dropdown, search, Companion, seed 2926 and Release passed. Native gameplay and manual NVDA pending. Rollback with git revert 6a18f7f.

## RACE-061 — Bind a delayed calendar request to its original command context

- P1, origin 6a18f7f, candidate 4ea2040. Run `node tests/stability/calendar-browser.cjs`. Leave a search with Tab, activate the date and complete the search close with a body reusing the same field id for a different rule. Exit 1, /date/cal with context=replacement (artifacts/stability-datecontextbefore.log).
- The deferred action checked screen, visit and focus but looked up the native rule anew. Preserve the original command context and verify it and availability before resuming. Announce the replacement and leave the player in control.
- After, the replacement received no request until a fresh Enter. Normal openings and cancellation remained covered. Gate 41 passed. Native rule replacement and manual NVDA pending. Rollback with git revert 4ea2040.

## BUG-007 — Clear retired marker counts on each live sample

- P1, origin 4ea2040, candidate 3fd707a. Run `dotnet test FM27Access.Tests -c Release --filter FullyQualifiedName~MarkerHoldTests` with the repository SDK. Feed four marker samples, replace one answer with a different id in a two-control panel, then return the first id. Eight passed and one failed, the provisional marker appeared on its first sample (artifacts/stability-markerbefore.log).
- The old count threshold concealed a retired id whenever the panel retained other controls. Prune absent keys only while there are held entries. Allocate a retirement list only when needed. Preserve the four-sample bound and ordinary snapshot identity.
- After, all nine tests passed. A returning answer got four full samples and a persistent marker still surfaced on the fifth. 1732 mod, seven scripts, 115 focused, 227 JS, nine distribution, Companion, calendar, dropdown, search, failed-response fixture, seed 2932 and Release passed. Live interviews and manual NVDA pending. Rollback with git revert 3fd707a.

## RACE-062 — Keep native range and caption in read order

- P1, origin 3fd707a, candidate a762c04. Run `node tests/stability/companion-browser.cjs`. Hold a refresh at position 2, publish position 5 and then deliver the prior body. Exit 1, position 2 instead of 5 (artifacts/stability-sliderorderbefore.log).
- The rendered range had no read stamp and the refresh only preserved pending user edits. Stamp the native range and use the existing same-screen ordering. Restore bounds before position to avoid clamping, carry the spoken text and retain the active edit guard.
- After, both refresh paths held position 5 with the matching upper bound and text. A newer body superseded it, an older push was ignored and a new screen accepted its own value. 1732 mod, seven scripts, 115 focused, 227 JS, nine distribution, Companion, calendar, dropdown, search, tactics, failed-response fixture, seed 2932 and Release passed. Live sliders and manual NVDA pending. Rollback with git revert a762c04.

## A11Y-064 — Cancel the deferred blur on a new search

- P1, origin a762c04, candidate 0346c18. Run `node tests/stability/calendar-browser.cjs`. Select Porto, hold its refresh and type Lis in the same field. Release the old body and the new open. Exit 1, the second filter never arrived (artifacts/stability-searchreentrybefore.log). Focus was on the document instead of city (artifacts/stability-searchreentryfocusbefore.log).
- The blur scheduled by the first selection survived a newer action and the later close called by focus loss superseded the filter. Cancel that pending blur only for the field being edited or reopened.
- After, the second search retained focus and returned Lisbon. A fresh Down without typing also reopened the list. Escape closed it normally. Gate 42 passed on repeat with two intermittent failures retained in the stress record. Native search and manual NVDA pending. Rollback with git revert 0346c18.

## RACE-063 — Validate the visit before a deferred popup reaches the game

- P1, origin 0346c18, candidate 02f9733. Run `node tests/stability/calendar-browser.cjs`. Start a refresh, press Down in a search field, send two screen events away and back before delivering both bodies. Exit 1, /searchdropdown/open?id=city&screen=calendar despite the old visit ending (artifacts/stability-visitopenbefore2.log).
- A matching screen token alone admitted the earlier open. Check the screen event revision alongside the existing owner and opening guard. The first driver awaited the unresolved request and was stopped. The reduced case checks the transport before waiting for the queue. A later driver correction scoped the result assertion to the city list.
- After, no old popup was sent. A new query returned Newcastle and closed normally. 115 focused, 227 JS, nine distribution, 1732 mod, seven scripts, Companion, calendar, search, dropdown, player panel, navigator, seed 2938 and Release passed. Native gameplay and manual NVDA pending. Rollback with git revert 02f9733.

## A11Y-065 — Restore a usable dropdown on acknowledgement

- P1, origin 02f9733, candidate 807a4c5. Run `node tests/stability/dropdown-browser.cjs`. Select Asia, return the confirmation, press Enter again during the pending refresh and deliver the body. Exit 1, no new open was sent (artifacts/stability-ddreentrybefore.log).
- The dropdown retained the expanded DOM after clearing the session. Rebuild the closed control with the acknowledged value, keep focus only when still owned and clear the pending blur on a new interaction. Failed selections restore the previous closed value.
- After, an explicit second Enter opened one session. Escape preserved the acknowledged value and focus through the deferred body. A refused choice restored Asia. 115 focused, 227 JS, nine distribution, 1732 mod, seven scripts, Companion, calendar, dropdown, player panel, navigator, tactics, search, seed 2939 and Release passed. Native menus and manual NVDA pending. Rollback with git revert 807a4c5.

## A11Y-066 — Require a fresh activation at the closed dropdown

- P1, origin 807a4c5, candidate 25191cf. Run `node tests/stability/dropdown-browser.cjs`. Hold Enter through a refused selection, deliver the refresh and return focus to the control before key release. Exit 1, another /dropdown/open request (artifacts/stability-ddheldbefore.log).
- An expanded dropdown already ignored repeating Enter. The closed select still treated repeated activation keys as a new request. Consume repeated Enter and Space before priming the list, preserving held navigation keys.
- After, no repeat reopened the list before or after the body. A fresh Enter and Escape still opened and closed the session. Gate 43 passed. Native menus and manual NVDA pending. Rollback with git revert 25191cf.

## A11Y-067 — Keep global chords out of tactical selectors

- P1, origin 25191cf, candidate 3684b63. Run `node tests/stability/companion-browser.cjs`. Highlight an instruction or set-piece destination and press Alt+Enter. Exit 1 on /teaminstructions/set and /activate?id=move-id respectively (artifacts/stability-tacticglobalbefore.log and artifacts/stability-spglobalbefore.log).
- Both key handlers ran before Continue and matched the physical code without checking modifiers. Route modified keys to the existing global handlers while preserving ordinary navigation and commits.
- After, a closed instruction stayed closed and each highlighted choice sent only /continue/press. Control and Meta did not submit either choice. 115 focused, 227 JS, nine distribution, 1732 mod, seven scripts, Companion, calendar, dropdown, player panel, navigator, tactics, search, seed 2944 and Release passed. Native gameplay and manual NVDA pending. Rollback with git revert 3684b63.

## RACE-064 — Keep the old move unavailable until its replacement arrives

- P1, origin 3684b63, candidate ce577bf. Run `node tests/stability/companion-browser.cjs`. Move a player to Box Threats, acknowledge success, hold the new body and press Enter again. Exit 1, two activations (artifacts/stability-movementbefore.log).
- The selection guard expired at acknowledgement but the old control could still submit its handle. Use the existing pending destination until the next body, independently of focus ownership. Ignore repeated activation keys and retain normal navigation away.
- After, a repeated and a fresh Enter sent no additional move. The destination header received focus with its new count. All five move cases, 115 focused, 227 JS, nine distribution, 1732 mod, seven scripts, Companion, calendar, dropdown, player panel, navigator, tactics, search, seed 2945 and Release passed. Native move and manual NVDA pending. Rollback with git revert ce577bf.

## RACE-065 — Reopen the acknowledged setting as a preview

- P1, origin ce577bf, candidate 26e8371. Run `node tests/stability/companion-browser.cjs`. Select Press, confirm it and press Enter before the body. Exit 1, another /teaminstructions/set instead of a preview (artifacts/stability-tireentrybefore.log).
- The commit cleared the session but kept the open menu. Restore the closed field at acknowledgement, retain the local confirmed value and preserve the remote field's original placeholder. Ignore held activation and clear the pending blur when a new preview starts.
- After, Enter reviewed Press with its full description. The remote option re-read the current index after a fresh press. Escape kept focus through deferred body delivery. Gate 44 passed. Native instructions and manual NVDA pending. Rollback with git revert 26e8371.

## RACE-066 — Limit targeted teardown to its own menu type

- P1, origin 26e8371, candidate 177579b. Run `pwsh -NoProfile -File tests/stability/popup-close.ps1`. The fixture compiles the actual close methods and shared teardown with counting adapters and synchronous dispatch. Open region, replace it with the city search, then deliver the old close. Exit 1, one hide instead of zero (artifacts/stability-popupbefore2.log). The initial harness build required reading the cleared owner fields under the repository warning policy.
- The guard only checked mismatched owners while an ordinary stack existed. Decline a targeted close if the stack is gone or belongs to another control. Preserve idless shared teardown and the original synchronization.
- After, all eleven hide counts and the owner-clear check passed, including reused ids and repeated closes. 115 focused, 227 JS, nine distribution, 1732 mod, seven scripts, Companion, calendar, dropdown, player panel, navigator, search, failed-response fixture, seed 2950 and Release passed. The offline test models the adapter boundary. Live popup lifetime and manual NVDA pending. Rollback with git revert 177579b.

## RACE-067 — Retire stale player controls before adopting another panel

- P0, origin 177579b, candidate 4063376. Run `node tests/stability/companion-browser.cjs`. Open Ana, request Bia, then open Cai before the first close arrives. Exit 1, Ana still had aria-expanded=true (artifacts/stability-cardracebefore2.log). Clicking her surviving button sent /dropdown/select?path=&index=0&id=cai (artifacts/stability-cardracebefore3.log). The first driver used a duplicate constant name, corrected before reproduction.
- The first close callback was superseded by the new opening and never ran teardown. Remove the previous panels before starting the new request. Target the old close by owner instead of sending a blanket close.
- After, only Cai remained expanded and no old button could dispatch. Escape closed Cai and focus remained on its own card. 115 focused, 227 JS, nine distribution, 1732 mod, seven scripts, Companion, calendar, dropdown, player panel, navigator, search, popup and failed-response fixtures, seed 2951 and Release passed. This proves client-side command misdirection. Native qualification and manual NVDA pending. Rollback with git revert 4063376.

## RACE-068 — Wait for the existing search handoff

- P1, origin 4063376, candidate 9417876. Run `node tests/stability/companion-browser.cjs`. Tab from a city search to Ana and activate the card before the blur close arrives. Exit 1, /searchdropdown/close and /dropdown/close for city (artifacts/stability-searchcardbefore.log).
- The player card treated the previous search as an ordinary menu while the close was still active. Reuse the search completion and body, checking current visit, focus and actual card availability. Escape or navigation cancels the waiting request.
- After, a single close completed and Ana opened once. A pending choice also handed off correctly. Tab and Escape cancelled the deferred open. Gate 45 passed. Native gameplay and manual NVDA pending. Rollback with git revert 9417876.

## A11Y-068 — Prefer the player's new cursor position

- P1, origin 9417876, candidate 6ed62a1. Run `dotnet test FM27Access.Tests -c Release --filter FullyQualifiedName~CursorPositionRestoreTests` with the repository SDK. Save Beta, leave the list and return before Beta appears. Move to Filter and allow Beta to bind. Nineteen passed and one failed, cursor identity changed (artifacts/stability-cursorbefore.log).
- The cursor recorded the new position without cancelling its previous deferred restore. Clear the pending request on explicit movement and share that cleanup with failed and completed restores. The existing retry limit and normal restoration remain in force.
- After, the cursor stayed at Filter and no second announcement was emitted. All 20 cursor checks passed. 1733 mod, seven scripts, 115 focused, 227 JS, nine distribution, Companion, calendar, dropdown, player panel, navigator, search, popup and failed-response fixtures, seed 2956 and Release passed. Native speech and manual NVDA pending. Rollback with git revert 6ed62a1.

## BUG-008 — Prevent duplicate native instances during loading

- P1, origin 6ed62a1, candidate 61ef6de. Run `dotnet test FM27Access.Tests -c Release --filter 'FullyQualifiedName~PanelInstanceIdentityTests|FullyQualifiedName~LoadingScreenLifecycleTests|FullyQualifiedName~CursorPositionRestoreTests'` with the repository SDK. Send two ready callbacks using distinct wrappers for the same native panel and one close. Thirty-two passed and two failed. The restored panel was Loading or Squad instead of Home (artifacts/stability-panelsbefore.log).
- Loading and deferred panels bypassed the ordinary identity checks. Update the active loading wrapper without a new stack entry or announcement. Reuse the instance-aware close removal before stacking a deferred panel. Distinct same-type panels keep their ordering.
- After, 35 focused cases passed, including dismissal and interleaved deferred windows. 1736 mod, seven scripts, 115 focused JS, 227 JS, nine distribution, Companion, calendar, dropdown, player panel, navigator, search, popup and failed-response fixtures, seed 2957 and Release passed. Actual game callback sequences and manual NVDA pending. Rollback with git revert 61ef6de.

## BUG-009 — Restore the previous loading state on close and dismissal

- P1, origin 61ef6de, candidate 27ff82a. Run the three focused test classes from BUG-008. Open Home, outer load, inner load and close the inner load. Thirty-five passed and one failed. An ordinary button became current under the outer load (artifacts/stability-nestedbefore.log).
- The stack kept the panel and title but discarded loading state. Save that state and share restoration on normal and forced close. Keep the underlying loading mode silent and defer new panels until loading finishes. Clear the previous panel announcement when entering a load.
- After, all 37 focused checks passed. Both close paths kept the outer panel active and restored Squad only when the outer load ended. Gate 46 passed. Native loading order and manual NVDA pending. Rollback with git revert 27ff82a.

## EXP-001 — Preserve the restored panel profile

- P1, origin 08df343, isolated 6f3539b. Run `pwsh -NoProfile -File tests/stability/panel-profile.ps1` on the experiment branch. The fixture compiles the actual close callback and profile lookup against the real navigation and speech assemblies with a disposable host. Close a dialog on Home. Exit 1, Home restored with no active profile (artifacts/stability-profilebefore.log). The first driver build attempted to use internal logging delegates. The final driver uses the default logger.
- The hook clears the profile after the navigation callback has activated the underlying panel. Reuse the multi-panel read lookup for the current owner after an active close. An absent panel, unknown or empty name still clears it.
- After, 18 profile observations passed in quiet and ordinary routes, including unrelated closes. 1738 mod, seven scripts, 115 focused, 227 JS, nine distribution, Companion, calendar, dropdown, player panel, navigator, search, popup and failed-response fixtures, seed 2962 and Release passed. This changes a Harmony callback. Actual Unity close ordering, native title speech and manual NVDA are pending. Revert 6f3539b on the isolated branch. The audit branch was restored and rebuilt.

## BUG-010 — Remove active and inactive closed instances from history

- P1, origin 27ff82a, candidate 16a35ec. Run the focused classes from BUG-008. Open Home, Squad and Dialog. Cycle back to Squad and close its native instance through a second wrapper. Thirty-seven passed and one failed. Squad returned instead of Home (artifacts/stability-browsedbefore.log).
- The active close skipped removal from the history stack. Prune the closed instance before either close path and exit browse mode when restoring. Preserve distinct panels and the existing native comparison.
- After, 39 focused checks passed including a Continue jump and a subsequent open and close. 1740 mod, seven scripts, 115 focused JS, 227 JS, nine distribution, Companion, calendar, dropdown, player panel, navigator, search, popup and failed-response fixtures, seed 2963 and Release passed. Native lifecycle and manual NVDA pending. Rollback with git revert 16a35ec.

## A11Y-069 — Keep the last visited row until an intentional move replaces it

- P1, origin 16a35ec, candidate d363c66. Run the focused cursor tests from A11Y-068. Save Beta, return to a temporary header, open a second dialog before Beta binds and then return after it binds. Twenty passed and one failed. The cursor landed on text instead of the saved button (artifacts/stability-quickreturnbefore.log).
- A provisional first stop replaced the saved entry on departure. Leave the entry intact while the same native panel still has a pending restore. Retire outgoing requests on fresh entry or clear. Explicit moves continue to save the new position.
- After, 40 focused cursor, loading and identity checks passed. The next visit restored Beta immediately with no pending retry. 1741 mod, seven scripts, 115 focused JS, 227 JS, nine distribution, Companion, calendar, dropdown, player panel, navigator, search, popup and failed-response fixtures, seed 2964 and Release passed. Native cursor and manual NVDA pending. Rollback with git revert d363c66.

## A11Y-070 — Remember the announced replacement after a panel rebuild

- P1, origin d363c66, candidate 1fc4ca5. Run the focused cursor tests from A11Y-068. Move to Beta, rebuild with Filter and Gamma, then rebuild with Filter and Beta. Twenty-one passed and one failed. The second rescan restored Beta instead of Filter (artifacts/stability-rescanbefore.log).
- The fallback changed the cursor and speech but left the old announcement in memory. Record the new first stop when no saved row is pending. Keep successful matches silent and preserve the deferred retry window.
- After, all 41 focused cases passed including duplicate labels, repeated detachment and manual movement. Gate 47 passed. Native speech and manual NVDA pending. Rollback with git revert 1fc4ca5.

## EXP-002 — Recheck the row count when harvesting a page

- P0, origin ec0f92b, candidate 7ff93b3 on codex/stability-table-snapshot. Run `pwsh -NoProfile -File tests/stability/streamed-window.ps1`. A disposable model supplies generation-tagged rows to the production loader, slicer, reader and page store. The original failed five scenarios (artifacts/stability-windowbefore3.log). Growth missed a page, shrink retained an obsolete page and an old second page returned zero rows. Two changes produced generations 1 and 2. A separate post-scroll observation mixed generations 0 and 1 (artifacts/stability-windowpostbefore.log). The first driver needed the production tuple names.
- The harvest checked counts only within one pass. A retry discarded cached rows but retained its original page boundaries. Seed the slicer from the known count, recompute the page on the existing retry and use the provisional table path if a further count change invalidates the cache. Preserve the original timing and row budgets.
- After, all ten cases passed including stable paging, growth, shrink, first-slice changes and post-scroll invalidation. 1742 mod, seven scripts, 115 focused, 227 JS, nine distribution, eight browser fixtures, popup teardown, failed-response, seed 2969 and Release passed. Native paging and NVDA pending. Roll back with git revert 7ff93b3 after reverting its dependent fixture change.

## EXP-003 — Reconcile the season length after a fixture list changes

- P1, origin 7ff93b3, candidate 992d926. Use the same fixture with the production schedule loader. Five of seven schedule cases failed (artifacts/stability-schedulebefore.log). Growth to 120 left 100 visible, shrink to 20 reported truncation, and repeated changes or scrolling yielded mixed generations.
- Refresh the full-season limit on the bounded retry. Use the existing unloaded schedule path when a later observation invalidates the data. The ordinary table and fixture budgets and native timings stay intact.
- After, the stable and changed whole seasons passed, including all 120 rows on growth and 20 on shrink. Unstable cases returned the provisional state. All 17 combined cases passed (artifacts/stability-scheduleafter.log). Seed 2970 and the targeted gate passed, followed by a complete isolated gate. Native fixture rebind and NVDA pending. Rollback with git revert 992d926.

## RACE-069 — Finish the search handoff before adopting another dropdown

- P1, origin 9de4d94, candidate b681d88. Run `node tests/stability/calendar-browser.cjs`. Leave City with Shift+Tab and press Enter on Role. Deliver the Role reply before the search close. The first run lost Role ownership (null instead of role, artifacts/stability-race69-before.log).
- Wait for the pending close or selection and its body. Check visit, focus, field identity and command context. Buffer arrow keys, cancel on Escape or blur, and suppress opening after refusal or a changed field. The first amended test reused a replacement field in a later case. The driver now runs that replacement last (artifacts/stability-race69-debug.log).
- After, six handoffs passed. All 16 targeted commands passed, including 1742 mod, seven scripts, 227 JS, nine distribution, seven browser fixtures, EventSource, popup teardown, failed-response and seed 2976. Release passed. Controlled Chromium only. Rollback with git revert b681d88.

## RACE-070 — Defer search ownership until the previous choice is acknowledged

- P1, origin ab897b0, candidate a210fff. Run `node tests/stability/calendar-browser.cjs`. Select Role, Tab to City and press Down before the selection returns. The search opened, but the preceding selection never spoke its acknowledgement (timeout at line 349 in artifacts/stability-race70-before.log).
- Keep the pending search separate from native ownership. Wait for the selection and its body, update the query during that interval and check the visit, field, focus and acceptance. Cancel waiting on Escape, blur or navigation.
- After, five scenarios passed, including a changed query, typing alone, two cancellations and refusal. The 16 targeted commands passed, including 1742 mod, seven scripts, 227 JS, nine distribution, seven browser fixtures, EventSource, popup teardown, failed-response and seed 2977. Release passed. Controlled Chromium only. Rollback with git revert a210fff.

## RACE-071 — Wait for the preceding menu to finish opening or closing

- P1, origin 97bdcf8, candidate b27e25d. Run `node tests/stability/companion-browser.cjs`. Open Ana, Shift+Tab to City and search Lima. Deliver the player panel last. The first run returned ana instead of city (artifacts/stability-race71-before.log).
- Expose the existing open and cleanup promises for dropdowns, cards, reopens and child menus. A subsequent search waits until the pending operation ends, including closing an unwanted menu. The new search then owns the native handoff and removes the obsolete controls.
- After, the delayed card and the three dropdown-to-search cases passed, including cancellation and focus loss. All 16 targeted commands passed with seed 2978. Release and cumulative gate 48 passed. Controlled Chromium only. Rollback with git revert b27e25d.

## EXP-004 and EXP-005 — Stop a search when a render closes its popup

- P1, origin b7fcd37, candidate 0434ead on codex/stability-search-session. Run `pwsh -NoProfile -File tests/stability/search-session.ps1`. The fixture uses the production session and readback code, with a fake adapter and a deterministic interleaving at dispatcher boundaries. The original produced three null reads and returned the retired Porto result in a fourth case (artifacts/stability-searchsession-before.log). The ordinary native-filter path already handled interruption while waiting for filtered choices.
- Recheck the adapter in the dispatched visibility, text, legacy read and publication steps. End a wait immediately on teardown. Preserve the normal filter timing and the native choice verification. These two failures share one isolated change and rollback.
- After, eight cases passed including both normal selection paths, interruption at visibility, text, initial read, retry, publication and native filter wait. No null reads, retained choices or new selections after closure. Logs stability-searchsession-after2 and stability-gateexp4-16. The first focused build conflicted with the full suite writing the same test assembly (CS2012, stability-gateexp4-17). After the full suite completed, the 18 focused cases passed with --no-build. All other targeted commands passed, including 1742 mod, 227 JS, nine distribution, seven scripts, seven browser fixtures, EventSource, popup teardown, failed-response and seed 2984. Release passed on the isolated branch and again on the audit branch. Verify native render interruption, unchanged query reopening, selection and NVDA before integration. Rollback with git revert 0434ead.

## RACE-072 — Carry the pending search through a date rebuild

- P1, origin a9db365, candidate 8d99f5c. Run `node tests/stability/calendar-browser.cjs`. Confirm a calendar date, focus City and type Lond before the reply. The filter never arrived (timeout at line 419, artifacts/stability-race72-before.log).
- Wait for date acceptance and the replacement body before opening the search. During a full rebuild, transfer the pending value and caret only to the same live field on the same visit and with matching command context.
- After, the new field received Lond with the caret at offset 3 and one matching filter. Refusal, Escape and a replacement context suppressed the search. All 16 targeted commands passed including 1742 mod, seven scripts, 227 JS, nine distribution, seven browser fixtures, EventSource, popup teardown, failed-response and seed 2985. Release passed. Controlled Chromium only. Rollback with git revert 8d99f5c.

## RACE-073 — Wait for date acceptance before opening a dropdown

- P1, origin 885a9c7, candidate 559917e. Run `node tests/stability/calendar-browser.cjs`. Press Enter on a date and then Role. The refusal still sent /dropdown/open?id=role&screen=calendar (artifacts/stability-race73-before.log).
- Use the existing selection and body handoff. The first correction exposed a second failure on hard replacement, where blur cancelled the queued keyboard action (artifacts/stability-race73-after, after2 and debug logs). Rebind the pending field to its replacement before the old node leaves and check live context before the open.
- After, refusal, Escape and a changed command context suppressed opening. A successful date restored focus, opened one menu and replayed Down. All 16 targeted commands passed including 1742 mod, seven scripts, 227 JS, nine distribution, seven browser fixtures, EventSource, popup teardown, failed-response and seed 2986. Release passed. Controlled Chromium only. Rollback with git revert 559917e.

## RACE-074 — Keep date and player menu ownership separate

- P1, origin f7f8777, candidate 2c8030c. Run `node tests/stability/calendar-browser.cjs`. Press Enter on a date and then Ana. The client sent /dropdown/close?id=when before the date reply (artifacts/stability-race74-before.log).
- Close an idle calendar locally. For a pending date, wait for confirmation and the refreshed body, then verify focus, visit, control and player label. Reject the delayed opening if the card now shows another player.
- After, five cases passed covering refusal, confirmation, Escape, a different player with the same id and an idle calendar. All 16 targeted commands passed with seed 2987. Release and cumulative gate 49 passed. Controlled Chromium only. Rollback with git revert 2c8030c.

## EXP-006 and EXP-007 — Keep dropdown work on the original screen

- P0, origin 57ffdad, candidate e672e0a on codex/stability-dropdown-owner. Run `pwsh -NoProfile -File tests/stability/dropdown-owner.ps1`. The controlled dispatcher exercises production visibility, choice preparation and action identity logic with a simulated binding change. The original polled 155 times in 2821 ms after closure, issued a second ShowPopup after a panel change and returned success on stale choice preparation even after scrolling. Logs stability-dropowner-before and stability-dropowner-after2. The baseline used a minimal path stub. The candidate fixture also uses the production path resolver.
- Stop visibility waits on closure, recheck the panel before retry and on visibility, and validate action ownership inside the path resolution that precedes scrolling or selection. Keep the original deadlines. Avoid reading the full screen signature on each idle popup poll.
- After, ten assertions passed including name-only revisions, initial and mid-wait closure, stale visibility and stale choices. The closed case stopped after one observation. The unchanged owner still reopened once. All 17 targeted commands passed, seed 2992 and Release. Native panel changes, popup timing and actual selection remain unverified. Revert e672e0a after reverting its dependent change.

## EXP-008 — Recheck disabled owners

- P0, origin e672e0a, candidate cffd91c. The same fixture disabled the control after opening. Before, both the retry and scroll preparation succeeded. After, neither ran and all twelve scenarios passed (artifacts/stability-dropdisabled-before and stability-dropdisabled-after).
- Recheck availability before a retry and during path resolution. Apply the initial availability check to player cards as well. That initial card check is source-reviewed and compiled. Native disabled controls and player cards require confirmation. Rollback with git revert cffd91c.

## PERF-001 — Preserve stable focus IDs with a counter per base

- P2, origin 97f6706, candidate 6f713da. Run `pwsh -NoProfile -File tests/stability/id-registry.ps1 -Samples 15`. The original scanned suffixes from 2 each time. The base has nine characters and no hyphen, so a suffix cannot be another base. Count allocations per base, preserving all ordinal output and clearing the pool at the original boundary.
- The fixture compares the exact unique output against 573003e, including after each reset. Regression coverage interleaves two keys through 1000 occurrences in two successive renders. Results and sample dispersion are in the stress record.
- All 17 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, seven browser fixtures, EventSource, popup teardown, failed-response, ID comparison and seed 2997. Release passed. No native frame measurements. Rollback with git revert 6f713da.

## BUG-011 — Validate live update payloads before writing to the page

- P2, origin 16e5767, candidate ff0b2c0. Run `node tests/stability/companion-browser.cjs`. Inject null, a JSON array, a shadowed hasOwnProperty, a null label and a nested object. The first run raised two browser errors (artifacts/stability-values-before.log).
- Require a map, string display values and a valid optional revision. Iterate own keys and avoid treating inherited property names as evidence of an earlier missing element.
- After, malformed values caused no errors, commands or label changes. A later valid update still changed the intended label, including in a mixed payload. All 16 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, seven browser fixtures, EventSource, popup teardown, failed-response and seed 2998. Release passed. Controlled Chromium only. Rollback with git revert ff0b2c0.

## RACE-075 — Reconcile text and search values in native read order

- P1, origin c01ffc5, candidate 43959a5. Run `node tests/stability/companion-browser.cjs`. Deliver body 220 then update 219. The current label Fresh became Old player (artifacts/stability-race75-before.log). The server supplies native observation order in X-FM-Screen-At and __fm_value_at.
- Keep the newest plain text or input value per current id. Drop the earlier revision and reconcile newer observations after both body paths. Retire values on an owner change, a newer body, an absent element or a changed control. Keep the active editor protected.
- After, the older event, late morph, hard replacement, search box, newer body, changed visit and focused draft all passed. The first hard-replacement driver expected a push into a focused search field. Moving focus to the card before the push restored the intended test setup (artifacts/stability-race75-after2 and after3). All 16 targeted commands passed with seed 2999. Release and cumulative gate 50 passed. Controlled Chromium only. Rollback with git revert 43959a5.

## RACE-076 — Retain incoming values until the matching body arrives

- P1, origin 72bfd82, candidate 8d2c615. Run `node tests/stability/companion-browser.cjs`. While a body is outstanding, send a newLabel value at 232 then a body at 231 introducing that label. The first run displayed Previous label instead of Newest label (artifacts/stability-race76-before.log).
- Retain the newest observation per missing id during a refresh. A new screen can also reuse a current id, so keep its values separate until its own body arrives. Apply only newer matching observations through the existing value patchers. Clear pending work on a changed owner or fetch failure.
- After, the new label, reused card, new dropdown, later body and discarded missing entry all passed with an empty pending map and an intact edited value. All 16 targeted commands passed with 1743 mod, seven scripts, 227 JS, nine distribution, seven browser fixtures, EventSource, popup teardown, failed-response and seed 3006. Release passed. Controlled Chromium only. Rollback with git revert 8d2c615.

## EXP-009 — Preserve the native name observation in a composite screen

- P2, origin 62babb8, candidate e46174c on codex/stability-name-observation. Run `pwsh -NoProfile -File tests/stability/name-observation.ps1`. The extracted method and production screen identity contract observed time 130 instead of 110 when a filter or Navigator followed the names segment. See stability-names-before and stability-names-after.
- Match the exact name segment at the end or between delimiters. Keep the native screen guard and poll fallback. This addresses timestamp ordering. The effect on actual render counts is unmeasured.
- Eight cases passed, including a new binding, changed filter, old revision, different revision prefix and first screen. All 17 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, seven browser fixtures, EventSource, popup teardown, failed-response and seed 3007. Both isolated and restored audit Release builds passed. Native callback timing and focus pending. Rollback with git revert e46174c.

## RACE-077 — Order the live value owner by native read time

- P1, origin d71cdeb, candidate 5b98e4c. Run `node tests/stability/companion-browser.cjs`. Deliver an optimistic body at 240, start the next read and deliver update 242 before body 241. The active card showed Base instead of Latest card (artifacts/stability-optimistic-before.log).
- Prefer a completed body with a later native timestamp than the last observed screen. A delayed notification of that same rendered owner keeps its pending values. A new owner starts clean.
- After, the label survived the late notification, while a new visit deferred its own values until its body arrived. All 16 targeted commands passed with 1743 mod, seven scripts, 227 JS, nine distribution, seven browser fixtures, EventSource, popup teardown, failed-response and seed 3009. Release passed. Controlled Chromium only. Rollback with git revert 5b98e4c.

## EXP-010 — Refresh after a detached source disappears during a read

- P1, origin 63c28f8, candidate 8e19bd1 on codex/stability-live-source. Run `pwsh -NoProfile -File tests/stability/stale-source.ps1`. The controlled adapter throws after detachment while another element stays readable. The actual snapshot, value diff and SSE decision omitted the broken source, with no changed values and no refresh (artifacts/stability-stale-before.log).
- Signal one structural update for a detached read failure and release the related subject and contract tracking. Preserve warning-only handling of attached read failures to avoid repeating an unreadable read.
- After, both detached marker and detached exception requested exactly one refresh. The attached exception logged its expected warning and requested none. All 18 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, seven browser fixtures, EventSource, popup teardown, failed-response, seed 3018 and 10,000 value transitions at seed 3019. Isolated and restored audit Release builds passed. Verify native detach, refresh frequency and reader focus before integration. Rollback with git revert 8e19bd1.

## RACE-078 — Reconcile submitted text after the native reply

- P1, origin c8d3a67, candidate 24d7841. Run `node tests/stability/companion-browser.cjs`. Type Unavailable name, Tab out, refocus and deliver the refusal with the authoritative value Existing. Exit 1, still Unavailable name (artifacts/stability-text-before.log).
- Extend the numeric edit guard to ordinary text submissions. A newer draft stays protected. The protected password route retains its existing body-only path without saving the submitted value in the guard.
- After, a refusal and normalized text reconciled with focus retained, an earlier body preserved the draft and a newer draft survived the first reply. Four submissions produced four requests. All 17 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, seven browser fixtures, EventSource, popup teardown, failed-response, seed 3020 and 10,000 value transitions at seed 3021. Release passed. Controlled Chromium only. Rollback with git revert 24d7841.

## RACE-079 — Only announce the latest submitted value

- P1, origin 8eafd5b, candidate b6f0cb4. Run `node tests/stability/companion-browser.cjs`. Submit Alpha and Beta, deliver Beta first and Alpha last. The browser spoke both in reverse order (artifacts/stability-text-order-before.log).
- Track submission order within the existing edit guard. Keep the authoritative body read after each response and suppress stale feedback. This covers speech order without assuming the order of native writes.
- After, both response orders retained the latest announcement and final observed value. All 17 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, seven browser fixtures, EventSource, popup teardown, failed-response, seed 3022 and 10,000 value transitions with seed 3023. Release passed. Controlled Chromium only. Rollback with git revert b6f0cb4.

## EXP-011 — Wait for the text edit before activating a button

- P0, origin 6c04fab, candidate 3fbee89 on codex/stability-form-order. Run `node tests/stability/companion-browser.cjs`. Type Final, Tab to Confirm and press Enter while the edit is outstanding. The browser immediately sent both requests (artifacts/stability-text-confirm-before.log).
- Retain pending ordinary text requests on the current visit. Wait for replies and the refreshed form. Recheck the button label, context and availability. A declined edit, a replacement or a navigation suppresses the pending activation. The password path is outside this experiment.
- After, a confirmed edit triggered one action even with repeated Enter. A refused edit, changed label and navigation sent none. The first driver waited for the end of the second refresh before releasing it. The first JS gate also exposed an isolated transport stub without a button helper or a pending edit. Corrected the driver and limited tracking to a real ordinary field. Logs stability-text-confirm-after2, after3, gateexp11-1, exp11-unit and exp11-unit2. A fresh 28-command gate and Release passed. Native form confirmation, Cancel, alternative tabs, keyboard and NVDA behavior remain essential before integration. Rollback with git revert 3fbee89.

## EXP-012 — Verify the original date control before confirmation

- P0, origin 8728135, candidate 8596553 on codex/stability-date-owner. Run `pwsh -NoProfile -File tests/stability/date-owner.ps1`. The real date orchestration ran with a controlled adapter. The old handler sent confirmation in three invalid states, while a changed screen correctly refused it (artifacts/stability-date-owner-before.log).
- Revalidate the ordinary field through its registered native pointer and retain the existing non-scrolling guard for a virtual condition. Check popup visibility and the exact day before confirming. Use the same ownership check before cleanup and readback.
- After, seven cases passed, including normal and conditional selection, changed screen and row, closure, disabled day and replacement. The disabled day cancelled once. No stale control was confirmed or cancelled. All 18 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, seven browser fixtures, EventSource, popup teardown, failed-response, seed 3031 and 10,000 value transitions at seed 3032. Isolated and restored audit Release builds passed. Actual popup lifetime, date readback and NVDA require validation. Rollback with git revert 8596553.

## EXP-013 — Isolate the first native attachment read

- P1, origin b42e0a1, candidate 78a0170 on codex/stability-panel-callbacks. Run `pwsh -NoProfile -File tests/stability/panel-callbacks.ps1`. Exercise the observer queue and guarded entry with a failing attachment, a detached panel and a live one. Before, the exception escaped, two items remained and neither follow-up ran on that frame (artifacts/stability-observer-before.log).
- Use the existing guarded attachment read in AnnounceOpened instead of reading it first outside the guard. After, the error was isolated, the live panel was observed once, the queue drained and both follow-ups ran. No same-frame reentry. All 18 targeted commands passed, including seeds 3033 and 3034 and Release. Actual Unity lifetime and speech pending. Revert 78a0170 after the dependent change.

## EXP-014 — Bound an explicit Back permit

- P1, origin 78a0170, candidate 5e52a96. Run `pwsh -NoProfile -File tests/stability/back-window.ps1`. The production prefix admitted a late event at frames 20 and 30 after unused allowances at 12 and 25. See stability-back-before and stability-back-after.
- Consume the explicit allowance once within the existing three-frame button budget. Keep the independent button window and inactive pass-through. All 15 cases passed including immediate and deferred actions, expiry, clearing and a frame reset. Native delayed Back callbacks and real navigation require confirmation. Rollback with git revert 5e52a96.

## EXP-015 — Revalidate the deferred history command

- P1, origin 9481130, candidate eb770c0 on codex/stability-edit-owner. Run `pwsh -NoProfile -File tests/stability/edit-owner.ps1`. The real native history orchestration used a disposable panel and event model. Each of four stale scenarios called the renewal stub once (artifacts/stability-edit-owner-before.log).
- Keep the original operation and check attachment, panel ancestry, current event identity and action id before renewing. Retain the existing scope, foreground, target and Revert readiness checks.
- After, ten cases passed. Undo, Redo and a clean Revert each renewed once. Stale cases and an enabled Revert did not renew. All 18 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, seven browser fixtures, EventSource, popup teardown, failed-response, seed 3040 and 10,000 live transitions at seed 3041. Both Release builds passed. Verify real edit sessions, including replacement callbacks, before integration. Rollback with git revert eb770c0.

## RACE-080 — Keep history commands tied to their original visit

- P1, origin c796f45, candidate c26a434. Run `node tests/stability/companion-browser.cjs`. Hold a body request, press Alt+Left Bracket, change screens and deliver the new page. The browser sent /history?dir=back on that page (artifacts/stability-history-await-before.log).
- Check the original owner and visit after waiting for the history index. Cancel a displaced intent with feedback and preserve the existing deadline. A name-only revision remains eligible.
- After, a change and an away-and-back transition sent no history commands. A name-only revision sent exactly one. All 17 targeted commands passed with seeds 3042 and 3043. Release and cumulative gate 52 passed. Controlled Chromium only. Rollback with git revert c26a434.

## EXP-016 and EXP-017 — Verify pitch actions independently of move availability

- P1 and P0, origin 82f0e40, candidate b8a9959 on codex/stability-pitch-identity. Run `pwsh -NoProfile -File tests/stability/pitch-identity.ps1`. The real handle and shirt lookup ran with disposable pitch, binding and button models. The first fixture needed an indexable hierarchy. The original then threw for an absent indicator and sent three unverified role actions (artifacts/stability-pitch-identity-before2.log).
- Treat a missing indicator as unavailable. Require the original person identity for role and instruction actions. Keep movement gated on a known phase. The same player can still use role and instruction actions while the phase is absent.
- After, all 14 cases passed including a changed player, pitch, phase, slot, tactic and missing identity. All 20 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3050 and 10,000 live transitions at seed 3051. Both Release builds passed. Verify native combined pitch, move availability and visible player actions before integration. Rollback with git revert b8a9959.

## A11Y-071 — Announce unavailable player actions and keep the source focused

- P1, origin c6baaa6, candidate f75f24e. Run `node tests/stability/pitch-browser.cjs`. Open a menu for a player with an empty movement id. The driver first referenced the new case before its previous reply. After placing the case last, the option lacked aria-disabled (artifacts/stability-pitch-menu-before2.log).
- Mark unavailable actions in the menu and handle their activation locally with feedback and focus return. Check availability on each open.
- After, the unavailable movement and role sent no game commands. The available role activated exactly once and the next player's movement was available. All 19 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3052 and 10,000 value transitions at seed 3053. Release passed. Controlled Chromium only. Rollback with git revert f75f24e.

## A11Y-072 — Require a fresh press after opening a pitch menu

- P1, origin d9e4606, candidate 5bc716b. Run `node tests/stability/pitch-browser.cjs`. Hold Enter in the player grid through menu opening. The repeat sent /activate?id=ana-role&screen=tactics (artifacts/stability-pitch-held-before.log).
- Consume repeated activation keys in pitch cells and menu items. Keep ordinary arrows and the global modifier shortcuts available.
- After, held Enter and Space left the menu open. Modified keys did not choose a role. Repeated Enter in the movement grid kept the destination focused without dispatching a move. All 19 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3054 and 10,000 value transitions at seed 3055. Release passed. Controlled Chromium only. Rollback with git revert 5bc716b.

## A11Y-073 — Retire the abandoned pitch selection on focus loss

- P1, origin 6e3769a, candidate 9dced59. Run `node tests/stability/pitch-browser.cjs`. Tab out from the player menu and the movement grid. Both stayed visible (artifacts/stability-pitch-tab-before and stability-pitch-tab-before2).
- Close the local interaction when focus moves outside its menu or grid, without taking focus from the new destination. A pending move still owns its response, and moves inside one widget preserve its state.
- After, both cases closed and Shift+Tab returned to the source player. Pending moves and the existing keyboard and focus checks passed. All 19 targeted commands passed including seeds 3056 and 3057. Release and cumulative gate 53 passed. Controlled Chromium only. Rollback with git revert 9dced59.

## A11Y-074 — Resolve the live pitch destination at completion

- P1, origin 0b5e60a, candidate d1f1069. Run `node tests/stability/pitch-browser.cjs`. Move Ana, replace the grid and deliver the swap. Focus ended on the document instead of bc-MCR (artifacts/stability-pitch-pending-before.log).
- Resolve the destination cell through the actual current pitch after its source has been revalidated. Preserve deliberate focus changes.
- After, a confirmed move reached Ana, a refusal returned to the source and a user who pressed Tab retained Next. All 19 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3063 and 10,000 value transitions at seed 3064. Release passed. Controlled Chromium only. Rollback with git revert d1f1069.

## A11Y-075 — Follow a confirmed swap after an early update

- P1, origin 091e4fc, candidate 3d1152c. Run `node tests/stability/pitch-browser.cjs`. The changed lineup arrived before the swap reply. Expected bc-MCR, observed bc-MC (artifacts/stability-pitch-early-swap-before.log).
- The pending request remembers the focus restored during the early update. Only a confirmed move in that pitch with focus still there follows the destination.
- After, focus followed Ana to bc-MCR. Tab stayed on Next and refusal kept the source. All 19 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3065 and 10,000 value transitions at seed 3066. Release passed. Controlled Chromium only. Rollback with git revert 3d1152c.

## A11Y-076 — Preserve role and instruction focus

- P1, origin 85981d5, candidate f6bb2b6. Run `node tests/stability/pitch-browser.cjs`. On a cell with role and instructions but no move handle, a hard refresh closed the menu. Expected visible, observed hidden (artifacts/stability-pitch-role-only-before.log).
- Keep the menu only when its owner and highlighted command still match. With the same handles, the instructions item retained focus. When its handle changed, focus returned to the player.
- All 19 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3067 and 10,000 value transitions at seed 3068. Release passed. Controlled Chromium only. Rollback with git revert f6bb2b6.

## RACE-081 — Honor renewed intent during a remote instruction read

- P1, origin c791962, candidate 5e6f5ac. Run `node tests/stability/companion-browser.cjs`. Press Down, Escape and Home before the remote read returns. Expected the first setting, observed a collapsed control (artifacts/stability-remote-reopen-before.log).
- Treat focus loss as cancellation. Start a fresh key buffer on renewed input while keeping the same pending read. Limit loading feedback to the active control.
- After, Home selected Hold once. Tab and return without input stayed collapsed. A new Enter loaded the actual option and ignored the earlier End. All 28 commands and Release passed in cumulative gate 54. Controlled Chromium only. Rollback with git revert 5e6f5ac.

## EXP-018 and EXP-019 — Bind paired instruction operations to their editor

- P0 and P1, origin 8f8ea16, candidate 14adcbb on codex/stability-pair-editor. Run `pwsh -NoProfile -File tests/stability/pair-editor.ps1` there. The real paired editor methods run against a disposable card tree. The original read a replacement value and clicked a replaced, rebound or disabled button. A replacement after the click also returned ok (artifacts/stability-pair-editor-before2.log).
- Capture the bound card as it becomes ready. Require its pointer and binding for each read, action and verification, and check availability before clicking. The intermediate identity-only attempt still accepted a replacement between readiness and capture (artifacts/stability-pair-editor-identity.log). The next attempt isolated the disabled button failure.
- After, all seven cases passed. No new card received a click or close. The late replacement could not confirm the action. Normal reads, single commits, cleanup and disabled feedback passed. All 20 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3074 and 10,000 value transitions at seed 3075. Both Release builds passed. Check real editor rebinding and pair values before integration. Rollback with git revert 14adcbb.

## RACE-082 — Order bodies against every screen observation

- P1, origin 2b082b9, candidate 9b044cd. Run `node tests/stability/companion-browser.cjs`. Interrupt the stream, hold a body from an intermediate dialog and reconnect to the original squad. The old response switched the current token to missed-dialog (artifacts/stability-reconnect-same-before.log).
- Count all screen observations independently of owner changes. A new observation invalidates an overtaken body from another owner. The original unit driver only incremented the visit revision, so the first run failed in core-history (artifacts/stability-gater82-0.log). The driver now delivers the actual observation through consumeScreenEvent.
- After, the original page and Next focus survived. A matching fresh body applied normally and an open instruction survived the reconnect. Repeated all 19 commands successfully including 1743 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3076 and 10,000 value transitions at seed 3077. Release passed. Controlled Chromium and loopback only. Rollback with git revert 9b044cd.

## RACE-083 — Handle renewed and abandoned dropdown previews

- P1, origin 7f1a1ff, candidate 9c4c3cb. Run `node tests/stability/dropdown-browser.cjs`. The first fixture expected an automatic body after ordinary Escape. With an explicit refresh, End, Escape and Down left the dropdown closed (artifacts/stability-dropdown-reopen-before2.log). Tab and return alone reopened the list (artifacts/stability-dropdown-focus-before.log).
- Reset the key buffer on new input after cancellation and abandon the old preview on actual focus transfer. A live value rebuilding the focused select remains eligible.
- After, renewed input yielded the expected option on a single open. Tab without new intent closed the orphan. A foreground value change preserved focus, the preview and its new value on cancel. All 19 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3078 and 10,000 value transitions at seed 3079. Release passed. Controlled Chromium only. Rollback with git revert 9c4c3cb.

## RACE-084 — Wait for the same owner to finish closing

- P1, origin 37b6909, candidate 0ea444d. Run `node tests/stability/dropdown-browser.cjs`. Open Region, press Escape and Down before the close response. Expected only the close in flight, observed a second open at the same time (artifacts/stability-dropdown-close-order-before.log).
- Wait for the confirmed close and any resulting body before reopening the same dropdown or card. A refused close, cancellation or changed context discards that intent. Other owners retain independent close handling.
- After, one close preceded one open and Down selected Europe. A different card opened independently. The unit case previously delivered a second same-id response before the close and was updated to assert the new dispatch order. The calendar mock used Closed. instead of the actual Dropdown closed. and triggered extra feedback (artifacts/stability-gate55-17.log). With the corrected mock and scoped feedback all 28 commands and Release passed. Native ordering remains pending. Rollback with git revert 0ea444d.

## RACE-085 — Scope pending actions and replies to the condition context

- P1, origin 85dc05e, candidate fc5e3db. Run `node tests/stability/companion-browser.cjs`. Press a condition connector, replace the rule with the same id and a new command context, then press again. The second command was missing (artifacts/stability-condition-button-before.log).
- Compare the native context on action admission, retirement and reply. The first implementation mishandled an ordinary non-checkbox action and timed out in the opening dialog (artifacts/stability-condition-button-after.log). Corrected the guard for that path.
- After, the new command ran once. The old refusal and a lost response could not speak over the replacement. The checkbox retained focus. All 19 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3085 and 10,000 value transitions at seed 3086. Release passed. Controlled Chromium only. Rollback with git revert fc5e3db.

## RACE-086 — Keep select adjustments in submission order

- P1, origin fff0622, candidate 4790797. Run `node tests/stability/companion-browser.cjs`. Adjust a condition, replace its context, adjust again and deliver the old reply last. The browser spoke 16 followed by 12 (artifacts/stability-condition-step-before.log).
- Use the select's existing edit ordering and context for step feedback. Preserve the native commands and their reconciliation reads.
- After, only 16 was announced. Two further adjustments in a single context announced the latest value 18 and cleared their guard. Existing preset and ordinary stepper focus passed. All 19 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3087 and 10,000 value transitions at seed 3088. Release passed. Controlled Chromium only. Rollback with git revert 4790797.

## EXP-020 and EXP-021 — Validate the delayed native sort announcement

- P1, origin 0b1e1b8, candidate 1ce576d on codex/stability-sort-feedback. Run `pwsh -NoProfile -File tests/stability/sort-feedback.ps1` there. The actual delayed callback and ActionScreen ran with disposable column and dispatcher models. Four stale callbacks announced Age and a repeated sort spoke the final direction twice (artifacts/stability-sort-feedback-before.log).
- Preserve the existing 250 ms settle and game click. Check the current screen, visible header, caption and newest sort revision on the main thread before reading the direction.
- After, all eight cases passed. No stale reads occurred. Two clicks produced one announcement. A name-only revision retained its feedback, and both sorted and unsorted states passed. All 20 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3089 and 10,000 value transitions at seed 3090. Both Release builds passed. Verify real table ownership and speech before integration. Rollback with git revert 1ce576d.

## RACE-087 — Retire page turns on screen departure

- P1, origin abed770, candidate f720d2e. Run `node tests/stability/pager-browser.cjs`. Turn the page, leave the screen, return and deliver the first reply. It announced Page 2 of 3 and requested another body (artifacts/stability-pager-visit-before.log).
- Clear outstanding turns when the owner changes through either a screen event or a body. A reply or transport failure must still own its turn to affect the browser.
- After, both round trips kept their focus and the first row. A name-only change preserved the later valid turn. The first cumulative run exposed an absent pager in the standalone core fixture (artifacts/stability-gate56-0.log). Made the cleanup conditional. All 28 commands and Release passed on repeat. Controlled Chromium only. Rollback with git revert f720d2e.

## RACE-088 — Track body visits independently of stream events

- P1, origin 1560642, candidate b05f8fc. Run `node tests/stability/companion-browser.cjs`. Hold an activation, deliver two bodies that leave and return to the report, then refuse the action. The refusal spoke and triggered another body (artifacts/stability-visit-only-body-before.log).
- Capture the document visit alongside the stream revision for form actions, edit replies and failures. A name-only revision remains eligible.
- After, old button, radio, text and lost-response cases produced no stale speech or refresh. The current refusal remained audible. The expanded fixture first reused an existing identifier, then mistakenly awaited its deliberately held edit. Renamed the fixture and corrected dispatch. Stopped the obsolete isolated browser run and verified its child exited. All 19 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3096 and 10,000 value transitions at seed 3097. Release passed. Controlled Chromium only. Rollback with git revert b05f8fc.

## RACE-089 — Scope status, descriptions and match taps to a visit

- P1, origin bac4df0, candidate ac3f8a7. Run `node tests/stability/companion-browser.cjs`. Hold three readouts while two bodies leave and return to the same page. All three old replies spoke (artifacts/stability-visit-readout-before.log).
- Capture the visit for each read and tap. Keep the existing double-tap timing and order for a continuous visit.
- After, all three old replies stayed silent. Fresh readings and name-only updates worked. The command fixture verified a new tap did not inherit a previous visit. All 20 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3098 and 10,000 value transitions at seed 3099. Release passed. Controlled Chromium only. Rollback with git revert ac3f8a7.

## RACE-090 — Scope shortcut feedback and duplicate suppression

- P1, origin 93f5fad, candidate 4eca38e. Run `node tests/stability/companion-browser.cjs`. Withhold holiday, bookmark and Continue responses, issue two bodies that leave and return, then release the refusals. Three old announcements and a new body read followed (artifacts/stability-shortcuts-visit-before.log).
- Use the shared visit guard for these responses and scope refusal suppression to the actual Continue context. Preserve the history command and pending press contracts.
- After, all three stale refusals were silent. A current refusal spoke once and became eligible again after a departure. Repeated Alt+Enter still dispatched once. All 28 commands and Release passed. Controlled Chromium only. Rollback with git revert 4eca38e.

## RACE-091 — Retire pending key assignments on departure

- P0, origin 551ef20, candidate 2ba48fe. Run `node tests/stability/companion-browser.cjs`. Hold Control, queue L and replace the screen twice without an event. The reused input received the old KeyL command after the Control reply, accompanied by old speech and a refresh (artifacts/stability-keycapture-visit-before.log).
- Require the current visit as well as the original field, label and native availability before dispatch and feedback.
- After, the previous visit sent no more commands and produced no speech or body read. A fresh Control+J ran in order and the readonly state was retained. All 28 commands and Release passed. Controlled Chromium only. No game or personal key binding was changed. Rollback with git revert 2ba48fe.

## EXP-022 and EXP-023 — Verify the live chart cell before reduction

- P0, origin 968e758, candidate cbe944b on codex/stability-attribute-chart. Run `pwsh -NoProfile -File tests/stability/attribute-chart.ps1`. The real chart reduction and cell activation ran on disposable table, adapter and dispatcher models. The initial fixture needed explicit initializers and per-scenario chart state. The corrected baseline clicked the replaced row, unchecked toggle, different control and abandoned screen (artifacts/stability-chart-before3.log).
- Carry the compose token and captured row identity into the existing handle. Only a checked toggle can receive this chart action after binding and geometry settle. Keep the re-read after an attempt, even when the live setting has already changed.
- After, all six cases and the ordinary button control passed. Four stale scenarios made zero clicks. The two valid rows were unticked once, including the inherited row without a reference id. All 29 cumulative commands and both Release builds passed. Verify native chart bindings, absent identity, selection and refresh cost before integration. Rollback with git revert cbe944b.

## EXP-024 and EXP-025 — Retain the raw mentoring controls for incomplete data

- P1, origin f9397f6, candidate 20c9cdb on codex/stability-mentoring-matrix. Run `pwsh -NoProfile -File tests/stability/mentoring-matrix.ps1` there. The actual reader used disposable binding and visual trees. After removing an unused fixture field, four invalid diagrams emitted tables and hid their keys (artifacts/stability-mentor-before2.log).
- Require one player per identity and one unambiguous visible arrow per represented pair. Keep raw stops and the graph key when a visible arrow lacks its binding. Preserve hidden-template omission and the marker for a missing score on a known pair.
- After, all nine cases passed. A three-player matrix retained all six directed localized scores and empty diagonal cells. All 20 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3115 and 10,000 value transitions at seed 3116. Both Release builds passed. Verify live graph visibility, profile links and partial binding before integration. Rollback with git revert 20c9cdb.

## EXP-026 and EXP-027 — Keep gaps and visible league form ownership

- P1, origin ee75769, candidate 57c4f22 on codex/stability-team-form. Run `pwsh -NoProfile -File tests/stability/team-form.ps1`. The reader and formatter ran with disposable list bindings and Portuguese result letters. The original returned 2V across missing data, accepted duplicate and invalid indices, and chose the hidden win instead of the visible defeat (artifacts/stability-team-form-before.log). A conflicting second value produced 3V (artifacts/stability-team-form-ambiguous.log).
- Preserve missing positions as gaps, report ambiguous results and bound sparse indices using the existing five-result window. Check visibility when resolving a named list.
- After, all 12 cases passed, including V, unavailable, V across a gap and D for the visible loss. All 20 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3117 and 10,000 value transitions at seed 3118. Both Release builds passed. Verify live list order, visibility and capture cost before integration. Rollback with git revert 57c4f22.

## EXP-028 and EXP-029 — Require a unique visible position before consolidating

- P0 and P1, origin 905231f, candidate 4d80b9f on codex/stability-position-picker. Run `pwsh -NoProfile -File tests/stability/position-picker.ps1`. The production picker and pitch geometry used disposable indicator and button trees. Hidden elements displaced the active selection, and four ambiguous variants returned incomplete maps (artifacts/stability-position-before2.log).
- Accept only visible, uniquely mapped buttons. An unmappable control declines the grid so the ordinary walk can retain the original elements. Empty positions remain empty.
- After, all eight cases passed. All 20 targeted commands passed including 1743 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3119 and 10,000 value transitions at seed 3120. Both Release builds passed. Verify recruitment and transfer adverts, visibility and fallback in the game before integration. Rollback with git revert 4d80b9f.

## BUG-012 — Preserve all visible text in a match statistic

- P1, origin 690045e, candidate 5bd1854. Run `dotnet test FM27Access.Tests -c Release --filter FullyQualifiedName~MatchStatsHtmlTests` with the repository SDK. Eight passed and one failed. The input 21 / 43, 48%, 3 blocked lost its final value (artifacts/stability-matchstats-before.log).
- Fold only the exact two-value pair. Preserve extra data in order and keep the existing whitespace, escaping and mirrored pair contracts.
- After, all nine focused cases passed. A third percentage also remained visible. All 19 targeted commands passed including 1744 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3121 and 10,000 value transitions at seed 3122. Release passed. Offline formatter only. Rollback with git revert 5bd1854.

## EXP-030 and EXP-031 — Validate visible match-stat comparison rows

- P1, origin 44503a4, candidate bd0703d on codex/stability-match-stat-reader. Run `pwsh -NoProfile -File tests/stability/match-stat-reader.ps1`. The production comparison reader and formatter ran on disposable UI trees. Eight cases showed stale values or silently omitted text (artifacts/stability-match-reader-before.log).
- Walk visible children, require one stat label and two populated team cells, and preserve the generic walk for an incomplete or ambiguous comparison. Keep the original optional team-header behavior.
- After, all 11 cases passed, including a mirrored percentage and a missing team heading. All 20 targeted commands passed including 1744 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3123 and 10,000 value transitions at seed 3124. Both Release builds passed. Verify real Key and Advanced Stats layouts before integration. Rollback with git revert bd0703d.

## EXP-032 and EXP-033 — Preserve the chronological player rating series

- P1, origin b15d837, candidate e65ea4c on codex/stability-player-form. Run `pwsh -NoProfile -File tests/stability/player-form.ps1`. The actual pip reader and formatter ran on disposable lists and binding roots. The original compressed missing results, accepted duplicate or invalid positions and returned hidden ratings (artifacts/stability-player-form-before.log).
- Preserve positions in the model, reject ambiguous indices and prevent a sparse outlier from creating a huge placeholder list. Limit both reading paths to visible elements. Keep the inherited realized-list fallback and full history order.
- After, all 15 tile cases and the complete 30-point history passed. The missing middle rating remained unavailable. All 20 targeted commands passed including 1744 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3125 and 10,000 value transitions at seed 3126. Both Release builds passed. Verify the native player tile and extended history before integration. Rollback with git revert e65ea4c.

## EXP-034 and EXP-035 — Verify the primary squad status badge

- P0 and P1, origin f4f4531, candidate 95a8d8f on codex/stability-status-flags. Run `pwsh -NoProfile -File tests/stability/status-flags.ps1`. The actual status reader used disposable badge and overflow records. Missing or hidden visible roots promoted the overflow flag. A detached badge supplied the wrong cell (artifacts/stability-flags-before.log).
- Require a readable primary badge before returning an overflow list. Finish the bounded ancestor walk at the actual cell. Preserve the native empty-record exception and the existing gap marker.
- After, all ten cases passed. Both legitimate flags stayed in order. Broken sources failed locally, and an unrelated widget kept its normal rendering. All 20 targeted commands passed including 1744 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3127 and 10,000 value transitions at seed 3128. Both Release builds passed. Verify real badge ownership and activation before integration. Rollback with git revert 95a8d8f.

## BUG-013 — Keep the last representable page and its rows

- P2, origin df94a29, candidate f28e0a4. Run `dotnet test FM27Access.Tests -c Release --filter 'FullyQualifiedName~TablePagingTests|FullyQualifiedName~StreamedTableReaderTests'` with the repository SDK. The controlled maximum count returned a negative page count, the wrong last window and zero rows. Three failed and 42 passed (artifacts/stability-paging-limit-before.log).
- Calculate the page count without adding to the total. Cap the exclusive boundary at the largest count in both the reader and the loader. Preserve the existing slice size and timing.
- After, all 45 focused cases passed. A synthetic final page returned 47 valid indices with no extra scroll. All 20 targeted commands passed including 1747 mod, seven scripts, 227 JS, nine distribution, ten browser fixtures, EventSource, popup teardown, failed-response, seed 3129 and 10,000 value transitions at seed 3130. Release passed. No such row count was observed in the game. Rollback with git revert f28e0a4.

## BUG-014 — Preserve the last valid score and accept the next valid update

- P2, origin 65ffbfc, candidate dd9c029. Run `node tests/stability/companion-browser.cjs`. The injected infinite revision replaced Porto 0–0 Braga with Invalid (artifacts/stability-score-invalid-before.log).
- Require a nonnegative safe integer, retaining the unversioned path. After, five malformed revisions leave the original score intact and revision 405 displays Porto 1–0 Braga. All 19 targeted commands passed including 1747 mod, seven scripts, 227 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3131 and 10,000 value transitions at seed 3132. Release passed. Controlled Chromium only. Rollback with git revert dd9c029.

## RACE-092 — Bind set-piece feedback to its originating visit

- P1, origin aae2278. Run `node tests/stability/companion-browser.cjs`. The delayed Up response on the reused row issued an extra /body?c=1 (artifacts/stability-takers-before.log). After, the new row retains focus with no pending action or request. The ordinary move, removal and keyboard cases still pass. Rollback with git revert b6d97ef.

## RACE-093 — Keep filter feedback and the delayed read in the originating inbox

- P1, origin aae2278. Run `node tests/stability/inbox-browser.cjs`. The delayed response sent /speak?text=Obsolete%20filter%20result after the return (artifacts/stability-inbox-return-before.log). After, the old response sends no request. The current filter, row movement and user-choice cases pass. The isolated message fixture now loads the production visit helper. Rollback with git revert b6d97ef.

## RACE-094 — Use the current menu visit for debounced results

- P2, origin aae2278. Run `node tests/stability/navigator-browser.cjs`. A previous count of 37 was spoken after an HTTP-only departure and return (artifacts/stability-navigator-return-before.log). After, the timer completes silently and current counts are still reported. Controlled Chromium only. Rollback with git revert b6d97ef.

## RACE-095 — Release the old calendar on a new body

- P1, origin 65728f6. Run `node tests/stability/calendar-browser.cjs`. Start the body, open the leap-day calendar, select the date and deliver the different page. The old owner when survived (artifacts/stability-calendar-away-before.log). After, the gate is clear, a return succeeds and the old selection reply produces neither feedback nor a read. Same-screen deferral remains covered. Rollback with git revert 05730b1.

## RACE-096 — Recheck the visit before a queued match command

- P1, origin 65728f6. Run `node --test tests/companion/match-player-change.test.cjs`. Advancing the body visit twice while keeping the event revision fixed produced two requests instead of one for each deferred command (artifacts/stability-queued-before.log). All 53 tests pass after the change, including one selection request and no follow-up or stale speech on return. The queue model isolates the transport guard. No native action was sent. Rollback with git revert 05730b1.

## RACE-097 — Retire the delayed squad read on a screen change

- P2, origin 65728f6. Run `node tests/stability/companion-browser.cjs`. The captured two-second callback issued request 254 after the return at request 253 (artifacts/stability-final-read-before.log). After, the callback makes no extra request. A names-only update still refreshes the squad and preserves focus. Controlled Chromium only. Rollback with git revert 05730b1.

## BUG-015 — Respect the saved audio switch type

- P2, origin 7a7806a. Run `node --test tests/companion/audio-startup.test.cjs`. The delayed settings model enabled wingdrones for the string false (artifacts/stability-bad-cues-model-before.log). After, both switches stay off, no source starts and the nonfinite master value is ignored. Rollback with git revert 3e8711e.

## BUG-016 — Use only mapped possession zones

- P2, origin 7a7806a. The first model lacked timer stubs (artifacts/stability-bad-cues-before.log). With a controlled timer, constructor set the timer to 1 instead of null (artifacts/stability-bad-cues-model-before.log). After, three such labels schedule no beats. Rollback with git revert 3e8711e.

## BUG-017 — Restrict playback to decoded buffers

- P2, origin 7a7806a. A controlled audio graph rejected the unexpected source creation (artifacts/stability-bad-cues-model-before.log). After, unknown cues and replay markers create no sources. All 17 audio cases passed. All 20 targeted commands passed including 1747 mod, seven scripts, 232 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3144 and 10,000 value transitions at seed 3145. Release passed. No real device or game audio was used. Rollback with git revert 3e8711e.

## BUG-018 — Keep the last finite match audio observation

- P2. Run `node --test tests/companion/audio-startup.test.cjs`. The delayed model replaced [0.8, 0.9] with [Infinity, -Infinity] (artifacts/stability-cue-range-before.log). After, the previous levels survive decoding and invalid observations leave the active pan, distance, height and pressure unchanged. Rollback with git revert 6dcacb4.

## BUG-019 — Respect the touchline gain ceiling

- P2. The controlled graph set gain 1.786734 instead of 0.446684 (artifacts/stability-cue-range-before.log). After, either side tops out at the same gain as the valid edge. All 19 audio cases pass, including opt-in, late decoding and reconnect cases. Controlled graph only. Rollback with git revert 6dcacb4.

## BUG-020 — Compute the distance between match events without overflow

- P2, origin 7ebd1bf. Run `./.tools/dotnet/dotnet.exe test FM27Access.Tests -c Release --filter 'FullyQualifiedName~OneShotTests|FullyQualifiedName~PlayedEventCursorTests|FullyQualifiedName~MatchEventWindowTests'`. Three overflow exceptions and three suppressed cues at integer extremes (artifacts/stability-slice-before.log). After, all 94 focused cases passed including the two defensive sides and prior dedupe and replay boundaries.
- All 20 targeted commands passed including 1753 mod, seven scripts, 234 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, seed 3152 and 10,000 value transitions at seed 3153. Release passed. Synthetic slice values only. Rollback with git revert 9ac9c33.

## EXP-036 — Preserve the last complete commentary window

- P1, origin ee21437. Run `pwsh -NoProfile -File tests/stability/event-window.ps1` on codex/stability-event-window. The fixture extracts the five production methods and their result types with a controlled match list and classifiers. Two fixture compilation issues were corrected before the reproduction (artifacts/stability-window-before.log and stability-window-model-before.log).
- With playback index 7 and only entry 0 available, the original methods advanced to 7. When the full list arrived, they skipped the events; an empty baseline also incorrectly succeeded. Eleven of 17 checks failed (artifacts/stability-window-actual-before.log).
- Candidate 1cf5502 defers an incomplete observation and bounds the scan by the verified playback index. All 20 checks and 10,000 mixed windows passed. A persistent list gap could delay cues, so verify actual list length against playback during a disposable match, including a restart, a goal, a replay and a live return. Check that no cue is duplicated or sent from the simulation frontier. Keep isolated. Rollback with git revert 1cf5502.

## RACE-098 — Protect the shared turnover bookmark from reordered scans

- P1, origin 3dcedc2. Run `./.tools/dotnet/dotnet.exe test FM27Access.Tests -c Release --filter 'FullyQualifiedName~TurnoverClaimTests|FullyQualifiedName~PossessionArbiterTests|FullyQualifiedName~LastTouchTrackerTests|FullyQualifiedName~MatchEventWindowTests'`. Two viewers share index 10. The newer scan at 12 concedes to the reference team, then the old scan at 11 or 12 incorrectly concedes to the opposition. Both cases failed (artifacts/stability-turnover-before.log).
- After, both late scans are ignored and the fresh event at 13 still concedes to the opposition. All 84 focused cases passed. The 28 cumulative commands and Release build passed. Controlled ordering only, no real multiplayer session. Rollback with git revert 6d711cd.

## EXP-037 — Read exactly one visible server group

- P1, origin 330ff13. Run `pwsh -NoProfile -File tests/stability/lobby-visibility.ps1` on codex/stability-lobby-visibility. After removing an unused mock field (artifacts/stability-lobby-before.log), the model showed stale search status and no ambiguity guard (artifacts/stability-lobby-model-before.log and stability-lobby-dual-before.log). The candidate reads only a unique visible group across interactive panels, preserving the native switch and row count. Rollback with git revert 3301623.

## EXP-038 — Check both invitation captions against their visible ancestors

- P1, origin 330ff13. The same fixture returned Invite, Ana in three hidden cases. Check the visible hierarchy for both native captions. The visible account still carries the action and name. Rollback with git revert 3301623.

## EXP-039 — Use a unique visible title in the invitation dialog

- P2, origin 330ff13. The second fixture pass showed a hidden title, a missed replacement and a duplicate choice. After, all 14 checks passed (artifacts/stability-lobby-dual-after.log). Verify actual lobby transitions, invite dialog focus and both languages in an authorized isolated environment before integration. No network lobby or account was used. Rollback with git revert 3301623.

## EXP-040 — Verify the visible nation at dispatch and popup selection

- P0, origin 0efa389. Run `pwsh -NoProfile -File tests/stability/league-owner.ps1` on codex/stability-league-owner. The original context returned the wrong controls (artifacts/stability-league-before.log). Capture the displayed nation and per-control command context, require a matching visible row and verify the actual anchor before a selection. The old context cannot activate the new nation. The controlled removal count was zero for Spain and one for Portugal. The context uses a displayed name, so actual native identity and uniqueness still require validation. Rollback with git revert 8cdad0f.

## EXP-041 — Require a unique, bound row and a visible enabled control

- P1, origin 0efa389. Five availability checks failed alongside the two ownership failures. The candidate defers unready rows and scrolls only once during the bounded wait. The 20 checks passed (artifacts/stability-league-final.log). Verify actual setup on a disposable game, including two nations, scrolling, female fallback, both setting types and disabled controls. Confirm row changes during selection refuse the old action without modifying the new nation. No native removal was attempted. Rollback with git revert 8cdad0f.

## EXP-042 — Give each deferred command its original screen guard

- P0, origin b4e6d4e. Run `pwsh -NoProfile -File tests/stability/deferred-owner.ps1` on codex/stability-deferred-owner. Two synchronized callbacks exercised the production Run and handle guard with controlled dispatch. The old action executed once on the new screen and the registry retained a later action's screen (artifacts/stability-deferred-before.log). A per-request shallow copy retains the same native source and independent guard, with ordinary synchronous handles using the original object. All ten checks passed including 10,000 nested overlapping dispatches at seed 3175. The second call deliberately omitted the optional screen. Confirm real cross-frame commands, context menus and history against disposable native controls before integrating. Rollback with git revert 92e8e54.

## EXP-043 — Restrict protected writes to a live password field

- P0, origin aa8ecd2. Run `pwsh -NoProfile -File tests/stability/protected-entry.ps1` on codex/stability-protected-entry. The synthetic route fixture used a disposable string and no login. A replacement field or shortcut could receive it and echo it in the confirmation (artifacts/stability-protected-before.log). Only a live enabled protected text adapter now receives the protected body. Ordinary fields and shortcuts still use their existing route. Rollback with git revert 3e1006d.

## EXP-044 — Keep protected confirmation and diagnostics independent of the value

- P1, origin aa8ecd2. The type-change case failed before the candidate. An extra disabled-field and exception test also failed before the final revision (artifacts/stability-protected-extra-before.log). Use fixed feedback and only the exception type in protected diagnostics. All eleven model checks passed, including clearing and ordinary editing. Verify the actual native field, protected POST and feedback in a disposable session before integration. Rollback with git revert 3e1006d.

## BUG-021 — Clear the draft before an input changes type

- P0, origin 0eae397. Run `node tests/stability/companion-browser.cjs`. A controlled draft survived the password-to-text replacement instead of showing New name (artifacts/stability-protected-dom-before.log). The replacement now uses its own value before changing type. The reverse transition starts empty, and leaving the field produces no stale POST. Rollback with git revert 2ca482a.

## BUG-022 — Restrict local retention to the same protected field

- P1, origin 0eae397. A different label retained the test string (artifacts/stability-protected-field-before.log). After, the new label and disabled state clear the draft and the same protected field preserves it. The seven command cases passed, including changed command context. All 28 cumulative commands and Release passed. Only synthetic data and in-memory requests were used. Rollback with git revert 2ca482a.

## RACE-099 — Ignore menu replies from a previous visit

- P1, origin b2145ee. Run `node tests/stability/companion-browser.cjs`. An older Opened menu triggered /body?c=1 on the returned squad (artifacts/stability-menu-return-before.log). After, the new player stays focused with no extra request. The isolated context-menu tests load the production visit helper. Rollback with git revert d86e60a.

## RACE-100 — Release the menu snapshot on a body-confirmed close

- P1, origin b2145ee. The menu fixture still held the previous squad contents after the return (artifacts/stability-sim-arrive-before.log). Clear a snapshot when a committed body leaves the menu. The direct close now clears it while preserving the original focus. Rollback with git revert d86e60a.

## RACE-101 — Cancel stale simulation focus on a different body

- P1, origin b2145ee. An intervening response followed by target-sim incorrectly focused fmsec1-h (artifacts/stability-sim-arrive-model-before.log). A different committed owner now retires the handoff. A genuine matching body still focuses the arrival heading. Controlled Chromium only. Rollback with git revert d86e60a.

## PERF-002 — Reduce live snapshot allocations

- P2, origin 8e2b473, candidate ed0146e. Run `pwsh -NoProfile -File tests/stability/snapshot-benchmark.ps1 -Samples 21`. Preserve single-pass iteration and the existing per-source exceptions. Reserve the dictionary size only on the first successful read. Keep arbitrary streams on the original path.
- The fixture compares all entries and failure keys with the original at 573003e. The eager allocation trial added bytes when all sources failed. Deferring the reservation avoided that regression. All 14 focused tests and 20 targeted commands passed including 1755 mod, seven scripts, 234 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, ID comparison, seed 3196 and 10,000 value transitions at seed 3197. Release passed. Rollback with git revert ed0146e.

## EXP-045 — Compare recent fallback memory with long-term focus restoration

- P2, origin 94d362e. Run `node tests/stability/navigation-browser.cjs 3198 10000 reports` on both the audit and codex/stability-cursor-cache. The experiment limits fallback memory to 512 recently used identities. The core test verifies name revision continuity and exact history retention after eviction. A very old profile may lose its fallback position. Keep separate pending review of the long-term cursor contract and native history behavior. Rollback with git revert 37b2909.

## RACE-102 — Restrict live text input updates to search fields

- P1, origin a3967c0. Run `node tests/stability/companion-browser.cjs`. A late Old lookup replaced Braga in the ordinary text field (artifacts/stability-input-reuse-before.log). After, the ordinary editor and protected field retain their correct values. An active search and the disabled search representation receive their latest value. A cached search value cannot return during a subsequent morph.
- All 20 targeted commands passed including 1755 mod, seven scripts, 234 JS, nine distribution, nine browser fixtures, EventSource, popup teardown, failed-response, snapshot comparison, seed 3204 and 10,000 value transitions at seed 3205. Release passed. Controlled Chromium only. Rollback with git revert 8a3b940.

## RACE-103 — Restrict plain updates to leaf controls

- P1, origin 5b56a28. Run `node tests/stability/companion-browser.cjs`. A nested caption vanished after a live value (artifacts/stability-live-controls-before.log). After, the span remains and the same button keeps focus. Rollback with git revert acdbcf4.

## BUG-023 — Recognize explicit checked and unchecked states

- P2, origin 5b56a28. The combined controlled fixture changed a checked input to false on Unexpected (artifacts/stability-live-controls-model-before.log). After, the checked value survives and a later unchecked observation clears it normally. Rollback with git revert acdbcf4.

## BUG-024 — Validate the live slider range before applying it

- P2, origin 5b56a28. With bounds 7 and 1 and value 9 the slider read 7, Invalid instead of 2, Medium (artifacts/stability-live-controls-model-before.log). After, the old value and caption survive and the next valid update succeeds. All 29 cumulative commands and Release passed. Controlled Chromium only. Rollback with git revert acdbcf4.

## EXP-046 — Match the callback to the exact record before consuming it

- P1, origin 0b75fe8. Run `pwsh -NoProfile -File tests/stability/name-callbacks.ps1` on codex/stability-name-callbacks. A mock callback conversion was added after the first compile failure. In the original model the foreign answer was ignored but also consumed the matching pending entry. A new root had the same symptom (artifacts/stability-name-callback-model-before.log). Verify the parsed record before removing its request. Rollback with git revert 15480d8.

## EXP-047 — Separate binding keys by record identity

- P1, origin 0b75fe8. The original model lost both names on an immediate callback followed by an earlier delayed reply. Track the native key and verified record together. All eleven checks passed, including 10,000 shuffled names at seed 3211 with injected foreign and duplicate replies. The key reuse is simulated. Confirm actual key lifetime, native callbacks and language renewal in an isolated session before integrating. Rollback with git revert 15480d8.

## A11Y-077 — Single sort per physical press

- P1, Companion keyboard handling and FM.attrs.sort. Origin acdbcf4, candidate 1277f5c.
- Run `node tests/stability/companion-browser.cjs` with a neutral attributes table in Chromium. Two Enter keydowns, one release. Expected descending and Passing, Pace, Vision. Before, a second native click reversed the order and aria-sort to ascending (artifacts/stability-attrs-held-before.log). After, the first sort remains descending. A new press reverses it and preserves header focus.
- The keydown repeat guard omitted the sort opener. Add this control to the existing guard in app.js. Keep mouse clicks, distinct presses and ordinary button action tracking. The companion fixture also verifies that an opening player card accepts only the first press during the pending read.
- Controlled tests and Release passed. See the 20 targeted commands in artifacts/stability-gateheld-*.log, including seed 3220 and seed 3221. Shared validation below. Rollback with git revert 1277f5c.

## A11Y-078 — Calendar opening retains the selected day

- P1, Companion keyboard handling and FM.date.toggle. Origin acdbcf4, candidate 1277f5c.
- Run `node tests/stability/calendar-browser.cjs`. Hold Enter on the date button during the February response. The repeated activation dismissed the opening calendar. Expected February 29, observed focus on the opener (artifacts/stability-held-calendar-before.log). After, focus lands on day 29. Grid labels, the accessibility audit and explicit day selection pass.
- Extend the same guard to date openers. Keep distinct presses, arrow navigation and Escape. The calendar fixture passed after the fix and the shared 20-command gate passed. Rollback with git revert 1277f5c.

## A11Y-079 — Keep a player card open across a held key

- P1, Companion FM.player.toggle. Origin 1277f5c, candidate af46f78. Run `node tests/stability/companion-browser.cjs`. Keep Enter held on the card until the panel response arrives, then repeat. The pending guard has ended and a second click closes the card (artifacts/stability-held-player-state-before.log). Expected card, observed null. Attempting to select Profile emitted no command (stability-held-leaf-before.log).
- Extend the existing repeat guard to player openers. After, the same gesture retains the expanded state and session. A separate Profile press emits exactly one selection and preserves focus and return behavior. Keep explicit open, close, Escape and submenu interactions.
- All three keyboard fixes passed the shared cumulative gate. Controlled Chromium only. Native FM27, WebView2 and manual NVDA remain untested in the absence of a disposable live session. The timing checks cover the existing synthetic navigation workload. Recheck held activation on inbox rows after the transport response. Rollback with git revert af46f78.

## A11Y-080 — Keep one message intent across the opening response

- P1, Companion keyboard handler, origin af46f78. Run `node tests/stability/inbox-browser.cjs`. Hold Enter across the command response, then deliver the message body. Before, a new pendingOpen survived after the first response (artifacts/stability-inbox-held-pending-before.log) and focus did not return to the next unread message (stability-inbox-held-before.log).
- Suppress repeat for the table Subject button in app.js. One native request, no additional intent, focus on the reading pane and return to the correct moved unread row. The same test retains a separate double press while the command is in flight. The controlled browser fixture passed with the existing accessibility audits. Rollback with git revert 3228c19.

## RACE-104 — Respect the confirmed reading pane

- P1, Companion message coordination, origin af46f78. In the inbox fixture, send a fresh second press after the first reply and before the modal body. The return-screen comparison stripped the modal suffix and treated the old list as current. The reading pane appeared with a false warning and extra read (artifacts/stability-inbox-ack-before.log).
- Capture the exact visit while waiting for the body. The confirmed modal retains its focus and identity without a spurious request. The original in-list message rebind remains available. Rollback with git revert 3228c19.

## RACE-105 — Bind delayed selection to the originating visit

- P1, origin af46f78. Run `node --test tests/companion/message-return-focus.test.cjs` using the production client. Queue a message while the list is refreshing. Model a departure and return by either revision counter. The old owner comparison allowed a request to new-origin. Expected zero requests, observed one (artifacts/stability-inbox-visit-original.log).
- Check FM.core.captureVisit before resolving the actual record. Both counter paths pass. The normal case still resolves the same message under its new id when the visit is continuous. Rollback with git revert 3228c19.

## RACE-106 — Bound failed-body feedback to the original inbox

- P1, origin af46f78. In the same unit fixture fail a queued read after the body visit changes. The original rejection handler used only the stripped owner and generated a missing-message warning. In the isolated original run 51 passed and two failed. After guarding the failure with the same visit, all 53 passed. Current-visit failure still reports and refreshes.
- All four cases passed the 30-command gate and Release. Controlled Chromium, unit models and seeded navigation only. Native FM27, WebView2 and manual NVDA require a separate environment. Keep ordinary new selections, modal return and unread filtering. Follow with a provisional body round trip during a history shortcut. Rollback with git revert 3228c19.

## RACE-107 — Keep queued history commands within the starting page visit

- P1, Companion history, origin 3228c19. In `node tests/stability/companion-browser.cjs`, start a body read and press Alt+BracketLeft. Deliver a different page without a confirmed history index, then the original page with its index. No screen event intervenes. Expected no command, observed /history?dir=back (artifacts/stability-history-provisional-before.log).
- The original guard compared only the current owner and event revision. Check bodyVisit too. Both directions and native Back now cancel the intent and give the existing screen-change notice. The fixture retains the real delayed history handoff and exact focus checks. The first post-fix fixture added speech before a test that counted all speech. Moved the scenario after the existing count assertions and preserved those expectations.
- All 21 targeted commands passed, including 1755 mod, seven script checks, 236 JS cases, nine distribution cases, ten browser fixtures, EventSource, popup teardown, failed responses, snapshot comparison, navigation seed 3234 and 10,000 value transitions at seed 3235. Release passed cleanly. Controlled Chromium only. Native FM27 and manual NVDA require a separate session. Check whether a second card can open while a root selection is unresolved. Rollback with git revert dc81d16.

## EXP-048 — Close the inline panel and hold the native selection gate

- P1, origin dc81d16. Run `node tests/stability/companion-browser.cjs` with the revised fixture. Choose Instructions and press the card again before the reply. Expected no new request, observed /player/panel?id=card (artifacts/stability-leaf-reopen-actual-before.log). The original handler cleared the owner without registering a pending selection.
- Reuse the dropdown commit guard and close the old panel after saving the history anchor. The fixture now retains card focus, removes its stale leaf, prevents the extra open and preserves a refusal followed by authoritative refresh. A first fixture run had a duplicate local name. The renamed fixture reproduced the request on the original client. Rollback with git revert 2817c7a.

## EXP-049 — Serialize the next activation behind the root choice

- P1, origin dc81d16. Run `node --test tests/companion/match-player-change.test.cjs`. Queue an activation after a player leaf on a controlled card. In all four cases the original transport had already emitted /activate before the root response, with 53 passing and four failing (artifacts/stability-leaf-activation-before.log). The shared gate now tracks confirmation, refusal, lost reply and navigation. Only a confirmed selection can release the activation. No automatic command replay. Rollback with git revert 2817c7a.

## EXP-050 — Wait for the destination body before accepting a follow-up

- P1, origin dc81d16, first experimental guard. Deliver Profile selected with the body read held. The pending activation escaped before the destination arrived (artifacts/stability-leaf-visit-before.log). Await the body and check selection identity, visit and read state. A changed owner, failed read or further pending read now blocks the action. Same-page completion continues once. Rollback with git revert 2817c7a.

## EXP-051 — Recheck a queued target after a player leaf

- P0 model, origin dc81d16, intermediate guard. Replace Open player A with Open player B under the same id while a root selection is pending. The intermediate guard dispatched /activate?id=target (artifacts/stability-leaf-target-before.log). Preserve visible and accessible names and native command context. Reject a missing or disabled target. The 67-case suite passed, including a matching replacement and five changed cases. All 30 isolated checks and Release passed. Native row identity can still be ambiguous if labels and contexts agree. Qualify rapid actions, native menu teardown, timing, speech, and held and distinct input with FM27 and NVDA before considering integration. Rollback with git revert 2817c7a.

## RACE-108 — Carry a failed sound write through the older read

- P1, origin dc81d16. In `node tests/stability/companion-browser.cjs` edit the pressure switch, hold a body read, then deliver the failure notice before the body. A subsequent morph removed the warning even though the change was only for the current session. Expected one notice, observed zero (artifacts/stability-sound-warning-before.log).
- Save the notice and the current fetch sequence while a read is active. Reapply it once after replacement in restoreEdits. Preserve the original spoken warning, live changes and user focus. A later body remains authoritative. Rollback with git revert cb7c5d2.

## RACE-109 — Keep the confirmed sound save visible after replacement

- P1, origin dc81d16. The same fixture starts a full replacement before the master save succeeds. A late body still containing the warning restored it. The combined original returned an empty notice list on failure and one visible warning on success instead of one and zero (artifacts/stability-sound-warning-both-before.log).
- Keep the successful removal through the in-flight body only. Subsequent authoritative failure remains readable. Three distinct writes, exact slider focus, current volume, checkbox and keyboard behavior passed. All 31 cumulative checks and Release passed. Controlled browser and silent Web Audio only. Native storage, WebView2 and NVDA remain pending. Compare a fixed table workload against the baseline next. Rollback with git revert cb7c5d2.

## PERF-003 — Size the live JSON buffer from the changed entries

- P2, Navigation JsonMap.Encode. Origin cb7c5d2, candidate 07f25b7. Run `pwsh -NoProfile -File tests/stability/value-frames.ps1 -Samples 21`. Each 50, 200 and 1000 row input has no change, one change, ten percent changes and a full update. Compare the original 573003e and current ValueDiff and JsonMap, including exact bytes, JSON round trip, UTF-8 and no empty event.
- Reserve 32 characters per changed entry capped at 8192 characters. The result does not alter the iterator, escaping, wire format or socket operation. A very short map may reserve unused space. The cap limits the initial allocation even for large collections.
- The 15- and 21-pair measurements preserved the same allocation difference. All 33 cumulative commands and Release passed. See stress results for dispersion. Offline .NET 10 model only. Real IL2CPP frame latency and manual NVDA pending. Rollback with git revert 07f25b7. Next check concurrent settle publication.

## RACE-110 — Keep the baseline with its observed action

- P1, origin 07f25b7. Run `pwsh -NoProfile -File tests/stability/stream-observations.ps1`. The fixture extracts the production publication, tick and consumption blocks. After the first full tick observes the epoch, inject a second action before it reads the baseline. The original consumed shape-B twice instead of shape-A then shape-B (artifacts/stability-stream-before.log).
- Publish an immutable pair and use the same local reference through the full tick. Keep the partial tick, independent reader, reconnect, null baseline and same-shape checks. The stream continues to coalesce multiple actions before observation. Rollback with git revert fd83bc0.

## RACE-111 — Keep simulation tokens paired with their observations

- P1, origin 07f25b7. In the same fixture inject arrival-B between observing arrival-A and reading its token. The first and second ticks both emitted arrival-B. An immutable notice now carries the matching token. The first observer sees A and B once each. The second observer sees the current B and a new connection starts from the current observation without replay. Rollback with git revert fd83bc0.

## RACE-112 — Serialize only publication of action revisions

- P1, origin 07f25b7. The same test starts eight real producer threads together, 20,000 publications each. Volatile increment was a non-atomic read and write. The fixture observed 81,585 out of 160,000. The candidate counted all 160,000, then all 800,000 with sixteen workers and 50,000 each (artifacts/stability-stream-stamps-load.log). No native calls or socket writes occur while holding the publication lock.
- The original failed-response settle fixture and all 34 cumulative checks plus Release passed. Offline interleavings and controlled stream checks only. The new lock and immutable objects add a small cost per notification. Native simulation, real tick timing and NVDA remain pending. Integrate and recheck the previous audit branches next. Rollback with git revert fd83bc0.

## RACE-113 — Bind the text-to-button handoff to the full visit

- P0 model, origin de986e7 plus the first merge of 3fbee89. In `node tests/stability/companion-browser.cjs` trigger a text write and press a button before the reply. Return to the same token after an intermediate page. The earlier guard checked only the screen event and token. A second /activate?id=departed appeared in the old-response test (artifacts/stability-merge08-branches.log).
- Use FM.core.captureVisit in the delayed continuation. Preserve the original lost-response test by starting its separate action before its edit. A new OldVisit case now explicitly verifies no queued dispatch even after the old form returns. Rollback with git revert -m 1 e737e49.

## RACE-114 — Keep the text gate until the post-write body settles

- P0 model, origin de986e7 with 3fbee89. In the same Chromium fixture, acknowledge the edit, hold the new body and press Confirm. A request to /activate?id=saveText escaped before the body could replace Confirm with Delete (artifacts/stability-merge08-afterack-before.log).
- Keep the outstanding text action until its body finishes. The changed control now yields the existing visible and spoken refusal. The test waits for the refusal’s own follow-up read separately. An unchanged form still receives one activation. Rollback with git revert -m 1 e737e49.

## RACE-115 — Require a successful body before releasing an action

- P0 model, origin de986e7 with 3fbee89. Run the Unverified fixture. Deliver a successful edit followed by a failed body. In an isolated copy with the new read-state guard removed, the old button posted /activate?id=saveText (artifacts/stability-merge08-failed-body-before3.log). The harness first required correction for shell quoting, truncated input and cross-realm comparisons. The final runner used the original browser fixture and a single controlled mutation.
- Suppress the activation while the read is pending, failed or still refreshing. The normal client announced the unresolved form, made no activation, read the recovery body and released the pending set. All 41 integration checks and Release passed on the combined source. Native FM27, a real form and manual NVDA remain pending. No native action was executed. Rollback with git revert -m 1 e737e49.

## BUG-025 — Ignore hidden ancestor subtrees

- P1, origin ade7d24 with the initial 20c9cdb integration. Run `pwsh -NoProfile -File tests/stability/mentoring-matrix.ps1`. The hidden parent case originally rejected a valid two-player matrix. Check each ancestor before visiting slots and arrows. The same visible two-player names, labels and legend disposition now pass. Rollback with git revert -m 1 914ef53.

## BUG-026 — Retain original controls for unbound slots

- P1, same origin and fixture. The unbound-player case incorrectly returned a two-row table and suppressed the key. Decline synthesis with an unresolved id, unreadable name or unresolved profile link. Preserve the documented unavailable personality and unknown grade markers. Ordinary complete two- and three-player matrices still pass. Rollback with git revert -m 1 914ef53.

## BUG-027 — Preserve the diagram when a relationship cannot be inspected

- P1, same origin and fixture. The deep-arrow case exposed a duplicate relationship beyond the traversal depth. The first three failures are recorded in artifacts/stability-merge16-before.log. A conservative first pass also declined a harmless decorative leaf. The final guard checks for a player, arrow or unvisited subtree at the boundary. The additional case passed and all fifteen controls passed (stability-merge16-final.log).
- The combined 50-command gate and Release passed. This model adds visibility checks to the diagram walk and can retain raw controls on an incomplete native graph. Real native layouts, link resolution and NVDA require separate qualification. Rollback with git revert -m 1 914ef53.

## BUG-028 — Decline partial match tables

P1, origin e88b2e2 with bd0703d. Run `pwsh -NoProfile -File tests/stability/match-stat-reader.ps1`. The original three-row output omitted the fourth visible stat. Check each visible row at read time, including rows missing their usual marker. Rollback with git revert -m 1 8588d26.

## BUG-029 — Reject ambiguous match-stat containers

P1, same origin and command. Duplicate Content and TextBlock cases previously read a single block. Require a unique visible child. Rollback with git revert -m 1 8588d26.

## BUG-030 — Preserve team attribution on duplicate headings

P1, same origin. Run `pwsh -NoProfile -File tests/stability/match-stat-reader.ps1`. Inspect all visible headings within the existing search depth. A hidden duplicate leaves Porto intact and a missing team retains its blank column. Rollback with git revert -m 1 8588d26.

## BUG-031 — Retain the original card when a value exceeds the read depth

P1, same origin and command. A deep value after 15 was omitted. Propagate read failure for a visible subtree past the limit. Hidden deep values remain excluded. The five original failures are in artifacts/stability-match-stat-probe.log. All eighteen cases passed in artifacts/stability-match-stat-final.log. The second 53-command integration gate and Release passed. This fixture models the UI tree. Actual FM27 comparison cards and manual NVDA remain pending. Rollback with git revert -m 1 8588d26.

## BUG-032 — Filter the native form switches and captions

P1, origin 8588d26 with e65ea4c. Run `pwsh -NoProfile -File tests/stability/player-form.ps1`. The hidden-switch, hidden-empty and hidden-caption cases returned Form, Form and Former. Filter each ancestor and text before accepting the active branch. Rollback with git revert -m 1 dae2d87.

## BUG-033 — Require a single form source

P1, same origin. Run `pwsh -NoProfile -File tests/stability/player-form.ps1`. A 7.1 list displaced 9.3, and an active empty branch displaced a populated list. Check uniqueness and refuse mutually exclusive readings. Rollback with git revert -m 1 dae2d87.

## BUG-034 — Distinguish an unbound list from malformed data

P1, same origin. Run `pwsh -NoProfile -File tests/stability/player-form.ps1`. Duplicate indices plus a single realized pip previously returned 8.6. Preserve the fallback only for unavailable bindings. The unbound-realized case still returns 8.6. Rollback with git revert -m 1 dae2d87.

## BUG-035 — Preserve a gap for competing ratings

P1, same origin. Run `pwsh -NoProfile -File tests/stability/player-form.ps1`. The competing 7.1 and 8.3 leaves originally returned 7.1. The mixed direct and nested case retains the preceding 7.3 and an unavailable slot. Rollback with git revert -m 1 dae2d87.

## BUG-036 — Reject incomplete realized form walks

P1, same origin and command. Fail the read on an incomplete visible walk. Hidden deep content still preserves 8.6. Eight original failures are in artifacts/stability-player-form-probe.log. All 29 cases, including a 30-point history, passed in artifacts/stability-player-form-final.log. The 54-command gate and Release passed. Only controlled model data were used. The actual FM27 tile, graph and manual NVDA remain pending. Rollback with git revert -m 1 dae2d87.

## BUG-037 — Require the badge to own the actual cell control

P1, origin dae2d87 with 95a8d8f. Run `pwsh -NoProfile -File tests/stability/status-flags.ps1`. Check the visible ancestor path from the backing stop to the widget. Foreign, sibling and hidden owners fail closed. A nested stop retains both valid flags. Rollback with git revert -m 1 9a0b4c6.

## BUG-038 — Reject duplicate primary records and binding roots

P1, same origin. Run `pwsh -NoProfile -File tests/stability/status-flags.ps1`. Require one visible binding root and one matching record. A hidden sibling preserves the correct primary, while a duplicate without overflow also signals a gap. Rollback with git revert -m 1 9a0b4c6.

## BUG-039 — Ignore hidden status text

P2, same origin and command. Six new failures are recorded in artifacts/stability-status-probe.log. All 20 cases passed in artifacts/stability-status-final.log, including empty, unrelated, nested and hidden cases. The combined 55-command gate and Release passed. The real squad cell, overflow popup and manual NVDA remain pending. Rollback with git revert -m 1 9a0b4c6.

## BUG-040 — Require the played tail for location and possession readouts

P1, origin 9a0b4c6 with 1cf5502. Run `pwsh -NoProfile -File tests/stability/event-window.ps1`. The earlier five scan guards passed 10,000 windows, but the on-demand read still returned a corner on an incomplete list (artifacts/stability-event-probe-integrated.log). Require a valid latest index. Future events stay silent and the played corner retains its owner. All 10,000 extended windows at seed 3154 and the directed checks passed (artifacts/stability-event-final.log). The 56-command gate and Release passed. Native match playback, replay and audio output remain pending. Rollback with git revert -m 1 853d766.

## BUG-041 — Require a single readable status branch

P1, origin 853d766 with 3301623. Run `pwsh -NoProfile -File tests/stability/lobby-visibility.ps1`. The overlap, missing, blank and hidden display cases returned false observations. Require one visible, nonblank branch. Preserve the last valid state only for the same native owner during an incomplete transition. The next complete update still reaches the change detector. Rollback with git revert -m 1 6142740.

## BUG-042 — Exclude hidden search results

P1, same origin and command. The hidden results case originally returned five rows. A searching state now reports zero while the results are hidden. A ready state waits for its table. All five failures are in artifacts/stability-lobby-probe.log. Rollback with git revert -m 1 6142740.

## BUG-043 — Require one visible lobby title

P1, same origin and command. Five additional failures are in artifacts/stability-lobby-headers.log. Check the known native header containers and accept one visible, nonblank caption. The 32-case fixture passed in artifacts/stability-lobby-final.log. All 57 combined commands and Release passed. Offline UI trees only. Online services, a live second client and manual NVDA remain pending. Rollback with git revert -m 1 6142740.

## BUG-044 — Resolve a unique visible league list and frame

P1, origin 6142740 with 8cdad0f. Run `pwsh -NoProfile -File tests/stability/league-owner.ps1`. A hidden list, duplicate list and hidden frame were misread. The new checks preserve the valid row, reject duplicate frames and skip hidden alternatives. Rollback with git revert -m 1 b172b43.

## BUG-045 — Require a unique visible control and nation

P0 model, same origin. Run `pwsh -NoProfile -File tests/stability/league-owner.ps1`. Two visible nation sections previously produced an actionable row. Competing remove or rule controls also selected the first target. A hidden alternative leaves the current control available. The model asserted zero foreign removals. Rollback with git revert -m 1 b172b43.

## BUG-046 — Exclude repeated indices from direct and batch reads

P1, same origin and command. The batch and direct readers both returned the first duplicate. Skip ambiguous entries, keep other indices and recover when the duplicate leaves. Nine new failures are in artifacts/stability-league-probe.log. All 36 cases passed in artifacts/stability-league-final.log. The 58-command gate and Release passed. Native league choices and manual NVDA remain pending. Rollback with git revert -m 1 b172b43.

## RACE-116 — Validate the menu leaf at dispatch

P1, origin b172b43 with 92e8e54. Run `pwsh -NoProfile -File tests/stability/deferred-owner.ps1`. The stale leaf and current leaf checks initially failed because the stale dispatch incremented the activation counter. Recheck screen, attachment and visibility before resolving the menu. Rollback with git revert -m 1 ba913c2.

## RACE-117 — Revalidate the responsibility owner on the main thread

P0 model, same origin. Run `pwsh -NoProfile -File tests/stability/deferred-owner.ps1`. Replace the screen between resolution and realization. The previous duty path invoked the activation once. Recheck the owner and the list before each attempt. The valid duty still activates exactly once. Rollback with git revert -m 1 ba913c2.

## RACE-118 — Preserve history generation on a stale button

P1, same origin and command. Six failed stale and current action assertions are recorded in artifacts/stability-deferred-advanced2.log. The final 26 checks passed with 10,000 overlapping dispatches at seed 3175 (artifacts/stability-deferred-generation.log). Direct history calls still work. The first 59-command gate passed but the Release compiler caught CS0272 in SingleAttributeChart.cs (artifacts/stability-merge25-failed-build.log). Its old initializer bypassed the new private setter. Reuse ForAction with the captured screen and compile the real owner logic in the chart fixture. All six chart checks passed, including a changed screen. The second 59-command gate and Release passed. The native UI, restored messages and manual NVDA remain pending. Rollback with git revert -m 1 ba913c2.

## BUG-047 — Bind a protected edit to the displayed native field

P0 model, origin ba913c2 with 3e1006d. Run `pwsh -NoProfile -File tests/stability/protected-entry.ps1`. A different protected adapter and a missing context both received a write. The field context derives from its native identity and contains no submitted text. Replacement and absent contexts now refuse the write. Rollback with git revert -m 1 4e11e11.

## BUG-048 — Separate the ordinary and protected write paths

P0 model, same origin and command. An ordinary request wrote to the protected adapter before the guard. Three failures are in artifacts/stability-protected-probe.log. The 14 fixture checks passed in artifacts/stability-protected-owner.log, including clearing, disabled fields and exception feedback. Rollback with git revert -m 1 4e11e11.

## RACE-119 — Wait for the protected edit and its authoritative body

P1, origin ba913c2 with 3e1006d. Run `node tests/stability/companion-browser.cjs`. The initial trace contained both /settext and /activate before the edit reply (artifacts/stability-protected-submit-before.log). The corrected browser test observes one activation after successful confirmation and zero after refusal, clears the draft on a changed field context and excludes synthetic values from request URLs. A fixture wait initially timed out on a second refresh. The corrected driver answers the first body before releasing the queued command (artifacts/stability-protected-submit-corrected.log). The 60-command gate and Release passed. No real credentials, online session or manual NVDA were used. Rollback with git revert -m 1 4e11e11.

## A11Y-081 — Normalize numeric name revisions anywhere in the screen token

P1, origin 4e11e11 with 37b2909. Run `node --test tests/companion/core-history.test.cjs`. The overlay fixture lost its opener (artifacts/stability-cursor-overlay-before.log). All 66 core checks now pass with filter, Navigator and menu tokens. Newer observations cover older revisions, while changed bindings and other overlays do not. Updated three live drivers to read the new Map and checked their syntax only. The combined 64-command gate and Release passed. Exact native history remains separate. The 512-position limit can evict a long-unused fallback. Native return focus and manual NVDA remain pending. Rollback with git revert -m 1 c3e5c94.

## RACE-120 — Isolate one-shot requests across panel rebindings

P1, origin c3e5c94 with 15480d8. Run `pwsh -NoProfile -File tests/stability/name-callbacks.ps1`. A former answer replaced the new name and remained after the current response. The generation check refuses both ambiguous answers, including reversed and synchronous arrivals. A new key can still resolve the record. The existing one-shot callback exposes no provenance beyond key and reference. An ambiguous row can stay unnamed, and callbacks beyond the five-second retention window need native review. Rollback with git revert -m 1 13ce68d.

## RACE-121 — Share the verified native scope for player and entity names

P1, same origin and command. The three original failures are in artifacts/stability-name-probe.log. The first reader now issues one request and both readers use the verified result. All 23 model checks and 10,000 shuffled answers at seed 3211 passed (artifacts/stability-name-final.log). The 65-command gate and Release passed. Native callback timing, actual one-shot node lifetime and manual NVDA remain pending. Rollback with git revert -m 1 13ce68d.

## RACE-122 — Capture the original command before awaiting a selection

P1, origin 13ce68d with 2817c7a. Run `node --test tests/companion/match-player-change.test.cjs`. Five cases failed in artifacts/stability-card-queued-before.log. Recheck the captured role, label, action, type, context and availability after the read. The equivalent replacement still accepts exactly one command. The same check protects actions queued behind text edits. Rollback with git revert -m 1 0997581.

## RACE-123 — Validate the card after the close and the new menu response

P1, same origin and command. Five failures are recorded in artifacts/stability-card-owner-before.log. Retain the original card properties while waiting. Decline the changed target and close an obsolete native session. Rollback with git revert -m 1 0997581.

## RACE-124 — Refuse a stale root leaf and close its native session

P1, same origin and command. Three stale owners previously sent a selection (artifacts/stability-card-stale-before.log). All 85 player command tests passed in artifacts/stability-card-final.log. The full client browser fixture also passed at artifacts/stability-card-browser-final.log. The 65-command combined gate and Release passed. Native card selection, navigation and manual NVDA require a disposable session. Rollback with git revert -m 1 0997581.

## PERF-004 — Bound temporary overlay positions

- P2, origin 0997581. Run `node tests/stability/navigation-browser.cjs 3495 10000 overlays` and `node --test tests/companion/core-history.test.cjs`. The first harness trial used a raw token as its title. Chromium normalized the separator to whitespace, so the fixture now renders a title with spaces and retains the exact transport token. The original retained 8727 entries, and the focused history test failed at 515 instead of 514.
- A recent set tracks only filter, menu and bookmark editor signatures. Evicting the oldest temporary entry also discards its message metadata. The branch reset and truncation paths release those keys. Exact native history and the base message cursor survived all 512 overlay changes. A long-unused overlay can lose its own temporary cursor. All 67 core tests and both synthetic workloads passed. Rollback with git revert 5e88de9.

## RACE-125 — Revalidate the registered client before dispatch

P0 model, origin 5e88de9. Run `pwsh -NoProfile -File tests/stability/events.ps1 -Restart`. On an ephemeral loopback listener a blocked test handler resumed after restart. Original counters showed one obsolete and one current call (artifacts/stability-restart-probe.log). After, an obsolete worker at either barrier produced zero calls and each replacement executed exactly once. An action that had already entered the handler completed once without arming the replacement settle window. Rollback with git revert bd38a6a.

## RACE-126 — Scope the event-stream lifetime to its registered client

P1 model, same origin and command. The earlier probe returned the new listener’s running state for the old connection and armed the new settle window after old work (artifacts/stability-restart-before-all.log). The stream barrier now returns false after restart. All four phases completed with zero retained clients (artifacts/stability-restart-all.log). The full gate also ran the production writer on a blocked loopback stream, independent body and dispatcher shutdown. The fixture replaces native operations with counters. Live reload and actual game session qualification remain pending. Rollback with git revert bd38a6a.

## RACE-127 — Restore the active speech owner even when a walk fails

P1 model, origin bd38a6a. Run `pwsh -NoProfile -File tests/stability/profile-walk.ps1`. The original timeout and exception both left the first profile active (artifacts/stability-walk-probe.log). A caller timed out while the first panel was being read. The dispatcher stopped before the second panel, released the queue and restored the speech profile. The final fixture also checked a failure on the second panel, a later successful read and an owner change during a failed read. The scope covers the main walk, final HTML, chart reread, title bar, deferred search and reading-view paths. All six checks passed (artifacts/stability-profile-walk-final.log). The combined gate and Release passed. The native panel lifecycle and live speech remain pending. Rollback with git revert 2067c88.

## RACE-128 — Scope each table read to its own main-thread dispatch

P1 model, origin 2067c88. Run `pwsh -NoProfile -File tests/stability/streamed-window.ps1`. A controlled profile change between slices produced 78 mismatches on row and header reads (artifacts/stability-stream-labels-before.log). The corrected fixture exercises the production table, fixture, dispatcher wrapper and profile registry. It passed all 20 window cases, including rebinds and maximum indices, with zero mismatches and zero retained foreign profiles. A thrown read restored speech. The first driver build needed nullable annotations for the existing TestHostSpec. After correction, the full gate, explicit Debug developer build and Release passed. The same wrapper covers the remaining three loaders. The actual Unity frame timing, native labels and manual NVDA remain pending. Rollback with git revert 31e8c9a.

## BUG-049 — Release partial drone sources before retry

Run `node --test tests/companion/audio-startup.test.cjs`. The injected second start failure previously threw and left one source active, with 3 running after recovery. The corrected path left zero active before the next update and 2 after recovery. See artifacts/stability-audio-start-failure-before.log and stability-audio-bed-final.log. Device output remains untested. Rollback with git revert 76d7939.

## BUG-050 — Release partial pressure sources before retry

Run `node --test tests/companion/audio-startup.test.cjs`. The injected second start failure previously threw and left one source active, with 4 running after recovery. The corrected path left zero active before the next update and 3 after recovery. See artifacts/stability-audio-start-failure-before.log and stability-audio-bed-final.log. Device output remains untested. Rollback with git revert 76d7939.

## STAB-003 — Keep screen events available after audio cleanup fails

The startup fixture injects graph and close failures. The original event stream did not open. The corrected run opened it and cleared every partial bus. See artifacts/stability-audio-bed-final.log. Rollback with git revert 76d7939.

## STAB-004 — Keep possession cadence after a failed tick

Run `node --test tests/companion/audio-startup.test.cjs`. The first beat failed and no timer was scheduled. After correction the second beat succeeded, and switching off cleared the timer. A thousand failed effects produced one diagnostic, followed by exactly one successful effect. See artifacts/stability-cue-preview-before.log and stability-cue-final.log. Controlled Web Audio only. Rollback with git revert 05e7824.

## RACE-129 — Clear previous stream state after a failed disconnect

The injected disconnect failure left three old sources, the old confirmed screen and a 111.54 ms cadence. The corrected stream cleared all three references and the screen marker and restored 700 ms. See artifacts/stability-cue-preview-before.log and stability-cue-final.log. Controlled Web Audio only. Rollback with git revert 05e7824.

## BUG-051 — Release finished flight sources and preserve one play per flight

The finished flight fixture previously retained both graph nodes. A duplicate on signal produced no replay, and the next flight started once. An old completion could not clear the replacement. See artifacts/stability-cue-preview-before.log and stability-cue-final.log. Controlled Web Audio only. Rollback with git revert 05e7824.

## BUG-052 — Release previews when playback finishes

The preview fixture previously retained the ended source. A delayed completion from a replaced preview now leaves the new source intact and the active preview releases on its own completion. See artifacts/stability-cue-preview-before.log and stability-cue-final.log. Controlled Web Audio only. Rollback with git revert 05e7824.

## RACE-130 — Track source invalidation per connection

Run `pwsh -NoProfile -File tests/stability/stale-source.ps1`. Before, only the first client refreshed for both a detached marker and a detached failure. After, both refreshed once. A failed full sample and a partial tick left the notice available. The 32-reader test covered 3,200 observations without a duplicate. See artifacts/stability-stale-multiple-before.log and stability-stale-multiple-final.log. Rollback with git revert 1eedb9d.

## RACE-131 — Publish recovery on the first successful panel read

Run `pwsh -NoProfile -File tests/stability/panel-recovery.ps1`. A failed render followed by a successful watch previously left the screen unchanged. Both clients now request a fresh body once, with no duplicate on the next render. Five consecutive render failures still halt the fixture despite successful watches. See artifacts/stability-panel-watch-before.log and stability-panel-watch-after.log. Rollback with git revert 1eedb9d.

## RACE-132 — Acknowledge panel recovery independently for each connected client

The panel-recovery fixture previously notified only one of two clients following successful rendering. Both now receive a refresh and neither repeats it. The six assertions passed in the controlled model. Actual native and concurrent Companion sessions remain pending. Rollback with git revert 1eedb9d.

## RACE-133 — Keep the last proven claim across an unreadable sample

A failed dispatch cleared the opposition claim and index 11. Both now survive. A genuine break still resets the bookmark and the next period baselines independently. Run `pwsh -NoProfile -File tests/stability/possession-stream.ps1`. See artifacts/stability-possession-stream-first.log and stability-possession-stream-final.log. Native playback and audible cues remain pending. Rollback with git revert 6e71611.

## RACE-134 — Order shared possession by native read revision

After a newer sample at index 12, an old gap previously cleared both the holder and index. The corrected model preserved them across 20,000 late gaps. Run `pwsh -NoProfile -File tests/stability/possession-stream.ps1`. See artifacts/stability-possession-stream-first.log and stability-possession-stream-final.log. Native playback and audible cues remain pending. Rollback with git revert 6e71611.

## RACE-135 — Apply touch evidence as an ordered batch

An old restart previously gave the ball to the reference side after an opposition claim. The new checks preserve the latest holder when a delayed batch or goal arrives and still clear it on a current goal. Run `pwsh -NoProfile -File tests/stability/possession-stream.ps1`. See artifacts/stability-possession-stream-first.log and stability-possession-stream-final.log. Native playback and audible cues remain pending. Rollback with git revert 6e71611.

## RACE-136 — Retain the last replay state across a missed read

The timeout between live play and replay previously suppressed the start cue. It now produces one start without repetition. Run `pwsh -NoProfile -File tests/stability/possession-stream.ps1`. See artifacts/stability-possession-stream-first.log and stability-possession-stream-final.log. Native playback and audible cues remain pending. Rollback with git revert 6e71611.

## RACE-137 — Keep a replay exit observable after interrupted playback

The replay exit after a missed sample now produces exactly one cue. A confirmed dead period still clears the state. Run `pwsh -NoProfile -File tests/stability/possession-stream.ps1`. See artifacts/stability-possession-stream-first.log and stability-possession-stream-final.log. Native playback and audible cues remain pending. Rollback with git revert 6e71611.

## RACE-138 — Wait for the spin-box response and refreshed target

Run `node --test tests/companion/command-method.test.cjs` and `node tests/stability/companion-browser.cjs`. The browser and unit harness both sent /activate before the numeric response (artifacts/stability-number-before.log and stability-number-browser-before.log). After, only the accepted edit dispatched, after its body confirmed the action. A refusal and a changed caption prevented dispatch and retained focus. The first browser retest waited for idle while the action had already requested its follow-up body. The corrected driver releases each response separately. See artifacts/stability-number-after.log and stability-number-browser-corrected.log. Actual holiday submission pending. Rollback with git revert b0a7045.

## STAB-005 — Bound unknown sprite diagnostics while preserving every spoken fallback

Run `./.tools/dotnet/dotnet.exe test FM27Access.Tests --filter FullyQualifiedName~ConvertSpriteTagsTests`. The first run recorded 10,000 warnings for the same name (artifacts/stability-sprite-warning-before.log). After, repeated and concurrent reads logged once per name. The first 64 distinct names and a summary were recorded, with 11,512 correct fallback strings. A subsequent registration supplied the known name. See artifacts/stability-sprite-warning-final.log. Captured warnings only, with no real game log or voice. Rollback with git revert 8982ee4.

## STAB-006 — Run one Companion startup retry per failed navigation

The controlled timer issued further navigations while the retry was still in progress. Thirty extra ticks now leave exactly one retry in flight. A subsequent real failure schedules another attempt and fixed targets never retry. Run `pwsh -NoProfile -File tests/stability/companion-startup.ps1`. The initial mock needed a property for the warnings-as-errors policy. See artifacts/stability-startup-model-red.log and stability-startup-model-final.log. No WebView2 process or game was launched. Rollback with git revert 4bbbbab.

## RACE-139 — Match navigation completion to the current attempt

The stale completion formerly restarted the successful page. A thousand delayed completion cases at seed 3680 passed after matching the attempt. Run `pwsh -NoProfile -File tests/stability/companion-startup.ps1`. The initial mock needed a property for the warnings-as-errors policy. See artifacts/stability-startup-model-red.log and stability-startup-model-final.log. No WebView2 process or game was launched. Rollback with git revert 4bbbbab.

## RACE-140 — Stop pending navigation during disposal

The timer fixture attempted another navigation after disposal began. The corrected case disables the timer without navigating. The async initialization guard is covered by source inspection and compilation. Run `pwsh -NoProfile -File tests/stability/companion-startup.ps1`. The initial mock needed a property for the warnings-as-errors policy. See artifacts/stability-startup-model-red.log and stability-startup-model-final.log. No WebView2 process or game was launched. Rollback with git revert 4bbbbab.

## RACE-141 — Allow a single recovery probe after a timeout

The old gate admitted all 32 parallel requests at the cooldown boundary. The new gate admitted one and kept the rest out until completion. A thousand windows accepted exactly 1,000 probes from 32,000 requests. An interrupted probe leaves the next attempt available. Run `pwsh -NoProfile -File tests/stability/compose-breaker.ps1`. See artifacts/stability-breaker-epoch-before.log and stability-breaker-final.log. The fixture uses a controlled monotonic clock and the actual breaker. Native compose duration pending. Rollback with git revert 8f47362.

## RACE-142 — Invalidate the old compose generation when a panel opens

The previous screen timeout used to close the new screen for 15 seconds. A panel reset now allows an immediate read and ignores the older timeout. Run `pwsh -NoProfile -File tests/stability/compose-breaker.ps1`. See artifacts/stability-breaker-epoch-before.log and stability-breaker-final.log. The fixture uses a controlled monotonic clock and the actual breaker. Native compose duration pending. Rollback with git revert 8f47362.

## RACE-143 — Apply completion only to the matching recovery attempt

Two live requests began before one reported a timeout. The other completion previously cleared the cooldown. The corrected breaker kept the refusal and released only the matching probe. Run `pwsh -NoProfile -File tests/stability/compose-breaker.ps1`. See artifacts/stability-breaker-epoch-before.log and stability-breaker-final.log. The fixture uses a controlled monotonic clock and the actual breaker. Native compose duration pending. Rollback with git revert 8f47362.

## RACE-144 — Publish the composed shape only after completing the response header

Before, a third receipt was recorded despite a timeout while building the history header. After, only two successful bodies were recorded, and the failure still produced a status fragment. Run `pwsh -NoProfile -File tests/stability/body-recovery.ps1`. See artifacts/stability-body-mark-before.log and stability-body-mark-after.log. Rollback with git revert 71dd603.

## RACE-145 — Restrict shape reuse to the sampled time window

The one-millisecond future receipt was previously accepted. The corrected fixture rejected it and preserved the exact TTL boundary and partial-body behavior. Run `./.tools/dotnet/dotnet.exe test FM27Access.Tests --filter FullyQualifiedName~ComposedShapeTests`. See artifacts/stability-shape-age-before.log and stability-shape-age-after.log. Native timing pending. Rollback with git revert 71dd603.

## PERF-005 — Decode complete headers directly

- P2, origin 76c7edf. Run `pwsh -NoProfile -File tests/stability/http-benchmark.ps1 -Samples 21`. The control compared the unchanged reader with itself. Both subsequent paired runs matched exact request content and connection state across the four sizes. Boundary tests use fragments of 1, 4096 and 4097 bytes. Rollback with git revert 230771d.

## A11Y-082 — Respect the native disabled slider and its value text

Origin 230771d. Run `node tests/stability/companion-browser.cjs`. During a pending change to position 2, a disabled slider showed position 0 with the obsolete caption 1x. See artifacts/stability-range-before.log. The corrected morph and hard replacement both kept Fixed at position 0. The refusal produced one response and the control remained disabled. Native and manual NVDA checks pending. Rollback with git revert eeea33c.

## A11Y-083 — Preserve a pending choice only if the replacement can represent it

Origin 230771d. Run `node tests/stability/companion-browser.cjs`. A range ending at 1 showed 1x instead of Slow after the disabled-state guard alone. See artifacts/stability-range-bound-fail.log. With the normalization check, both refresh paths kept the native Slow caption at 1 and Normal at 3 under a new step of 2. The earlier valid edits still survived. See artifacts/stability-range-step.log. Native and manual NVDA checks pending. Rollback with git revert eeea33c.

## RACE-146 — Keep incoming values off the displayed page between requests

Origin eeea33c. Run `node tests/stability/values-browser.cjs 3791 10000`. While Squad was still visible after a failed Report request, the player label changed from Initial to New report. See artifacts/stability-value-gap-before.log. With the guard, the old page stayed intact and the retry delivered Latest report over the earlier body. Untimed values could not change the old page either. Seeds 3791 and 3792 each passed 10,000 transitions with at most two retained values. See artifacts/stability-value-gap-after.log and stability-value-gap-latest.log. Native timing pending. Rollback with git revert 22d38e3.

## BUG-053 — Serve just the waiting content to the active Companion

Origin a382cb8. Run `pwsh -NoProfile -File tests/stability/body-recovery.ps1`. The first fixture build required an explicit AlwaysReady assignment to avoid a warning treated as an error. The production /body loading branch then failed the fragment assertion while the initial document passed. See artifacts/stability-loading-fragment-before.log and stability-loading-fragment-first.log. The corrected route returned only the accessible status and heading. The default startup page retained its health poll. See stability-loading-fragment-retest.log and the combined gate. Rollback with git revert 373a9fa.

## A11Y-084 — Restore the same focused control after a temporary waiting page

Origin a382cb8. Run `node tests/stability/companion-browser.cjs`. The first browser attempt returned an empty focus id instead of edit. The corrected fixture delivered two waiting fragments before recovery and restored Edit. A recycled label, changed history index, keyboard input or pointer input canceled restoration. See artifacts/stability-loading-browser.log and stability-loading-browser-cases.log. Native timing and manual NVDA remain pending. Rollback with git revert 373a9fa.

## RACE-147 — Schedule one bounded read after a busy response

Origin 373a9fa. Run `pwsh -NoProfile -File tests/stability/body-recovery.ps1` and `node tests/stability/values-browser.cjs 3855 10000`. The original busy page had zero queued reads and zero recovery timers. The route lacked a cooldown header. See artifacts/stability-idle-before.log, stability-idle-header-before.log and stability-idle-retry-before.log. The corrected route passed the timeout and normal-response checks. Two seeds passed 10,000 transitions each. Repeated busy responses kept one timer and an older timer could not re-read a recovered screen. See stability-idle-header-after.log, stability-idle-retry-after.log and stability-idle-retry-extra.log. A separate Chromium run waited 15,022 ms and issued one read, then recovered the expected label. See artifacts/stability-idle-real.cjs and stability-idle-realtime.log. The native cooldown and activation timing remain pending. Rollback with git revert c4482ae.

## BUG-054 — Compare temporary bytes against the journal before publishing the file

Origin c4482ae. Run `./.tools/dotnet/dotnet.exe test installer/FM27Access.Installer.Tests -c Release --filter FullyQualifiedName~StagingChangeDuringCopy`. Both synthetic cases originally ended with a recovery conflict in artifacts/stability-staging-before.log. After, both rejected the copy before replacement and restored the entire original file set and byte content. The installation lock alone was excluded from comparison. The test includes synthetic saves, other mod files, receipts and logging. See artifacts/stability-staging-after.log and stability-staging-all.log. The Windows installer compiled with zero warnings and errors. No actual game or personal files were used. Rollback with git revert be9e4b5.

## BUG-055 — Recognize the leading byte order mark in both logging writers

Origin be9e4b5. Run `./.tools/dotnet/dotnet.exe test installer/FM27Access.Installer.Tests -c Release --filter FullyQualifiedName~LoggingProfile` and `pwsh -NoProfile -File scripts/test-player-package.ps1`. The first section was duplicated with the original console value still enabled. The corrected fixture retained one production section, preserved the original bytes on uninstall and produced identical text on a repeated call. See artifacts/stability-logging-before.log, stability-logging-after.log and stability-logging-script-before.log and stability-logging-script-after.log. Rollback with git revert c86f5d1.

## BUG-056 — Match indented sections and keys while preserving their indentation

Origin be9e4b5. The same logging profile commands reproduced duplicate entries with spaces and tabs, and accepted an ambiguous repeated setting. Four of five installer cases and the script failed before correction. All five and the script passed after correction. The synthetic configuration preserved its unrelated Portuguese value and exact original bytes. Duplicate sections and keys were refused. No production configuration used. Rollback with git revert c86f5d1.

## BUG-057 — Reject malformed version fields with the same validation result

Origin c86f5d1. Run `./.tools/dotnet/dotnet.exe test installer/FM27Access.Installer.Tests -c Release --filter "FullyQualifiedName~SemanticVersionRejectsMalformedComponents|FullyQualifiedName~OfficialVersionsSortSemantically"`. All six checks failed before correction. The corrected parser rejected the five malformed values with InvalidDataException. A synthetic catalog retained its three valid releases in semantic order and skipped the bad entries. See artifacts/stability-version-before.log and stability-version-after.log. The test used only a local in-memory handler. Rollback with git revert 179ef09.

## BUG-058 — Remove a partial file only when this attempt created it

Origin 179ef09. Run `./.tools/dotnet/dotnet.exe test installer/FM27Access.Installer.Tests -c Release --filter "FullyQualifiedName~DownloadPreservesExistingPartial|FullyQualifiedName~CancelledDownload"`. Both the unsuccessful response and a file collision deleted an earlier .part file. The corrected tests preserved its bytes and the previous download. Cancellation after the first write still cleaned its own file. See artifacts/stability-download-before.log and stability-download-final.log. Rollback with git revert 645e692.

## BUG-059 — Give each guide request a unique staging path

Origin 179ef09. Run `./.tools/dotnet/dotnet.exe test installer/FM27Access.Installer.Tests -c Release --filter "FullyQualifiedName~GuideRefreshDoesNotTouch|FullyQualifiedName~InvalidGuideLeaves"`. The original online and offline fixtures both lost the earlier guide staging file. The corrected cases preserved the earlier file and removed their own temporary files. An invalid document left the old guide intact. All six download and guide checks passed using only a local handler. See artifacts/stability-download-before.log and stability-download-final.log. Rollback with git revert 645e692.

## RACE-148 — Preserve the attempted move for readback after dispatch

Origin 645e692. Run `pwsh -NoProfile -File tests/stability/move-readback.ps1`. A synthetic swap changed both positions before the callback failed. The production path returned The move couldn’t be completed. See artifacts/stability-move-repro.log. The corrected code verified immediate and delayed swaps, preserved the refusal before dispatch and left detached and unconfirmed cases uncertain. The in-game handler model checked immediate, unknown and invalid cases. Exactly one drop per attempted move. See artifacts/stability-move-after-final.log. The model does not identify the native cause of REPORT-002. Rollback with git revert 093fc2a.

## RACE-149 — Require the requested chip at the destination after dispatch

Origin 645e692. The same fixture reproduced the false failure after an applied drop. The corrected eight scenarios verified immediate and delayed arrival and rejected unrelated changes, detachment, preflight errors and native refusals. See artifacts/stability-move-repro.log and stability-move-after-final.log. Native category binding pending. Rollback with git revert 093fc2a.

## RACE-150 — Read the original position after a late selection error

Origin 093fc2a. Run `pwsh -NoProfile -File tests/stability/substitution-outcomes.ps1`. The first fixture had an incorrect temporary working directory. After relocating the generated folder under artifacts, both routes showed Bia on the original position with the generic error. The delayed callback was also lost. See artifacts/stability-substitution-before.log, stability-substitution-repro.log and stability-substitution-repro2.log. The corrected model sent one command and verified immediate and delayed results. Detached, modal and unchanged cases did not claim success. The stale original issued no command. See artifacts/stability-substitution-final.log. Native confirmation pending. Rollback with git revert 514ac42.

## RACE-151 — Use the position as the outcome for substitutions

Origin 093fc2a. The simulated picker returned a value key with no selected index and the requested person already in place. The original response announced an unconfirmed selection. The corrected case returned Replacement selected. Three ordinary control cases retained the refusal, unknown value and exception paths. Run `pwsh -NoProfile -File tests/stability/substitution-outcomes.ps1`. See artifacts/stability-substitution-repro2.log and stability-substitution-final.log. Rollback with git revert 514ac42.

## RACE-152 — Preserve the verified result while closing the menu once

Origin 093fc2a. The quick leaf changed to Bia and reported a menu error after two hide attempts. The corrected case closed once and announced the verified player. See artifacts/stability-substitution-repro2.log and stability-substitution-final.log. Run `pwsh -NoProfile -File tests/stability/substitution-outcomes.ps1`. The full gate included the browser substitution, delayed confirmation, failed-response and duplicate-command checks. Native and manual NVDA qualification pending. Rollback with git revert 514ac42.

## A11Y-085 — Follow the new first message after an accepted Continue

Origin 514ac42. Run `node tests/stability/continue-inbox.cjs`. The original direct response retained message 33 on the last row after message 44 arrived at the top. The corrected shortcut and ribbon button each issued a single action and landed on 44. See artifacts/stability-continue-before.log, stability-continue-repro.log and stability-continue-final.log. Native scroll position and NVDA remain pending. Rollback with git revert 4f72d7e.

## A11Y-086 — Reconcile the subject by message identity after Continue

Origin 514ac42. The original recycled row changed from 33 to 99 without changing the focused id. The corrected case followed the new first message. Reordering alone retained 33 at its new button. After a delayed settle, message 44 followed its new id. See artifacts/stability-continue-before.log and stability-continue-extended.log. Run `node tests/stability/continue-inbox.cjs`. Rollback with git revert 4f72d7e.

## A11Y-087 — Use the actual message identity from the modal on return

Origin 514ac42. The original close returned to message 33 after the modal for 44. The corrected flow restored 44 in the full list and the first remaining entry in Unread. The first unread trial needed an explicit second response for the existing tab refresh. See artifacts/stability-continue-after.log, stability-continue-after2.log and stability-continue-final.log. The first JS gate also found 12 controlled targets without hasAttribute. The corrected optional lookup passed all 281 cases. See stability-continue-unit.log and stability-continue-unit-after.log. Rollback with git revert 4f72d7e.

## RACE-153 — Recognize the already delivered modal on command completion

Origin 514ac42. Run `node tests/stability/continue-inbox.cjs`. The first event-first trial returned to the last row. The corrected trial returned to the actual message, preserved a later keyboard or pointer choice, and withheld handoff on refusal and on another screen. See artifacts/stability-continue-event-before.log, stability-continue-event-after.log and stability-continue-final.log. Rollback with git revert 4f72d7e.

## BUG-060 — Restore the installer backup and its matching receipt

Origin 4f72d7e. Run `pwsh -NoProfile -File tests/stability/installer-update.ps1`. The first fixture needed nullable annotations. The original first update failed its retry with FileNotFoundException and a previous update failed with IOException. See artifacts/stability-engine-before.log and stability-engine-repro.log. A locked target exposed an extra backup at the first retest. Cleanup now checks that the original backup survived unchanged. See artifacts/stability-engine-locked-before.log and stability-engine-final.log. All eight failure and retry pairs preserved the original files. Synthetic executable bytes and a fake process only. Rollback with git revert 5ec1941.

## BUG-061 — Require a launched installer before committing the update

Origin 4f72d7e. Run `pwsh -NoProfile -File tests/stability/installer-update.ps1`. The simulation returned null and the original path completed without restoring the previous version. The updated test verified one launch attempt, full rollback and a successful subsequent retry, with and without an existing history. The locked receipt and target cases produced zero launch attempts before retry. See artifacts/stability-engine-extra-before.log, stability-engine-extra-after.log and stability-engine-final.log. Native process behavior pending. Rollback with git revert 5ec1941.

## BUG-062 — Remove only files created by the failed extraction

Origin 5ec1941. Run the installer tests with FullyQualifiedName~InterruptedExtraction. On the first cancellation two files survived instead of one. A late collision left 16 files instead of two and a bad checksum left 16 instead of one. All three cases now preserve preexisting bytes. Reuse of the same directory succeeded after cancellation and checksum failure. See artifacts/stability-extract-before.log and stability-extract-after.log. Rollback with git revert 85532ca.

## BUG-063 — Honor cancellation after the final archive entry

Origin 5ec1941. Run the same extraction filter. Cancellation from the last progress report originally returned normally. The test now observes OperationCanceledException, retains the unrelated file and successfully retries. All four cases passed before the combined gate. Rollback with git revert 85532ca.

## BUG-064 — Report incompatible native inputs through the regular startup guard

Origin 85532ca. Run the mod tests with FullyQualifiedName~InvalidNativeInputs. The same valid Steam fixture passed first. Changing its identity, PE header, metadata length, API assembly name or loader path produced an unhandled InvalidDataException on the original code. The guard now returns Supported=false with the original diagnostic. See artifacts/stability-native-before.log and stability-native-after.log. Managed fixtures only. Startup speech and the Companion notice require native qualification. Rollback with git revert 73343b1.

## BUG-065 — Continue after an invalid installation or rejected Steam manifest

Origin 73343b1. Run `pwsh -NoProfile -File tests/stability/installer-discovery.ps1`. A synthetic registry and drive source supplied four installations. The original code threw for a bad app.info, missing executable, invalid registered directory and a rejected Steam manifest. The corrected code returned the valid installations in order and one diagnostic per rejection. The first harness run needed path normalization and encountered a transient shared build-file retry. See artifacts/stability-discovery-before.log, stability-discovery-before-fixed.log and stability-discovery-after.log. No real registry or game data used. Rollback with git revert 7a0ffd2.

## BUG-066 — Skip Epic records without a usable name and location

Origin 73343b1. Run the installer tests with FullyQualifiedName~DamagedEpicManifest. A null, array, number, Boolean path or whitespace path originally interrupted or polluted the result. All five inputs now leave the valid game visible in the accented path fixture. See artifacts/stability-epic-before.log and stability-epic-after.log. Rollback with git revert 7a0ffd2.

## BUG-067 — Require a started helper before leaving the installer

Origin 7a0ffd2. Run `pwsh -NoProfile -File tests/stability/installer-update.ps1`. The simulated helper returned null and the call reported success with the staged executable still present. The corrected path rejects both a null process and an exception, preserving the current binary. A successful start retains the staged helper. The fixture uses a fake process and a local HTTP handler. See artifacts/stability-stage-before.log and stability-stage-after.log. Rollback with git revert 8c19b6d.

## BUG-068 — Preserve invalid helper receipts and continue opening the installer

Origin 7a0ffd2. Run the same fixture. A null document and missing name no longer interrupt cleanup. The modified helper remains in place and an exact helper is removed once. The synthetic test verified the target bytes in all cases. See artifacts/stability-stage-before.log and stability-stage-after.log. A live process check remains open. Rollback with git revert 8c19b6d.

## BUG-069 — Restore only changed targets and state documents

Origin 8c19b6d. Run the installer tests with FullyQualifiedName~LockedUnchangedFile. The initial harness assumed IOException for all locks. The configuration cases also produced UnauthorizedAccessException during rollback. With both lock errors recognized, all four cases left a pending journal. The fixed installation and update cases restored the exact prior bytes while the lock was still held, cleared the journal and accepted a retry. See artifacts/stability-lock-before.log, stability-lock-repro.log and stability-lock-after.log. The update helper fixture now uses a locked receipt or a directory collision instead of locking the old staging name. The first harness revisions needed the shared internal recovery method and exact method boundaries. See artifacts/stability-locked-helper-before.log, stability-locked-helper-after.log and stability-locked-helper-final.log. Rollback with git revert 0a20f05.

## BUG-070 — Give each state write its own staging file

Origin 8c19b6d. Run the installer tests with FullyQualifiedName~SavingStatePreserves. The earlier .new file disappeared after a successful save. The corrected case kept its bytes and saved the new version. Failed receipt writes in the lock fixture left no extra staging entries. Rerun the synthetic transaction matrix with `pwsh -NoProfile -File artifacts/stability-transaction-matrix.ps1`. All 30 installation, 30 update and 22 removal interruptions preserved the preceding bytes. See artifacts/stability-locked-transactions.log. Rollback with git revert 0a20f05.

## BUG-071 — Use the last catalog after parsing failures

Origin 0a20f05. Run installer tests with FullyQualifiedName~OnlineTests. Six invalid responses raised JsonException, InvalidDataException, KeyNotFoundException or InvalidOperationException. All six now preserve the previous catalog, its timestamp and exact bytes with Online=false. Without a cache the malformed entry still fails. Cancellation still propagates. See artifacts/stability-catalog-before.log, stability-catalog-after.log and stability-catalog-final.log. All 28 local online-service tests passed with fake handlers. Rollback with git revert cb021f4.

## BUG-072 — Reject null file records before checking package paths

Origin cb021f4. Run the installer tests with FullyQualifiedName~MalformedPackageEntry. A null entry caused an internal exception. Null path and kind were already rejected. All three cases now return InvalidDataException. See artifacts/stability-records-before.log and stability-records-after.log. Rollback with git revert eb1192c.

## BUG-073 — Validate the receipt collection before using its entries

Origin cb021f4. Run the installer tests with FullyQualifiedName~DamagedReceipt. Two cases originally threw NullReferenceException. The invalid path and kind controls already failed safely. All four now report invalid data and keep the receipt bytes. See artifacts/stability-records-before.log and stability-records-after.log. Rollback with git revert eb1192c.

## BUG-074 — Reject incomplete recovery records before writing files

Origin cb021f4. Run the installer tests with FullyQualifiedName~DamagedJournal. Three cases produced NullReferenceException and one produced ArgumentNullException. All four now return InvalidDataException and preserve the journal and unrelated mod. See artifacts/stability-records-before.log and stability-records-after.log. Rollback with git revert eb1192c.

## RACE-154 — Verify the original instruction after dispatch and cleanup

Origin eb1192c. Run `pwsh -NoProfile -File tests/stability/pair-editor.ps1`. The first fixture build duplicated constants already included in the expanded source. The corrected fixture reproduced the false failure after a committed callback and a failed menu close. The updated tests confirmed both values with one click each. The missing entry, early failure, unchanged value and delayed binding cases preserved their expected outcomes. See artifacts/stability-instruction-before.log, stability-instruction-repro.log and stability-instruction-final.log. Native timing remains pending. Rollback with git revert f1d612c.

## RACE-155 — Read the paired editor summary after an interrupted click

Origin eb1192c. Run the same fixture. The original click changed the target and returned a generic error. The new result was ok after one click and one close. The before-commit exception remained unconfirmed. An unexpected primary change still produced a warning. Replacement, rebound and disabled cards kept their protections. See artifacts/stability-instruction-repro.log and stability-instruction-final.log. Rollback with git revert f1d612c.

## RACE-156 — Scope quick setting verification to the originating screen

Origin eb1192c. The screen-change case in the same fixture previously produced ok after one click with a matching caption on the replacement. The new result requests a check of the setting and does not dispatch again. All 18 cases passed. See artifacts/stability-instruction-final.log. Native screen coverage remains pending. Rollback with git revert f1d612c.

## RACE-157 — Confirm only the original frequency control after an interrupted click

Origin f1d612c. Run `pwsh -NoProfile -File tests/stability/routine-frequency.ps1`. The original committed click raised InvalidOperationException and left two ticks. The model now reports Activated after one click, leaving only the selected checkbox ticked. Throwing before the write and an unchanged control preserve the previous tick. See artifacts/stability-frequency-before.log and stability-frequency-after.log. The actual event and popup rebuild remain native checks. Rollback with git revert 74edcfb.

## RACE-158 — Check frequency availability and preserve replaced rows

Origin f1d612c. Run the same fixture. A disabled control received a click and a rebound, detached or replaced row could report success after the original click. The corrected cases refuse the disabled target, leave replacement controls untouched and avoid claiming success for a detached row. The normal and already selected cases still pass. See artifacts/stability-frequency-before.log and stability-frequency-after.log. Rollback with git revert 74edcfb.

## RACE-159 — Verify search selection after an interrupted callback

Origin 74edcfb. Run `pwsh -NoProfile -File tests/stability/search-session.ps1`. Both native-filter and legacy cases originally returned an error after the selected text changed. The fixed paths confirmed the changed text once and kept unchanged or previously matching text unconfirmed after an interruption. See artifacts/stability-search-confirm-before.log and stability-search-confirm-after.log. The first combined run found CS0103 in the popup-close fixture, which did not declare the new screen owner. Its updated stub checks that session close clears the owner. The repeated combined run passed. Native dropdown lifecycle remains pending. Rollback with git revert b2ac868.

## RACE-160 — Keep search confirmation on the opening screen

Origin 74edcfb. Run the same fixture. A stale screen before selection previously received a pick. A screen change during the callback also returned the selected caption. The new scenarios verified zero picks before dispatch and one unconfirmed pick after a screen change. A second request could not repeat the action. See artifacts/stability-search-confirm-before.log and stability-search-confirm-after.log. Rollback with git revert b2ac868.

## A11Y-088 — Keep known fixtures under their headings during a partial result read

Origin b2ac868. Run `node tests/stability/fixture-headings.cjs`. The first fixture needed the speech log dependency and an explicit Chromium context for axe. See artifacts/stability-fixture-before.log and stability-fixture-browser-before.log. With seven played and 38 upcoming fixtures, one unsettled result removed all heading targets while all 45 rows remained. The regression first failed with zero headings in stability-fixture-pending-before.log. The fixed fixture preserved the 45 opponents exactly once and isolated the unresolved fixture. See stability-fixture-browser-repro.log and stability-fixture-pending-after.log. Manual NVDA and the actual player conditions remain pending. Rollback with git revert 72d5e4a.

## RACE-161 — Verify value changes after a callback interruption

Origin 72d5e4a. Run `pwsh -NoProfile -File tests/stability/step-confirmation.ps1`. Both increase and decrease cases originally reported failure after updating the displayed value. The controlled fixture now reports the new value for an applied change, preserves the confirmation warning for a failed write and never repeats a click. A replacement screen and a rebound condition cannot confirm the old request. See artifacts/stability-step-before.log and stability-step-after.log. The native timing remains pending. Rollback with git revert fa8b52d.

## RACE-162 — Require an initial value before dispatching a search adjustment

Origin 72d5e4a. The same fixture supplies a missing value in both directions. The condition branch previously attempted a click, while the ordinary control already refused. The corrected branch rejects the change with no activation and preserves the disabled and limit cases. See artifacts/stability-step-before.log and stability-step-after.log. Rollback with git revert fa8b52d.

## RACE-163 — Observe row selection after an interrupted activation

Origin fa8b52d. Run `pwsh -NoProfile -File tests/stability/attribute-chart.ps1`. The original committed and refused calls threw from the simulated activation. The confirmed toggle now returns its activation result after one click, an unchanged toggle reports uncertainty and a replacement row cannot confirm the change. The original chart and ordinary control cases passed. See artifacts/stability-toggle-before.log and stability-toggle-after.log. Native selection is pending. Rollback with git revert 4712f22.

## RACE-164 — Keep the confirmed selection count when optional row text fails

Origin fa8b52d. Run `pwsh -NoProfile -File tests/stability/many-selection.ps1`. Five scenarios failed on the original code. The corrected tests distinguished adding, removing, callback interruption before and after a change, label failure, unchanged count and unavailable count. All seven used one action. See artifacts/stability-many-before.log and stability-many-after.log. Actual native selection remains open. Rollback with git revert 4712f22.

## BUG-075 — Preserve normal installer choices when optional package metadata fails

Origin 4712f22. Run `pwsh -NoProfile -File tests/stability/installer-refresh.ps1`. An empty local manifest and a damaged release response originally interrupted refresh. The isolated form model now logs each rejection and retains the correct status. The local model uses the actual refresh and binding methods, fake controls and a local handler. See artifacts/stability-refresh-before.log and stability-refresh-after.log. Rollback with git revert 7301e72.

## BUG-076 — Isolate self-update errors from the available mod versions

Origin 4712f22. Run the same fixture. The malformed installer entry, mismatched size and missing URL no longer interrupt refresh or display an update offer. The positive control still exposes version 1.0.6 and an empty catalog offers no update. See artifacts/stability-refresh-before.log and stability-refresh-after.log. Actual WinForms speech remains pending. Rollback with git revert 7301e72.

## A11Y-089 — Preserve the pending Continue focus request before handling a repeated key

Origin 7301e72. Run `node tests/stability/continue-inbox.cjs`. The failing held-key case landed on message 33 instead of 44 after one request. Four new cases covered a held shortcut, delayed arrival, modal return and a second press while pending. All 19 passed. See artifacts/stability-continue-held-before.log and stability-continue-held-after.log. The mixed fixture first reproduced the lost focus at seed 4223, index 3. See artifacts/stability-journey-first.log and stability-journey-verified.log. Native and manual NVDA checks remain open. Rollback with git revert 1c59618.

## RACE-165 — Read back the selected date after an interrupted confirmation

Origin 1c59618. Run `pwsh -NoProfile -File tests/stability/date-owner.ps1`. The interrupted commit previously escaped before the readback. The labelled date now matches the selected field. A failure before commit produced no confirmation, one cancel and no duplicate click. The original owner, condition and disabled-date cases still passed. See artifacts/stability-date-result-before.log and stability-date-result-after.log. Native date-popup checks remain pending. Rollback with git revert a461b32.

## BUG-077 — Fall back to the system language for a null preference

Origin a461b32. Run `pwsh -NoProfile -File tests/stability/installer-locale.ps1`. The original null input threw on startup. The new path used pt-BR, exposed all 20 installer languages and kept the preference bytes. Valid pt-PT, English and Chinese controls passed, as did three other malformed preferences. See artifacts/stability-locale-before.log and stability-locale-after.log. Rollback with git revert a700991.

## BUG-078 — Use the existing bundled guide recovery for invalid origin data

Origin a461b32. Run the same fixture. The original null origin interrupted startup. Recovery now uses the bundled guide and matching receipt. The malformed document, remote guide and bundled guide controls passed. See artifacts/stability-locale-extended-before.log and stability-locale-after.log. All guide writes were inside disposable test directories. Rollback with git revert a700991.

## BUG-079 — Respect the configuration byte-order mark when applying logging settings

Origin a700991. Run the installer tests with FullyQualifiedName~InstallerProtectsExistingConfigurationEncoding. The original UTF-16 fixture lost its accented text. The revised tests retained the setting, BOM and byte order, then exactly restored the original after removal. The first expanded run exposed big-endian UTF-32. The final run passed both UTF-16 orders, both UTF-32 orders and UTF-8 with BOM. The PowerShell player path originally converted the UTF-16 file to UTF-8. It now preserves its encoding and rejects invalid input before writing. See artifacts/stability-config-before.log, stability-config-enc-more.log, stability-config-enc-final.log, stability-config-ps-before.log and stability-config-ps-after.log. Rollback with git revert d8ac340.

## BUG-080 — Refuse an undecodable configuration before changing files

Origin a700991. Run the same filter. The invalid byte case originally installed with a modified configuration. The corrected test rejected it and preserved the exact previous file without a new installation receipt. The standalone player package test also checked the original bytes and an absent logging receipt. See artifacts/stability-config-before.log and stability-config-after.log. Rollback with git revert d8ac340.

## RACE-166 — Confirm the selected segment after a single click

Origin d8ac340. Run `pwsh -NoProfile -File tests/stability/segment-result.ps1`. The normal, delayed and interrupted commits each confirmed one click. Unchanged and pre-commit errors remained unconfirmed. Already selected options needed zero clicks. See artifacts/stability-segment-baseline.log and stability-segment-after.log. Rollback with git revert 7618b68.

## RACE-167 — Check the original row, option and availability

The same twelve-case fixture covered disabled options, both or neither highlighted, a replaced row, a different screen and reordered labels. All avoided false confirmation. Native opposition-grid checks remain pending. Rollback with git revert 7618b68.

## RACE-168 — Preserve readback after an interrupted match selection

Origin 7618b68. Run `pwsh -NoProfile -File tests/stability/fixture-result.ps1`. Callback, label and first confirmation read failures previously escaped. All three now confirmed on the original row. A pre-commit failure remained unconfirmed. The harness was corrected for a missing control stub before the baseline. See artifacts/stability-fixture-result-baseline.log and stability-fixture-result-after.log. Rollback with git revert 0dfe354.

## RACE-169 — Require matching native reference and selected row

The same fixture originally announced selection with the wrong index. After the fix, a different index, different reference, replacement, screen change and refusal all failed confirmation. A disabled item dispatched zero calls. Native Calendar and history return remain pending. Rollback with git revert 0dfe354.

## BUG-081 — Create owned logging files for each transaction

Origin 0dfe354. Run `./.tools/dotnet/dotnet.exe test installer/FM27Access.Installer.Tests -c Release --filter FullyQualifiedName~TransactionsPreserveUnrelatedScratchFiles`. The original installation replaced unrelated bytes. The new staging path preserved them, installed the intended configuration and left no owned temporary files. See artifacts/stability-scratch-repro.log and stability-scratch-after.log. Rollback with git revert cc3bdb8.

## BUG-082 — Restore the original configuration through an owned file

The same fixture preserved the unrelated file through removal and restored the exact original configuration. The synthetic save and other mod survived. Rollback with git revert cc3bdb8.

## BUG-083 — Use a separate file for each backup restoration

A late failure before the receipt commit previously removed the unrelated file. The first injection at step two missed the changed plugin and was moved to final validation. The original plugin bytes and unrelated file now survive. The 82-boundary matrix passed again. See artifacts/stability-gatescratch-93.log and stability-scratch-installer.log. Rollback with git revert cc3bdb8.

## BUG-084 — Validate logging ownership before update and removal

Origin cc3bdb8. Run `./.tools/dotnet/dotnet.exe test installer/FM27Access.Installer.Tests -c Release --filter 'FullyQualifiedName~CorruptLoggingState|FullyQualifiedName~InconsistentRecoveryState'`. All six update and removal cases originally changed a file or receipt. All now preserve every byte in the synthetic game directory and return InvalidDataException. See artifacts/stability-state-before.log and stability-state-after.log. Rollback with git revert c0ad73e.

## BUG-085 — Validate recovery targets before applying any entries

The same test retained journal and target bytes across three malformed journals. The original duplicate changed the file, the empty journal removed the backup and the wrong index triggered a file error. The normal 82-boundary transaction matrix still passed. See artifacts/stability-gatestate-93.log and stability-state-installer.log. Rollback with git revert c0ad73e.

## RACE-170 — Check the original field after a single write

Origin c0ad73e. Run `pwsh -NoProfile -File tests/stability/protected-entry.ps1`. A callback error after the write now confirms the stored value. A refusal, failed read, replacement screen or changed privacy state cannot echo the input. A disabled field receives zero writes. See artifacts/stability-text-before.log and stability-text-final.log. Rollback with git revert 084db62.

## RACE-171 — Verify the edited slot and the rest of its rule

The shared fixture passed all 32 checks. A replacement rule, inconsistent slot, disabled control and password field produced no public acknowledgement. The original fixture reproduced twelve failures across both routes. Native text validation and manual speech remain pending. Rollback with git revert 084db62.

## RACE-172 — Read back numbers and playback positions after one write

Origin 084db62. Run `pwsh -NoProfile -File tests/stability/numeric-results.ps1`. Eighteen of 31 cases initially failed. The extended harness exposed three more failed readbacks. All 37 passed after correction. Clamping, unchanged requests, disabled controls, missing labels and screen changes were covered. See artifacts/stability-numeric-before.log, stability-numeric-read.log and stability-numeric-final.log. Native playback remains pending. Rollback with git revert e588151.

## BUG-086 — Reject invalid values before changing a slider

Run `pwsh -NoProfile -File tests/stability/numeric-results.ps1`. The same harness observed eight invalid writes before correction. NaN, both infinities and overflow each produced zero writes on both controls after correction. Rollback with git revert e588151.

## RACE-173 — Capture the pre-action shape for tactical changes

Origin e588151. Run `pwsh -NoProfile -File tests/stability/settle.ps1`. The first run stopped at the segment selection. The expanded fixture showed nine changes without a new baseline. The final run registered all 12 mutation epochs with the matching pre-action shape, even when headers or content failed to write. The health and remote-state reads did not arm the window. See artifacts/stability-settle-tactics-repro.log and stability-settle-tactics-after.log. Native tactical follow-up remains pending. Rollback with git revert 2a01aee.

## RACE-174 — Observe the original position after an interrupted binding read

Origin 2a01aee. Run `pwsh -NoProfile -File tests/stability/substitution-outcomes.ps1`. Both the picker and quick menu originally returned the generic dropdown error after a transient read despite the new player being present. Both now report the observed player once. Persistent read failures and unavailable dispatch remain unconfirmed. See artifacts/stability-player-recheck-before.log and stability-player-recheck-final.log. Rollback with git revert c76cfb1.

## RACE-175 — Preserve the observed player outcome when closing the menu fails

The quick menu originally returned an error after observing the correct player. The new case returned the verified selection with one dispatch, one hide and no remaining session. All 31 cases passed, including the ordinary dropdown controls. Native match and manual speech checks remain open. Rollback with git revert c76cfb1.

## RACE-176 — Retry only the observed dropdown value within the original budget

Origin c76cfb1. Run `./.tools/dotnet/dotnet.exe test FM27Access.Tests -c Release --filter FullyQualifiedName~DropdownReadbackTests` and `pwsh -NoProfile -File tests/stability/search-session.ps1`. Two of nine unit cases and four of 22 search cases failed initially. The fixture needed the production Degrade dependency. All passed on repeat. One interrupted read recovered after 50 ms. A persistent failure ended at 2500 ms after 51 reads and no retained caption. Both search paths dispatched one choice each. See artifacts/stability-readback-unit-before.log, stability-readback-unit-after.log, stability-readback-before.log, stability-readback-after.log and stability-readback-retest.log. Native binding behavior remains pending. Rollback with git revert 9dd5321.

## RACE-177 — Use the captured value binding after an interrupted choice

Origin 9dd5321. Run `pwsh -NoProfile -File tests/stability/substitution-outcomes.ps1`. Three added cases originally returned a generic failure. The changed value now confirms once. A missing binding and already selected option remain unconfirmed. All 34 cases passed, including the original refusal and player checks. See artifacts/stability-bound-before.log and stability-bound-after.log. Native qualification remains pending. Rollback with git revert a7c99ec.

## RACE-178 — Verify the first selected row before extending a range

Origin a7c99ec. Run `pwsh -NoProfile -File tests/stability/bulk-selection.ps1`. A refused anchor originally expanded two prior selections to 98. The revised command left the original two intact and did not extend the range. A single-select list received zero calls. A short page selected exactly indices 100–102. See artifacts/stability-bulk-before.log and stability-bulk-after.log. Rollback with git revert ab1d507.

## RACE-179 — Report the actual selected count after an interrupted callback

The same fixture passed all fifteen cases. A failure before range extension retained one selected row. An exception after application confirmed 103 rows, a capped result reported five, and an interrupted clear reported the actual remaining count. Native range and selection-mode qualification remain open. Rollback with git revert ab1d507.

## RACE-180 — Require a selectable row and the matching native index

Origin ab1d507. Run `pwsh -NoProfile -File tests/stability/many-selection.ps1`. Disabled, out-of-range and changed-mode rows dispatched zero calls. Refusal and detachment no longer confirm a selection. The fixture initially needed renamed model fields and corrected extraction markers. See artifacts/stability-disclose-before.log, stability-disclose-repro.log, stability-disclose-baseline.log and stability-disclose-final.log. Rollback with git revert 3b47eec.

## RACE-181 — Preserve confirmed disclosure results without replaying selection

The same fixture reproduced eight failures among ten disclosure scenarios. Both interrupted commits and unavailable labels now produce the correct result. A pre-commit exception cannot confirm the wrong row. The history path still issues one command and permits a pending selection. Real disclosure behavior remains pending. Rollback with git revert 3b47eec.

## A11Y-090 — Start the existing focus window after the reply

Origin 3b47eec. Run `node tests/stability/continue-inbox.cjs`. A four-second browser clock offset before the reply left focus on message 33 instead of 44. The fixed run focused 44 after a slow reply and after a native-style modal arrived first. Explicit Shift+Tab still moved to 22. A four-second offset after the reply still expired the handoff. All 23 cases passed, with one Continue per gesture. See artifacts/stability-continue-latency-before.log and stability-continue-latency-after.log. Native processing and manual NVDA remain pending. Rollback with git revert 8188e25.

## RACE-182 — Keep the observed result after an interrupted ribbon callback

Origin 8188e25. Run `pwsh -NoProfile -File tests/stability/ribbon-result.ps1`. Ten of 15 initial cases failed. The 17 final cases covered synchronous progress, an already open message, pre-commit exceptions, disabled controls, duplicate shortcuts and a non-ribbon control. No action was replayed. See artifacts/stability-ribbon-before.log and stability-ribbon-final.log. Live simulation and menu behavior remain pending. Rollback with git revert af54a0d.

## RACE-183 — Require one checked frequency before dispatch

Origin af54a0d. Run `pwsh -NoProfile -File tests/stability/routine-frequency.ps1`. The original zero- and two-tick rows accepted a click. Both now retain their original state with zero clicks. See artifacts/stability-frequency-before.log and stability-frequency-after.log. Rollback with git revert 4d88b59.

## RACE-184 — Observe the sibling tick after a cleanup error

The same fixture passed 13 cases. A late exception preserved the selected option. A sibling still checked after the interruption prompted reopening to verify the frequency. The original row identity and disabled checks passed. Native rebind behavior remains pending. Rollback with git revert 4d88b59.

## RACE-185 — Observe the selected instruction within the existing budget

Origin 4d88b59. Run `pwsh -NoProfile -File tests/stability/pair-editor.ps1`. A transient read failed on both routes before the change. Both now confirmed the applied choice once. A permanently unreadable value remained unconfirmed. See artifacts/stability-tactical-before.log, stability-tactical-repro.log and stability-tactical-after.log. Rollback with git revert cb1f20f.

## RACE-186 — Use the visible editor summary alone

The same fixture showed a hidden previous value masking the new choice and two visible values producing false success. All 24 cases passed after correction. The control still closed once, released suppression and restored speech. Native editor and localization checks remain pending. Rollback with git revert cb1f20f.

## BUG-087 — Recompute recovery from the selected game before reading its receipt

Origin cb1f20f. Run `pwsh -NoProfile -File tests/stability/installer-recovery-ui.ps1`. The initial harness needed an explicit catalog initializer. The torn receipt initially hid recovery. After correction the synthetic journal restored the exact original receipt, the recovery button disabled itself and the ordinary actions returned. See artifacts/stability-recovery-ui-before.log, stability-recovery-ui-repro.log and stability-recovery-ui-after.log. Rollback with git revert 2d9e647.

## BUG-088 — Disable install and removal on an unreadable state

The same eight-case form fixture passed corrupt, switched, busy, unselected, fresh and already installed scenarios. Real WinForms interaction and NVDA remain pending. Rollback with git revert 2d9e647.

## BUG-089 — Continue offline discovery after a network timeout

Origin 2d9e647. Run `pwsh -NoProfile -File tests/stability/installer-refresh.ps1`. A simulated network timeout previously escaped as TaskCanceledException. The installer now logged it and continued offline. Explicit cancellation still propagated. See artifacts/stability-timeout-before.log and stability-timeout-after.log. Rollback with git revert 7e995bd.

## BUG-090 — Keep the release list when the optional updater times out

Run `pwsh -NoProfile -File tests/stability/installer-refresh.ps1`. All ten startup scenarios passed with a controlled HTTP handler. The second timeout preserved the release state and logged one failed check. No external HTTP or real installer launch was involved. Rollback with git revert 7e995bd.

## RACE-187 — Keep observing the date on the original field

Origin cb81560. Run `pwsh -NoProfile -File tests/stability/date-owner.ps1`. A transient read previously escaped. The corrected hook confirmed the leap day with one click. A persistent interruption remained unconfirmed. See artifacts/stability-date-read-before.log and stability-date-read-after.log. Rollback with git revert e2fbd78.

## RACE-188 — Format the verified day using the existing date helper

The same twelve cases confirmed 29/02/2028 with an unavailable label, preserved the prior disabled and replaced field controls and never replayed confirmation. Native date selection remains pending. Rollback with git revert e2fbd78.

## RACE-189 — Keep the loading screen active during panel cycling

Origin e2fbd78. Run `./.tools/dotnet/dotnet.exe test FM27Access.Tests -c Release --no-restore --filter "FullyQualifiedName~LoadingScreenLifecycleTests|FullyQualifiedName~PanelInstanceIdentityTests|FullyQualifiedName~CursorPositionRestoreTests" --nologo`. The original failed all six new cases, including both directions and the Continue shortcut. The independent model reproduced the stuck panel after a close and the premature focus change after a dismissal. The model passed all 16 sequences after the fix, including nested loading screens. Logs artifacts/stability-loading-before2.log and stability-loading-stage3.log. Rollback with git revert 04ffa05.

## RACE-190 — Keep the loading screen active during the keyboard Continue jump

The same six cases now keep focus on the loading screen until the deferred squad opens exactly once. The jump and both directions work again afterwards. The first green run exposed an omitted squad in the fixture open-panel list. With that list corrected, the six tests failed against the original source and all 47 focused tests passed on the candidate. See artifacts/stability-loading-red2.log and stability-loading-green2.log. Native timing and NVDA remain pending. Rollback with git revert 04ffa05.

## RACE-191 — Retry the changed value on the original control

Origin 04ffa05. Run `pwsh -NoProfile -File tests/stability/step-confirmation.ps1`. In both directions the first read failed after one native click. The same happened when the click itself threw after dispatch. The model now returns the changed caption on the second read. Persistent failures stop after 19 reads on this clock, with one click and no success claim. See artifacts/stability-step-reads-red.log and stability-step-reads-green.log. Rollback with git revert 9ed1554.

## RACE-192 — Confirm the new caption on the same search condition

The original failed 12 of 56 cases across the two paths. The same 56 now pass. A screen or rule change during the first read stopped further observation. A disposed control received only one read. Unavailable, disabled and missing-baseline paths sent no click. Native search and speech remain pending. Rollback with git revert 9ed1554.

## RACE-193 — Observe the original formation again after a transient read error

Origin 9ed1554. Run `pwsh -NoProfile -File tests/stability/move-readback.ps1`. The original returned an unconfirmed move even when the formation had changed. The new observation confirmed both an immediate swap and a delayed swap using one drop and two post-drop reads. The test also retained the direct keyboard case. See artifacts/stability-move-observe-baseline.log and stability-move-observe-late.log. Rollback with git revert 0458915.

## RACE-194 — Observe the destination category again without repeating the drop

The original failed seven of 31 expectations across both paths. All 31 passed after the correction. The first fixture used an immediate change for the late case. The final fixture delayed the change by two dispatches and confirmed it. Persistent errors stopped within the original budget. Detached and disposed owners received no new drop and no success claim. Native selection, actual substitutions and speech remain pending. Rollback with git revert 0458915.

## RACE-195 — Check native eligibility before a multi-select click

Origin 0458915. Run `pwsh -NoProfile -File tests/stability/many-selection.ps1`. A disabled row produced one click and an activated reply. The corrected case sent zero calls. Regular add, remove, disclosure and deferred history passed. See artifacts/stability-many-identity-red.log and stability-many-identity-green.log. Rollback with git revert 3b4377a.

## RACE-196 — Require the selected index and count to agree

The same 26 cases include unrelated additions and removals, an already-selected row, inconsistent counts and missing, detached or throwing index collections. The original failed eight cases across both changes. The current checks report uncertainty when the target cannot be verified. Native multiple selection remains pending. Rollback with git revert 3b4377a.

## RACE-197 — Observe the bound toggle again after interrupted reads

Run `pwsh -NoProfile -File tests/stability/attribute-chart.ps1`. Six cases failed before the change. After the change a temporary interruption recovered on the second read. Replacement and disposal stopped observation, and a persistent error expired without a second click. See artifacts/stability-toggle-post-before.log and stability-toggle-post-after.log. Rollback with git revert 3b4377a.

## RACE-198 — Retain the confirmed checkbox state when the label fails

The original announced a failure when the label was unavailable. The corrected path returned the verified unchecked state. All 17 selector and chart cases passed. Real squad selection, chart binding and NVDA remain pending. Rollback with git revert 3b4377a.

## RACE-199 — Reject possession evidence sampled before a gap

Origin 3b4377a. Run `pwsh -NoProfile -File tests/stability/possession-stream.ps1`. The model read an audio sample, reset the claim and delivered the sample late. The old holder and restart reappeared. After the correction the claim remained empty until a fresh sample. See artifacts/stability-boundary-stream-before.log and stability-boundary-stream-after.log. Rollback with git revert 2753f06.

## RACE-200 — Separate delayed samples from the current replay angle and live play

Five of 24 checks originally failed across the two paths. Current replay and live samples, a delayed goal, a rewound angle, a gap and the same-pass control all passed. Seed 3620 covered 10,000 current reads and 20,000 delayed gaps. Game playback, listeners and audio output remain pending. Rollback with git revert 2753f06.

## RACE-201 — Reset both replay owners when playback ends

Origin 2753f06. Run `pwsh -NoProfile -File tests/stability/possession-stream.ps1`. Disappear or shut down mid-replay, feed a new live sample and enter and leave a second replay. The live claim was lost. The current code retained it on both paths. The isolated fixture initially needed explicit checks for the cleared fields. See artifacts/stability-match-boundary-red2.log and stability-match-boundary-green.log. Rollback with git revert 4def78a.

## RACE-202 — Recognize a missing or changed native match identity

The original failed four checks across the two issues. All 34 passed with the updated fixture. A delayed read from the previous match was rejected after both an empty id and a direct replacement. The same controller and live id retain the normal pass. Live playback and game audio remain pending. Rollback with git revert 4def78a.

## RACE-203 — Allow one more snapshot for an attached source

Origin 4def78a. Run `pwsh -NoProfile -File tests/stability/stale-source.ps1`. Four new cases failed before the change. The recovered value reached the diff after two reads. A persistent failure stopped at two reads over 100 snapshots. A later detachment produced the structural invalidation, and another transient error after recovery healed again. The 32-reader sequence covered 2,378 refreshes and 822 already covered observations with no duplicates. See artifacts/stability-live-recovery-red.log and stability-live-recovery-green.log. Native attachment lifetime and reader feedback remain pending. Rollback with git revert 25a7b15.

## RACE-204 — Retry the verified public field read once

Origin 25a7b15. Run `pwsh -NoProfile -File tests/stability/protected-entry.ps1`. The original failed six of 40 expectations. A single interrupted read and a callback error followed by an interrupted read both confirmed the updated ordinary text. Persistent errors kept an uncertain result after two observations. Logs artifacts/stability-text-post-red.log and stability-text-post-green.log. Rollback with git revert efc8390.

## RACE-205 — Keep the rule checks on the second observation

Both field paths passed the 40-case fixture. A change to a protected field after the first read left the value undisclosed and prevented a second read. The protected write path retained its existing owner, private response and diagnostic checks. Native field rebinding and manual NVDA remain pending. Rollback with git revert efc8390.

## RACE-206 — Read the count and selected indices again after an interrupted observation

Origin 9105cb0. Run `pwsh -NoProfile -File tests/stability/many-selection.ps1`. Three of 30 expectations failed in the original, including the interrupted count and index paths. The new model includes four additional checks for mode changes and disposal. A persistent index error stopped after two reads. Logs artifacts/stability-many-readback-red.log and stability-many-readback-green.log. Rollback with git revert 554f4ce.

## RACE-207 — Check a single selected index again after a transient exception

The same fixture covered disclosure, refusal and pending history. The temporary index failure recovered with one native action. All 34 scenarios passed. Actual game table transitions and NVDA feedback remain pending. Rollback with git revert 554f4ce.

## RACE-208 — Bind the bulk command to the rendered page and its current position

Origin f7d7d8f. Run `pwsh -NoProfile -File tests/stability/bulk-selection.ps1` and `node tests/stability/pager-browser.cjs`. The original sent two native calls for the old page after a turn and after a replacement body. Both paths now send zero. The original page and the clamped last page still select rows 100 through 102. Chromium checked the two different contexts, focus and the spoken count. Logs artifacts/stability-page-selection-baseline.log, stability-page-selection-green2.log and stability-page-context-browser.log. The initial model needed corrected type scope and a navigation alias. The first combined gate failed to compile the deferred-owner fixture because its model omitted the new handle type. The updated fixture checks mismatched, matching and read-only requests. See artifacts/stability-gatepage-selection-57.log and stability-page-deferred-check.log. Rollback with git revert ca2306f.

## RACE-209 — Require a complete page and verify the live page window before selection

Six of the original eight page checks failed, including incomplete data and a missing context. The expanded 26-case bulk model passed. The partial, empty and missing-row cases produced no page action. The count changes sent zero commands. Whole-table selection, a refused anchor, capped selection and clear retained their previous behavior. A same-size native reorder and actual database behavior still require live validation. Rollback with git revert ca2306f.

## RACE-210 — Use the observed new state for ordinary checkboxes and switches

Origin fd9e43d. Run `pwsh -NoProfile -File tests/stability/checkbox-confirmation.ps1`. The first extraction included a duplicate declaration. The initial combined run also needed the ordinary checkbox and toggle types in the ribbon fixture. Its original 17 checks passed after adding the types. See artifacts/stability-gatenative-checkbox-95.log and stability-checkbox-ribbon.log. After correcting the fixture and requiring the exact state suffix, 60 of 76 expectations failed. The successful replies now report the new checked, unchecked, expanded or collapsed state. Logs artifacts/stability-checkbox-baseline2.log and stability-checkbox-green.log. Rollback with git revert 308e8be.

## RACE-211 — Read the original toggle after an interrupted callback

The same fixture covered ordinary switches, checkboxes, the statistics disclosure and both table selector controls. One dispatch produced the verified result even after a callback exception. No second click was needed. The screen and detachment cases stopped without reading a replacement. Native binding timing and manual NVDA remain pending. Rollback with git revert 308e8be.

## RACE-212 — Check search control availability and confirm the new state

Origin 5a91123. Run `pwsh -NoProfile -File tests/stability/checkbox-confirmation.ps1`. All 28 new search cases failed on the original action, with the 76 earlier cases still passing. The new path confirmed a changed state after one click, including interrupted callbacks and a transient read. The first fixture needed initialized model fields and the production deferred-owner boundary. See artifacts/stability-rule-toggle-red.log, stability-rule-toggle-baseline.log, stability-rule-toggle-green.log and stability-rule-toggle-final.log. Rollback with git revert 35f70c3.

## RACE-213 — Keep the native value context when checking a changed condition

A replacement identity, a different value and a different native binding with the same visible caption each stopped the confirmation before reading a replacement. The expanded 108 cases passed. Native control timing, dynamic rule updates and NVDA remain pending. Rollback with git revert 35f70c3.

## RACE-214 — Recheck the selected record before announcing its label

Origin 83e52d4. Run `pwsh -NoProfile -File tests/stability/attribute-chart.ps1` and `pwsh -NoProfile -File tests/stability/many-selection.ps1`. The original reported Selected Other player and Activated Other player, checkbox, checked. Six of ten additional cases failed. With the new guard, neither replacement label reached the reply. See artifacts/stability-row-binding-baseline.log and stability-row-binding-green.log. Rollback with git revert aa1358c.

## RACE-215 — Confirm the table owner after a selection callback

All 29 chart and selector scenarios passed, including both selection modes and two additional identity-read failures. The existing 34-case model retained confirmed results, refused selections and deferred history. See artifacts/stability-row-binding-many.log. Native binding and reader verification remain pending. Rollback with git revert aa1358c.

## RACE-216 — Revalidate the target after closing a native menu

Origin 207344a. Run `pwsh -NoProfile -File tests/stability/deferred-owner.ps1` and `pwsh -NoProfile -File tests/stability/popup-close.ps1`. The model dispatched in all three stale cases and confirmed the original case. The corrected version suppressed the stale calls and dispatched once for the same owner. Both popup types, the repeated ribbon action and normal close passed. See artifacts/stability-popup-activation-red.log, stability-popup-activation-green.log, stability-popup-activation-ribbon.log and stability-popup-activation-sessions.log. Rollback with git revert 4c68e43.

## RACE-217 — Carry the edit owner through the command response

An edit whose callback changed screens retained the old success on the original dispatch model. The new action kept the original screen owner. The 40 protected and public edit scenarios and the 108 checkbox cases passed. See artifacts/stability-popup-activation-edit.log and stability-popup-activation-toggle.log. Native menu teardown and edit timing remain pending. Rollback with git revert 4c68e43.

## RACE-218 — Observe the number field again after an interrupted read

Origin 7f0cee3. Run `pwsh -NoProfile -File tests/stability/numeric-results.ps1`. Six cases failed across the number, slider and timeline paths. The number field now confirms both a temporary read failure and a callback interruption followed by a temporary read failure. Logs artifacts/stability-numeric-recovery-red.log and stability-numeric-recovery-green.log. Rollback with git revert b85ed10.

## RACE-219 — Check the original slider role before recovering a value

The 51-case fixture preserved the clamped and actual values, finite input checks, label fallback and timeline response. The two transient cases now pass for each slider type. Changes of screen and role stopped at one read. Native range timing and NVDA remain pending. Rollback with git revert b85ed10.

## RACE-220 — Check availability before activating the playback strip

Origin a987751. Run `pwsh -NoProfile -File tests/stability/playback-confirmation.ps1`. The original clicked disabled and detached playback controls and hidden settings. After the correction the unavailable cases sent zero clicks. The button type and missing-control checks passed. See artifacts/stability-playback-owner-red.log and stability-playback-owner-green.log. Rollback with git revert 3b766b3.

## RACE-221 — Confirm an interrupted play or pause from the same button

Run `pwsh -NoProfile -File tests/stability/playback-confirmation.ps1`. Twenty-one of 36 expectations failed on the original code. The corrected model passed both directions with one dispatch. Detachment, replacement, a hidden control and unknown state withheld confirmation. Sound settings retained the observed pause and resume behavior after an interruption. Native playback and manual reader feedback are pending. Rollback with git revert 3b766b3.

## RACE-222 — Verify the original screen around popup teardown

Origin 41566d9. Run `pwsh -NoProfile -File tests/stability/player-owner.ps1` and `pwsh -NoProfile -File tests/stability/search-session.ps1`. Four card and dropdown cases and one search case opened a popup after an owner change. The new guard allowed unchanged owners and names-only changes. The five stale cases opened zero popups. See artifacts/stability-open-owner-before.log, stability-open-owner-green.log, stability-open-search-red.log and stability-open-search-green.log. Rollback with git revert b0e1cb2.

## RACE-223 — Revalidate the date field and search condition after popup closure

Run `pwsh -NoProfile -File tests/stability/date-owner.ps1`. The three stale openings now produce zero popup calls, picks and confirmations. The existing normal, interrupted and unreadable date checks passed. See artifacts/stability-open-date-red.log and stability-open-date-green.log. Native popup timing and manual NVDA remain pending. Rollback with git revert b0e1cb2.

## RACE-224 — Recheck the original Continue action after popup teardown

Origin 4264ecc. Run `pwsh -NoProfile -File tests/stability/ribbon-result.ps1`. Ten of twelve new popup cases dispatched when the original action was no longer valid. Both context forms now suppress the stale action. The two ordinary cases still dispatch once. The 17 earlier ribbon cases also passed. See artifacts/stability-continue-popup-before.log and stability-continue-popup-green.log. Actual native ribbon timing and manual NVDA remain pending. Rollback with git revert 58b5c71.

## RACE-225 — Reject unavailable or anonymous rows before a message action

The no-key, disabled and read-only cases now send zero clicks. A valid subject-only row still opens with the existing subject check. Origin fcee846. Run `pwsh -NoProfile -File tests/stability/message-actions.ps1`. See artifacts/stability-msg-before.log, stability-msg-top-before.log and stability-msg-owner-green.log. Native inbox, portal and manual NVDA remain pending. Rollback with git revert 5f57ba1.

## RACE-226 — Stop stale history restores before selecting a row

The superseded, lookup-superseded, covered and replaced probes now leave both the selection and recorded history untouched. A missing row still retires its entry. Origin fcee846. Run `pwsh -NoProfile -File tests/stability/message-actions.ps1`. See artifacts/stability-msg-before.log, stability-msg-top-before.log and stability-msg-owner-green.log. Native inbox, portal and manual NVDA remain pending. Rollback with git revert 5f57ba1.

## RACE-227 — Verify the selected pane after an interrupted message click

Direct and history opens now verify the requested pane after the callback throws. A refused activation and a different message with an identical subject never open the requested view. Origin fcee846. Run `pwsh -NoProfile -File tests/stability/message-actions.ps1`. See artifacts/stability-msg-before.log, stability-msg-top-before.log and stability-msg-owner-green.log. Native inbox, portal and manual NVDA remain pending. Rollback with git revert 5f57ba1.

## RACE-228 — Keep observing the current pane after a transient read error

Both read interruption cases now open the exact pane once, and the delayed history read retains the entry. Origin fcee846. Run `pwsh -NoProfile -File tests/stability/message-actions.ps1`. See artifacts/stability-msg-before.log, stability-msg-top-before.log and stability-msg-owner-green.log. Native inbox, portal and manual NVDA remain pending. Rollback with git revert 5f57ba1.

## RACE-229 — Check the original stack and screen after every submenu close

The four invalidated close cases now stop at the first hide. Normal and presentation-only collapses still close both levels. Origin 59e7754. Run `pwsh -NoProfile -File tests/stability/dropdown-owner.ps1`. See artifacts/stability-submenu-before.log, stability-submenu-expand-before.log and stability-submenu-child-green.log. Native menu timing and manual NVDA remain pending. Rollback with git revert 6f28358.

## RACE-230 — Check the rendered label on the realized option before dispatch

The changed-label probe is refused at the final guard. The original caption still passes and an unavailable or unrealized row remains blocked. Origin 59e7754. Run `pwsh -NoProfile -File tests/stability/dropdown-owner.ps1`. See artifacts/stability-submenu-before.log, stability-submenu-expand-before.log and stability-submenu-child-green.log. Native menu timing and manual NVDA remain pending. Rollback with git revert 6f28358.

## RACE-231 — Keep a submenu tied to the parent and child that opened it

The six stale adoption cases stop after one open. The original controller still works when its caption changes on expansion. Origin 59e7754. Run `pwsh -NoProfile -File tests/stability/dropdown-owner.ps1`. See artifacts/stability-submenu-before.log, stability-submenu-expand-before.log and stability-submenu-child-green.log. Native menu timing and manual NVDA remain pending. Rollback with git revert 6f28358.

## RACE-232 — Verify the newly visible match preferences card after an interrupted click

The new six settings scenarios tested one activation, a newly opened card, an interrupted click without a change, a different card, a hidden or detached card and a pre-existing card. All passed with the 36 earlier playback and sound cases. Origin 184b31e. Run `pwsh -NoProfile -File tests/stability/playback-confirmation.ps1`. See artifacts/stability-settings-before.log and stability-settings-green.log. Native Alt+M timing and manual NVDA remain pending. Rollback with git revert e4e202c.

## A11Y-091 — Recognize the previously visible pane while its identifier binds

The prior pane is recognized once, a subsequent distinct identifier still opens, and a required action can select the same item. The new cases cover an empty pane, a different pane, a changed screen and a still-unbound title. Origin af350dd. Run `pwsh -NoProfile -File tests/stability/message-actions.ps1`. See artifacts/stability-native-inbox-before.log and stability-native-inbox-final.log. Native Continue timing and manual NVDA remain pending. Rollback with git revert eb5c819.

## RACE-233 — Keep observing the incoming message after an interrupted binding read

An exception on the first post-command read no longer prevents the next valid observation. The matching message opened exactly once. Origin af350dd. Run `pwsh -NoProfile -File tests/stability/message-actions.ps1`. See artifacts/stability-native-inbox-before.log and stability-native-inbox-final.log. Native Continue timing and manual NVDA remain pending. Rollback with git revert eb5c819.

## A11Y-092 — Preserve the original position while a message is still binding

The initial controlled list moved from 33 to 11. The previous position now survives late binding, reordering and a partial or duplicate identity. A real first arrival still takes focus. See artifacts/stability-unbound-final-baseline.log and stability-unbound-regression.log. Origin 001a991. Targeted commands and results are in STRESS_RESULTS. Native timing and manual NVDA remain pending. Rollback with git revert 0d7225a.

## RACE-234 — Block commands from an uncertain player menu

The seven menu probes tested selection, return, collapse, cancellation, a different card and a fresh session. No uncertain command was repeated. See artifacts/stability-player-loss-final-red.log and stability-player-loss-final-green.log. Origin 001a991. Targeted commands and results are in STRESS_RESULTS. Native timing and manual NVDA remain pending. Rollback with git revert 0d7225a.

## RACE-235 — Refresh the player and lineup after closing an uncertain session

The recovered menu closes once and obtains the live lineup. A new owner can open normally. See artifacts/stability-player-loss-candidate.log and stability-player-loss-final-green.log. Origin 001a991. Targeted commands and results are in STRESS_RESULTS. Native timing and manual NVDA remain pending. Rollback with git revert 0d7225a.

## RACE-236 — Refresh the lineup when queued playback returns a status

The 102 player tests included confirmed, refused, unavailable, changed-visit and lost-reply paths. See artifacts/stability-playback-suite-before.log, stability-playback-suite-after.log and stability-playback-key-green2.log. Origin 001a991. Targeted commands and results are in STRESS_RESULTS. Native timing and manual NVDA remain pending. Rollback with git revert 0d7225a.

## A11Y-093 — Return focus to the original schedule when a fixture disappears

Four of eighteen controlled schedule transitions lost focus before the change. The new checks retain the schedule and current native selection, including a changed filter and a different table. See artifacts/stability-calendar-focus2-before.log, stability-calendar-focus-rendered.log and stability-calendar-full-candidate.log. Origin 001a991. Targeted commands and results are in STRESS_RESULTS. Native timing and manual NVDA remain pending. Rollback with git revert 0d7225a.

## RACE-237 — Recover the current popup after a refused or interrupted advance

Six regular and six searchable cases covered rejection, lost replies and another menu taking over. See artifacts/stability-continue-refusal-before.log, stability-continue-dropdown-final-candidate.log and stability-continue-search-proposed.log. Origin 001a991. Targeted commands and results are in STRESS_RESULTS. Native timing and manual NVDA remain pending. Rollback with git revert 0d7225a.

## A11Y-094 — Include read-only message rows in the Continue inventory

Five of nine extra cases had incorrect focus in the prior candidate. All nine now pass and a genuine arrival still takes focus. See artifacts/stability-readonly-red2.log, stability-readonly-green.log and stability-readonly-final-0.log. Origin 001a991. Targeted commands and results are in STRESS_RESULTS. Native timing and manual NVDA remain pending. Rollback with git revert 0d7225a.

## PERF-006 — Update the page language only when it changes

The repeated-body check failed on the first unchanged English reply. The seven observations now preserve real language changes, regional variants, missing headers and the inverse. Run `node tests/stability/companion-browser.cjs`. See artifacts/stability-language-baseline.log, stability-language-full-six.log and stability-final-target-1.log. The paired Chromium measurements in STRESS_RESULTS cover 20 to 200 rows. The guard reduced language mutations to one in every pair. Browser memory still grew during accelerated full replacements. Native WebView2 and manual NVDA remain pending. Rollback with git revert 0d7225a.
