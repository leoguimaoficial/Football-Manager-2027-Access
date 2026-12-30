# Stress results

The standalone dispatcher harness links production sources and uses a single simulated frame thread and one seeded producer. It checks outcomes, call counts, pending work and resource limits. No game, socket, save or speech device is used. Latency is worker round-trip time including simulated frame waits. Reports cover successive intervals, not cumulative percentiles.

`./.tools/dotnet/dotnet.exe run --project tests/stability/DispatcherSoak.csproj -c Release -- 300 2701`

First smoke started 2026-12-30 02:08:57 UTC, dispatcher f9037e7. The watchdog caps queue observations at 32, private memory at 256 MiB and handles at 1024. The seeded workload stops after the duration or one million attempts.

Exit 0 after 300.017 s. 10,280 completed and executed, 1,293 expired, 1,222 rejected, zero pending at exit. Observed queue peak 1. CPU 2.422 s. Private bytes rose from 8,904,704 at 30 s to 16,056,320 at exit, handles from 238 to 336. No generation 2 collections. Across ten intervals p50 ranged from 0.016 to 16.432 ms and p95 from 16.610 to 16.975 ms. Other tests ran concurrently. These are smoke measurements only. Investigate resource trends and the shift in frame timing before drawing performance conclusions.

The 30-minute run started 2026-12-30 02:14:10 UTC using the same frozen binary, SHA256 79B208FF0BA872F74776B16FC489CADB9600335EDB7054F9997C3018E75E8C29. Command `./.tools/dotnet/dotnet.exe tests/stability/bin/Release/net10.0/DispatcherSoak.dll 1800 2704`. Log artifacts/stability-long.log. Exit 0 after 1800.007 s. Completed and executed 72,942, expired 9163, rejected 9279, pending zero. Peak observed queue 1. CPU 10.891 s. Across 60 interval reports private bytes ranged from 8,998,912 to 17,571,840, ending at 17,108,992. Handles ranged from 204 to 313, ending at 312. No generation 2 collections. Interval p50 ranged from 0.014 to 16.405 ms, p95 from 16.330 to 16.979 ms. Concurrent builds and tests make this a stability observation, not a comparative performance benchmark.

Two-hour run started 2026-12-30 02:44:16 UTC. Same frozen dispatcher and harness binary. Command `./.tools/dotnet/dotnet.exe tests/stability/bin/Release/net10.0/DispatcherSoak.dll 7200 2713`. Log artifacts/stability-soak2h.log. Results pending. This covers synthetic dispatcher traffic, not live game performance.

### Player panel

On 485026d, `node tests/stability/player-panel.cjs 2703 10000` passed 10,000 controlled responses in 44.4 ms. Current 2004, navigation 1983, Escape 2020, replacement 2005 and newer menu 1988. The harness reuses one VM context. The first harness allocated a context per trial and reached 246 MB RSS at 1000 trials with seed 2702. The revised harness reported 48,480,256 bytes at exit. These are harness measurements. The full Companion transport and native popup were outside this experiment.

On 8f9cce6, seed 2705 passed 10,000 controlled responses in 62.1 ms. `node tests/stability/player-panel-browser.cjs` passed four Chromium scenarios with the production control sizing rule and zero axe violations. Confirmed and lost responses placed focus on the card, navigation and user-moved focus retained the next button. One selection per scenario. The initial fixture lacked the control sizing rule and failed axe target-size. The fixture now reads the rule from HtmlRenderer. This is a local DOM check with controlled fetch.

Gate B at 2e8692c. Seed 2708 passed 10,000 responses in 74.7 ms. All four Chromium scenarios and all 20 guide languages passed. The cumulative diff passed git diff --check. The 30-minute dispatcher run continued on the frozen binary. At 720.361 s it had executed 27,874 commands for 27,874 successful callers, with 3533 expired, 3581 rejected and zero pending. Private bytes 17,063,936, handles 240. No final verdict until completion.

On 223571a and 19c5e57, `node tests/stability/tactics-browser.cjs` passed six Chromium cases with actual keyboard input, production select handlers and synthetic transport. Repeated Enter and Escape during a pending commit produced one request per case. Success, refusal and navigation preserved the expected focus. Axe passed all six. This fixture simulates the refresh completion.

Second cumulative gate at 19c5e57. Release, 1711 mod, seven script suites, 73 installer, 175 JS and 9 distribution cases passed, as did all 20 guide languages. Seed 2712 passed 10,000 panel responses. Cumulative diff check passed. The dispatcher smoke continued on its frozen revision.

Third cumulative gate at fbbf275. Release, 1713 mod, seven script suites, 73 installer, 182 JS, nine distribution cases, ten Chromium interaction scenarios and all 20 guide languages passed. The cumulative diff check passed. The two-hour run remains in progress.

On 52b7db9, `pwsh -NoProfile -File tests/stability/framing.ps1` ran 10,000 seeded in-memory scenarios in 57 ms. Seed 2714, 4083 valid and 5917 rejected as expected. Fragment sizes 1–4096 bytes, Unicode bodies, encoded queries, truncated bodies and subsequent buffered frames. No route or native actions. Timing is diagnostic only.

Fourth cumulative gate at 86e7860. Release, 1718 mod, seven script suites, 73 installer, 190 JS, nine distribution cases, ten browser fixtures, all 20 guide languages and the loopback shutdown fixture passed. Seed 2715 passed 25,000 frames with 10,137 valid and 14,863 expected rejections. Seed 2716 passed 10,000 panel responses. The frozen two-hour test continued with 31,312 completed and executed at 810 s, zero pending.

On 20fef8a, `node tests/stability/search-browser.cjs` passed the delayed old query, Unicode result list, active descendant, focus, single selection and axe checks. Controlled fetch and real Chromium DOM. A late response for Porto did not replace the newer search for São Luís.

On 270472b, `node tests/stability/companion-browser.cjs` ran the complete production client and Idiomorph with a synthetic shell, controlled fetch and EventSource, and disabled audio. Single activation, modal forward and reverse keyboard wrap, exact return, focused edit, delayed match readout, stale shortcut response and axe passed. These are headless Chromium checks, not WebView2 or NVDA.

Fifth cumulative gate at c0e7b8c. Release, 1718 mod, seven script suites, 73 installer, 198 JS, nine distribution, 20 guide languages, all four Chromium fixtures and loopback lifecycle passed. Seed 2717 passed 50,000 frames (19,998 valid and 30,002 rejected). Seed 2718 passed 10,000 panel responses. Frozen dispatcher test still running. No native play or manual screen reader test.

Sixth cumulative gate at 411b18e. Release clean, 1718 mod, seven script suites, 73 installer, 200 JS, nine distribution, 20 guide languages, all four Chromium fixtures and loopback lifecycle passed. Seed 2719 passed 50,000 frames (19,877 valid and 30,123 expected rejections). Seed 2720 passed 10,000 panel responses. Cumulative diff check passed. At 2040.923 s the frozen dispatcher run reported 82,643 completed and executed, 10,478 expired, 10,412 rejected, zero pending and peak one. No native play or NVDA.

Seventh cumulative gate at 8b5197c. Release clean, 1718 mod, seven script suites, 73 installer, 200 JS, nine distribution, 20 guide languages, four Chromium fixtures and loopback lifecycle passed. Seed 2721 passed 50,000 frames (20,016 valid and 29,984 expected rejections). Seed 2722 passed 10,000 player panel responses. Cumulative diff check passed. The two-hour dispatcher run continues. No native play or NVDA.

At 08d6722 the loopback fixture ran the production listener, worker, reader and writer with an in-memory echo handler. Seed 2725, 21 batches of 256 requests with fragmented Unicode, one idle socket, one stalled body, two incomplete frames, shutdown and restart. 5376 unique responses, zero duplicates and zero registered clients in 5116 ms including two deliberate two-second timeouts. The incomplete frames never reached the handler. Seed 2726 passed 50,000 in-memory frames with 19,914 valid and 30,086 expected rejections. The dispatcher run crossed 100,000 successful calls at 2461.129 s.

Eighth cumulative gate at 5c6b633. Release clean, 1719 mod, seven script suites, 73 installer, 205 JS, nine distribution, 20 guide languages, four Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2728 passed 50,000 frames (19,924 valid and 30,076 expected rejections). Seed 2729 passed 10,000 player panel responses. Seed 2730 passed 3328 unique echo requests without duplicates or retained clients. Diff check passed. At 2851.345 s the frozen dispatcher run had completed and executed 116,699 calls, with 14,724 expired and 14,710 rejected. No native play or NVDA.
