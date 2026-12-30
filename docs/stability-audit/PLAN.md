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
