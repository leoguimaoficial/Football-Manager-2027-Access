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
