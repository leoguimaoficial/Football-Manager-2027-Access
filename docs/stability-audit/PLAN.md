# FM27 Access stability campaign

The [handoff](HANDOFF.md) tracks active time and the next experiment. Preserve the original revision and use small local commits. Keep raw logs in ignored artifacts. Protect player state, accessibility and command integrity first. Run only offline fixtures or explicitly isolated disposable sessions. Keep production deployment, personal saves, network play and publishing outside the campaign.

| Active hours | Work and exit evidence |
| --- | --- |
| 0–2 | Baseline, risk map and harness. Reproduce dispatcher failures and verify shutdown, timeouts and FIFO. |
| 2–6 | Test focus, keyboard, modal return, screen ownership and announcements. Compare FM26 contracts to FM27 controls. |
| 6–10 | Check native command identity, stale sessions, hooks, snapshots, transitions and reconnection. |
| 10–14 | Measure queue, memory, latency and audio lifecycles. Compare fixed workloads before accepting optimizations. |
| 14–17 | Verify isolated installation, rollback, compatibility and input validation. |
| 17–22 | Run 5-minute, 30–60-minute and 2–4-hour soaks on frozen binaries. Extend to 6 hours if possible. Investigate failures by seed. |
| 22–24+ | Repeat full regression, inspect package and review the cumulative diff. Record outstanding real-game and NVDA checks. |

Prioritize confirmed P0/P1 risks. Run mandatory tests for every change and review each diff. Repeat the cumulative gate every 3–5 changes, 1–2 active hours or significant risk. Update the handoff every 30–60 minutes and before switching sessions. Use the [matrix](TEST_MATRIX.md), [findings](FINDINGS.md), [change log](CHANGE_LOG.md) and [stress results](STRESS_RESULTS.md) to support the [final report](FINAL_REPORT.md).

## Player reports after updating to 0.10.0

The two reports have controlled reproductions and fixes. They are tracked separately from the individual defect count. Native confirmation remains pending.

- **REPORT-001 — Messages position after Continue.** The player sometimes lands at the bottom of the message list or far down it after pressing Continue. Trace the native selection, visible row order, focused control and remembered position before and after Continue. Test new arrivals, changed and unchanged selections, read and unread filters, reordering, delayed binding and repeated returns. Keep the current native item and the reader's intended position aligned. Verify actual screen-reader behavior separately.
- **REPORT-002 — Incorrect substitution failure announcement.** A completed substitution was announced as unsuccessful. Prioritize the actual team change and the timing of confirmation, including delayed native updates and lost replies. Check every substitution route and all shared action-confirmation paths across the game for the same false failure. Verify accepted, rejected and still-unconfirmed actions separately. Preserve accurate refusals, prevent duplicate dispatch and avoid replaying uncertain commands.

REPORT-001 passed 15 browser cases and 10,000 repeated advances on 4f72d7e. REPORT-002 passed 19 modeled move cases on 093fc2a and 23 player-selection and ordinary-control cases on 514ac42. See the regression matrix for the remaining checks.

## REPORT-003 — Upcoming matches after Calendar, Matches and H

A player reports seeing only completed matches after opening Calendar, selecting Matches and pressing H. They ask whether an unset kick-off time could explain the missing upcoming matches. This is an open investigation. Compare the current team's native competition and venue filters, the active page, the row count, the result binding and the rendered headings. Test empty and known kick-off times, partial bindings, a season that crosses a page boundary, filter reversal and the plain H gesture separately from Alt+H. Preserve the exact native schedule and selection. Verify the actual navigation sequence with a disposable career and manual NVDA when available.

The controlled fixture on 72d5e4a retained 38 future matches with blank kick-off times. A played-only filter and the first page of a 53-match schedule each reproduced the visible symptom. A separate heading loss with one pending status was corrected as A11Y-088. Confirm the active filters, page and NVDA browse-mode heading order for the player’s actual session.
