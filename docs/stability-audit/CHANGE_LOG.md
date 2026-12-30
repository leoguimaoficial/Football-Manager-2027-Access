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
