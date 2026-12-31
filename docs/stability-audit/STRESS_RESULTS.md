# Stress results

The standalone dispatcher harness links production sources and uses a single simulated frame thread and one seeded producer. It checks outcomes, call counts, pending work and resource limits. No game, socket, save or speech device is used. Latency is worker round-trip time including simulated frame waits. Reports cover successive intervals, not cumulative percentiles.

`./.tools/dotnet/dotnet.exe run --project tests/stability/DispatcherSoak.csproj -c Release -- 300 2701`

First smoke started 2026-12-30 02:08:57 UTC, dispatcher f9037e7. The watchdog caps queue observations at 32, private memory at 256 MiB and handles at 1024. The seeded workload stops after the duration or one million attempts.

Exit 0 after 300.017 s. 10,280 completed and executed, 1,293 expired, 1,222 rejected, zero pending at exit. Observed queue peak 1. CPU 2.422 s. Private bytes rose from 8,904,704 at 30 s to 16,056,320 at exit, handles from 238 to 336. No generation 2 collections. Across ten intervals p50 ranged from 0.016 to 16.432 ms and p95 from 16.610 to 16.975 ms. Other tests ran concurrently. These are smoke measurements only. Investigate resource trends and the shift in frame timing before drawing performance conclusions.

The 30-minute run started 2026-12-30 02:14:10 UTC using the same frozen binary, SHA256 79B208FF0BA872F74776B16FC489CADB9600335EDB7054F9997C3018E75E8C29. Command `./.tools/dotnet/dotnet.exe tests/stability/bin/Release/net10.0/DispatcherSoak.dll 1800 2704`. Log artifacts/stability-long.log. Exit 0 after 1800.007 s. Completed and executed 72,942, expired 9163, rejected 9279, pending zero. Peak observed queue 1. CPU 10.891 s. Across 60 interval reports private bytes ranged from 8,998,912 to 17,571,840, ending at 17,108,992. Handles ranged from 204 to 313, ending at 312. No generation 2 collections. Interval p50 ranged from 0.014 to 16.405 ms, p95 from 16.330 to 16.979 ms. Concurrent builds and tests make this a stability observation, not a comparative performance benchmark.

Two-hour run started 2026-12-30 02:44:16 UTC. Same frozen dispatcher and harness binary. Command `./.tools/dotnet/dotnet.exe tests/stability/bin/Release/net10.0/DispatcherSoak.dll 7200 2713`. Log artifacts/stability-soak2h.log. Exit 0 after 7200.013 s. The frozen binary retained its original SHA256. Completed and executed 296,944, expired 37,327, rejected 37,249, zero pending at exit. Peak observed queue one. CPU 46.422 s. Across 240 intervals, private bytes ranged from 9,412,608 to 19,001,344, ending at 16,977,920. Handles ranged from 205 to 342, ending at 305. One generation 2 collection. Interval p50 ranged from 0.012 to 16.399 ms and p95 from 16.183 to 21.119 ms. This single-producer synthetic workload ran alongside builds and tests. Native gameplay performance remains unmeasured.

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

At a58aab5, `node tests/stability/navigation-browser.cjs 2733 10000` passed 10,000 transitions with 18,817 reads, including 1234 injected failures. Eight modes covered return, rejected response, newer complete snapshot, forced and neutral updates, reconnection before and during reads and repeated events. The full client and Idiomorph ran in headless Chromium with synthetic bodies and controlled transport. The fixture took 11,294 ms. Browser-side transition p50 0.20 ms, p95 0.60 ms. Across 100 samples, JS heap ranged from 3,277,172 to 10,264,500 bytes and listeners stayed at 45. Node counts fluctuated from 307 to 23,645, ending at 3727. These are synthetic DOM measurements under concurrent load. Native latencies and leak qualification remain open.

Ninth cumulative gate at 30ac428. Release clean, 1719 mod, seven script suites, 73 installer, 210 JS, nine distribution, 20 guide languages, four Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2735 passed 50,000 frames (19,955 valid and 30,045 expected rejections). Seed 2736 passed 10,000 player panel responses. Seed 2737 passed 3328 loopback requests with zero duplicates and no retained clients. Seed 2738 passed 1000 navigation transitions. Cumulative diff check passed. At 3331.589 s the dispatcher had 137,027 completed and executed, 17,230 expired and 17,329 rejected. No native play or NVDA.

Tenth cumulative gate at cb5a02f. Release clean, 1719 mod, seven script suites, 73 installer, 214 JS, nine distribution, 20 guide languages, four Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2741 passed 50,000 frames (20,053 valid and 29,947 expected rejections). Seed 2742 passed 10,000 player panel responses. Seed 2743 passed 3328 loopback requests without duplicates or retained clients. Seed 2744 passed 2000 navigation transitions. Cumulative diff check passed. The frozen run crossed one hour at 3601.717 s with 148,403 completed and executed, 18,714 expired, 18,744 rejected, zero pending, peak one. Native gameplay and manual NVDA remain pending.

Eleventh cumulative gate at e8f374f. Release clean, 1719 mod, seven script suites, 73 installer, 214 JS, nine distribution, 20 guide languages, five Chromium fixtures including CalendarGrid, listener lifecycle and failed-response checks passed. Seed 2745 passed 50,000 frames (19,977 valid and 30,023 expected rejections). Seed 2746 passed 10,000 panel responses. Seed 2747 passed 3328 loopback requests without duplicates or retained clients. Seed 2748 passed 2000 navigation transitions. Cumulative diff check passed. At 4081.972 s the frozen dispatcher reported 168,287 completed and executed, 21,213 expired, 21,182 rejected, zero pending, peak one. No game or manual NVDA.

Twelfth cumulative gate at a992be8. Release clean, 1719 mod, seven script suites, 73 installer, 214 JS, nine distribution, 20 guide languages, five Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2750 passed 50,000 frames (19,960 valid and 30,040 expected rejections). Seed 2751 passed 10,000 panel responses. Seed 2752 passed 3328 loopback requests without duplicates or retained clients. Seed 2753 passed 2000 navigation transitions. Cumulative diff check passed. At 4532.223 s the frozen dispatcher had 186,874 completed and executed, 23,565 expired, 23,509 rejected, zero pending, peak one. The first observed generation 2 collection occurred by 4232.056 s. No native play or manual NVDA.

On 3300f42, `node tests/stability/navigation-browser.cjs 2755 10000 reports` passed 10,000 transitions with 18,707 reads and 1276 injected failures. Seed 2754 passed 2000 transitions. The report mode uses distinct synthetic binding keys and forces Chromium garbage collection every 1000 transitions. Across the ten post-collection samples the DOM held 22 nodes and 45 event listeners. Cursor memory grew from 881 positions at 1000 transitions to 8768 at 10,000. JS heap rose from 1,902,424 to 2,311,608 bytes over those samples. The Node process RSS is separate. The observed growth warrants further investigation of the cursor contract. No evidence of native resource exhaustion.

Thirteenth cumulative gate at d27a42e. Release clean, 1719 mod, seven script suites, 73 installer, 218 JS, nine distribution, 20 guide languages, seven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2757 passed 50,000 frames (20,051 valid and 29,949 expected rejections). Seed 2758 passed 10,000 panel responses. Seed 2759 passed 3328 loopback requests without duplicates or retained clients. Seed 2760 passed 2000 transitions. Cumulative diff check passed. At 5102.564 s the dispatcher reported 210,820 completed and executed, 26,580 expired, 26,489 rejected, zero pending and peak one.

Fourteenth cumulative gate at f5d2244. Release clean, 1719 mod, seven script suites, 73 installer, 220 JS, nine distribution, 20 guide languages, seven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2761 passed 50,000 frames (20,094 valid and 29,906 expected rejections). Seed 2762 passed 10,000 panel responses. Seed 2763 passed 3328 loopback requests without duplicates or retained clients. Seed 2764 passed 2000 navigation transitions. Cumulative diff check passed. At 5582.834 s the dispatcher reported 230,341 completed and executed, 29,049 expired, 29,037 rejected, one pending and peak one.

Fifteenth cumulative gate at af20d32. Release clean, 1719 mod, seven script suites, 73 installer, 220 JS, nine distribution, 20 guide languages, seven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2765 passed 50,000 frames (19,942 valid and 30,058 expected rejections). Seed 2766 passed 10,000 panel responses. Seed 2767 passed 3328 loopback requests without duplicates or retained clients, including the expected idle and partial-body timeouts. Seed 2768 passed 2000 navigation transitions. Cumulative diff check passed. At 6033.058 s the dispatcher reported 248,818 completed and executed, 31,303 expired, 31,381 rejected, zero pending and peak one. The 30-second p95 reached 21.119 ms during concurrent validation. This is a stability run with background load.

Sixteenth cumulative gate at 56c4041. Release clean, 1720 mod, seven script suites, 73 installer, 220 JS, nine distribution, 20 guide languages, eight Chromium fixtures including pager, listener lifecycle and failed-response checks passed. Seed 2769 passed 50,000 frames (20,003 valid and 29,997 expected rejections). Seed 2770 passed 10,000 panel responses. Seed 2771 passed 3328 loopback requests without duplicates or retained clients. Seed 2772 passed 2000 transitions. Cumulative diff check passed. At 6543.462 s the dispatcher reported 269,782 completed and executed, 33,898 expired, 33,979 rejected, zero pending and peak one.

Seventeenth cumulative gate at 02fa7c0. Release clean, 1720 mod, seven script suites, 73 installer, 220 JS, nine distribution, 20 guide languages, nine Chromium fixtures including dropdown, listener lifecycle and failed-response checks passed. Seed 2773 passed 50,000 frames (19,997 valid and 30,003 expected rejections). Seed 2774 passed 10,000 panel responses. Seed 2775 initially failed on the interrupted loopback connection. See TEST-001. The corrected fixture passed 3328 requests without duplicates or retained clients. Seed 2776 passed 2000 transitions. Diff check passed. At 6963.649 s the dispatcher reported 287,119 completed and executed, 36,062 expired, 36,095 rejected, one pending and peak one.

Eighteenth cumulative gate at 473d804. Release clean, 1720 mod, seven script suites, 73 installer, 220 JS, nine distribution, 20 guide languages, nine Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2777 passed 50,000 frames (19,965 valid and 30,035 expected rejections). Seed 2778 passed 10,000 panel responses. Seed 2779 passed 3328 loopback requests without duplicates or retained clients. Seed 2780 passed 2000 navigation transitions. Cumulative diff check passed.

Browser workload on 65aaa22. The first mixed navigation run failed at step 25 with seed 2782. The synthetic history index wrapped from 19 to 0 during an activation, indicating a Back operation even though the test expected forward focus. The sustained workload now uses bounded nondecreasing indices and dispatches the initiating key before an action. Seed 2784 passed 2250 transitions in 5.006 s with 296 activations, 268 injected failures and 4224 reads. Seed 2785 passed the original 2000-transition workload. Seed 2786 started at 04:50:43 UTC using `node tests/stability/navigation-browser.cjs 2786 300000 soak 300`. The client, morph library and test script are loaded once. The original client SHA256 is 9190B44AE08715A1759D869B00DAAAE992D89F45AD279BDB94FDC2C519BB1667. The controlled browser checks 50 rows, restored focus, exact activation totals and empty request queues. No external network or live game is involved.

Nineteenth cumulative gate at b224120. Release clean, 1720 mod, seven script suites, 73 installer, 220 JS, nine distribution, 20 guide languages, nine Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2788 passed 50,000 frames (19,944 valid and 30,056 expected rejections). Seed 2789 passed 10,000 panel responses. Seed 2790 passed 3328 loopback requests without duplicates or retained clients. Seed 2791 passed 2000 transitions. Cumulative diff check passed. The browser soak on 65aaa22 ran concurrently, so its latency reflects background load.

Five-minute browser run on 65aaa22, seed 2786. Exit 0 after 300.027 s, 119,948 transitions, 14,965 activations, 14,989 injected failures, 224,939 reads, zero queued at each report. Ten samples showed 13 cursor positions and 33 history positions throughout. JS heap ranged from 2,376,992 to 4,493,808 bytes. DOM nodes ranged from 1116 to 19,053 and listener counts from 49 to 114 before garbage collection. Node process RSS ranged from 139,476,992 to 188,108,800 bytes. Node CPU time was 54.593 s. Per-step browser times p50 1.1 ms and p95 2.7 ms exclude transport and actual game work. Builds ran concurrently.

Thirty-minute browser run started on a1cc7b7 at 04:55:49 UTC. Command `node tests/stability/navigation-browser.cjs 2792 1000000 soak 1800`. Client SHA256 904ACC46328E6DA1E83C71F729C2A5F17151B260C5118722C02D149B8665874B. Log artifacts/stability-nav30m.log. The loaded client is frozen for the run.

Twentieth cumulative gate at 4b6a127. Release clean, 1720 mod, seven script suites, 73 installer, 220 JS, nine distribution, 20 guide languages, ten Chromium fixtures including pitch, listener lifecycle and failed-response checks passed. Seed 2793 passed 50,000 frames (20,000 valid and 30,000 expected rejections). Seed 2794 passed 10,000 panel responses. Seed 2795 passed 3328 loopback requests without duplicates or retained clients. Seed 2796 passed 2000 transitions. Cumulative diff check passed. The browser run at a1cc7b7 reached 182,000 transitions at 454.783 s with 22,769 activations and 22,924 injected failures, all queues empty.

Twenty-first cumulative gate at 7c5b6ea. Release clean, 1720 mod, seven script suites, 73 installer, 220 JS, nine distribution, 20 guide languages, eleven Chromium fixtures including the navigator, listener lifecycle and failed-response checks passed. Seed 2799 passed 50,000 frames (20,166 valid and 29,834 expected rejections). Seed 2800 passed 10,000 panel responses. Seed 2801 passed 3328 loopback requests without duplicates or retained clients. Seed 2802 passed 2000 navigation transitions. Cumulative diff check passed. The frozen browser run on a1cc7b7 reached 319,900 transitions at 816.801 s, with 39,890 activations, 40,168 injected failures and an empty queue.

Twenty-second cumulative gate at bf3a838. Release clean, 1720 mod, seven script suites, 73 installer, 220 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2805 passed 50,000 frames (19,962 valid and 30,038 expected rejections). Seed 2806 passed 10,000 panel responses. Seed 2807 passed 3328 loopback requests without duplicates or retained clients. Seed 2808 passed 2000 transitions. Cumulative diff check passed. At 1238.803 s the frozen browser run had 482,400 transitions, 60,172 activations, 60,673 injected failures and an empty queue.

Twenty-third cumulative gate at 3fece5b. Release clean, 1720 mod, seven script suites, 73 installer, 220 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2810 passed 50,000 frames (19,993 valid and 30,007 expected rejections). Seed 2811 passed 10,000 panel responses. Seed 2812 passed 3328 loopback requests without duplicates or retained clients. Seed 2813 passed 2000 transitions. Cumulative diff check passed. At 1600.852 s the browser on a1cc7b7 had 623,300 transitions, 77,976 activations, 78,395 injected failures and zero queued reads.

Thirty-minute browser workload on a1cc7b7, seed 2792. Exit 0 after 1800.252 s. 705166 transitions, 88072 activations, 88699 injected failures and 1322265 reads. Sampled p50 1.2 ms, p95 2.6 ms. Across 60 samples the queue stayed empty, positions stayed at 13 and history at 33. JS heap 2986460–20349736 bytes, DOM nodes 3892–82359, listeners 59–343. Node RSS 128114688–240062464 bytes, Node CPU 306421 ms at the final sample. Concurrent builds and garbage collection affect these observations. This is a controlled workload with a fixed set of identities. The distinct-token retention question remains open.

Twenty-fourth cumulative gate at 1bad0bc. Release clean, 1720 mod, seven script suites, 73 installer, 221 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2816 passed 50,000 frames (19,958 valid and 30,042 expected rejections). Seed 2817 passed 10,000 panel responses. Seed 2818 passed 3328 loopback requests without duplicates or retained clients. Seed 2819 passed 2000 navigation transitions. Cumulative diff check passed.

Twenty-fifth cumulative gate at 77430fc. Release clean, 1720 mod, seven script suites, 73 installer, 221 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2822 passed 50,000 frames (20,014 valid and 29,986 expected rejections). Seed 2823 passed 10,000 panel responses. Seed 2824 passed 3328 loopback requests without duplicates or retained clients. Seed 2825 passed 2000 navigation transitions. Cumulative diff check passed.

Twenty-sixth cumulative gate at 7c6358c. Release clean, 1720 mod, seven script suites, 73 installer, 222 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2828 passed 50,000 frames (20,025 valid and 29,975 expected rejections). Seed 2829 passed 10,000 panel responses. Seed 2830 passed 3328 loopback requests without duplicates or retained clients. Seed 2831 passed 2000 transitions. Cumulative diff check passed.

Twenty-seventh cumulative gate at 72da38e. Release clean, 1720 mod, seven script suites, 73 installer, 223 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2834 passed 50,000 frames (20,272 valid and 29,728 expected rejections). Seed 2835 passed 10,000 panel responses. Seed 2836 passed 3328 loopback requests without duplicates or retained clients. Seed 2837 passed 2000 transitions. Cumulative diff check passed.

Twenty-eighth cumulative gate at 0911a07. Release clean, 1720 mod, seven script suites, 73 installer, 224 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2840 passed 50,000 frames (20,038 valid and 29,962 expected rejections). Seed 2841 passed 10,000 panel responses. Seed 2842 passed 3328 loopback requests without duplicates or retained clients. Seed 2843 passed 2000 transitions. Cumulative diff check passed.

Twenty-ninth cumulative gate at 4a5cd8c. Release clean, 1720 mod, seven script suites, 73 installer, 224 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2846 passed 50,000 frames (20,163 valid and 29,837 expected rejections). Seed 2847 passed 10,000 panel responses. Seed 2848 passed 3328 loopback requests without duplicates or retained clients. Seed 2849 passed 2000 navigation transitions. Cumulative diff check passed.

### Constrained browser runs

Client 4a5cd8c, SHA256 880A12DAA6FE3BE961C0177A9B989B924AFE8DDD36912FD0DD17C2CFEC012AAB. Harness d11554c. Smoke seed 2850, 200 transitions, fourfold renderer CPU slowdown and 128 MiB V8 old-space limit, exit 0. Run `node tests/stability/navigation-browser.cjs 2851 2000 profile RATE LIMIT` with the combinations below. Zero means the default heap. One browser at a time, each with 50-row reports, 232 actions, 257 injected failures, 3716 reads and 20 samples. All exited 0 with empty queues, 13 positions and 33 history entries. Logs artifacts/stability-profile-RATE-LIMIT.log.

| CPU rate | Old space MiB | Elapsed ms | p50 ms | p95 ms | Node CPU ms | JS heap bytes, min–max | Peak Node RSS bytes | Peak nodes | Peak listeners |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Default | 4292.1 | 1.0 | 2.1 | 1047 | 2147872–4300108 | 160227328 | 35769 | 177 |
| 1 | 128 | 4647.4 | 1.1 | 2.2 | 1031 | 2199772–3810492 | 160428032 | 19411 | 118 |
| 4 | Default | 26285.8 | 6.3 | 13.2 | 1437 | 2436784–4829568 | 159617024 | 35769 | 177 |
| 4 | 128 | 26711.5 | 6.7 | 13.8 | 1671 | 2367200–4453288 | 159145984 | 33392 | 169 |

CPU throttling applies to the renderer. The V8 old-space setting limits the browser heap configuration. The observed live heap remained under 5 MB, so these runs establish correctness under the configured limits without demonstrating exhaustion. The timings cover synthetic transitions with controlled responses. No native or whole-system benchmark.

Thirtieth cumulative gate at 2f14d0e. Release clean, 1720 mod, seven script suites, 73 installer, 224 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2854 passed 50,000 frames (19,917 valid and 30,083 expected rejections). Seed 2855 passed 10,000 panel responses. Seed 2856 passed 3328 loopback requests without duplicates or retained clients. Seed 2857 passed 2000 transitions. Cumulative diff check passed.

Thirty-first cumulative gate at 6745803. Release clean, 1720 mod, seven script suites, 73 installer, 226 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2860 passed 50,000 frames (19,931 valid and 30,069 expected rejections). Seed 2861 passed 10,000 panel responses. Seed 2862 passed 3328 loopback requests without duplicates or retained clients. Seed 2863 passed 2000 transitions. Cumulative diff check passed.

Thirty-second cumulative gate at 5905bfa. Release clean, 1720 mod, seven script suites, 73 installer, 226 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2871 passed 50,000 frames (20,101 valid and 29,899 expected rejections). Seed 2872 passed 10,000 panel responses. Seed 2873 passed 3328 loopback requests without duplicates or retained clients. Seed 2874 passed 2000 transitions. Cumulative diff check passed.

Two harness failures are retained in artifacts/stability-gate32-0.log and stability-gate32-9.log. The isolated setter lacked a document and the panel fixture stubbed out the new pending lifecycle. Supplied the document fixture, loaded the production dropdown and checked pending ownership for each seeded case. Both tests passed on rerun with no further product change (artifacts/stability-gate32retry-0.log and stability-gate32retry-1.log).

Thirty-third cumulative gate at f6e1378. Release clean, 1720 mod, seven script suites, 73 installer, 226 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2879 passed 50,000 frames (19,792 valid and 30,208 expected rejections). Seed 2880 passed 10,000 panel responses. Seed 2881 passed 3328 loopback requests without duplicates or retained clients. Seed 2882 passed 2000 navigation transitions. Cumulative diff check passed.

Thirty-fourth cumulative gate at 08b0ea8. Release clean, 1720 mod, seven script suites, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2885 passed 50,000 frames (20,228 valid and 29,772 expected rejections). Seed 2886 passed 10,000 panel responses. Seed 2887 passed 3328 loopback requests without duplicates or retained clients. Seed 2888 passed 2000 transitions. Cumulative diff check passed.

Thirty-fifth cumulative gate at 25f4b30. Release clean, 1720 mod, seven script suites, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2892 passed 50,000 frames (20,082 valid and 29,918 expected rejections). Seed 2893 passed 10,000 panel responses. Seed 2894 passed 3328 loopback requests without duplicates or retained clients. Seed 2895 passed 2000 transitions. Cumulative diff check passed.

Thirty-sixth cumulative gate at af1e3b3. Release clean, 1720 mod, seven script suites, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2898 passed 50,000 frames (19,930 valid and 30,070 expected rejections). Seed 2899 passed 10,000 panel responses. Seed 2900 passed 3328 loopback requests without duplicates or retained clients. Seed 2901 passed 2000 transitions. Cumulative diff check passed.

Thirty-seventh cumulative gate at 5f5da47. Release clean, 1720 mod, seven script suites, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2904 passed 50,000 frames (19,793 valid and 30,207 expected rejections). Seed 2905 passed 10,000 panel responses. Seed 2906 passed 3328 loopback requests without duplicates or retained clients. Seed 2907 passed 2000 transitions. Cumulative diff check passed.

Thirty-eighth cumulative gate at 1036e2f. Release clean, 1723 mod, seven script suites, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2909 passed 50,000 frames (20,055 valid and 29,945 expected rejections). Seed 2910 passed 10,000 panel responses. Seed 2911 passed 3328 loopback requests without duplicates or retained clients. Seed 2912 passed 2000 transitions. Cumulative diff check passed.

Thirty-ninth cumulative gate at 0f2b250. Release clean, 1731 mod, seven script suites, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2915 passed 50,000 frames (20,052 valid and 29,948 expected rejections). Seed 2916 passed 10,000 panel responses. Seed 2917 passed 3328 loopback requests without duplicates or retained clients. Seed 2918 passed 2000 transitions. Cumulative diff check passed.

Fortieth cumulative gate at 38091fe. Release clean, 1731 mod, seven script suites, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2921 passed 50,000 frames (19,928 valid and 30,072 expected rejections). Seed 2922 passed 10,000 panel responses. Seed 2923 passed 3328 loopback requests without duplicates or retained clients. Seed 2924 passed 2000 transitions. Cumulative diff check passed.

Forty-first cumulative gate at 4ea2040. Release clean, 1731 mod, seven script suites, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2928 passed 50,000 frames (19,877 valid and 30,123 expected rejections). Seed 2929 passed 10,000 panel responses. Seed 2930 passed 3328 loopback requests without duplicates or retained clients. Seed 2931 passed 2000 transitions. Cumulative diff check passed.

Forty-second cumulative gate at 0346c18. The initial 24-command run had two timeout failures (artifacts/stability-gate42-10.log, search waiting for a new filter, and artifacts/stability-gate42-23.log, navigator awaiting a spoken count). Both passed independently in the two-fixture repeat. The complete unchanged gate then passed in six smaller batches (artifacts/stability-gate42b-*.log). The cause of the intermittent failures remains open. Release clean, 1732 mod, seven script suites, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2934 passed 50,000 frames (19,867 valid and 30,133 expected rejections). Seed 2935 passed 10,000 panel responses. Seed 2936 passed 3328 loopback requests without duplicates or retained clients. Seed 2937 passed 2000 transitions. Cumulative diff check passed.

Intermittent gate 42 follow-up on 02f9733. A disposable harness at artifacts/stability-probe.cjs executed the unchanged search and navigator fixtures individually with renderer CPU throttling. `node artifacts/stability-probe.cjs 4 4` passed four runs of each, and `node artifacts/stability-probe.cjs 6 6` passed six of each. Logs artifacts/stability-probe4b.log and artifacts/stability-probe6.log. The original 2 s response checks stayed active. The first harness used a separate JS realm, producing false array equality failures. Running the fixture in the same realm as its assertions resolved that driver error. These tests did not reproduce the two gate timeouts. The original intermittent cause remains undetermined.

Forty-third cumulative gate at 25191cf. Six batches passed without retries. Release clean, 1732 mod, seven script suites, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2940 passed 50,000 frames (19,822 valid and 30,178 expected rejections). Seed 2941 passed 10,000 panel responses. Seed 2942 passed 3328 loopback requests without duplicates or retained clients. Seed 2943 passed 2000 transitions. Cumulative diff check passed.

Forty-fourth cumulative gate at 26e8371. Six batches passed without retries. Release clean, 1732 mod, seven script suites, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2946 passed 50,000 frames (20,159 valid and 29,841 expected rejections). Seed 2947 passed 10,000 panel responses. Seed 2948 passed 3328 loopback requests without duplicates or retained clients. Seed 2949 passed 2000 transitions. Cumulative diff check passed.

Forty-fifth cumulative gate at 9417876. Six batches passed without retries, including the new popup teardown fixture. Release clean, 1732 mod, seven script suites, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle and failed-response checks passed. Seed 2952 passed 50,000 frames (19,764 valid and 30,236 expected rejections). Seed 2953 passed 10,000 panel responses. Seed 2954 passed 3328 loopback requests without duplicates or retained clients. Seed 2955 passed 2000 transitions. Cumulative diff check passed.

Forty-sixth cumulative gate at 27ff82a. Six batches passed without retries. Release clean, 1738 mod, seven script suites, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle, popup teardown and failed-response checks passed. Seed 2958 passed 50,000 frames (20,027 valid and 29,973 expected rejections). Seed 2959 passed 10,000 panel responses. Seed 2960 passed 3328 loopback requests without duplicates or retained clients. Seed 2961 passed 2000 transitions. Cumulative diff check passed.

Forty-seventh cumulative gate at 1fc4ca5. Six batches passed without retries. Release clean, 1742 mod, seven script suites, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle, popup teardown and failed-response checks passed. Seed 2965 passed 50,000 frames (20,170 valid and 29,830 expected rejections). Seed 2966 passed 10,000 panel responses. Seed 2967 passed 3328 loopback requests without duplicates or retained clients. Seed 2968 passed 2000 transitions. Cumulative diff check passed.

Isolated table and fixture gate on 992d926, codex/stability-table-snapshot. Six batches passed, including the new 17-case loader harness. Release clean, 1742 mod, seven script suites, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, listener lifecycle, popup teardown and failed-response checks passed. Seed 2971 passed 50,000 frames (19,955 valid and 30,045 expected rejections). Seed 2972 passed 10,000 panel responses. Seed 2973 passed 3328 loopback requests without duplicates or retained clients. Seed 2974 passed 2000 transitions. Cumulative diff check passed. Returned to the audit branch and rebuilt Release.

EventSource transport at fb4fefd. Run `pwsh -NoProfile -File tests/stability/events.ps1`. The production listener, HTTP framing, /events handler, SSE header and writer serve the actual Companion on an ephemeral loopback port. The controlled source has a startup retry, a short first stream and a second stream with a matching screen token. The browser received three event-stream responses, two active streams and two bodies. Focus stayed on Roster while the second body replaced the old text. All connections were released before Stop. The initial harness needed a loading delegate for the project's warnings-as-errors policy. Three subsequent runs passed, including the explicit cleanup check and the concurrent transport run with seed 2975, 3328 unique responses, no duplicates and zero clients. No native stream, game or authentication tests are implied.

Transport pressure at 1e93eca. Run `pwsh -NoProfile -File tests/stability/events.ps1 -Transport`. The first harness build shadowed SurfaceHealth. After using the real type, an unrestricted loopback send accepted the whole 8 MiB write immediately. The constrained fixture uses an 8 KiB send buffer, 4 KiB receive buffer and up to 64 frames of 128 KiB. Two runs passed with independent /body reads at 46 and 70 ms, while the blocked writer timed out at 10,042 and 10,027 ms. With an active second stream and one queued dispatcher callback, shutdown rejected one caller, executed zero actions and left no queued work or registered clients. The production dispatcher, listener, header and writer were used with synthetic handlers, readiness and event data. Browser reconnect passed again. Logs stability-transport1 through 3 and stability-gatetransport-0 and 1.

Forty-eighth cumulative gate at b27e25d. All 26 commands passed across six batches without retries. Release clean, 1742 mod, seven scripts, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown and failed-response checks passed. Seed 2980 passed 50,000 frames (20,069 valid and 29,931 expected rejections). Seed 2981 passed 10,000 panel responses. Seed 2982 passed 3328 loopback requests without duplicates or retained clients. Seed 2983 passed 2000 transitions, 3795 reads and 0.7 ms p95 in the controlled browser. The cumulative diff check passed. Reviewed the three ownership changes together, including the cancellation paths and the queued handoffs. Logs stability-gate48-0 through 25 and stability-gate48-build.

Forty-ninth cumulative gate at 2c8030c. All 26 commands passed across six batches without retries. Release clean, 1742 mod, seven scripts, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown and failed-response checks passed. Seed 2988 passed 50,000 frames (19,987 valid and 30,013 expected rejections). Seed 2989 passed 10,000 panel responses. Seed 2990 passed 3328 loopback requests without duplicates or retained clients. Seed 2991 passed 2000 transitions, 3763 reads and 0.7 ms p95 in the controlled browser. Reviewed the combined date, search, dropdown and card changes, including cancellation on focus loss and context replacement. Cumulative diff check passed. Logs stability-gate49-0 through 25 and stability-gate49-build.

Isolated dropdown owner gate at cffd91c. All 26 commands passed in six batches. Release clean, 1742 mod, seven scripts, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown and failed-response checks passed. Seed 2993 passed 50,000 frames (20,012 valid and 29,988 expected rejections). Seed 2994 passed 10,000 panel responses. Seed 2995 passed 3328 loopback requests without duplicates or retained clients. Seed 2996 passed 2000 transitions. Diff check passed. Both isolated and restored audit branch Release builds passed.

PERF-001 at 6f713da. The original and candidate ran in the same .NET 10.0.14 process on an AMD Ryzen 9 7940HS, 16 logical processors. Synthetic paths, five warmups after the initial comparison and first clear, 15 paired samples with alternating order. All sequences matched. For 10,000 distinct keys, original 1.479–3.689 ms, median 1.517, candidate 0.750–1.831 ms, median 0.781, both 800,000 bytes. For 10,000 mixed keys, 2.316–3.083 ms, median 2.408, versus 0.852–1.672 ms, median 0.881. Allocations 2,144,000 versus 1,184,000 bytes. For 2000 identical keys, 49.315–61.936 ms, median 50.614, versus 0.121–0.227 ms, median 0.132. Allocations 146,604,032 versus 318,392 bytes. Seven samples under concurrent regression load also improved the repeated case from 77.378 to 0.198 ms. Logs stability-id-before, stability-id-after, stability-id-repeated and stability-gateperf1-16. Results measure only this managed allocator, and the duplicate rate in native screens is unknown.

Fiftieth cumulative gate at 43959a5. All 27 commands passed in six batches without retries. Release clean, 1743 mod, seven scripts, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response checks and the exact ID comparison passed. Seed 3000 passed 50,000 frames (19,972 valid and 30,028 expected rejections). Seed 3001 passed 10,000 panel responses. Seed 3002 passed 3328 loopback requests without duplicates or retained clients. Seed 3003 passed 2000 transitions, 3777 reads, 0.7 ms p95. Reviewed the combined diff including malformed events, revision ordering, editor protection and per-render ID allocation. Diff check passed. Logs stability-gate50-0 through 26 and stability-gate50-build.

Paced Chromium pilot at harness 72bfd82, client 43959a5. The browser loads its script once before the timer starts. SHA256 values for the harness and client respectively 62FC822B838869F5BF6FDBF4315A192D162BE5D22E938ECAA7951FB59604DD3D and 99BB8F1BD094498E51D52AF0585408BA7D4D86A12DAE6CE11DD26CD86141FF14. The 15-second smoke with seed 3004 passed 36 transitions. Run `node tests/stability/navigation-browser.cjs 3005 1000000 paced 300`. Each transition checks focus, 50 rows, command count and out-of-order value updates. Bursts of 16 alternate with idle intervals. Exit 0 after 300.017 s, 640 transitions, 80 expected and actual activations, 80 injected failures, 1208 reads, 40 pauses totaling 177.092 s. Ten reports showed zero queued, 13 positions and 33 history entries. JS heap 2,225,896–2,993,288 bytes, 1256–6555 nodes, 52–68 listeners, Node RSS 104,914,944–106,061,824 bytes, Node CPU 1.251 s. Browser transition p50 1.6 ms, p95 2.9 ms, interval p95 2.4–3.6 ms. Logs stability-pace-smoke and stability-paced5. The repeat on 8d2c615 uses seed 3008 and log stability-paced5next.

Fifty-first cumulative gate at 313d5d9. The driver replaced the seed 3003 inside 573003e, producing invalid revision 573015e for the diff check (stability-gate51-3). Running the corrected command against 573003e passed (stability-gate51-3-corrected). All remaining commands passed on the first run. Release clean, 1743 mod, seven scripts, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison and the additional value ordering fixture passed. Seed 3012 passed 50,000 frames (19,929 valid and 30,071 expected rejections). Seed 3013 passed 10,000 panel responses. Seed 3014 passed 3328 loopback requests with zero duplicates and retained clients. Seed 3015 passed 2000 transitions, 3753 reads and 0.7 ms p95. Reviewed the combined live update diff for stale owners, control type, focus and memory retention.

Run `node tests/stability/values-browser.cjs 3016 10000` at 313d5d9. The eight modes include old events, late bodies, hard replacement, newly introduced labels, screen changes, optimistic arrival and concurrent changes. Seed 3010 passed 256 transitions. Seed 3011 passed 10,000 transitions, 13,841 reads and 18,717 updates. Seed 3016 passed 10,000 transitions, 13,885 reads and 18,701 updates. Focus retained, maximum two live entries and no pending items after every transition. Logs stability-values-3010, stability-values-3011 and stability-gate51-27.

Repeat on 8d2c615 with harness 72bfd82. Client SHA256 18081A5FE464E6B4A80DE6B0B6735C92B87A6576BF27EFB8D8178A85FE7464E1. Seed 3008, exit 0 after 300.006 s. 641 transitions, 91 expected and actual activations, 79 injected failures, 1194 reads, 40 pauses totaling 176.768 s. Ten reports showed zero queued, 13 positions and 33 history entries. JS heap 2,189,332–3,209,884 bytes, 333–4904 nodes, 49–63 listeners, Node RSS 103,669,760–105,771,008 bytes, Node CPU 0.844 s. Browser transition p50 1.5 ms, p95 2.9 ms, interval p95 2.3–3.2 ms. Log stability-paced5next. Seed 3017 started with client 5b98e4c, SHA256 DA981D64697E8241229FD3CBB94607F871789D917619631514A5BF089911CE6B.

Paced repeat on 5b98e4c with harness 72bfd82, seed 3017, log stability-paced5latest. Exit 0 after 300.008 s, 640 transitions, 81 expected and actual activations, 89 injected failures, 1207 reads, 40 pauses totaling 176.817 s. Ten samples showed zero queued, 13 positions and 33 history entries. JS heap 2,191,084–3,285,504 bytes, 333–6232 nodes, 49–67 listeners, Node RSS 104,165,376–105,357,312 bytes, Node CPU 1.376 s. Browser transition p50 1.6 ms, p95 2.8 ms, interval p95 2.3–4.4 ms. The three pilots used the same harness and separate client revisions, with other checks running concurrently.

Isolated form gate at 3fbee89. All 28 commands passed in six batches. Release clean, 1743 mod, seven scripts, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response and ID comparison passed. Seed 3026 passed 50,000 frames (19,980 valid and 30,020 expected rejections). Seed 3027 passed 10,000 panel responses. Seed 3028 passed 3328 loopback requests with no duplicates or retained clients. Seed 3029 passed 2000 transitions. Seed 3030 passed 10,000 value transitions, 13,719 reads and 18,760 updates. Diff check passed. Restored the audit branch and rebuilt Release.

Isolated panel callback gate at 5e52a96. All 30 commands passed in six batches. Release clean, 1743 mod, seven scripts, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison and both panel fixtures passed. Seed 3035 passed 50,000 frames (19,965 valid and 30,035 expected rejections). Seed 3036 passed 10,000 panel responses. Seed 3037 passed 3328 loopback requests with zero duplicates and retained clients. Seed 3038 passed 2000 transitions. Seed 3039 passed 10,000 value transitions, 13,772 reads and 18,810 updates. Diff check passed. Restored and rebuilt the audit branch.

Fifty-second cumulative gate at c26a434. All 28 commands passed in six batches. Release clean, 1743 mod, seven scripts, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison and value ordering passed. Seed 3044 passed 50,000 frames (20,014 valid and 29,986 expected rejections). Seed 3045 passed 10,000 panel responses. Seed 3046 passed 3328 loopback requests with no duplicates or retained clients. Seed 3047 passed 2000 transitions, 3760 reads and 0.7 ms p95. Seed 3048 passed 10,000 value transitions, 13,826 reads and 18,783 updates. Reviewed the joint edit and navigation guards and passed the cumulative diff check.

Paced 30-minute run started on c26a434, seed 3049. Run `node tests/stability/navigation-browser.cjs 3049 1000000 paced 1800`. Client SHA256 9DD1C4656FB8E0B47A9256129B1AE9B6B43D612D590B1B10172A5B409EA6CDE0. Harness 72bfd82 with SHA256 62FC822B838869F5BF6FDBF4315A192D162BE5D22E938ECAA7951FB59604DD3D. Log stability-paced30. The page and client are loaded once at startup.

Fifty-third cumulative gate at 9dced59. All 28 commands passed across six batches. Release clean, 1743 mod, seven scripts, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison and value ordering passed. Seed 3058 passed 50,000 frames (19,844 valid and 30,156 expected rejections). Seed 3059 passed 10,000 panel responses. Seed 3060 passed 3328 loopback requests without duplicates or retained clients. Seed 3061 passed 2000 transitions, 3747 reads and 0.7 ms p95. Seed 3062 passed 10,000 value transitions, 13,864 reads and 18,733 updates. Reviewed all three pitch fixes together and passed the cumulative diff check.

Fifty-fourth cumulative gate at 5e6f5ac. All 28 commands passed in six batches. Release clean, 1743 mod, seven scripts, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison and value ordering passed. Seed 3069 passed 50,000 frames (19,969 valid and 30,031 expected rejections). Seed 3070 passed 10,000 panel responses. Seed 3071 passed 3328 loopback requests with no duplicates or retained clients. Seed 3072 passed 2000 transitions, 3776 reads and 0.7 ms p95. Seed 3073 passed 10,000 value transitions, 13,731 reads and 18,782 updates. Reviewed the combined pitch and instruction changes and passed the cumulative diff check.

Paced run completed on c26a434 with seed 3049. Exit 0 after 1800.009 s, 3808 transitions, 487 expected and actual activations, 494 injected failures and 7155 reads. The 238 pauses totaled 1068.429 s. All 60 samples had zero queued, 13 positions and 33 history entries. JS heap 2,102,332–3,108,904 bytes, nodes 278–6548, listeners 49–68, Node RSS 103,809,024–108,224,512 bytes, Node CPU 4.828 s. Browser transition p50 1.6 ms and p95 2.9 ms, interval p95 2–4.4 ms. This is a controlled workload with concurrent tests. The time overlaps active work and counts once.

Fifty-fifth cumulative gate at 0ea444d. First pass 27/28. The calendar driver returned an abbreviated close acknowledgement and exposed an unexpected announcement. Corrected its six ordinary close replies to match DropdownSessionManager.Close and scoped the error feedback to the originating visit. Full repeat passed all 28 commands in six batches. Release clean, 1743 mod, seven scripts, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison and value ordering passed. Seed 3080 passed 50,000 frames (19,956 valid and 30,044 expected rejections). Seed 3081 passed 10,000 panel responses. Seed 3082 passed 3328 loopback requests with no duplicates or retained clients. Seed 3083 passed 2000 transitions, 3743 reads and 0.7 ms p95. Seed 3084 passed 10,000 value transitions, 13,834 reads and 18,670 updates. Cumulative diff check passed.

Five targeted in-memory mutations on the candidate were detected. The Node runner intercepted only the read of app.js for each fixture, replaced one expression in memory, then discarded the process. Logs stability-mutation-0 through 4. Removing the same-id close wait caused premature reopening. Dropping the pitch fallback returned focus to bc-MC. Removing the screen observation increment reinstated the missed dialog. Suppressing focus cancellation in ordinary dropdowns and in team instructions each reopened a stale preview. The first selector for mutation 3 used incorrect indentation and was corrected before the actual run. All five exits were assertion failures at the intended checks. The unchanged fixtures passed the cumulative repeat.

Fifty-sixth cumulative gate at f720d2e. First pass 27/28. The isolated core test lacked the pager module during a screen arrival. Corrected the cleanup to allow the module to be absent. Full repeat passed all 28 commands in six batches. Release clean, 1743 mod, seven scripts, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison and value ordering passed. Seed 3091 passed 50,000 frames (20,010 valid and 29,990 expected rejections). Seed 3092 passed 10,000 panel responses. Seed 3093 passed 3328 loopback requests without duplicates or retained clients. Seed 3094 passed 2000 transitions, 3743 reads and 0.7 ms p95. Seed 3095 passed 10,000 value transitions, 13,754 reads and 18,796 updates. Reviewed the condition and pager changes together and passed the cumulative diff check.

Fifty-seventh cumulative gate at 4eca38e. All 28 commands passed in six batches. Release clean, 1743 mod, seven scripts, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison and value ordering passed. Seed 3100 passed 50,000 frames (20,027 valid and 29,973 expected rejections). Seed 3101 passed 10,000 panel responses. Seed 3102 passed 3328 loopback requests without duplicates or retained clients. Seed 3103 passed 2000 transitions, 3753 reads and 0.7 ms p95. Seed 3104 passed 10,000 value transitions, 13,807 reads and 18,803 updates. Reviewed the shared visit guard and shortcut responses together and passed the cumulative diff check.

Fifty-eighth cumulative gate at 2ba48fe after the queued key dispatch finding. All 28 commands passed in six batches. Release clean, 1743 mod, seven scripts, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison and value ordering passed. Seed 3105 passed 50,000 frames (19,985 valid and 30,015 expected rejections). Seed 3106 passed 10,000 panel responses. Seed 3107 passed 3328 loopback requests without duplicates or retained clients. Seed 3108 passed 2000 transitions, 3735 reads and 0.7 ms p95. Seed 3109 passed 10,000 value transitions, 13,606 reads and 18,717 updates. The cumulative diff check passed.

Isolated chart gate at cbe944b. All 29 commands passed in six batches. Release clean, 1743 mod, seven scripts, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison, value ordering and the chart fixture passed. Seed 3110 passed 50,000 frames (19,909 valid and 30,091 expected rejections). Seed 3111 passed 10,000 panel responses. Seed 3112 passed 3328 loopback requests without duplicates or retained clients. Seed 3113 passed 2000 transitions, 3721 reads and 0.7 ms p95. Seed 3114 passed 10,000 value transitions, 13,660 reads and 18,794 updates. Restored the audit branch and rebuilt Release.

Fifty-ninth cumulative gate at b6d97ef. First pass 27/28. The standalone message-view test lacked the shared visit helper. Loading the production helper restored all 51 message tests. All 28 commands then passed in six batches. Release clean, 1747 mod, seven scripts, 73 installer, 227 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison and value ordering passed. Seed 3133 passed 50,000 frames (20,099 valid and 29,901 expected rejections). Seed 3134 passed 10,000 panel responses. Seed 3135 passed 3328 loopback requests without duplicates or retained clients. Seed 3136 passed 2000 transitions, 3779 reads and 0.7 ms p95. Seed 3137 passed 10,000 value transitions, 13,804 reads and 18,677 updates. The cumulative diff check passed.

Sixtieth cumulative gate at 05730b1. All 28 commands passed in six batches. Release clean, 1747 mod, seven scripts, 73 installer, 229 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison and value ordering passed. Seed 3138 passed 50,000 frames (20,211 valid and 29,789 expected rejections). Seed 3139 passed 10,000 panel responses. Seed 3140 passed 3328 loopback requests without duplicates or retained clients. Seed 3141 passed 2000 transitions, 3749 reads and 0.7 ms p95. Seed 3142 passed 10,000 value transitions, 13,574 reads and 18,812 updates. The cumulative diff check passed.

Sixty-first cumulative gate at 6dcacb4. All 28 commands passed in six batches. Release clean, 1747 mod, seven scripts, 73 installer, 234 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison and value ordering passed. Seed 3146 passed 50,000 frames (19,927 valid and 30,073 expected rejections). Seed 3147 passed 10,000 panel responses. Seed 3148 passed 3328 loopback requests without duplicates or retained clients. Seed 3149 passed 2000 transitions, 3742 reads and 0.8 ms p95. Seed 3150 passed 10,000 value transitions, 13,797 reads and 18,710 updates. The cumulative diff check passed.

The five-minute resource pilot used `node tests/stability/navigation-browser.cjs 3143 1000000 paced 300` on harness 1f7e956, client 05730b1 and Chromium 149.0.7827.55. Exit 0 in 300.392 seconds. All 632 transitions passed, with 80 expected and observed activations, 81 injected failures, 1185 reads, 39 pauses and 174.275 seconds idle. Median 1.6 ms, p95 3.1 ms. Ten samples kept queue zero, positions 13 and history 33. Browser handles 1674–1696, runner handles 247–249, four browser processes, six runner pipes, zero runner timers at sampling. Browser working sets summed to 242–254 MB, runner RSS 104–107 MB, renderer used heap 2.09–2.85 MB. Browser CPU 5.123 seconds and runner CPU 0.985 seconds. Samples are snapshots, not retained-object counts. No native game or audio device. Log artifacts/stability-paced-resource.log contains all three input hashes.

Two-hour paced workload in progress. `node tests/stability/navigation-browser.cjs 3151 1000000 paced 7200` started 2026-12-30 07:39:51 UTC−03 at 9ac9c33 on frozen harness 1f7e956, client 6dcacb4. Log artifacts/stability-paced2h.log. Client SHA-256 4f16fe60f316b60e9e93a3b88a26c4daee3646a4747df039544e18b8e02e60a2. Harness SHA-256 a3182cd915ccaa5ab308802b8d8fbee00065ada1dc085bf8fd0f934d8fc12657. The browser loads both scripts only once before the timed run.

Isolated event window gate at 1cf5502. All 29 commands passed in six batches. Release clean, 1753 mod, seven scripts, 73 installer, 234 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison, value ordering and the event-window fixture passed. Seed 3154 passed 10,000 commentary windows. Seed 3155 passed 50,000 frames (20,053 valid and 29,947 expected rejections). Seed 3156 passed 10,000 panel responses. Seed 3157 passed 3328 loopback requests without duplicates or retained clients. Seed 3158 passed 2000 transitions, 3749 reads and 0.7 ms p95. Seed 3159 passed 10,000 value transitions, 13,648 reads and 18,760 updates. Restored the audit branch and rebuilt Release. The browser soak continued on its frozen inputs.

Sixty-second cumulative gate at 6d711cd. All 28 commands passed in six batches. Release clean, 1755 mod, seven scripts, 73 installer, 234 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison and value ordering passed. Seed 3160 passed 50,000 frames (20,027 valid and 29,973 expected rejections). Seed 3161 passed 10,000 panel responses. Seed 3162 passed 3328 loopback requests without duplicates or retained clients. Seed 3163 passed 2000 transitions, 3749 reads and 0.7 ms p95. Seed 3164 passed 10,000 value transitions, 13,867 reads and 18,621 updates. The cumulative diff check passed.

Isolated lobby gate at 3301623. All 29 commands passed in six batches. Release clean, 1755 mod, seven scripts, 73 installer, 234 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison, value ordering and the lobby fixture passed. Seed 3165 passed 50,000 frames (20,079 valid and 29,921 expected rejections). Seed 3166 passed 10,000 panel responses. Seed 3167 passed 3328 loopback requests without duplicates or retained clients. Seed 3168 passed 2000 transitions, 3741 reads and 0.7 ms p95. Seed 3169 passed 10,000 value transitions, 13,842 reads and 18,799 updates. Restored the audit branch and rebuilt Release.

Isolated league gate at 8cdad0f. All 29 commands passed in six batches. Release clean, 1755 mod, seven scripts, 73 installer, 234 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison, value ordering and the league-owner fixture passed. Seed 3170 passed 50,000 frames (19,867 valid and 30,133 expected rejections). Seed 3171 passed 10,000 panel responses. Seed 3172 passed 3328 loopback requests without duplicates or retained clients. Seed 3173 passed 2000 transitions, 3751 reads and 0.8 ms p95. Seed 3174 passed 10,000 value transitions, 13,757 reads and 18,775 updates. Restored the audit branch and rebuilt Release.

Isolated deferred-owner gate at 92e8e54. All 29 commands passed in six batches. Release clean, 1755 mod, seven scripts, 73 installer, 234 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison, value ordering and the deferred-owner fixture passed. Seed 3175 passed 10,000 nested dispatches. Seed 3176 passed 50,000 frames (19,911 valid and 30,089 expected rejections). Seed 3177 passed 10,000 panel responses. Seed 3178 passed 3328 loopback requests without duplicates or retained clients. Seed 3179 passed 2000 transitions, 3757 reads and 0.7 ms p95. Seed 3180 passed 10,000 value transitions, 13,815 reads and 18,712 updates. Restored the audit branch and rebuilt Release.

Isolated protected-entry gate at 3e1006d. All 29 commands passed in six batches. Release clean, 1755 mod, seven scripts, 73 installer, 234 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison, value ordering and the protected-entry fixture passed. Seed 3181 passed 50,000 frames (20,015 valid and 29,985 expected rejections). Seed 3182 passed 10,000 panel responses. Seed 3183 passed 3328 loopback requests without duplicates or retained clients. Seed 3184 passed 2000 transitions, 3758 reads and 0.6 ms p95. Seed 3185 passed 10,000 value transitions, 13,734 reads and 18,706 updates. Restored the audit branch and rebuilt Release.

Sixty-third cumulative gate at 2ca482a. All 28 commands passed in six batches. Release clean, 1755 mod, seven scripts, 73 installer, 234 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison and value ordering passed. Seed 3186 passed 50,000 frames (20,003 valid and 29,997 expected rejections). Seed 3187 passed 10,000 panel responses. Seed 3188 passed 3328 loopback requests without duplicates or retained clients. Seed 3189 passed 2000 transitions, 3780 reads and 0.7 ms p95. Seed 3190 passed 10,000 value transitions, 13,820 reads and 18,782 updates. The cumulative diff check passed.

Sixty-fourth cumulative gate at d86e60a. First pass 27/28. The isolated menu fixture lacked the shared visit helper. Loading the production helper restored all five menu cases. All 28 commands then passed in six batches. Release clean, 1755 mod, seven scripts, 73 installer, 234 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison and value ordering passed. Seed 3191 passed 50,000 frames (19,925 valid and 30,075 expected rejections). Seed 3192 passed 10,000 panel responses. Seed 3193 passed 3328 loopback requests without duplicates or retained clients. Seed 3194 passed 2000 transitions, 3755 reads and 0.7 ms p95. Seed 3195 passed 10,000 value transitions, 13,758 reads and 18,758 updates. The cumulative diff check passed.

PERF-002 at ed0146e. Baseline and candidate ran in one process on .NET 10.0.14 with 16 logical processors. Four warm-up pairs, alternating order and 15 then 21 measured pairs. Each batch builds the snapshot and checks the changed values against a fixed previous snapshot. Logs artifacts/stability-snapshot-first.log, stability-snapshot-candidate.log, stability-snapshot-lazy.log and stability-snapshot-repeat.log. The first run compared identical implementations. Eager allocation increased bytes from 1,356,160 to 1,491,040 during 20 all-failure passes. The final lazy variant retained 1,356,160 bytes in this case and 11,384,000 bytes on the general enumerable path. Timings varied during concurrent work.

| Sources | Reads per sample | Original median ms | Candidate median ms | Original bytes | Candidate bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| 8 | 2000 | 2.245 | 2.092 | 2,768,000 | 1,664,000 |
| 32 | 2000 | 2.635 | 2.296 | 4,944,000 | 3,120,000 |
| 200 | 500 | 4.091 | 3.475 | 11,352,000 | 3,608,000 |
| 1000 | 100 | 4.189 | 3.609 | 10,260,800 | 3,140,800 |
| 5000 | 20 | 6.302 | 5.050 | 9,036,320 | 3,280,320 |

The 21-pair sample at 200 entries had 3.909–5.434 ms before and 3.377–4.263 ms after. Controlled labels, no Unity overhead or native frame measurement. Use allocation savings as the primary evidence.

Distinct report identities on 94d362e and the isolated candidate. Run `node tests/stability/navigation-browser.cjs 3198 10000 reports`. Both runs reached 10,000 transitions with 18,822 reads, 1314 injected failures, no queued reads, 22 DOM nodes, 49 listeners and 19 history positions at the end. Both recorded 0.2 ms p50 and 0.5 ms p95. Logs artifacts/stability-reports-3198.log and stability-reports-candidate.log. Post-collection position counts at 1000 and 10,000 were 876 and 8756 on the original, 512 and 512 with the candidate. JS heap measured 1,973,820 and 2,397,104 bytes on the original, 1,955,304 and 1,981,712 with the candidate. This is a synthetic binding-key workload. The cap trades very old fallback positions for bounded storage. Exact history positions remain separate. The two-hour run uses the earlier frozen client and is unaffected.

Isolated cursor gate at 37b2909. All 29 commands passed in six batches. Release clean, 1755 mod, seven scripts, 73 installer, 235 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison, value ordering and snapshot comparison passed. Seed 3199 passed 50,000 frames (19,940 valid and 30,060 expected rejections). Seed 3200 passed 10,000 panel responses. Seed 3201 passed 3328 loopback requests without duplicates or retained clients. Seed 3202 passed 2000 transitions, 3753 reads and 0.7 ms p95. Seed 3203 passed 10,000 value transitions, 13,724 reads and 18,660 updates. Restored the audit branch and rebuilt Release.

Sixty-fifth cumulative gate at acdbcf4. All 29 commands passed in six batches. Release clean, 1755 mod, seven scripts, 73 installer, 234 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison, value ordering and snapshot comparison passed. Seed 3206 passed 50,000 frames (19,965 valid and 30,035 expected rejections). Seed 3207 passed 10,000 panel responses. Seed 3208 passed 3328 loopback requests without duplicates or retained clients. Seed 3209 passed 2000 transitions, 3733 reads and 0.7 ms p95. Seed 3210 passed 10,000 value transitions, 13,832 reads and 18,812 updates. The cumulative diff check passed.

Isolated name-callback gate at 15480d8. All 30 commands passed in six batches. Release clean, 1755 mod, seven scripts, 73 installer, 234 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison, value ordering, snapshot comparison and the name-callback fixture passed. Seed 3211 passed 10,000 name requests. Seed 3212 passed 50,000 frames (19,991 valid and 30,009 expected rejections). Seed 3213 passed 10,000 panel responses. Seed 3214 passed 3328 loopback requests without duplicates or retained clients. Seed 3215 passed 2000 transitions, 3748 reads and 0.7 ms p95. Seed 3216 passed 10,000 value transitions, 13,847 reads and 18,654 updates. Restored the audit branch and rebuilt Release.

## Concurrent dispatch under simulated frame delays

Harness 0879b6e, production dispatcher unchanged from acdbcf4. Run `pwsh -NoProfile -File tests/stability/dispatcher-concurrency.ps1 -Seconds 300 -Workers 8 -Seed 3218` and the 60-second variant with 32 workers and seed 3219. Workers submit in batches with successful or exceptional callbacks, zero-budget timeouts and queued shutdown. The frame owner intentionally withholds drains for 2–16 ms and verifies exact execution counts, identity, thread affinity, inline invocation and an empty queue every round. The test includes scheduler delay. Concurrent browser activity and builds can influence latency. No frame timing from FM27 was available.

- Eight workers, 300.016 s, 12,424 rounds. All 79,728 expected executions occurred, including 1214 injected exceptions. The dispatcher expired 9584 and rejected 10,080. Peak queue 8, final queue 0. Final interval p95 36.360 ms, CPU 6938 ms, 305 handles, 17,387,520 private bytes. A transient sample at 270 s reached 725 handles and 47.180 ms p95, followed by 305 handles at completion. No generation 2 collection observed. See artifacts/stability-concurrent-8.log.
- Thirty-two workers, 60.021 s, 2255 rounds. All 57,760 expected executions occurred, including 251 injected exceptions. The dispatcher expired 7520 and rejected 6880. Peak queue 32, final queue 0. Final interval p95 35.782 ms, CPU 5031 ms, 330 handles, 19,734,528 private bytes. No generation 2 collection observed. See artifacts/stability-concurrent-32.log.

Sixty-sixth cumulative gate at af46f78. All 30 commands passed in six batches. Release clean, 1755 mod, seven scripts, 73 installer, 234 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison, value ordering, snapshot comparison and concurrent dispatch passed. Seed 3222 passed 50,000 frames (20,014 valid and 29,986 expected rejections). Seed 3223 passed 10,000 panel responses. Seed 3224 passed 3328 loopback requests without duplicates or retained clients. Seed 3225 passed 2000 transitions, 3739 reads and 0.7 ms p95. Seed 3226 passed 10,000 value transitions, 13,857 reads and 18,648 updates. Seed 3227 passed 5039 ms with eight producers, 1440 executions and zero retained entries. The cumulative diff check passed.

Sixty-seventh cumulative gate at 3228c19. All 30 commands passed in six batches. Release clean, 1755 mod, seven scripts, 73 installer, 236 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison, value ordering, snapshot comparison and concurrent dispatch passed. Seed 3228 passed 50,000 frames (20,073 valid and 29,927 expected rejections). Seed 3229 passed 10,000 panel responses. Seed 3230 passed 3328 loopback requests without duplicates or retained clients. Seed 3231 passed 2000 transitions, 3751 reads and 0.7 ms p95. Seed 3232 passed 10,000 value transitions, 13,619 reads and 18,742 updates. Seed 3233 passed 5036 ms with eight producers, 1432 executions and zero retained entries. The cumulative diff check passed.

Isolated player leaf gate at 2817c7a. All 30 commands passed in six batches. Release clean, 1755 mod, seven scripts, 73 installer, 250 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison, value ordering, snapshot comparison and concurrent dispatch passed. Seed 3236 passed 50,000 frames (20,086 valid and 29,914 expected rejections). Seed 3237 passed 10,000 panel responses. Seed 3238 passed 3328 loopback requests without duplicates or retained clients. Seed 3239 passed 2000 transitions, 3758 reads and 0.7 ms p95. Seed 3240 passed 10,000 value transitions, 13,789 reads and 18,794 updates. Seed 3241 passed 5022 ms with eight producers, 1344 executions and zero retained entries. The cumulative diff check passed. Restored the audit branch and rebuilt Release.

## Silent Web Audio graph lifetime

Harness 558d047 with client dc81d16. Run `node tests/stability/audio-graph.cjs 10000 3243`. Chromium OfflineAudioContext rendered 5,120,000 silent frames at 8000 Hz. Each cycle advances 512 frames and processes 14 synthetic stream events, a preview and a fast-forward teardown. The fixture checks frame position, active sources, cleared timers, duplicate loop starts and client errors. It samples the graph after explicit GC every 250 cycles. No installed sound files, game output or audio device were used.

The 1000-cycle calibration at seed 3242 and 10,000-cycle run at seed 3243 passed. The latter took 8.21 wall seconds, 140,000 events, 0.2 ms median and 0.3 ms p95 for the synchronous update block. Across 40 samples, observed nodes ranged from 18 to 30. The final graph reported 110,021 creations and 110,003 removals, leaving 18 nodes including one preview source. JS heap ranged from 1,413,120 to 1,606,976 bytes and finished at 1,496,612 bytes. Counts include the offline context and profiling hooks. No unbounded node increase observed in this workload. This exercises scheduling and graph lifetime, not acoustic quality, device latency or real match timing. Logs artifacts/stability-audio-graph-frames.log and stability-audio-graph-10k.log.

Sixty-eighth cumulative gate at cb7c5d2. All 31 commands passed in six batches. Release clean, 1755 mod, seven scripts, 73 installer, 236 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison, value ordering, snapshot comparison, concurrent dispatch and silent Web Audio graph checks passed. Seed 3244 passed 50,000 frames (20,028 valid and 29,972 expected rejections). Seed 3245 passed 10,000 panel responses. Seed 3246 passed 3328 loopback requests without duplicates or retained clients. Seed 3247 passed 2000 transitions, 3759 reads and 0.7 ms p95. Seed 3248 passed 10,000 value transitions, 13,692 reads and 18,613 updates. Seed 3249 passed 5023 ms with eight producers, 1440 executions and zero retained entries. Seed 3250 passed 1000 offline audio cycles with 14,000 events. The cumulative diff check passed.

## Focused accessibility latency, baseline and candidate

Harness 92dc4a7, clients 573003e and cb7c5d2, Chromium 149.0.7827.55 on Windows 11 build 26300, Ryzen 9 7940HS with eight cores and 16 logical processors, 49,507,508 KiB visible memory. Run `node tests/stability/table-latency.cjs 573003e cb7c5d2 50 100 1` with the row count, sample count and renderer throttle below. The reversed run exchanges the revision arguments. Four fresh pages per profile in baseline, candidate, candidate, baseline order. Eight warm-up reads per page, every fifth refresh a full replacement. Each measured transition checks the focused button, its new Portuguese accessible name, role, complete row count and exact read count. All 2240 measured transitions passed. A separate paced workload continued in the background.

Fresh presentation covers client script injection, first controlled table response and the focused accessibility node. Warm accessibility latency is the runner clock from refresh through the Chromium accessibility query. DOM time uses the page clock through response application. Measurements in milliseconds. The two figures in each cell are the two page runs for that revision, in chronological order.

| Rows, count per page, throttle | Revision | First presentation | DOM p50, morph | DOM p50, full | Accessibility p50 | Accessibility p95 |
| --- | --- | --- | --- | --- | --- | --- |
| 50, 100, 1× | 573003e | 48.653 / 39.065 | 1.5 / 1.3 | 2.4 / 2.3 | 5.335 / 4.686 | 8.614 / 6.204 |
| 50, 100, 1× | cb7c5d2 | 41.617 / 42.156 | 1.5 / 1.4 | 2.3 / 2.3 | 5.178 / 4.680 | 7.752 / 6.386 |
| 200, 100, 1× | 573003e | 54.452 / 58.999 | 4.8 / 4.9 | 7.8 / 7.9 | 13.984 / 13.924 | 22.621 / 22.355 |
| 200, 100, 1× | cb7c5d2 | 49.363 / 49.956 | 5.1 / 4.9 | 7.8 / 7.8 | 13.930 / 13.936 | 22.199 / 20.521 |
| 50, 100, 4× | 573003e | 203.728 / 178.231 | 8.6 / 8.4 | 13.8 / 13.4 | 24.833 / 23.988 | 32.281 / 33.026 |
| 50, 100, 4× | cb7c5d2 | 188.262 / 183.822 | 9.0 / 8.8 | 14.0 / 13.9 | 24.616 / 24.344 | 52.615 / 32.490 |
| 200, 60, 4× | 573003e | 237.430 / 217.976 | 30.7 / 30.6 | 48.1 / 48.7 | 77.379 / 79.861 | 119.473 / 109.568 |
| 200, 60, 4× | cb7c5d2 | 236.733 / 229.730 | 32.3 / 31.6 | 47.0 / 47.8 | 79.986 / 80.937 | 115.697 / 105.141 |
| 50, 200, 4×, reversed | 573003e | 177.346 / 176.059 | 8.7 / 8.5 | 13.9 / 13.7 | 24.434 / 24.110 | 37.408 / 33.400 |
| 50, 200, 4×, reversed | cb7c5d2 | 210.413 / 301.871 | 8.7 / 8.7 | 13.6 / 13.9 | 23.835 / 24.445 | 31.985 / 33.670 |

The first 50-row throttled candidate p95 reached 52.615 ms. The longer reverse-order run did not reproduce that difference. First presentation showed more variance than warm medians. In the 200-row throttled runs, median DOM morph time rose by 1.0–1.6 ms and accessibility p95 fell by 3.8–4.4 ms. The 50-row normal runs ended at 631 DOM nodes each, 95 baseline and 99 candidate listeners, with 1,658,116 and 1,717,076 heap bytes after GC. The 200-row normal runs ended at 2431 nodes, 245 and 249 listeners, with 1,697,792–1,710,944 and 1,728,116–1,757,548 bytes. Keep monitoring the additional listeners and memory. The sample covers synthetic tables and Chromium accessibility exposure. It cannot measure NVDA speech onset, native page loading or physical entry-level hardware. Logs artifacts/stability-table-{50,200,50-4x,200-4x,50-4x-reverse}.log.

## Live values serialization

Harness b2edfd9, same host and SDK as the snapshot benchmark. Run `pwsh -NoProfile -File tests/stability/value-frames.ps1 -Samples 21`. The harness compares exact bytes for twelve workloads, with four warm-up pairs and alternating order. Models the production diff, JSON map, single-line escaping, event envelope and UTF-8 encoding without network I/O. Inputs include Portuguese, Japanese, tabs, quotes and supplementary characters. Logs artifacts/stability-value-frame-cap.log and stability-value-frame-cap21.log.

For 500 iterations on 200 rows, the old and new byte totals were 68,000 and 68,000 when unchanged, 536,000 and 464,000 with one change, 3,936,000 and 3,368,000 with twenty changes, 34,780,000 and 32,696,000 with a full update. The twenty-change payload was 685 bytes. Allocations fell 14.4% for this case. The 21-pair time range and median were 2.327–2.476 ms and 2.394 ms before, 2.272–2.583 ms and 2.332 ms after. The full update took 7.653–9.445 ms with median 7.868 before and 7.409–8.474 ms with median 7.627 after. At 1000 changes and 100 iterations, 31,901,600 bytes fell to 31,836,800. The time ranges overlap. Use allocation savings as the primary evidence.

Sixty-ninth cumulative gate at 07f25b7. All 33 commands passed in six batches. Release clean, 1755 mod, seven scripts, 73 installer, 236 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison, value ordering, snapshot comparison, concurrent dispatch, silent Web Audio, frame serialization and accessibility latency smoke passed. Seed 3251 passed 50,000 frames (19,893 valid and 30,107 expected rejections). Seed 3252 passed 10,000 panel responses. Seed 3253 passed 3328 loopback requests without duplicates or retained clients. Seed 3254 passed 2000 transitions, 3768 reads and 0.7 ms p95. Seed 3255 passed 10,000 value transitions, 13,781 reads and 18,754 updates. Seed 3256 passed 5015 ms with eight producers, 1336 executions and zero retained entries. Seed 3257 passed 1000 offline audio cycles. The cumulative diff check passed. The table smoke ran alongside other tests and is excluded from the latency comparison.

Seventieth cumulative gate at fd83bc0. All 34 commands passed in six batches and Release was clean. The source tested on codex/stability-stream-stamps was integrated by fast-forward without changing any bytes. Coverage included 1755 mod, seven scripts, 73 installer, 236 JS, nine distribution, 20 guide languages, eleven Chromium fixtures, EventSource, listener lifecycle, popup teardown, failed-response, ID comparison, value ordering, snapshot comparison, concurrent dispatch, silent Web Audio, value serialization, table smoke and simultaneous publication. Seed 3258 passed 50,000 frames (20,029 valid and 29,971 expected rejections). Seed 3259 passed 10,000 panel responses. Seed 3260 passed 3328 loopback requests without duplicates or retained clients. Seed 3261 passed 2000 transitions, 3746 reads and 0.7 ms p95. Seed 3262 passed 10,000 value transitions, 13,693 reads and 18,732 updates. Seed 3263 passed 5033 ms with eight producers, 1296 executions and zero retained entries. The initial audio command substituted the cycle count instead of the seed. Both 3264 cycles at seed 3257 and the intended 1000 cycles at seed 3264 passed. The cumulative diff check passed.

## Integration 01 — f2f425e

RACE-003 from codex/stability-player-ownership at 0316705 integrated at f2f425e. 34 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree b21784181882d66bc39f2323518a43ae2c36a5eb. Logs artifacts/stability-gatemerge01-*.log and stability-merge01-build.log. The origin token is included on both card opening and role refresh. Conflict resolution retained the newer pending promise and adoption checks. An outdated URL expectation failed once and was corrected to require the screen token. All 54 player cases and the eight-case player-owner fixture at 7577966 passed.

- seed=3265 frames=50000 valid=19999 rejected=30001 elapsedMs=691
- seed=3267 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4582 handles=275
- {"seed":3268,"count":2000,"totals":[256,251,259,258,222,263,244,247],"pauses":0,"idleMs":0,"reads":3741,"p50ms":0.30000001192092896,"p95ms":0.800000011920929,"elapsedMs":3294.6841999999997}
- {"seed":3269,"count":10000,"totals":[1259,1243,1266,1201,1293,1252,1207,1279],"reads":13708,"updates":18777,"maxRetained":2}
- elapsedMs=5035 rounds=209 executed=1400 expected=1400 expired=184 rejected=88 thrown=25 peak=8 pending=0 p95ms=41.792 handles=322 privateBytes=10850304 cpuMs=312 gc2=0
- {"seed":3257,"count":3271,"events":45794,"frames":1674752,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

The audio command ran 3271 cycles with seed 3257 because of a seed substitution error. The corrected run at seed 3271 also passed with 1000 cycles. Current integration commands set the seed explicitly.

## Integration 02 — 5da0f9c

EXP-001 from codex/stability-panel-profile at 6f3539b integrated at 5da0f9c. 36 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree cdb9d61c335d368ae1c83c764576a534622a65ee. Logs artifacts/stability-gatemerge02-*.log and stability-merge02-build.log. The profile fixture passed normal and quiet closes, unrelated panels, unregistered profiles, an empty panel name and a restored home panel. The selected profile is resolved through the existing navigation delegate.

- seed=3272 frames=50000 valid=20056 rejected=29944 elapsedMs=659
- seed=3274 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4586 handles=275
- {"seed":3275,"count":2000,"totals":[260,246,250,252,255,234,253,250],"pauses":0,"idleMs":0,"reads":3750,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3293.6782000000003}
- {"seed":3276,"count":10000,"totals":[1227,1239,1242,1316,1279,1236,1235,1226],"reads":13750,"updates":18760,"maxRetained":2}
- elapsedMs=5022 rounds=238 executed=1544 expected=1544 expired=208 rejected=152 thrown=24 peak=8 pending=0 p95ms=37.446 handles=384 privateBytes=11071488 cpuMs=578 gc2=0
- {"seed":3278,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.6000000238418579}

## Integration 03 — 5667dca

EXP-002 and EXP-003 from codex/stability-table-snapshot at 992d926 integrated at 5667dca. 37 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 99a56ef5bde114d90ee124016e02e58a25f180bd. Logs artifacts/stability-gatemerge03-*.log and stability-merge03-build.log. The loader keeps saturated page arithmetic while recomputing counts and bounds after a restart. All 20 controlled cases passed. The last page of a simulated int.MaxValue count exposed 47 rows, shrinking once exposed 20 and a second change withheld the mixed result. The first limit fixture had started at 100 rows and changed twice, so the correct unloaded result failed its one-change expectation. The new fixture models each initial count explicitly.

- seed=3279 frames=50000 valid=20023 rejected=29977 elapsedMs=692
- seed=3281 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4640 handles=275
- {"seed":3282,"count":2000,"totals":[234,258,236,245,262,272,269,224],"pauses":0,"idleMs":0,"reads":3764,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3045.8}
- {"seed":3283,"count":10000,"totals":[1247,1234,1242,1272,1246,1223,1304,1232],"reads":13855,"updates":18751,"maxRetained":2}
- elapsedMs=5038 rounds=194 executed=1256 expected=1256 expired=128 rejected=168 thrown=16 peak=8 pending=0 p95ms=46.322 handles=316 privateBytes=10371072 cpuMs=281 gc2=0
- {"seed":3285,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

The initial diff check flagged a trailing blank in the audit record. The whitespace-only correction passed the repeated check. The table smoke used the pre-trim tree 410ff2a, with identical production and test code.

## Integration 04 — 3926d6d

EXP-004 and EXP-005 from codex/stability-search-session at 0434ead integrated at 3926d6d. 38 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree d12beb4455a3fab2c57dce0e2ba197c8178feb68. Logs artifacts/stability-gatemerge04-*.log and stability-merge04-build.log. All eight search cases passed. A native and a legacy query each selected once. Six controlled interruptions during visibility, text, retry, read or publication left zero selection calls and no retained choices or null reads.

- seed=3286 frames=50000 valid=19961 rejected=30039 elapsedMs=660
- seed=3288 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4687 handles=275
- {"seed":3289,"count":2000,"totals":[261,269,262,217,263,229,261,238],"pauses":0,"idleMs":0,"reads":3738,"p50ms":0.30000001192092896,"p95ms":0.6000000238418579,"elapsedMs":3017.2196}
- {"seed":3290,"count":10000,"totals":[1227,1213,1273,1216,1264,1192,1283,1332],"reads":13831,"updates":18892,"maxRetained":2}
- elapsedMs=5016 rounds=212 executed=1384 expected=1384 expired=160 rejected=152 thrown=25 peak=8 pending=0 p95ms=37.064 handles=344 privateBytes=10694656 cpuMs=359 gc2=0
- {"seed":3292,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Integration 05 — b5ecc5b

EXP-006 through EXP-008 from codex/stability-dropdown-owner at cffd91c integrated at b5ecc5b. 39 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 6f14c143502ddc2f425bd0695dbbf9983361fedd. Logs artifacts/stability-gatemerge05-*.log and stability-merge05-build.log. Twelve dropdown cases passed, covering disabled choices, a lost owner during scroll, a late popup and a valid name-only retry. The player ownership fixture initially lacked the adapter availability method. It now checks all eight original screen cases and rejects a disabled card before ShowPopup.

- seed=3293 frames=50000 valid=19971 rejected=30029 elapsedMs=673
- seed=3295 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4637 handles=275
- {"seed":3296,"count":2000,"totals":[271,256,287,222,229,233,242,260],"pauses":0,"idleMs":0,"reads":3713,"p50ms":0.30000001192092896,"p95ms":0.6000000238418579,"elapsedMs":2975.3581000000004}
- {"seed":3297,"count":10000,"totals":[1268,1245,1292,1233,1266,1251,1231,1214],"reads":13729,"updates":18701,"maxRetained":2}
- elapsedMs=5025 rounds=203 executed=1288 expected=1288 expired=176 rejected=160 thrown=22 peak=8 pending=0 p95ms=39.585 handles=340 privateBytes=10309632 cpuMs=328 gc2=0
- {"seed":3299,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Integration 06 — 8034805

EXP-009 from codex/stability-name-observation at e46174c integrated at 8034805. 40 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 326f4402ef5845b9e9f30a287b5353bc523c2eb2. Logs artifacts/stability-gatemerge06-*.log and stability-merge06-build.log. All eight controlled name observation cases passed. A trailing filter or Navigator preserves the name answer time. A changed owner, changed filter, older revision or misleading numeric prefix uses the current sample time.

- seed=3300 frames=50000 valid=19920 rejected=30080 elapsedMs=781
- seed=3302 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4678 handles=275
- {"seed":3303,"count":2000,"totals":[246,261,252,265,225,225,261,265],"pauses":0,"idleMs":0,"reads":3748,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3016.2523}
- {"seed":3304,"count":10000,"totals":[1289,1202,1268,1262,1230,1240,1279,1230],"reads":13789,"updates":18739,"maxRetained":2}
- elapsedMs=5040 rounds=165 executed=1048 expected=1048 expired=120 rejected=152 thrown=20 peak=8 pending=0 p95ms=47.481 handles=344 privateBytes=9887744 cpuMs=344 gc2=0
- {"seed":3306,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Integration 07 — de986e7

EXP-010 from codex/stability-live-source at 8e19bd1 integrated at de986e7. 41 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 4aa9c609284face135112b98251f64f574a07394. Logs artifacts/stability-gatemerge07-*.log and stability-merge07-build.log. The production snapshot and stream decision handled a detached marker and a detached read failure with one refresh each. An attached failure remained a logged warning without a spurious structural refresh. All three cases passed.

- seed=3307 frames=50000 valid=19842 rejected=30158 elapsedMs=627
- seed=3309 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4639 handles=275
- {"seed":3310,"count":2000,"totals":[249,255,229,254,255,240,264,254],"pauses":0,"idleMs":0,"reads":3771,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3364.9567}
- {"seed":3311,"count":10000,"totals":[1248,1286,1185,1244,1208,1276,1284,1269],"reads":13777,"updates":18735,"maxRetained":2}
- elapsedMs=5026 rounds=196 executed=1264 expected=1264 expired=144 rejected=160 thrown=22 peak=8 pending=0 p95ms=45.884 handles=332 privateBytes=10592256 cpuMs=438 gc2=0
- {"seed":3313,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.6000000238418579}

## Integration 08 — e737e49

EXP-011 from codex/stability-form-order at 3fbee89 integrated at e737e49. 41 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree a62be0bf1358240bb095a7b1215deab809825012. Logs artifacts/stability-gatemerge08-*.log and stability-merge08-build.log. The combined fixture preserved distinct clicks and waited for the edited form. A pending command crossed a body-only departure and return on the first merge. The transport now checks the exact visit, keeps the gate through the post-edit body and refuses a failed read. A stale-reply test now dispatches its independent action before the text write, preserving the intended lost-response check. The added cases prove no activation after a visit change, replacement or failed read.

- seed=3314 frames=50000 valid=19768 rejected=30232 elapsedMs=733
- seed=3316 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4670 handles=275
- {"seed":3317,"count":2000,"totals":[278,258,233,248,234,249,268,232],"pauses":0,"idleMs":0,"reads":3767,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3390.5522}
- {"seed":3318,"count":10000,"totals":[1283,1247,1240,1211,1264,1251,1297,1207],"reads":13859,"updates":18677,"maxRetained":2}
- elapsedMs=5037 rounds=170 executed=1120 expected=1120 expired=88 rejected=152 thrown=22 peak=8 pending=0 p95ms=49.951 handles=315 privateBytes=10117120 cpuMs=297 gc2=0
- {"seed":3320,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.6000000238418579}

The first controlled failed-read mutation required correcting the isolated script runner. The final isolated version reproduced an unintended activation. The production fixture passed without the mutation.

## Integration 09 — 0545cf2

EXP-012 from codex/stability-date-owner at 8596553 integrated at 0545cf2. 42 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 4611759105ea2c88a9a8218228ad7033390a30bc. Logs artifacts/stability-gatemerge09-*.log and stability-merge09-build.log. Seven date cases passed. The ordinary and condition paths confirmed once. A departed screen, closed popup, disabled date, replacement widget or changed condition produced zero confirmations. Only the still-owned disabled date was cancelled.

- seed=3321 frames=50000 valid=20002 rejected=29998 elapsedMs=833
- seed=3323 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4550 handles=275
- {"seed":3324,"count":2000,"totals":[265,250,255,242,246,259,256,227],"pauses":0,"idleMs":0,"reads":3745,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3038.2070999999996}
- {"seed":3325,"count":10000,"totals":[1234,1261,1266,1233,1256,1258,1243,1249],"reads":13743,"updates":18754,"maxRetained":2}
- elapsedMs=5036 rounds=175 executed=1168 expected=1168 expired=104 rejected=128 thrown=18 peak=8 pending=0 p95ms=33.696 handles=309 privateBytes=10039296 cpuMs=359 gc2=0
- {"seed":3327,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Integration 10 — 5a86f04

EXP-013 and EXP-014 from codex/stability-panel-callbacks at 5e52a96 integrated at 5a86f04. 44 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 5b50f58e0f108fa6e4a79025f5254844f3c2f065. Logs artifacts/stability-gatemerge10-*.log and stability-merge10-build.log. The callback fixture handled the destroyed first panel and announced the next one. It drained both deferred workers twice and left no queued panels. All 15 back-window observations passed, including expiry, explicit clearing and frame reset. The earlier profile restoration remains verified.

- seed=3328 frames=50000 valid=20037 rejected=29963 elapsedMs=882
- seed=3330 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4743 handles=275
- {"seed":3331,"count":2000,"totals":[239,264,263,252,236,247,234,265],"pauses":0,"idleMs":0,"reads":3737,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3015.6774}
- {"seed":3332,"count":10000,"totals":[1251,1217,1219,1257,1236,1276,1256,1288],"reads":13749,"updates":18820,"maxRetained":2}
- elapsedMs=5014 rounds=149 executed=1008 expected=1008 expired=120 rejected=64 thrown=22 peak=8 pending=0 p95ms=53.578 handles=331 privateBytes=9703424 cpuMs=250 gc2=0
- {"seed":3334,"count":1000,"events":14000,"frames":512000,"p50ms":0.40000003576278687,"p95ms":0.6000000238418579}

## Integration 11 — 667e807

EXP-015 from codex/stability-edit-owner at eb770c0 integrated at 667e807. 45 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree cb988cfa9bc32ac45b59ee103ec3e4ae9f0632a8. Logs artifacts/stability-gatemerge11-*.log and stability-merge11-build.log. All ten editor models passed. Undo, Redo and an observed clean Revert renewed the values once. A changed command, detached button, moved control, changed panel or pending Revert issued no renewal.

- seed=3335 frames=50000 valid=19800 rejected=30200 elapsedMs=913
- seed=3337 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4629 handles=275
- {"seed":3338,"count":2000,"totals":[233,229,270,257,244,255,264,248],"pauses":0,"idleMs":0,"reads":3730,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3037.3919}
- {"seed":3339,"count":10000,"totals":[1283,1224,1248,1279,1260,1218,1251,1237],"reads":13763,"updates":18730,"maxRetained":2}
- elapsedMs=5027 rounds=188 executed=1216 expected=1216 expired=168 rejected=120 thrown=20 peak=8 pending=0 p95ms=45.933 handles=348 privateBytes=10465280 cpuMs=453 gc2=0
- {"seed":3341,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Integration 12 — 4bbdd53

EXP-016 and EXP-017 from codex/stability-pitch-identity at b8a9959 integrated at 4bbdd53. 46 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 6af4f0cf36ac1ec2257790ef544485bec4f3d9fe. Logs artifacts/stability-gatemerge12-*.log and stability-merge12-build.log. All fourteen pitch identity cases passed. A combined pitch without a movement phase still exposes a validated role or instructions command. Movement requires a known phase. Changed players, slots, tactics and absent identities were rejected. Controlled pitch keyboard and accessibility checks passed.

- seed=3342 frames=50000 valid=19999 rejected=30001 elapsedMs=914
- seed=3344 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4874 handles=275
- {"seed":3345,"count":2000,"totals":[233,274,259,254,232,249,244,255],"pauses":0,"idleMs":0,"reads":3741,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3153.0681000000004}
- {"seed":3346,"count":10000,"totals":[1261,1224,1303,1271,1195,1216,1312,1218],"reads":13820,"updates":18733,"maxRetained":2}
- elapsedMs=5022 rounds=150 executed=1008 expected=1008 expired=40 rejected=152 thrown=18 peak=8 pending=0 p95ms=46.520 handles=340 privateBytes=9871360 cpuMs=453 gc2=0
- {"seed":3348,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Integration 13 — 98aa9b9

EXP-018 and EXP-019 from codex/stability-pair-editor at 14adcbb integrated at 98aa9b9. 47 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree aaf80a83e03a5ec1bcaa1296c974e09328489a81. Logs artifacts/stability-gatemerge13-*.log and stability-merge13-build.log. All seven paired-editor cases passed. Replacement, rebind and disabled options prevented the wrong click. A replacement after dispatch withheld success and left the replacement editor alone. The normal and unchanged paths retained their original focus and closure behavior.

- seed=3349 frames=50000 valid=19942 rejected=30058 elapsedMs=526
- seed=3351 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4688 handles=275
- {"seed":3352,"count":2000,"totals":[246,251,246,266,246,256,247,242],"pauses":0,"idleMs":0,"reads":3754,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3093.2382000000002}
- {"seed":3353,"count":10000,"totals":[1205,1255,1198,1191,1317,1261,1310,1263],"reads":13938,"updates":18803,"maxRetained":2}
- elapsedMs=5020 rounds=219 executed=1408 expected=1408 expired=176 rejected=168 thrown=27 peak=8 pending=0 p95ms=39.819 handles=354 privateBytes=10919936 cpuMs=297 gc2=0
- {"seed":3355,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Integration 14 — 7aebab4

EXP-020 and EXP-021 from codex/stability-sort-feedback at 1ce576d integrated at 7aebab4. 48 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 127cac641153422693b98cd59aaa77333d8f72a3. Logs artifacts/stability-gatemerge14-*.log and stability-merge14-build.log. Eight controlled sort cases passed. Two clicks produced one announcement for the most recent direction. Detached, hidden, relabelled and departed headers performed no late state read. Valid name-only refresh and unsorted feedback remain audible in the speech model.

- seed=3356 frames=50000 valid=19975 rejected=30025 elapsedMs=399
- seed=3358 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4573 handles=275
- {"seed":3359,"count":2000,"totals":[260,263,259,244,225,239,262,248],"pauses":0,"idleMs":0,"reads":3741,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3042.3386}
- {"seed":3360,"count":10000,"totals":[1212,1242,1260,1247,1257,1235,1246,1301],"reads":13750,"updates":18847,"maxRetained":2}
- elapsedMs=5028 rounds=216 executed=1352 expected=1352 expired=200 rejected=176 thrown=25 peak=8 pending=0 p95ms=36.144 handles=258 privateBytes=10944512 cpuMs=328 gc2=0
- {"seed":3362,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Integration 15 — ade7d24

EXP-022 and EXP-023 from codex/stability-attribute-chart at cbe944b integrated at ade7d24. 49 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 60119b33bd9b7cab169d91e874d6a7ea5527c201. Logs artifacts/stability-gatemerge15-*.log and stability-merge15-build.log. The chart fixture passed all six selection cases and its ordinary unbound control check. A replaced row, already cleared toggle, changed target or departed screen caused no click. The original chart survivor remained selected and the loader reread the chart after a reduction attempt.

- seed=3363 frames=50000 valid=19907 rejected=30093 elapsedMs=426
- seed=3365 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4586 handles=275
- {"seed":3366,"count":2000,"totals":[266,263,254,257,252,231,256,221],"pauses":0,"idleMs":0,"reads":3746,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3020.5289000000002}
- {"seed":3367,"count":10000,"totals":[1268,1200,1244,1274,1284,1257,1227,1246],"reads":13739,"updates":18778,"maxRetained":2}
- elapsedMs=5025 rounds=218 executed=1408 expected=1408 expired=144 rejected=192 thrown=30 peak=8 pending=0 p95ms=33.672 handles=268 privateBytes=10989568 cpuMs=359 gc2=0
- {"seed":3369,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Integration 16 — 914ef53

EXP-024 and EXP-025 from codex/stability-mentoring-matrix at 20c9cdb integrated at 914ef53. 50 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 7ff1fccf3029f56d26585c6b2299df45db70d654. Logs artifacts/stability-gatemerge16-*.log and stability-merge16-build.log. All fifteen mentoring cases passed. The integration exposed hidden container, incomplete player and deep relationship errors. It retains the original controls for unresolved links or incomplete graphs and still recognizes a deep decorative leaf.

- seed=3370 frames=50000 valid=19946 rejected=30054 elapsedMs=439
- seed=3372 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4578 handles=275
- {"seed":3373,"count":2000,"totals":[200,251,265,239,249,254,265,277],"pauses":0,"idleMs":0,"reads":3735,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3036.0527}
- {"seed":3374,"count":10000,"totals":[1237,1282,1240,1289,1238,1241,1213,1260],"reads":13665,"updates":18741,"maxRetained":2}
- elapsedMs=5017 rounds=214 executed=1336 expected=1336 expired=200 rejected=176 thrown=21 peak=8 pending=0 p95ms=35.603 handles=264 privateBytes=10768384 cpuMs=297 gc2=0
- {"seed":3376,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Integration 17 — 53ab9ad

EXP-026 and EXP-027 from codex/stability-team-form at 57c4f22 integrated at 53ab9ad. 51 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 9158dc868ae2b7f52a5b41f384a3aec2a41f5ac6. Logs artifacts/stability-gatemerge17-*.log and stability-merge17-build.log. All twelve form cases passed. Numeric gaps, missing values and multiple readings retain unavailable positions. A duplicate, negative or excessively sparse index falls back safely. Hidden results are excluded and the ordinary Portuguese streak labels survive.

- seed=3377 frames=50000 valid=20021 rejected=29979 elapsedMs=385
- seed=3379 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4577 handles=275
- {"seed":3380,"count":2000,"totals":[264,253,264,238,255,239,235,252],"pauses":0,"idleMs":0,"reads":3736,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3029.1641}
- {"seed":3381,"count":10000,"totals":[1268,1258,1273,1222,1236,1274,1196,1273],"reads":13629,"updates":18747,"maxRetained":2}
- elapsedMs=5041 rounds=207 executed=1336 expected=1336 expired=176 rejected=144 thrown=16 peak=8 pending=0 p95ms=36.030 handles=270 privateBytes=10625024 cpuMs=266 gc2=0
- {"seed":3383,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Integration 18 — e88b2e2

EXP-028 and EXP-029 from codex/stability-position-picker at 4d80b9f integrated at e88b2e2. 52 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 97993aa2dcd73ad2ad11be56a5ecbf43101c71a5. Logs artifacts/stability-gatemerge18-*.log and stability-merge18-build.log. All eight picker cases passed. Valid and hidden cases retained the correct DC and DCR controls, empty slots stayed empty and duplicate or unrecognized visible controls retained their original controls.

- seed=3384 frames=50000 valid=19902 rejected=30098 elapsedMs=469
- seed=3386 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4565 handles=275
- {"seed":3387,"count":2000,"totals":[229,254,257,260,241,249,250,260],"pauses":0,"idleMs":0,"reads":3743,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3058.4085000000005}
- {"seed":3388,"count":10000,"totals":[1259,1341,1215,1240,1229,1237,1215,1264],"reads":13660,"updates":18664,"maxRetained":2}
- elapsedMs=5042 rounds=220 executed=1360 expected=1360 expired=216 rejected=184 thrown=21 peak=8 pending=0 p95ms=33.549 handles=282 privateBytes=11038720 cpuMs=234 gc2=0
- {"seed":3390,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Two-hour paced navigation — client 6dcacb4, harness 1f7e956

Run from 07:39:51 to 09:39:52 UTC−03 on 2026-12-30. `node tests/stability/navigation-browser.cjs 3151 1000000 paced 7200` exited 0 after 7200.482 s. Chromium 149.0.7827.55 loaded the frozen client and harness once. The working tree advanced during the run. This evidence applies only to the loaded code.

- Client SHA256 4f16fe60f316b60e9e93a3b88a26c4daee3646a4747df039544e18b8e02e60a2 and harness SHA256 a3182cd915ccaa5ab308802b8d8fbee00065ada1dc085bf8fd0f934d8fc12657. Morph SHA256 1acff8c8dd54939e4d3d4452014bbffe1fdd0be0cfb9a890b07318a58047b4b9. Log artifacts/stability-paced2h.log.
- 14993 transitions, 1860/1860 activations, 1924 injected failures, 28115 reads, 937 intentional pauses and 4222.467 s of idle time. Median 1.6 ms and p95 2.9 ms for measured operations excluding pauses. Browser process CPU 113.99 s and runner CPU 17.81 s.
- 235 samples. After the first 300 s, pending work stayed at zero, with 13 positions, 33 history entries, 247 runner handles, six pipes and zero sampled runner timers. Four browser processes held 1668–1682 handles. Listener counts ranged from 50 to 69.
- The first and last ten post-warmup samples averaged 101.8 and 116.8 MiB runner RSS, 235.2 and 246.5 MiB browser working set, and 2.51 and 2.67 MiB used JS heap. The heap ranged from 2.12 to 3.04 MiB. Track the process memory increase during a longer run with comparable activity and a frozen candidate. No native FM, real speech, device output or NVDA interaction was measured.

## Integration 19fix — 8588d26

EXP-030 and EXP-031 from codex/stability-match-stat-reader at bd0703d integrated at 8588d26. 53 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree a4a2dbaae6c4233ffcdd2d96422c152dc114207c. Logs artifacts/stability-gatemerge19fix-*.log and stability-merge19fix-build.log. The original eleven cases passed, then five additional scenarios exposed partial tables and ambiguous attribution. All eighteen cases passed on the corrected tree, including ratios, missing headers, hidden values, competing visible blocks and a deep value. A second complete gate covered the corrected source.

- seed=3398 frames=50000 valid=20061 rejected=29939 elapsedMs=414
- seed=3400 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4675 handles=275
- {"seed":3401,"count":2000,"totals":[261,226,228,254,269,258,275,229],"pauses":0,"idleMs":0,"reads":3772,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3035.5636000000004}
- {"seed":3402,"count":10000,"totals":[1299,1230,1283,1225,1241,1251,1252,1219],"reads":13746,"updates":18690,"maxRetained":2}
- elapsedMs=5038 rounds=208 executed=1376 expected=1376 expired=152 rejected=136 thrown=15 peak=8 pending=0 p95ms=33.541 handles=266 privateBytes=10854400 cpuMs=406 gc2=0
- {"seed":3404,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Integration 20 — dae2d87

EXP-032 and EXP-033 from codex/stability-player-form at e65ea4c integrated at dae2d87. 54 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree e2d8264bf11fd2786a38e370a6f1b898e00f2fcd. Logs artifacts/stability-gatemerge20-*.log and stability-merge20-build.log. All 29 form cases passed. Eight new failures involved hidden switches, competing sources, invalid chronology falling back to a partial window, competing rating values and truncated reads. Unbound lists still use realized pips. A 30-point series preserved all positions.

- seed=3405 frames=50000 valid=20245 rejected=29755 elapsedMs=426
- seed=3407 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4565 handles=275
- {"seed":3408,"count":2000,"totals":[254,239,242,260,232,246,290,237],"pauses":0,"idleMs":0,"reads":3758,"p50ms":0.30000001192092896,"p95ms":0.6000000238418579,"elapsedMs":2995.2135}
- {"seed":3409,"count":10000,"totals":[1229,1266,1257,1281,1260,1299,1141,1267],"reads":13543,"updates":18772,"maxRetained":2}
- elapsedMs=5024 rounds=211 executed=1320 expected=1320 expired=200 rejected=168 thrown=20 peak=8 pending=0 p95ms=34.342 handles=267 privateBytes=11169792 cpuMs=312 gc2=0
- {"seed":3411,"count":1000,"events":14000,"frames":512000,"p50ms":0.30000001192092896,"p95ms":0.5}

## Integration 21 — 9a0b4c6

EXP-034 and EXP-035 from codex/stability-status-flags at 95a8d8f integrated at 9a0b4c6. 55 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 4c46103db18867adcb10e4184f3dcb6404f16fd7. Logs artifacts/stability-gatemerge21-*.log and stability-merge21-build.log. All twenty badge cases passed. Additional cases reproduced foreign and sibling owners, hidden widgets, duplicate flag records, multiple roots and hidden captions. A nested valid stop and a hidden sibling retained both expected flags.

- seed=3412 frames=50000 valid=19789 rejected=30211 elapsedMs=403
- seed=3414 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4594 handles=275
- {"seed":3415,"count":2000,"totals":[277,250,235,255,243,232,284,224],"pauses":0,"idleMs":0,"reads":3765,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3021.3549000000003}
- {"seed":3416,"count":10000,"totals":[1270,1231,1263,1270,1245,1221,1248,1252],"reads":13742,"updates":18751,"maxRetained":2}
- elapsedMs=5016 rounds=208 executed=1328 expected=1328 expired=152 rejected=184 thrown=17 peak=8 pending=0 p95ms=33.804 handles=282 privateBytes=10616832 cpuMs=234 gc2=0
- {"seed":3418,"count":1000,"events":14000,"frames":512000,"p50ms":0.30000001192092896,"p95ms":0.5}

## Integration 22 — 853d766

EXP-036 from codex/stability-event-window at 1cf5502 integrated at 853d766. 56 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 0504689aa1e07cf48ffd213d55d36a62c1f936f9. Logs artifacts/stability-gatemerge22-*.log and stability-merge22-build.log. Five playback scanners and the on-demand restart reader passed 10,000 windows at seed 3154. A separate probe exposed an incomplete tail naming a stale corner. All directed cases passed after requiring the complete played window.

- seed=3419 frames=50000 valid=20103 rejected=29897 elapsedMs=383
- seed=3421 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4560 handles=275
- {"seed":3422,"count":2000,"totals":[253,222,262,245,251,257,275,235],"pauses":0,"idleMs":0,"reads":3738,"p50ms":0.30000001192092896,"p95ms":0.6000000238418579,"elapsedMs":2963.0933}
- {"seed":3423,"count":10000,"totals":[1235,1244,1232,1290,1251,1297,1184,1267],"reads":13620,"updates":18788,"maxRetained":2}
- elapsedMs=5035 rounds=205 executed=1296 expected=1296 expired=176 rejected=168 thrown=16 peak=8 pending=0 p95ms=33.421 handles=269 privateBytes=11157504 cpuMs=422 gc2=0
- {"seed":3425,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Integration 23 — 6142740

EXP-037 through EXP-039 from codex/stability-lobby-visibility at 3301623 integrated at 6142740. 57 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 3bafe2cf4b72cabf4418e5836e0e0f8dc7b764c3. Logs artifacts/stability-gatemerge23-*.log and stability-merge23-build.log. The 32-case model passed. Ten additional failures involved overlapping status switches, a hidden results table, competing headings and hidden frames. A transient switch retains the previous observation only for its own display, preserving the subsequent ready transition.

- seed=3426 frames=50000 valid=20072 rejected=29928 elapsedMs=472
- seed=3428 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4585 handles=275
- {"seed":3429,"count":2000,"totals":[258,255,246,262,271,233,236,239],"pauses":0,"idleMs":0,"reads":3754,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3019.1814999999997}
- {"seed":3430,"count":10000,"totals":[1272,1292,1189,1233,1236,1271,1230,1277],"reads":13697,"updates":18713,"maxRetained":2}
- elapsedMs=5021 rounds=203 executed=1336 expected=1336 expired=160 rejected=128 thrown=24 peak=8 pending=0 p95ms=33.840 handles=259 privateBytes=10342400 cpuMs=141 gc2=0
- {"seed":3432,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Integration 24 — b172b43

EXP-040 and EXP-041 from codex/stability-league-owner at 8cdad0f integrated at b172b43. 58 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 65808c8bd773a47de78457c611733caa0a88decc. Logs artifacts/stability-gatemerge24-*.log and stability-merge24-build.log. All 36 league cases passed. Additional checks covered nine failures in hidden and competing lists, nation and action controls, duplicate display indices and recovery. The model retained the other valid row and refused a foreign removal.

- seed=3433 frames=50000 valid=19943 rejected=30057 elapsedMs=419
- seed=3435 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4540 handles=275
- {"seed":3436,"count":2000,"totals":[253,263,257,235,240,267,243,242],"pauses":0,"idleMs":0,"reads":3743,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3036.6751999999997}
- {"seed":3437,"count":10000,"totals":[1281,1230,1204,1266,1211,1300,1216,1292],"reads":13644,"updates":18781,"maxRetained":2}
- elapsedMs=5039 rounds=224 executed=1424 expected=1424 expired=256 rejected=112 thrown=26 peak=8 pending=0 p95ms=33.450 handles=281 privateBytes=10653696 cpuMs=188 gc2=0
- {"seed":3439,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Integration 25fix — ba913c2

EXP-042 from codex/stability-deferred-owner at 92e8e54 integrated at ba913c2. 59 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 5e2f9028a2b23516731b386d2c7485642e7d37e3. Logs artifacts/stability-gatemerge25fix-*.log and stability-merge25fix-build.log. All 26 cases and 10,000 overlaps at seed 3175 passed. Three stale actions now check the originating screen before dispatch. The first Release build caught CS0272 in SingleAttributeChart. Its reduction now uses ForAction and the chart model exercises the production guard. All six chart checks, the repeated full gate and Release passed.

- seed=3447 frames=50000 valid=19910 rejected=30090 elapsedMs=418
- seed=3449 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4591 handles=275
- {"seed":3450,"count":2000,"totals":[237,258,242,247,262,259,260,235],"pauses":0,"idleMs":0,"reads":3758,"p50ms":0.30000001192092896,"p95ms":0.6000000238418579,"elapsedMs":2965.2454}
- {"seed":3451,"count":10000,"totals":[1227,1247,1316,1192,1258,1268,1221,1271],"reads":13701,"updates":18797,"maxRetained":2}
- elapsedMs=5017 rounds=212 executed=1336 expected=1336 expired=208 rejected=152 thrown=24 peak=8 pending=0 p95ms=33.704 handles=264 privateBytes=10518528 cpuMs=359 gc2=0
- {"seed":3453,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Integration 26 — 4e11e11

EXP-043 and EXP-044 from codex/stability-protected-entry at 3e1006d integrated at 4e11e11. 60 commands and Release passed. 1755 mod, seven script suites, 73 installer, 237 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 618a00b2ef97287c62841ba85ef84d5c483d27a5. Logs artifacts/stability-gatemerge26-*.log and stability-merge26-build.log. All 14 route cases and both controlled browser submits passed. The original field could be replaced by a second protected field or accept an ordinary request. A subsequent Join could also overtake the edit. A field-specific context and the shared write barrier now protect both paths.

- seed=3454 frames=50000 valid=20090 rejected=29910 elapsedMs=378
- seed=3456 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4567 handles=275
- {"seed":3457,"count":2000,"totals":[250,235,247,246,268,257,268,229],"pauses":0,"idleMs":0,"reads":3753,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":2960.3993}
- {"seed":3458,"count":10000,"totals":[1296,1246,1255,1190,1248,1258,1229,1278],"reads":13707,"updates":18736,"maxRetained":2}
- elapsedMs=5017 rounds=213 executed=1368 expected=1368 expired=240 rejected=96 thrown=18 peak=8 pending=0 p95ms=33.651 handles=277 privateBytes=10641408 cpuMs=266 gc2=0
- {"seed":3460,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.6000000238418579}

## Integration 27 — c3e5c94

EXP-045 from codex/stability-cursor-cache at 37b2909 integrated at c3e5c94. 64 commands and Release passed. 1755 mod, seven script suites, 73 installer, 239 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 54012d8dfb4147b9a92b4bed90db3f933849fd9b. Logs artifacts/stability-gatemerge27-*.log and stability-merge27-build.log. All 66 history and focus checks passed. Name-only revisions before an overlay now preserve cursor identity. The 10,000-report run at seed 3198 kept 512 positions and 19 exact history entries with zero queued reads. Three manual drivers passed syntax checks only.

- seed=3461 frames=50000 valid=20049 rejected=29951 elapsedMs=394
- seed=3463 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4575 handles=275
- {"seed":3464,"count":2000,"totals":[220,254,255,273,236,238,256,268],"pauses":0,"idleMs":0,"reads":3745,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3011.2181}
- {"seed":3465,"count":10000,"totals":[1268,1267,1241,1290,1232,1225,1215,1262],"reads":13663,"updates":18727,"maxRetained":2}
- elapsedMs=5019 rounds=197 executed=1344 expected=1344 expired=152 rejected=80 thrown=21 peak=8 pending=0 p95ms=33.671 handles=267 privateBytes=10801152 cpuMs=219 gc2=0
- {"seed":3467,"count":1000,"events":14000,"frames":512000,"p50ms":0.30000001192092896,"p95ms":0.5999999642372131}

Seed 3198 on the integrated tree completed 10,000 transitions with 18,822 reads, 1314 simulated failures, 22 nodes, 49 listeners and 1,986,300 bytes of used JS heap after collection. Median 0.2 ms and p95 0.6 ms. The cap can evict a long-unused fallback. Native history and manual NVDA remain pending.

## Integration 28 — 13ce68d

EXP-046 and EXP-047 from codex/stability-name-callbacks at 15480d8 integrated at 13ce68d. 65 commands and Release passed. 1755 mod, seven script suites, 73 installer, 239 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree d2f520e4a8bf21c1474b62e4914f8fe1fc4a41bd. Logs artifacts/stability-gatemerge28-*.log and stability-merge28-build.log. All 23 checks and 10,000 shuffled callback answers passed at seed 3211. Three additional failures involved the same record and key across roots and two simultaneous readers. The current scope shares verified names. An ambiguous key reused during the five-second retention interval stays unnamed.

- seed=3468 frames=50000 valid=20201 rejected=29799 elapsedMs=522
- seed=3470 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4591 handles=275
- {"seed":3471,"count":2000,"totals":[224,243,253,253,256,281,245,245],"pauses":0,"idleMs":0,"reads":3747,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":2986.6751999999997}
- {"seed":3472,"count":10000,"totals":[1231,1276,1215,1275,1267,1245,1278,1213],"reads":13824,"updates":18706,"maxRetained":2}
- elapsedMs=5034 rounds=206 executed=1344 expected=1344 expired=120 rejected=184 thrown=17 peak=8 pending=0 p95ms=33.492 handles=269 privateBytes=10641408 cpuMs=281 gc2=0
- {"seed":3474,"count":1000,"events":14000,"frames":512000,"p50ms":0.30000001192092896,"p95ms":0.5}

## Integration 29 — 0997581

EXP-048 through EXP-051 from codex/stability-card-leaf at 2817c7a integrated at 0997581. 65 commands and Release passed. 1755 mod, seven script suites, 73 installer, 270 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Staged tree 4d735985de529f632f698142020327692015e585. Logs artifacts/stability-gatemerge29-*.log and stability-merge29-build.log. All 85 player command cases and the full browser suite passed. Thirteen extra failures involved a changed action with the same text, a re-bound or disabled card, or a stale leaf. The owner is rechecked after waits, and an obsolete root is closed without a selection.

- seed=3475 frames=50000 valid=19958 rejected=30042 elapsedMs=415
- seed=3477 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4705 handles=275
- {"seed":3478,"count":2000,"totals":[255,233,254,248,245,256,271,238],"pauses":0,"idleMs":0,"reads":3746,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3067.6395}
- {"seed":3479,"count":10000,"totals":[1234,1302,1249,1212,1274,1243,1246,1240],"reads":13767,"updates":18704,"maxRetained":2}
- elapsedMs=5023 rounds=196 executed=1328 expected=1328 expired=112 rejected=128 thrown=17 peak=8 pending=0 p95ms=33.518 handles=266 privateBytes=10350592 cpuMs=234 gc2=0
- {"seed":3481,"count":1000,"events":14000,"frames":512000,"p50ms":0.30000001192092896,"p95ms":0.5}

## Combined gate overlay1 — 5e88de9

66 commands and Release passed. 1755 mod, seven script suites, 73 installer, 271 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The transient overlay check covered 10,000 transitions at seed 3495. The 67 core tests preserved exact native and message positions, with a bounded recent overlay set. No live screen reader or actual game was involved. Staged tree 7b0f90728aee62256ae9a4051c2b18d7bfe8e5b8. Logs artifacts/stability-gateoverlay1-*.log and stability-overlay1-build.log.

- seed=3502 frames=50000 valid=20126 rejected=29874 elapsedMs=393
- seed=3504 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4647 handles=275
- {"seed":3505,"count":2000,"totals":[245,267,241,257,245,260,238,247],"pauses":0,"idleMs":0,"reads":3759,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3045.4683999999997}
- {"seed":3506,"count":10000,"totals":[1228,1188,1229,1244,1248,1251,1322,1290],"reads":13893,"updates":18874,"maxRetained":2}
- elapsedMs=5027 rounds=212 executed=1384 expected=1384 expired=128 rejected=184 thrown=18 peak=8 pending=0 p95ms=33.287 handles=298 privateBytes=10584064 cpuMs=250 gc2=0
- {"seed":3508,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined table accessibility — 0997581 versus 573003e

The integrated client and baseline completed 2400 measured transitions with all focused control, row count and accessible name assertions. Chromium 149.0.7827.55 on the workstation documented above. The commands below used four fresh pages per profile in alternating order. Eight warmups per page. First presentation and warm DOM, hard replacement and accessibility timings are in milliseconds. Heap is in bytes after collection. The two measurements in each cell are in chronological order.

- `node tests/stability/table-latency.cjs 573003e 0997581 50 100 1`
- `node tests/stability/table-latency.cjs 573003e 0997581 200 100 1`
- `node tests/stability/table-latency.cjs 573003e 0997581 50 100 4`
- `node tests/stability/table-latency.cjs 573003e 0997581 200 100 4`
- `node tests/stability/table-latency.cjs 0997581 573003e 50 200 4`

| Rows × samples, CPU | Client | First | DOM p50 | Replace p50 | AX p50 | AX p95 | Heap | Listeners |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 50 × 100, 1× | 573003e | 42.76 / 40.824 | 1.3 / 1.3 | 2.2 / 2.2 | 4.596 / 4.445 | 6.501 / 5.796 | 1657952 / 1668940 | 95 / 95 |
| 50 × 100, 1× | 0997581 | 44.158 / 41.996 | 1.4 / 1.3 | 2.2 / 2.2 | 4.596 / 4.475 | 6.177 / 5.651 | 1720476 / 1718992 | 99 / 99 |
| 200 × 100, 1× | 573003e | 55.003 / 48.693 | 4.7 / 4.8 | 7.5 / 7.7 | 12.646 / 13.161 | 20.783 / 20.739 | 1697812 / 1655860 | 245 / 245 |
| 200 × 100, 1× | 0997581 | 51.353 / 51.923 | 4.9 / 5.5 | 7.5 / 8.3 | 13.448 / 15.987 | 21.415 / 27.966 | 1760968 / 1731536 | 249 / 249 |
| 50 × 100, 4× | 573003e | 204.199 / 190.197 | 8.5 / 8.7 | 13.6 / 13.8 | 23.735 / 24.629 | 43.528 / 30.17 | 1658116 / 1658116 | 95 / 95 |
| 50 × 100, 4× | 0997581 | 195.28 / 191.621 | 8.7 / 9 | 13.8 / 14.2 | 24.332 / 24.783 | 29.386 / 50.304 | 1731228 / 1718880 | 99 / 99 |
| 200 × 100, 4× | 573003e | 245.88 / 218.734 | 30.4 / 30.6 | 47.1 / 47.4 | 78.532 / 78.552 | 95.741 / 103.909 | 1698632 / 1698776 | 245 / 245 |
| 200 × 100, 4× | 0997581 | 238.197 / 240.503 | 31.5 / 30.3 | 47 / 46.6 | 78.076 / 77.538 | 101.917 / 94.281 | 1719536 / 1761500 | 249 / 249 |
| 50 × 200, 4×, reversed | 573003e | 185.611 / 181.854 | 8.5 / 8.3 | 13.7 / 13.5 | 23.841 / 23.37 | 36.584 / 31.82 | 1671632 / 1671632 | 95 / 95 |
| 50 × 200, 4×, reversed | 0997581 | 210.656 / 194.734 | 8.7 / 8.6 | 14 / 13.4 | 24.833 / 23.903 | 37.759 / 32.576 | 1724884 / 1735636 | 99 / 99 |

The 200-row normal CPU candidate reached 27.966 ms accessibility p95 in one trial, with the other at 21.415 ms. The baseline pair was 20.783 and 20.739 ms. Recheck this profile under reversed order before accepting a directional conclusion. Under 4× slowdown the candidate p95 at 200 rows was 101.917 and 94.281 ms, against 95.741 and 103.909 ms. The longer reversed 50-row comparison showed smaller gaps. The runs retained four additional listeners per page and the same number of nodes. Logs artifacts/stability-combined-table-*.log. Browser measurements exclude native table loading and screen-reader speech.

## Overlay history — 0997581 versus 5e88de9

The original and candidate each completed 10,000 transitions at seed 3495 with 18,721 reads, 1248 injected errors and no queued work. Both yielded 0.2 ms median and 0.5 ms p95. After forced collection, the original grew from 867 to 8727 history positions and from 2,027,044 to 2,540,380 JS heap bytes between transitions 1000 and 10,000. The candidate stayed at 512 positions and grew from 2,013,464 to 2,045,620 bytes. Both ended with 22 nodes, 49 listeners and 512 recent fallback positions. Runner RSS at the end was 167,145,472 and 167,165,952 bytes. The reduction applies to the browser heap. Logs artifacts/stability-overlay-original.log and stability-overlay-after.log.

## Repeated 200-row accessibility comparison — 5e88de9

The same table harness ran 1600 additional transitions with all assertions intact. Reversed and standard order used 200 samples per fresh page, with the ordinary renderer CPU rate. The first and last heap measurements follow forced collection. See the previous table for the measurement definitions.

- `node tests/stability/table-latency.cjs 5e88de9 573003e 200 200 1`
- `node tests/stability/table-latency.cjs 573003e 5e88de9 200 200 1`

| Rows × samples, CPU | Client | First | DOM p50 | Replace p50 | AX p50 | AX p95 | Heap | Listeners |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 200 × 200, 1×, reversed | 573003e | 48.321 / 47.793 | 4.9 / 4.8 | 7.9 / 7.7 | 13.597 / 13.264 | 26.026 / 22.005 | 1696272 / 1696188 | 245 / 245 |
| 200 × 200, 1×, reversed | 5e88de9 | 53.695 / 67.433 | 4.8 / 4.9 | 7.7 / 7.7 | 12.98 / 13.535 | 20.162 / 24.06 | 1765232 / 1765172 | 249 / 249 |
| 200 × 200, 1× | 573003e | 59.624 / 47.662 | 4.8 / 4.8 | 7.7 / 7.8 | 13.667 / 13.407 | 22.622 / 21.411 | 1696808 / 1696296 | 245 / 245 |
| 200 × 200, 1× | 5e88de9 | 50.789 / 51.547 | 4.9 / 5.1 | 7.8 / 7.8 | 13.567 / 13.909 | 22.695 / 25.36 | 1765340 / 1765196 | 249 / 249 |

Median accessibility latency was 12.980–13.909 ms for the candidate and 13.264–13.667 ms for the original. A candidate p95 of 25.360 ms exceeded its paired 21.411 ms, while another candidate run reached 20.162 ms against 26.026 ms. The earlier single-page difference did not persist across execution orders. The measured differences remain sensitive to scheduling. Logs artifacts/stability-combined-table-200-200-1*.log.

## Combined gate restart2 — bd38a6a

68 commands and Release passed. 1755 mod, seven script suites, 73 installer, 271 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The first gate hit a settle fixture compilation error (CS0103) because it extracted the handler without its new ownership check. The updated fixture uses the production check and registers its own test socket. Normal and failed writes still arm the active window. The repeated gate passed. The new restart fixture held the connection at the trace, baseline, handler and stream stages. The transport test also covered a blocked writer, independent body and stopped dispatch queue. Staged tree 9844ce47311e20352a3472d397b82d432a391fcc. Logs artifacts/stability-gaterestart2-*.log and stability-restart2-build.log.

- seed=3524 frames=50000 valid=19915 rejected=30085 elapsedMs=430
- seed=3526 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4746 handles=275
- {"seed":3527,"count":2000,"totals":[222,269,273,232,240,228,269,267],"pauses":0,"idleMs":0,"reads":3727,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3041.8041999999996}
- {"seed":3528,"count":10000,"totals":[1215,1246,1250,1285,1241,1212,1288,1263],"reads":13818,"updates":18802,"maxRetained":2}
- elapsedMs=5020 rounds=222 executed=1360 expected=1360 expired=176 rejected=240 thrown=18 peak=8 pending=0 p95ms=33.410 handles=276 privateBytes=10719232 cpuMs=297 gc2=0
- {"seed":3530,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Five-minute integrated browser pilot — 5e88de9

Run `node tests/stability/navigation-browser.cjs 3510 1000000 paced 300` from 10:30:30 to 10:35:30 UTC−03. The client and harness were loaded before the timer. SHA256 client 56d4d06df21ed6cf343e552f8daba7a87b2cf600abf33a0564bdf41c6ebb6993, harness 411484646f32a46d5a9bdf91426dcff0eb40cbb9c18e5adc24b68a6abd155a2c. Exit 0 after 300.350 s. The run completed 639 transitions, 93/93 activations, 94 injected errors, 1199 reads and 39 intentional pauses totaling 174.305 s. Median 1.6 ms and p95 2.8 ms. The ten samples showed no queued requests. The runner finished with 247 handles and 106,631,168 bytes RSS. Four browser processes held 1674 handles and 249,012,224 working-set bytes. Used JS heap ended at 2,673,696 bytes. The short run provides a baseline for the longer resource comparison. Log artifacts/stability-combined-paced5.log.

## Combined gate profileRecovery — 2067c88

69 commands and Release passed. 1755 mod, seven script suites, 73 installer, 271 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Six focused panel walk cases used the actual dispatcher, navigation profile registry and production walk. The long browser workload continues on the frozen bd38a6a source. Staged tree db518bb3681808e2971a94282759905e2a2c005c. Logs artifacts/stability-gateprofileRecovery-*.log and stability-profileRecovery-build.log.

- seed=3538 frames=50000 valid=19923 rejected=30077 elapsedMs=411
- seed=3540 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4577 handles=275
- {"seed":3541,"count":2000,"totals":[241,246,259,251,243,287,226,247],"pauses":0,"idleMs":0,"reads":3741,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3029.8471}
- {"seed":3542,"count":10000,"totals":[1208,1340,1299,1209,1242,1268,1213,1221],"reads":13669,"updates":18673,"maxRetained":2}
- elapsedMs=5030 rounds=202 executed=1344 expected=1344 expired=112 rejected=160 thrown=16 peak=8 pending=0 p95ms=35.945 handles=272 privateBytes=10764288 cpuMs=250 gc2=0
- {"seed":3544,"count":1000,"events":14000,"frames":512000,"p50ms":0.30000001192092896,"p95ms":0.5}

## Combined gate streamProfiles — 31e8c9a

69 commands and Release passed. 1755 mod, seven script suites, 73 installer, 271 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The table ownership fixture covered all 20 changing-window cases and the failing read. Zero wrong profile reads or leaked speech profiles. Explicit Debug with developer tools also compiled the census path. Production Release was rebuilt separately. Staged tree 5d18a47b71f74714ed725ede88b577be94a94150. Logs artifacts/stability-gatestreamProfiles-*.log and stability-streamProfiles-build.log.

- seed=3545 frames=50000 valid=19956 rejected=30044 elapsedMs=421
- seed=3547 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4597 handles=275
- {"seed":3548,"count":2000,"totals":[221,241,244,253,283,255,265,238],"pauses":0,"idleMs":0,"reads":3756,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3022.9022}
- {"seed":3549,"count":10000,"totals":[1213,1220,1230,1314,1257,1263,1269,1234],"reads":13796,"updates":18801,"maxRetained":2}
- elapsedMs=5035 rounds=203 executed=1336 expected=1336 expired=168 rejected=120 thrown=26 peak=8 pending=0 p95ms=35.094 handles=266 privateBytes=10559488 cpuMs=203 gc2=0
- {"seed":3551,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Table profile cost — 31e8c9a

A controlled microbenchmark used the production TableReadFrame and ProfileRegistry with an inline dispatcher, synthetic panel names and a direct reference path that activates and restores the same two profiles. Four warm-up pairs and 21 alternating measured pairs of 20,000 reads each. All one million reads matched their expected panel and restored speech. The direct path took 0.865–1.196 ms with a 1.124 ms median. The scoped path took 4.147–4.947 ms with a 4.331 ms median. Its 1,920,000 allocated bytes per batch correspond to 96 bytes per invocation, versus zero in the direct fixture. The median difference is approximately 0.160 microseconds per synthetic invocation. The inline driver excludes Unity binding access, the actual dispatcher queue and frame waits. No native timing inference. Log artifacts/stability-profile-benchmark.log.

## Combined gate audioRecovery — 76d7939

70 commands and Release passed. 1755 mod, seven script suites, 73 installer, 275 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. 23 focused audio tests passed. A thousand failed starts left zero active sources and emitted one diagnostic before recovery. A 10,000-cycle graph run with seed 3560 exercised 140,000 synthetic events and rendered 5,120,000 frames offline. No device playback. Staged tree 015edd2dbf17c29878f768ef66a9094577e23a1e. Logs artifacts/stability-gateaudioRecovery-*.log and stability-audioRecovery-build.log.

- seed=3566 frames=50000 valid=20086 rejected=29914 elapsedMs=419
- seed=3568 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4546 handles=275
- {"seed":3569,"count":2000,"totals":[262,246,246,251,258,245,248,244],"pauses":0,"idleMs":0,"reads":3754,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3061.1814}
- {"seed":3570,"count":10000,"totals":[1215,1250,1256,1264,1258,1262,1259,1236],"reads":13777,"updates":18771,"maxRetained":2}
- elapsedMs=5027 rounds=215 executed=1408 expected=1408 expired=160 rejected=152 thrown=21 peak=8 pending=0 p95ms=36.363 handles=289 privateBytes=10629120 cpuMs=281 gc2=0
- {"seed":3572,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate cueLife — 05e7824

70 commands and Release passed. 1755 mod, seven script suites, 73 installer, 280 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. 28 focused cue tests passed. A thousand failed effect starts produced one diagnostic, no retained connections, no ducking and one subsequent successful play. The 10,000-cycle offline graph exercised 140,000 events and 5,120,000 frames with seed 3560. Staged tree 7bc1e1cca41eb6bf836cb38032ad13663a387393. Logs artifacts/stability-gatecueLife-*.log and stability-cueLife-build.log.

- seed=3572 frames=50000 valid=19720 rejected=30280 elapsedMs=424
- seed=3574 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4555 handles=275
- {"seed":3575,"count":2000,"totals":[249,271,227,262,235,271,244,241],"pauses":0,"idleMs":0,"reads":3773,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3015.0137999999997}
- {"seed":3576,"count":10000,"totals":[1212,1222,1270,1262,1228,1315,1225,1266],"reads":13679,"updates":18832,"maxRetained":2}
- elapsedMs=5020 rounds=205 executed=1320 expected=1320 expired=120 rejected=200 thrown=22 peak=8 pending=0 p95ms=36.416 handles=287 privateBytes=10858496 cpuMs=203 gc2=0
- {"seed":3578,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Paced navigation — client 05e7824, harness 138c036

Run started 2026-12-30T13:59:14.897Z with Chromium 149.0.7827.55. `node tests/stability/navigation-browser.cjs 3582 1000000 paced 300` exited 0 after 300.394 s. Frozen code loaded at startup. Log artifacts/stability-pace-sampler.log.

- Client SHA256 25fe92a0293772b1b164437e655cf6dbb9bd5581bee9fe9558114a9864b0829b and harness SHA256 3477e1b6f3f479e1c9ed9aa8689b3327eca027e5e3ad9c5dc8463f109ad6a81b. Morph SHA256 1acff8c8dd54939e4d3d4452014bbffe1fdd0be0cfb9a890b07318a58047b4b9.
- 637 transitions, 88/88 activations, 79 injected failures, 1199 reads and 39 intentional pauses totaling 174.300 s. Median 1.60 ms and p95 2.80 ms excluding pauses. Runner CPU 1.03 s and browser CPU 5.04 s.
- 10 samples. Queue 0–0, positions 13–13, history 33–33, runner handles 247–249, browser handles 1674–1696, sampled processes 4–4, pipes 6–6, runner timers 0–0 and listeners 51–66. Runner private memory 109342720–110731264 bytes, heap 52416944–53859064 bytes, external 4317263–4513871 bytes, buffers 150922–347530 bytes and 637 retained latency observations. Browser private memory 104087552–105050112 bytes, renderer backing 413018–447210 bytes, embedder heap 1503104–7824208 bytes. The short pilot validates measurement coverage. Concurrent independent fixtures and builds ran during the soak. Treat latency as descriptive. Offline navigation only.

## Combined gate streamRecoveryFinal — 1eedb9d

70 commands and Release passed. 1755 mod, seven script suites, 73 installer, 280 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. An earlier run passed all 70 commands and Release. The staged tree changed when the independent sampler and its evidence were committed during that run. The complete gate was repeated on the final tree. Seed 3591 covered 100 stale drops across 32 simulated streams. 2,378 refreshes and 822 already covered notifications accounted for all 3,200 observations. Six panel recovery assertions passed including the five-failure halt threshold. Staged tree d54287c10814910995ac07cb353c57a684776623. Logs artifacts/stability-gatestreamRecoveryFinal-*.log and stability-streamRecoveryFinal-build.log.

- seed=3598 frames=50000 valid=20017 rejected=29983 elapsedMs=417
- seed=3600 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4541 handles=275
- {"seed":3601,"count":2000,"totals":[243,249,246,264,259,251,224,264],"pauses":0,"idleMs":0,"reads":3754,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3064.5001}
- {"seed":3602,"count":10000,"totals":[1210,1299,1276,1239,1227,1243,1250,1256],"reads":13728,"updates":18747,"maxRetained":2}
- elapsedMs=5038 rounds=215 executed=1320 expected=1320 expired=176 rejected=224 thrown=17 peak=8 pending=0 p95ms=36.060 handles=264 privateBytes=10969088 cpuMs=453 gc2=0
- {"seed":3604,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Paced navigation — client bd38a6a, harness bd38a6a

Run started 2026-12-30T13:37:58.141Z with Chromium 149.0.7827.55. `node tests/stability/navigation-browser.cjs 3531 1000000 paced 1800` exited 0 after 1800.328 s. Frozen code loaded at startup. Log artifacts/stability-merged-paced30.log.

- Client SHA256 56d4d06df21ed6cf343e552f8daba7a87b2cf600abf33a0564bdf41c6ebb6993 and harness SHA256 411484646f32a46d5a9bdf91426dcff0eb40cbb9c18e5adc24b68a6abd155a2c. Morph SHA256 1acff8c8dd54939e4d3d4452014bbffe1fdd0be0cfb9a890b07318a58047b4b9.
- 3764 transitions, 446/446 activations, 464 injected failures, 7061 reads and 235 intentional pauses totaling 1057.790 s. Median 1.60 ms and p95 2.90 ms excluding pauses. Runner CPU 4.77 s and browser CPU 27.95 s.
- 59 samples. Queue 0–0, positions 13–13, history 33–33, runner handles 247–247, browser handles 1673–1683, sampled processes 4–4, pipes 6–6, runner timers 0–0 and listeners 50–68. After 300 s, the first and last ten samples averaged 101.78 to 104.38 MiB runner RSS, 234.47 to 236.18 MiB browser working set and 2.47 to 2.56 MiB used JS heap. The sampled heap ranged from 2213980–3094584 bytes. Concurrent independent fixtures and builds ran during the soak. Treat latency as descriptive. Offline navigation only.

## Concurrent loopback readers — cfa28a6

`pwsh -NoProfile -File tests/stability/events.ps1 -Readers` held eight TCP connections on the isolated loopback listener. A separate body read completed while all eight streams were active. Each stream ran the production stale-source decision twice with the same synthetic revision, delivered one restructure frame and closed. No registered clients remained. The regular browser reconnect, listener restart and slow-client modes also passed. The blocked stream released after 10.029 s and the independent read took 61 ms. Logs artifacts/stability-events-merged-0.log through stability-events-merged-3.log. The fixture controls native input and does not attach to a game or real Companion.

## Combined gate possessionOrder — 6e71611

72 commands and Release passed. 1755 mod, seven script suites, 73 installer, 280 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The controlled match fixture passed 15 assertions, including 10,000 current observations and 20,000 late samples at seed 3620. The separate Debug developer build covered the optional trace path. Staged tree 14709e99348d3bbd989ca4c308052ea9fd013cec. Logs artifacts/stability-gatepossessionOrder-*.log and stability-possessionOrder-build.log.

- seed=3624 frames=50000 valid=19967 rejected=30033 elapsedMs=474
- seed=3626 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4543 handles=275
- {"seed":3627,"count":2000,"totals":[251,245,224,258,260,279,247,236],"pauses":0,"idleMs":0,"reads":3776,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3069.2801}
- {"seed":3628,"count":10000,"totals":[1199,1229,1249,1284,1251,1232,1289,1267],"reads":13830,"updates":18839,"maxRetained":2}
- elapsedMs=5048 rounds=207 executed=1328 expected=1328 expired=152 rejected=176 thrown=23 peak=8 pending=0 p95ms=33.434 handles=289 privateBytes=11186176 cpuMs=312 gc2=0
- {"seed":3630,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Combined gate numericAction — b0a7045

72 commands and Release passed. 1755 mod, seven script suites, 73 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The numeric action unit test and the Chromium keyboard sequence passed. The accepted edit sent exactly one activation after the body. A refused edit and a replaced control sent none. Staged tree f969c68b2279857912942aa5f8b6635b3cddce6b. Logs artifacts/stability-gatenumericAction-*.log and stability-numericAction-build.log.

- seed=3640 frames=50000 valid=19864 rejected=30136 elapsedMs=477
- seed=3642 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4603 handles=275
- {"seed":3643,"count":2000,"totals":[230,287,257,209,260,279,245,233],"pauses":0,"idleMs":0,"reads":3743,"p50ms":0.30000001192092896,"p95ms":0.6000000238418579,"elapsedMs":3055.0098}
- {"seed":3644,"count":10000,"totals":[1248,1290,1273,1200,1286,1242,1268,1193],"reads":13823,"updates":18655,"maxRetained":2}
- elapsedMs=5025 rounds=215 executed=1400 expected=1400 expired=200 rejected=120 thrown=19 peak=8 pending=0 p95ms=35.534 handles=276 privateBytes=11096064 cpuMs=328 gc2=0
- {"seed":3646,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Integrated browser measurements — 03ea480

Sequential runs on the documented workstation. The 2,000-transition profiles used seed 2851, 50-row reports, 232 activations, 257 injected failures and 3,716 reads each. All queues were empty. The CPU factor affects Chromium rendering only. Zero selects default V8 old space.

| CPU | Old space MiB | Elapsed ms | p50 ms | p95 ms | JS heap bytes | Peak Node RSS | Peak nodes | Peak listeners |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 0 | 4515.40 | 1.00 | 2.20 | 2648920–4573564 | 160976896 | 35769 | 178 |
| 4 | 128 | 27615.22 | 6.90 | 14.00 | 2219324–4681768 | 160169984 | 54581 | 247 |
| 4 | 0 | 25975.88 | 6.40 | 12.80 | 2447536–4663512 | 160194560 | 35769 | 178 |
| 1 | 128 | 4755.09 | 1.10 | 2.20 | 2211492–4160708 | 161681408 | 19689 | 120 |

The table harness used four fresh pages per profile and 150 measured transitions per page after eight warm-ups. Each read checked the focused control, name, role and row count. Times are in milliseconds. Paired values are the two runs of each client in chronological order.

| Rows | CPU | Revision | First | DOM p50 | Replace p50 | AX p50 | AX p95 | Heap bytes | Listeners |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 50 | 1 | 573003e | 47.107 / 41.875 | 1.4 / 1.3 | 2.3 / 2.3 | 4.781 / 4.69 | 6.539 / 5.798 | 1669580 / 1669776 | 95 / 95 |
| 50 | 1 | 03ea480 | 44.835 / 46.837 | 1.4 / 1.7 | 2.3 / 2.5 | 4.794 / 5.693 | 6.285 / 10.782 | 1737516 / 1737516 | 99 / 99 |
| 200 | 1 | 573003e | 50.296 / 47.551 | 4.7 / 5.4 | 7.9 / 8.2 | 13.285 / 15.547 | 20.925 / 27.135 | 1698296 / 1698348 | 245 / 245 |
| 200 | 1 | 03ea480 | 52.345 / 49.417 | 4.9 / 4.9 | 8 / 7.8 | 13.447 / 13.55 | 21.967 / 20.33 | 1767404 / 1724864 | 249 / 249 |
| 50 | 4 | 573003e | 199.134 / 189.786 | 8.7 / 8.8 | 13.8 / 14 | 24.781 / 24.508 | 42.788 / 32.758 | 1669580 / 1669580 | 95 / 95 |
| 50 | 4 | 03ea480 | 195.997 / 285.678 | 8.8 / 8.7 | 14 / 13.7 | 24.518 / 24.397 | 33.15 / 34.401 | 1737468 / 1737644 | 99 / 99 |
| 200 | 4 | 573003e | 235.665 / 221.373 | 30.8 / 30 | 48.1 / 47.1 | 79.687 / 77.764 | 105.599 / 95.234 | 1698676 / 1698788 | 245 / 245 |
| 200 | 4 | 03ea480 | 245.132 / 237.066 | 30.3 / 32.6 | 46.6 / 50 | 77.816 / 83.591 | 93.794 / 116.613 | 1767684 / 1767628 | 249 / 249 |

Logs artifacts/stability-integrated12-*.log. The measurements cover controlled browser responses and accessibility queries with no native game or screen reader.

- `node tests/stability/navigation-browser.cjs 2851 2000 profile 1 0`
- `node tests/stability/navigation-browser.cjs 2851 2000 profile 4 128`
- `node tests/stability/navigation-browser.cjs 2851 2000 profile 4 0`
- `node tests/stability/navigation-browser.cjs 2851 2000 profile 1 128`
- `node tests/stability/table-latency.cjs 573003e 03ea480 50 150 1`
- `node tests/stability/table-latency.cjs 573003e 03ea480 200 150 1`
- `node tests/stability/table-latency.cjs 573003e 03ea480 50 150 4`
- `node tests/stability/table-latency.cjs 573003e 03ea480 200 150 4`

Across the 2,400 measured table transitions, the 200-row throttled accessibility p95 varied from 93.794 to 116.613 ms for the candidate and from 95.234 to 105.599 ms for the baseline. The 50-row normal candidate reached 10.782 ms once. Repeat with reversed order and a separate workload before interpreting these differences. The 128 MiB limit did not approach exhaustion.

## Combined gate spriteDiagnostics — 8982ee4

72 commands and Release passed. 1756 mod, seven script suites, 73 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 28 focused speech and display cases passed. Ten thousand case-varied reads emitted one warning, 512 concurrent reads of another name emitted one more, and a thousand additional names reached the 64-name cap and one summary. Every read retained its fallback. Staged tree 1b86e5775beb3048d8701ec5466d7e625560237d. Logs artifacts/stability-gatespriteDiagnostics-*.log and stability-spriteDiagnostics-build.log.

- seed=3651 frames=50000 valid=19826 rejected=30174 elapsedMs=423
- seed=3653 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4563 handles=275
- {"seed":3654,"count":2000,"totals":[233,246,287,258,258,245,210,263],"pauses":0,"idleMs":0,"reads":3713,"p50ms":0.30000001192092896,"p95ms":0.6000000238418579,"elapsedMs":2971.2161}
- {"seed":3655,"count":10000,"totals":[1219,1276,1305,1261,1246,1164,1238,1291],"reads":13723,"updates":18796,"maxRetained":2}
- elapsedMs=5019 rounds=205 executed=1280 expected=1280 expired=176 rejected=184 thrown=23 peak=8 pending=0 p95ms=34.002 handles=271 privateBytes=10559488 cpuMs=281 gc2=0
- {"seed":3657,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Reversed table comparison — b0a7045

The frozen client and baseline completed 2,000 measured transitions sequentially. Each page received eight warm-ups. The two groups used `node tests/stability/table-latency.cjs b0a7045 573003e 50 300 1` and `node tests/stability/table-latency.cjs b0a7045 573003e 200 200 4`. Logs artifacts/stability-recheck-table50.log and stability-recheck-table200.log.

| Revision | Rows | Count | CPU | First ms | DOM p50 | Replace p50 | AX p50 | AX p95 | Heap bytes | Listeners |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| b0a7045 | 50 | 300 | 1 | 51.896 | 1.3 | 2.2 | 4.5 | 6.334 | 1729520 | 99 |
| 573003e | 50 | 300 | 1 | 39.824 | 1.3 | 2.2 | 4.596 | 6.06 | 1661196 | 95 |
| 573003e | 50 | 300 | 1 | 40.232 | 1.3 | 2.2 | 4.549 | 6.263 | 1661196 | 95 |
| b0a7045 | 50 | 300 | 1 | 43.754 | 1.4 | 2.3 | 4.869 | 11.886 | 1729836 | 99 |
| b0a7045 | 200 | 200 | 4 | 252.782 | 30.9 | 47.4 | 79.509 | 106.087 | 1766420 | 249 |
| 573003e | 200 | 200 | 4 | 222.357 | 30.1 | 46.9 | 78.869 | 106.847 | 1697436 | 245 |
| 573003e | 200 | 200 | 4 | 222.484 | 29.9 | 46.3 | 77.646 | 100.433 | 1696668 | 245 |
| b0a7045 | 200 | 200 | 4 | 235.735 | 30.6 | 46.5 | 77.808 | 95.066 | 1765900 | 249 |

In the 200-row throttled runs, the median accessibility measurements overlapped and the candidate p95 ranged from 95.066 to 106.087 ms. The 50-row candidate again had one elevated tail at 11.886 ms. No failed focus or accessible-name checks. Continue inspecting the short-table tail and the four additional listeners. No change to the accessibility contract was made for these timings.

## Mixed form actions — 3f76338

The Chromium client on 8982ee4 passed `node tests/stability/form-browser.cjs 3666 10000` in 54.324 s. The harness exercised 3,252 text, 3,403 numeric and 3,345 protected inputs. All 64 ordered pairs of eight modes occurred, including refusal, missing, changed and disabled buttons, a failed write and a body-only round trip. The 65,932 checks included POST ownership, no synthetic secret in the URL, no duplicate press, retained focus and zero pending action guards. Exactly 2,487 of the 10,000 sequences authorized an activation and 2,487 went to the controlled transport. Earlier seeds 3664 and 3665 passed 256, 512 and 10,000 sequences. Logs artifacts/stability-form-mixed*.log. No account, live form or business action was used.

## Combined gate companionRetry — 4bbbbab

75 commands and Release passed. 1756 mod, seven script suites, 73 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The standalone Companion Release project built against the pinned WebView2 dependency. The controlled startup fixture passed eight cases including 1,000 slow retry cycles at seed 3680. Mixed form seed 3665 passed 512 cases. Staged tree e03efa9d5b94d6995b17fb8a1c1d2871dd546f0b. Logs artifacts/stability-gatecompanionRetry-*.log and stability-companionRetry-build.log.

- seed=3683 frames=50000 valid=19959 rejected=30041 elapsedMs=420
- seed=3685 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4722 handles=275
- {"seed":3686,"count":2000,"totals":[247,255,238,256,222,278,243,261],"pauses":0,"idleMs":0,"reads":3762,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3028.693}
- {"seed":3687,"count":10000,"totals":[1347,1253,1239,1222,1195,1181,1299,1264],"reads":13794,"updates":18664,"maxRetained":2}
- elapsedMs=5039 rounds=223 executed=1376 expected=1376 expired=176 rejected=232 thrown=26 peak=8 pending=0 p95ms=33.610 handles=289 privateBytes=10719232 cpuMs=234 gc2=0
- {"seed":3689,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Combined gate composeCooldown — 8f47362

76 commands and Release passed. 1756 mod, seven script suites, 73 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The production breaker passed 16 controlled clock checks including 32,000 requests across 1,000 recovery windows. The standalone Companion build also passed. Staged tree 4e2db957b9a5428cdbaf41dee9ce96f1969d7464. Logs artifacts/stability-gatecomposeCooldown-*.log and stability-composeCooldown-build.log.

- seed=3708 frames=50000 valid=20043 rejected=29957 elapsedMs=402
- seed=3710 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4585 handles=275
- {"seed":3711,"count":2000,"totals":[250,213,251,259,252,270,259,246],"pauses":0,"idleMs":0,"reads":3749,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3343.3713}
- {"seed":3712,"count":10000,"totals":[1260,1250,1227,1256,1227,1287,1265,1228],"reads":13758,"updates":18718,"maxRetained":2}
- elapsedMs=5021 rounds=215 executed=1344 expected=1344 expired=240 rejected=136 thrown=22 peak=8 pending=0 p95ms=34.122 handles=267 privateBytes=10932224 cpuMs=188 gc2=0
- {"seed":3714,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.6000000238418579}

## Body recovery — e3a7bef

`pwsh -NoProfile -File tests/stability/body-recovery.ps1` compiled the production body handler, response headers and breaker with controlled panel and history reads. Ten checks passed. A timeout produced the status fragment and the next request skipped the walk. At the cooldown boundary one intentionally held reader kept the compose bracket active while all 32 other requests received the busy fragment. After release the successful response carried its screen revision. A history timeout reopened the breaker, a non-timeout probe failure allowed a subsequent read and the compose count returned to zero. Logs artifacts/stability-body-probe1.log and stability-body-probe2.log. No actual game dispatch or TCP transport in this fixture.

## Combined gate composeReceipt — 71dd603

77 commands and Release passed. 1757 mod, seven script suites, 73 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 33 focused shape and native-binding checks and all 12 body recovery checks passed. The frozen browser resource run continued independently. Staged tree 9cb89363639a414d8cc76e75805c121f39fa0a3e. Logs artifacts/stability-gatecomposeReceipt-*.log and stability-composeReceipt-build.log.

- seed=3725 frames=50000 valid=20005 rejected=29995 elapsedMs=435
- seed=3727 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4554 handles=275
- {"seed":3728,"count":2000,"totals":[252,238,256,274,253,250,224,253],"pauses":0,"idleMs":0,"reads":3744,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3035.8057}
- {"seed":3729,"count":10000,"totals":[1262,1259,1226,1200,1304,1247,1259,1243],"reads":13823,"updates":18722,"maxRetained":2}
- elapsedMs=5024 rounds=206 executed=1384 expected=1384 expired=128 rejected=136 thrown=20 peak=8 pending=0 p95ms=37.398 handles=268 privateBytes=10575872 cpuMs=219 gc2=0
- {"seed":3731,"count":1000,"events":14000,"frames":512000,"p50ms":0.40000003576278687,"p95ms":0.6000000238418579}

## Combined gate httpAllocation — 230771d

78 commands and Release passed. 1760 mod, seven script suites, 73 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 48 framing tests passed, including the exact header limit across three fragment sizes. The frozen browser run continued independently. Staged tree 3c8ce0e63e86cf2acc73d884e978a61d70994fb6. Logs artifacts/stability-gatehttpAllocation-*.log and stability-httpAllocation-build.log.

- seed=3742 frames=50000 valid=20072 rejected=29928 elapsedMs=441
- seed=3744 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4554 handles=275
- {"seed":3745,"count":2000,"totals":[244,244,242,258,262,251,234,265],"pauses":0,"idleMs":0,"reads":3758,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3115.718}
- {"seed":3746,"count":10000,"totals":[1203,1237,1260,1279,1243,1284,1248,1246],"reads":13740,"updates":18806,"maxRetained":2}
- elapsedMs=5039 rounds=212 executed=1344 expected=1344 expired=176 rejected=176 thrown=24 peak=8 pending=0 p95ms=36.231 handles=269 privateBytes=10629120 cpuMs=219 gc2=0
- {"seed":3748,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## HTTP framing allocations — 230771d

The .NET 10.0.14 control used seven paired samples. Two independent trials used 21 pairs each after three warmups, alternating execution order. See artifacts/stability-http-baseline.log, stability-http-new.log and stability-http-repeat.log. Median times overlap across samples. The measured improvement is fewer allocated bytes.

| Header bytes | Reads per sample | Baseline bytes | Candidate bytes | Median time before and after in ms, trial 1 | Trial 2 |
| --- | --- | --- | --- | --- | --- |
| 128 | 5000 | 12000000 | 11240000 | 16.811 → 16.057 | 16.196 → 16.003 |
| 512 | 3906 | 26060832 | 23967216 | 7.745 → 7.700 | 7.894 → 7.611 |
| 4096 | 488 | 22529984 | 20519424 | 6.312 → 6.297 | 6.371 → 6.370 |
| 65536 | 30 | 21670848–21671048 | 19704080 | 7.308 → 7.259 | 7.790 → 7.364 |

## Loopback churn and short-table timing — 230771d

Run `pwsh -NoProfile -File tests/stability/loopback.ps1 -Seed 3754 -Rounds 100`. The listener processed 25,856 distinct requests in 101 batches in 7,774 ms, with zero duplicates and zero clients left. The fixture checks stalled reads, incomplete headers and bodies, idle disconnects and immediate restart. See artifacts/stability-churn3754.log.

Four sequential runs of `node tests/stability/table-latency.cjs 573003e b0a7045 50 500 1` alternated the argument order. The candidate client matches 230771d. Chromium 149.0.7827.55 checked the accessible name, role, focus, row count and settled state on every refresh. Eight pages per revision, 8,000 measured transitions and eight warm-ups per page. Logs artifacts/stability-short-0.log through stability-short-3.log.

| Client | Accessibility p50 range in ms | Accessibility p95 range in ms | Median page p95 in ms | DOM p95 range in ms |
| --- | --- | --- | --- | --- |
| 573003e | 4.507–4.827 | 6.246–9.763 | 8.277 | 1.8–2.7 |
| b0a7045 | 4.625–5.350 | 6.322–10.000 | 9.277 | 1.8–2.8 |

The candidate showed higher median page p95, with overlapping ranges. The four additional listeners are input, focusout, pointerup, pointercancel, blur and stream error handlers offset by removal of two global input handlers. The timing fixture does not exercise the pointer and stream failure paths. Their individual cost remains unmeasured. Repeat in isolation before final review.

## Combined gate rangeState — eeea33c

78 commands and Release passed. 1760 mod, seven script suites, 73 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Six new Chromium cases exercised disabled, narrowed and stepped sliders during pending edits. The separate resource run continued on the previous client. Staged tree b5e78ac3e40de0b31dc51b5d42b73123537466f2. Logs artifacts/stability-gaterangeState-*.log and stability-rangeState-build.log.

- seed=3780 frames=50000 valid=20182 rejected=29818 elapsedMs=571
- seed=3782 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4587 handles=275
- {"seed":3783,"count":2000,"totals":[245,236,247,238,258,250,278,248],"pauses":0,"idleMs":0,"reads":3753,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3005.2346000000002}
- {"seed":3784,"count":10000,"totals":[1240,1303,1263,1208,1194,1294,1256,1242],"reads":13707,"updates":18699,"maxRetained":2}
- elapsedMs=5023 rounds=198 executed=1320 expected=1320 expired=128 rejected=136 thrown=26 peak=8 pending=0 p95ms=35.935 handles=268 privateBytes=10657792 cpuMs=344 gc2=0
- {"seed":3786,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate liveGap — 22d38e3

78 commands and Release passed. 1760 mod, seven script suites, 73 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The controlled browser held a failed read between retries, checked the visible page and then reconciled a newer update with the incoming body. The separate resource run continued on b0a7045. Staged tree b4c2d30b0930451e567ce02b822d945ac1a2866d. Logs artifacts/stability-gateliveGap-*.log and stability-liveGap-build.log.

- seed=3795 frames=50000 valid=19753 rejected=30247 elapsedMs=463
- seed=3797 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4620 handles=275
- {"seed":3798,"count":2000,"totals":[243,253,240,236,253,274,243,258],"pauses":0,"idleMs":0,"reads":3760,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3064.1245}
- {"seed":3799,"count":10000,"totals":[1252,1218,1280,1261,1265,1299,1182,1243],"reads":13632,"updates":18776,"maxRetained":2}
- elapsedMs=5030 rounds=214 executed=1408 expected=1408 expired=176 rejected=128 thrown=22 peak=8 pending=0 p95ms=36.518 handles=267 privateBytes=10670080 cpuMs=359 gc2=0
- {"seed":3801,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Combined gate readerBatches — a382cb8

78 commands and Release passed. 1760 mod, seven script suites, 73 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. One hundred batches of eight controlled readers verified a single refresh per stream, an independent body and zero registered clients after every batch. Staged tree d03e73c779796f3a099a16bddeaf4356a7a67778. Logs artifacts/stability-gatereaderBatches-*.log and stability-readerBatches-build.log.

- seed=3816 frames=50000 valid=20037 rejected=29963 elapsedMs=490
- seed=3818 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4606 handles=275
- {"seed":3819,"count":2000,"totals":[246,255,257,243,259,251,257,232],"pauses":0,"idleMs":0,"reads":3743,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3069.2048}
- {"seed":3820,"count":10000,"totals":[1260,1263,1221,1249,1225,1294,1230,1258],"reads":13688,"updates":18738,"maxRetained":2}
- elapsedMs=5017 rounds=206 executed=1304 expected=1304 expired=152 rejected=192 thrown=18 peak=8 pending=0 p95ms=37.818 handles=271 privateBytes=10788864 cpuMs=391 gc2=0
- {"seed":3822,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.6000000238418579}

## Reader resource recovery — a382cb8

Run `pwsh -NoProfile -File tests/stability/events.ps1 -Readers -Rounds 100` with and without `-IntervalMs 200`. Each batch held eight sockets, read the body on a separate connection, repeated the same synthetic invalidation and verified one refresh per stream. Both runs finished with 800 streams, 800 refreshes, 100 bodies and zero clients. The fixture caps the workload at 100 batches, 60 seconds, 5,000 handles and 256 MiB private memory. Process samples include the embedded client.

| Run | Elapsed ms | Handles after first batch | At batch 70 | After one second idle | After diagnostic collection | Threads after collection |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Burst | 901 | 399 | 2167 | 1766 | 362 | 22 |
| 200 ms interval | 21453 | 399 | 2174 | 1766 | 362 | 22 |

The separate thread-only control started and joined nine empty workers per batch for 100 batches. Handles rose from 216 to 2936 and fell to 248 after collection, with eight threads throughout. The control and the readers both show temporary runtime retention. This is a diagnostic observation, not a reason to force collection in the game. The reader test runs collection only after the timed workload. The browser and test fixtures ran concurrently. See artifacts/stability-multi-burst.log, stability-multi-paced.log and stability-thread-control.ps1 with its log. Long native-session handle behavior remains open.

## Diagnostic retention — a382cb8

A disposable .NET fixture ran eight concurrent producers against BoundedLogFile and SpeechLog. The 6,000 synthetic Unicode entries took 1,554 ms. The two 64 KiB files retained 794 complete unique lines, and the circular buffer returned exactly 500 entries with the next cursor at 6000. Strict UTF-8 decoding passed at each entry limit from 8 through 256 bytes. See artifacts/stability-log-stress.ps1 and stability-log-stress.log. This fixture used separate synthetic paths only.

## Paced navigation — client b0a7045, harness 138c036

Run started 2026-12-30T14:32:20.614Z with Chromium 149.0.7827.55. `node tests/stability/navigation-browser.cjs 3693 1000000 paced 1800` exited 0 after 1800.313 s. Frozen code loaded at startup. Log artifacts/stability-pace3693.log.

- Client SHA256 c573679403d8e910a7789b6cf117cae5912c6249f5697be843177a09e221b09b and harness SHA256 3477e1b6f3f479e1c9ed9aa8689b3327eca027e5e3ad9c5dc8463f109ad6a81b. Morph SHA256 1acff8c8dd54939e4d3d4452014bbffe1fdd0be0cfb9a890b07318a58047b4b9.
- 3761 transitions, 449/449 activations, 488 injected failures, 7038 reads and 235 intentional pauses totaling 1056.661 s. Median 1.60 ms and p95 2.90 ms excluding pauses. Runner CPU 5.26 s and browser CPU 27.51 s.
- 59 samples. Queue 0–0, positions 13–13, history 33–33, runner handles 247–247, browser handles 1670–1684, sampled processes 4–4, pipes 6–6, runner timers 0–0 and listeners 50–68. After 300 s, the first and last ten samples averaged 101.93 to 104.29 MiB runner RSS, 233.09 to 234.96 MiB browser working set and 2.51 to 2.64 MiB used JS heap. The sampled heap ranged from 2216168–3125804 bytes. Concurrent independent fixtures and builds ran during the soak. Treat latency as descriptive. Offline navigation only.


Post-warmup resource samples from the same run. The columns give minimum, maximum and mean of the first and last ten samples after 300 seconds. Byte counts include runner-side latency storage.

| Metric | Minimum | Maximum | First ten | Last ten |
| --- | ---: | ---: | ---: | ---: |
| runnerPrivate | 112263168 | 113700864 | 113115136 | 113245388.8 |
| browserPrivate | 104591360 | 107581440 | 105324544 | 106964172.8 |
| runnerHeapUsed | 53479192 | 56232728 | 53878838.4 | 55914179.2 |
| runnerHeapTotal | 55087104 | 57708544 | 55427891.2 | 57026969.6 |
| runnerExternal | 4513431 | 5365860 | 4566286.5 | 5280473.3 |
| runnerBuffers | 347090 | 1199519 | 399660.4 | 1114132.3 |
| runnerSamples | 642 | 3761 | 928.9 | 3487.7 |
| rendererBacking | 409389 | 450348 | 430549.6 | 430381.5 |
| rendererEmbedder | 895960 | 9552664 | 5060037.6 | 5373240 |
| Nodes | 278 | 6233 | 3364.7 | 3114.9 |

## Combined gate loadingPage — 373a9fa

78 commands and Release passed. 1760 mod, seven script suites, 73 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The production body route and five controlled browser recovery cases passed. The independent dispatcher run continued on a382cb8. Staged tree 12dc0d2bd4f795cd39006fa4f03ee17aeb27a7a7. Logs artifacts/stability-gateloadingPage-*.log and stability-loadingPage-build.log.

- seed=3845 frames=50000 valid=20012 rejected=29988 elapsedMs=418
- seed=3847 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4564 handles=275
- {"seed":3848,"count":2000,"totals":[252,270,232,262,239,260,242,243],"pauses":0,"idleMs":0,"reads":3768,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3048.8718}
- {"seed":3849,"count":10000,"totals":[1225,1223,1211,1306,1237,1209,1319,1270],"reads":13878,"updates":18825,"maxRetained":2}
- elapsedMs=5014 rounds=228 executed=1424 expected=1424 expired=208 rejected=192 thrown=15 peak=8 pending=0 p95ms=33.403 handles=300 privateBytes=10706944 cpuMs=344 gc2=0
- {"seed":3851,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate idleProbe — c4482ae

78 commands and Release passed. 1760 mod, seven script suites, 73 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The timeout response carried the existing 15-second cooldown and the browser recovered an idle screen once. A separately frozen dispatcher run continued on a382cb8. Staged tree e0f1fc404865d59f8efccdf2073115833b95fce6. Logs artifacts/stability-gateidleProbe-*.log and stability-idleProbe-build.log.

- seed=3865 frames=50000 valid=19894 rejected=30106 elapsedMs=490
- seed=3867 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4573 handles=275
- {"seed":3868,"count":2000,"totals":[244,261,237,249,253,262,267,227],"pauses":0,"idleMs":0,"reads":3763,"p50ms":0.30000001192092896,"p95ms":0.800000011920929,"elapsedMs":3340.7089}
- {"seed":3869,"count":10000,"totals":[1298,1228,1263,1249,1235,1245,1220,1262],"reads":13681,"updates":18739,"maxRetained":2}
- elapsedMs=5041 rounds=230 executed=1440 expected=1440 expired=160 rejected=240 thrown=24 peak=8 pending=0 p95ms=33.445 handles=307 privateBytes=10952704 cpuMs=359 gc2=0
- {"seed":3871,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Current client under four browser profiles — c4482ae

Each run used `node tests/stability/navigation-browser.cjs 3873 2000 profile <CPU> <heap>` with Chromium 149.0.7827.55 and harness 138c036. Each completed 2,000 transitions, 264 single activations, 218 injected failures and 3,747 reads with an empty queue. The CPU multiplier affects Chromium only. A zero heap argument selects the default. The 128 MiB cap applies to V8 old space. Logs artifacts/stability-profile3873-*.log.

| CPU | Old space MiB | Elapsed ms | p50 ms | p95 ms | JS heap bytes | Peak Node RSS | Peak nodes | Peak listeners |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 0 | 4637.94 | 1.10 | 2.20 | 2666232–5592232 | 161009664 | 34105 | 172 |
| 1 | 128 | 4815.79 | 1.10 | 2.30 | 2294140–4170036 | 161583104 | 18034 | 114 |
| 4 | 0 | 27068.84 | 6.70 | 13.50 | 2337704–4298544 | 160763904 | 34105 | 172 |
| 4 | 128 | 27522.31 | 6.90 | 14.00 | 2650768–4028988 | 160694272 | 69463 | 301 |

## Speech and display filter load — c4482ae

The synthetic .NET 10 fixture compared exact output from TextFilters.CleanForDisplay and the registered speech filter chain. Each group processed 10,000 player rows with Portuguese names, links, captain sprites and styled values. Single calls handled 1, 20, 50 or 200 rows. Median display times in milliseconds were 0.0018, 0.0248, 0.0600 and 0.2352. The corresponding p95 values were 0.0032, 0.0298, 0.0640 and 0.2702. First use included a 9.1691 ms maximum. All 10,000 unknown-sprite reads produced the fallback with 65 warnings across 100 distinct names. See artifacts/stability-caption-load.ps1 and stability-caption-load.log. No actual speech or native UI timing was measured.

## Temporary DOM retention — b0a7045 and c4482ae

The largest raw profile sample showed 69,463 nodes. A diagnostic copy of the navigation harness collected garbage every 500 transitions, sampling immediately before and after. Four trials in alternating order used `node artifacts/stability-heap-recovery.cjs 3873 2000 profile 4 128 <revision>`. All 16 post-collection samples returned to 283 nodes, two documents and 50 listeners. The previous client ended with 2,095,084 and 2,095,452 heap bytes. The current client ended with 2,107,360 and 2,109,596 bytes. The node peaks are transient in this fixture. Logs artifacts/stability-heap-recovery-0.log through stability-heap-recovery-3.log. These diagnostic runs are separate from the ordinary latency measurements.

## Combined gate stagingChange — be9e4b5

79 commands and Release passed. 1760 mod, seven script suites, 75 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The complete installer executable also built in Release. Clean and update fixtures compared every file byte against the pre-operation snapshot, excluding the operation lock. Staged tree cf23938890ecf03471faa09f80d2db24706ed2d0. Logs artifacts/stability-gatestagingChange-*.log and stability-stagingChange-build.log.

- seed=3881 frames=50000 valid=20020 rejected=29980 elapsedMs=405
- seed=3883 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4573 handles=275
- {"seed":3884,"count":2000,"totals":[243,278,270,253,234,235,247,240],"pauses":0,"idleMs":0,"reads":3730,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3025.525}
- {"seed":3885,"count":10000,"totals":[1241,1272,1267,1219,1259,1250,1279,1213],"reads":13823,"updates":18703,"maxRetained":2}
- elapsedMs=5023 rounds=232 executed=1416 expected=1416 expired=208 rejected=232 thrown=19 peak=8 pending=0 p95ms=33.484 handles=290 privateBytes=11055104 cpuMs=188 gc2=0
- {"seed":3887,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate loggingProfile — c86f5d1

79 commands and Release passed. 1760 mod, seven script suites, 79 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All five logging profile tests passed. The script suite also checked exact settings, idempotence, duplicate refusal and restoration. Staged tree f442549622aca35a6f451776559ee18c4426cc71. Logs artifacts/stability-gateloggingProfile-*.log and stability-loggingProfile-build.log.

- seed=3893 frames=50000 valid=19959 rejected=30041 elapsedMs=364
- seed=3895 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4569 handles=275
- {"seed":3896,"count":2000,"totals":[253,223,229,269,243,260,274,249],"pauses":0,"idleMs":0,"reads":3771,"p50ms":0.30000001192092896,"p95ms":0.7000000476837158,"elapsedMs":3278.5956}
- {"seed":3897,"count":10000,"totals":[1244,1283,1207,1286,1311,1233,1184,1252],"reads":13685,"updates":18728,"maxRetained":2}
- elapsedMs=5038 rounds=232 executed=1424 expected=1424 expired=216 rejected=216 thrown=28 peak=8 pending=0 p95ms=33.798 handles=298 privateBytes=10948608 cpuMs=281 gc2=0
- {"seed":3899,"count":1000,"events":14000,"frames":512000,"p50ms":0.30000001192092896,"p95ms":0.5}

## Full transaction boundaries — c86f5d1

Run `pwsh -NoProfile -File artifacts/stability-transaction-matrix.ps1`. The fixture reuses the installer test's synthetic game directory and injects either a cancellation or a write failure after each applied file. The test compared the entire set of paths and file bytes before and after every interruption, including the configuration, synthetic save, unrelated mod, loader, logging receipt and installation receipt. Only the operation lock was excluded. All 82 checks passed in 13,758 ms. The 15 clean-install boundaries and 15 upgrade boundaries each yielded 30 checks. Removal covered 11 boundaries and 22 checks. See artifacts/stability-transaction-matrix.log.

## Concurrent main-thread dispatch — a382cb8

Run `pwsh -NoProfile -File tests/stability/dispatcher-concurrency.ps1 -Seconds 1800 -Workers 8 -Seed 3831`. Started 2026-12-30 at 12:01:32 UTC−03. The compiled fixture used the frozen dispatcher and a controlled main thread while the separate audit continued. The run completed 1800036 ms and 85689 batches. All 549656 expected executions occurred once, including 8444 deliberate callback exceptions. There were 67168 expired requests and 68688 shutdown rejections. All 685512 attempts were accounted for. Queue peak eight and zero outstanding work at all 60 samples.

Interval p95 31.599–36.541 ms with injected frame withholding. Process handles 250–850, private bytes 17293312–23867392, CPU 47016 ms and 1 generation-two collections. The fixture includes its own barriers, latency storage and worker tasks. Log artifacts/stability-dispatch3831.log.

## Combined gate semanticVersion — 179ef09

79 commands and Release passed. 1760 mod, seven script suites, 84 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Five invalid inputs and the mixed release catalog passed using an in-memory HTTP handler. The Windows installer also compiled in Release. Staged tree 9f33981f20ceca75ee7eaa76cfa048601c45b5e9. Logs artifacts/stability-gatesemanticVersion-*.log and stability-semanticVersion-build.log.

- seed=3915 frames=50000 valid=20136 rejected=29864 elapsedMs=418
- seed=3917 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4612 handles=275
- {"seed":3918,"count":2000,"totals":[227,250,273,253,225,263,241,268],"pauses":0,"idleMs":0,"reads":3727,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3034.7217}
- {"seed":3919,"count":10000,"totals":[1227,1218,1277,1226,1276,1219,1266,1291],"reads":13814,"updates":18849,"maxRetained":2}
- elapsedMs=5030 rounds=217 executed=1368 expected=1368 expired=200 rejected=168 thrown=26 peak=8 pending=0 p95ms=33.332 handles=274 privateBytes=10772480 cpuMs=562 gc2=0
- {"seed":3921,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate downloadOwner — 645e692

79 commands and Release passed. 1760 mod, seven script suites, 90 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Six synthetic download and guide checks passed. The installer binary compiled in Release. Staged tree a0f6d88e43606c9251e8bfe6bfd7ff4d405c5341. Logs artifacts/stability-gatedownloadOwner-*.log and stability-downloadOwner-build.log.

- seed=3923 frames=50000 valid=20058 rejected=29942 elapsedMs=500
- seed=3925 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4587 handles=275
- {"seed":3926,"count":2000,"totals":[223,250,276,263,233,262,262,231],"pauses":0,"idleMs":0,"reads":3724,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":2999.4362}
- {"seed":3927,"count":10000,"totals":[1240,1256,1310,1220,1215,1272,1247,1240],"reads":13715,"updates":18747,"maxRetained":2}
- elapsedMs=5023 rounds=203 executed=1344 expected=1344 expired=136 rejected=144 thrown=24 peak=8 pending=0 p95ms=33.471 handles=265 privateBytes=10559488 cpuMs=188 gc2=0
- {"seed":3929,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Combined gate moveReadback — 093fc2a

80 commands and Release passed. 1760 mod, seven script suites, 90 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The production move paths passed 19 controlled cases. No attempted drop was dispatched twice. Native substitution qualification remains pending. Staged tree b6038deb197b3b716a4cbc1d65f650fa2ad0430b. Logs artifacts/stability-gatemoveReadback-*.log and stability-moveReadback-build.log.

- seed=3941 frames=50000 valid=20030 rejected=29970 elapsedMs=412
- seed=3943 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4562 handles=275
- {"seed":3944,"count":2000,"totals":[243,264,269,235,241,220,249,279],"pauses":0,"idleMs":0,"reads":3731,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3019.1899000000003}
- {"seed":3945,"count":10000,"totals":[1264,1302,1233,1244,1213,1216,1307,1221],"reads":13833,"updates":18658,"maxRetained":2}
- elapsedMs=5017 rounds=223 executed=1368 expected=1368 expired=208 rejected=208 thrown=16 peak=8 pending=0 p95ms=33.496 handles=273 privateBytes=10850304 cpuMs=344 gc2=0
- {"seed":3947,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Combined gate subCommit — 514ac42

81 commands and Release passed. 1760 mod, seven script suites, 90 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Twenty player-selection scenarios and three ordinary-dropdown controls passed, with no duplicate dispatch and no duplicate hide. The native game remains outside this qualification. Staged tree a1e5520477166f6905f1530db62fcbb69263388c. Logs artifacts/stability-gatesubCommit-*.log and stability-subCommit-build.log.

- seed=3954 frames=50000 valid=19823 rejected=30177 elapsedMs=433
- seed=3956 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4577 handles=275
- {"seed":3957,"count":2000,"totals":[250,251,273,223,249,254,259,241],"pauses":0,"idleMs":0,"reads":3727,"p50ms":0.30000001192092896,"p95ms":0.800000011920929,"elapsedMs":3524.7564}
- {"seed":3958,"count":10000,"totals":[1320,1215,1207,1250,1255,1204,1222,1327],"reads":13705,"updates":18795,"maxRetained":2}
- elapsedMs=5028 rounds=205 executed=1328 expected=1328 expired=136 rejected=176 thrown=24 peak=8 pending=0 p95ms=33.354 handles=283 privateBytes=10637312 cpuMs=406 gc2=0
- {"seed":3960,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Combined gate continueInbox — 4f72d7e

82 commands and Release passed. 1760 mod, seven script suites, 90 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The additional Chromium fixture passed 15 Continue and message-return scenarios. The 281 existing unit tests passed after correcting the initial control lookup. Staged tree 564aa70bc78c19fd50d35f13a18c1387b658cbd9. Logs artifacts/stability-gatecontinueInbox-*.log and stability-continueInbox-build.log.

- seed=3968 frames=50000 valid=20055 rejected=29945 elapsedMs=412
- seed=3970 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4544 handles=275
- {"seed":3971,"count":2000,"totals":[235,246,227,261,258,257,269,247],"pauses":0,"idleMs":0,"reads":3773,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3096.5626}
- {"seed":3972,"count":10000,"totals":[1220,1319,1241,1275,1279,1180,1242,1244],"reads":13769,"updates":18708,"maxRetained":2}
- elapsedMs=5030 rounds=209 executed=1320 expected=1320 expired=160 rejected=192 thrown=11 peak=8 pending=0 p95ms=33.768 handles=267 privateBytes=10973184 cpuMs=219 gc2=0
- {"seed":3974,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Repeated Continue dispatch and return — 4f72d7e

A separate Chromium stress driver at artifacts/stability-inbox-soak.cjs exercised 4–24 synthetic message rows, direct and modal advances, delayed binding, reordered entries, stale DOM ids and explicit user choices. The first run had assumed a fixed microtask count. The corrected driver waits for the actual body request, capped at 25 microtasks, and checks the expected message id, settled state and exact command count. Seed 3974 passed 1,500 cycles with 3,546 reads and 1,670 commands. Seed 3980 passed 10,000 cycles with 23,787 reads and 11,268 commands including 1,268 closes. No outstanding messages. See artifacts/stability-inbox-soak.log, stability-inbox-soak2.log and stability-inbox-soak3.log.

## Local production payload and synthetic installer round trip — a125310

The disposable offline package check used `pwsh -NoProfile -File artifacts/stability-package.ps1` on the Release outputs. The script used New-ModPayload with the resolved dependencies, the local Steam 27314995 reference pair and the existing player checks. All 32 files matched the candidate manifest. The required API contained 471 types and 5,341 members. Test-PlayerPackage, test-player-binaries.ps1 and the native read-only guard passed. The compiled Companion disables WebView developer tools. See artifacts/stability-playercheck.log. No game or Companion was launched.

The isolated installer test used `pwsh -NoProfile -File artifacts/stability-payload-roundtrip.ps1`. It combined the 32 exact candidate files with a synthetic loader and configuration for a 37-file ZIP. A fresh fixture and an upgrade from a synthetic 0.9.0 receipt both verified 36 installed files and all 32 candidate bytes. The test then detected a damaged module, repaired it, removed the mod and checked the original configuration, synthetic save and unrelated mod. See artifacts/stability-payload-roundtrip.log. The actual release distribution and native runtime remain separate checks.

## Combined gate engineRollback — 5ec1941

83 commands and Release passed. 1760 mod, seven script suites, 90 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Eight isolated update failures restored the full file set and then accepted a new attempt. The standalone Windows installer also compiled in Release. Staged tree 9d178dadb0c0630a8eabd0a9119eb3b4cd539d7d. Logs artifacts/stability-gateengineRollback-*.log and stability-engineRollback-build.log.

- seed=4010 frames=50000 valid=20073 rejected=29927 elapsedMs=417
- seed=4012 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4566 handles=275
- {"seed":4013,"count":2000,"totals":[261,243,247,242,266,239,248,254],"pauses":0,"idleMs":0,"reads":3753,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":2991.522}
- {"seed":4014,"count":10000,"totals":[1290,1262,1238,1224,1199,1258,1269,1260],"reads":13743,"updates":18711,"maxRetained":2}
- elapsedMs=5026 rounds=213 executed=1344 expected=1344 expired=136 rejected=224 thrown=18 peak=8 pending=0 p95ms=36.369 handles=273 privateBytes=10752000 cpuMs=203 gc2=0
- {"seed":4016,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate extraction — 85532ca

83 commands and Release passed. 1760 mod, seven script suites, 94 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Four new extraction cases checked the original files, failed package cleanup and retries. Staged tree c7b93eb431175dd238dccf90df3953f4c71f119d. Logs artifacts/stability-gateextraction-*.log and stability-extraction-build.log.

- seed=4023 frames=50000 valid=19938 rejected=30062 elapsedMs=457
- seed=4025 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=5021 handles=275
- {"seed":4026,"count":2000,"totals":[232,264,254,264,239,258,264,225],"pauses":0,"idleMs":0,"reads":3746,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3025.9785}
- {"seed":4027,"count":10000,"totals":[1243,1232,1285,1317,1259,1268,1218,1178],"reads":13701,"updates":18706,"maxRetained":2}
- elapsedMs=5035 rounds=201 executed=1352 expected=1352 expired=160 rejected=96 thrown=24 peak=8 pending=0 p95ms=34.621 handles=280 privateBytes=10473472 cpuMs=422 gc2=0
- {"seed":4029,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.6000000238418579}

## Combined gate preflight — 73343b1

83 commands and Release passed. 1765 mod, seven script suites, 94 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The synthetic native preflight reported five invalid inputs through the ordinary refusal path. Staged tree 70189ed044de4a8c0da77a34edcc789bb08fac57. Logs artifacts/stability-gatepreflight-*.log and stability-preflight-build.log.

- seed=4039 frames=50000 valid=19907 rejected=30093 elapsedMs=427
- seed=4041 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4588 handles=275
- {"seed":4042,"count":2000,"totals":[231,256,230,243,244,276,260,260],"pauses":0,"idleMs":0,"reads":3770,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3059.3913}
- {"seed":4043,"count":10000,"totals":[1313,1177,1227,1248,1261,1233,1308,1233],"reads":13883,"updates":18746,"maxRetained":2}
- elapsedMs=5039 rounds=205 executed=1400 expected=1400 expired=128 rejected=112 thrown=27 peak=8 pending=0 p95ms=35.050 handles=268 privateBytes=10575872 cpuMs=344 gc2=0
- {"seed":4045,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate discovery — 7a0ffd2

84 commands and Release passed. 1765 mod, seven script suites, 99 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Five damaged Epic manifest cases and five multi-store discovery scenarios passed with disposable directories. Staged tree 98a25a1185c355b4d8c68d429c1236f59c5bbd52. Logs artifacts/stability-gatediscovery-*.log and stability-discovery-build.log.

- seed=4052 frames=50000 valid=19844 rejected=30156 elapsedMs=404
- seed=4054 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4575 handles=275
- {"seed":4055,"count":2000,"totals":[247,245,274,235,239,235,270,255],"pauses":0,"idleMs":0,"reads":3726,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3096.5022}
- {"seed":4056,"count":10000,"totals":[1270,1302,1237,1228,1310,1243,1189,1221],"reads":13694,"updates":18652,"maxRetained":2}
- elapsedMs=5033 rounds=218 executed=1360 expected=1360 expired=176 rejected=208 thrown=16 peak=8 pending=0 p95ms=34.563 handles=262 privateBytes=10772480 cpuMs=234 gc2=0
- {"seed":4058,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Combined gate stageHelper — 8c19b6d

84 commands and Release passed. 1765 mod, seven script suites, 99 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The isolated installer fixture verified three helper launches, four cleanup cases and eight replacement rollback and retry pairs. Staged tree 63e75c70d2602ff1f3cb506fc0c4e450417a865e. Logs artifacts/stability-gatestageHelper-*.log and stability-stageHelper-build.log.

- seed=4064 frames=50000 valid=19816 rejected=30184 elapsedMs=434
- seed=4066 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4572 handles=275
- {"seed":4067,"count":2000,"totals":[236,270,262,236,247,264,232,253],"pauses":0,"idleMs":0,"reads":3738,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3065.2289}
- {"seed":4068,"count":10000,"totals":[1214,1279,1221,1289,1284,1262,1230,1221],"reads":13750,"updates":18731,"maxRetained":2}
- elapsedMs=5026 rounds=217 executed=1360 expected=1360 expired=208 rejected=168 thrown=23 peak=8 pending=0 p95ms=37.030 handles=280 privateBytes=10911744 cpuMs=422 gc2=0
- {"seed":4070,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.6000000238418579}

## Combined gate lockedRollback — 0a20f05

84 commands and Release passed. 1765 mod, seven script suites, 104 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The installer preserved all preexisting bytes during four locked-file failures and recovered from 82 injected transaction boundaries. Staged tree 7561c6e9ae6196f27c809054e49c495185947f93. Logs artifacts/stability-gatelockedRollback-*.log and stability-lockedRollback-build.log.

- seed=4075 frames=50000 valid=20022 rejected=29978 elapsedMs=407
- seed=4077 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4698 handles=275
- {"seed":4078,"count":2000,"totals":[252,249,257,249,245,252,246,250],"pauses":0,"idleMs":0,"reads":3743,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3083.4686}
- {"seed":4079,"count":10000,"totals":[1246,1230,1250,1279,1243,1287,1234,1231],"reads":13717,"updates":18758,"maxRetained":2}
- elapsedMs=5050 rounds=203 executed=1296 expected=1296 expired=128 rejected=200 thrown=31 peak=8 pending=0 p95ms=37.894 handles=281 privateBytes=10698752 cpuMs=281 gc2=0
- {"seed":4081,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate catalog — cb021f4

84 commands and Release passed. 1765 mod, seven script suites, 112 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The cached catalog survived six malformed responses. The no-cache and cancellation cases also passed. Staged tree c9a5a45042870a8ba7aa87274dc41bc82b9d55db. Logs artifacts/stability-gatecatalog-*.log and stability-catalog-build.log.

- seed=4090 frames=50000 valid=20063 rejected=29937 elapsedMs=405
- seed=4092 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4580 handles=275
- {"seed":4093,"count":2000,"totals":[241,248,224,273,249,238,259,268],"pauses":0,"idleMs":0,"reads":3776,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3063.5369}
- {"seed":4094,"count":10000,"totals":[1257,1246,1227,1284,1297,1236,1239,1214],"reads":13781,"updates":18714,"maxRetained":2}
- elapsedMs=5041 rounds=216 executed=1336 expected=1336 expired=232 rejected=160 thrown=20 peak=8 pending=0 p95ms=36.601 handles=272 privateBytes=10915840 cpuMs=188 gc2=0
- {"seed":4096,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Paced navigation — client 4f72d7e, harness 138c036

Run started 2026-12-30T15:57:20.517Z with Chromium 149.0.7827.55. `node tests/stability/navigation-browser.cjs 3992 1000000 paced 1800` exited 0 after 1800.391 s. Frozen code loaded at startup. Log artifacts/stability-pace3992.log.

- Client SHA256 aa467c0e40f3319b64a90fabe4c7791b657f3c82c74f336e2aedeaedaab98b43 and harness SHA256 3477e1b6f3f479e1c9ed9aa8689b3327eca027e5e3ad9c5dc8463f109ad6a81b. Morph SHA256 1acff8c8dd54939e4d3d4452014bbffe1fdd0be0cfb9a890b07318a58047b4b9.
- 3760 transitions, 434/434 activations, 492 injected failures, 7054 reads and 235 intentional pauses totaling 1054.995 s. Median 1.60 ms and p95 2.90 ms excluding pauses. Runner CPU 4.56 s and browser CPU 27.58 s.
- 59 samples. Queue 0–0, positions 13–13, history 33–33, runner handles 247–247, browser handles 1676–1690, sampled processes 4–4, pipes 6–6, runner timers 0–0 and listeners 50–68. After 300 s, the first and last ten samples averaged 102.73 to 104.86 MiB runner RSS, 233.44 to 236.14 MiB browser working set and 2.63 to 2.54 MiB used JS heap. The sampled heap ranged from 2253736–3160524 bytes. Concurrent independent fixtures and builds ran during the soak. Treat latency as descriptive. Offline navigation only.


Post-warmup resource samples from the same run. The columns give minimum, maximum and mean of the first and last ten samples after 300 seconds. Byte counts include runner-side latency storage.

| Metric | Minimum | Maximum | First ten | Last ten |
| --- | ---: | ---: | ---: | ---: |
| runnerPrivate | 112844800 | 115052544 | 113035264 | 114110873.6 |
| browserPrivate | 105250816 | 109146112 | 105740697.6 | 108100812.8 |
| runnerHeapUsed | 53479544 | 56263208 | 53864040.8 | 55886438.4 |
| runnerHeapTotal | 55099392 | 57458688 | 55335321.6 | 57327616 |
| runnerExternal | 4513624 | 5365868 | 4566239.3 | 5280437.8 |
| runnerBuffers | 347283 | 1199527 | 399609.4 | 1114096.8 |
| runnerSamples | 643 | 3760 | 929.1 | 3487.7 |
| rendererBacking | 414941 | 458787 | 434390.2 | 434122.7 |
| rendererEmbedder | 839584 | 9470896 | 4498260 | 5118132.8 |
| Nodes | 333 | 6228 | 3401.9 | 2945.7 |

## Combined gate records — eb1192c

84 commands and Release passed. 1765 mod, seven script suites, 123 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Eleven malformed installer records produced explicit invalid-data results without changing the input records. Staged tree ca49fea240f8fe8778293c6b6858107e559cf16a. Logs artifacts/stability-gaterecords-*.log and stability-records-build.log.

- seed=4103 frames=50000 valid=19982 rejected=30018 elapsedMs=450
- seed=4105 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4565 handles=275
- {"seed":4106,"count":2000,"totals":[273,258,256,248,231,251,240,243],"pauses":0,"idleMs":0,"reads":3744,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3030.7625000000003}
- {"seed":4107,"count":10000,"totals":[1280,1241,1327,1217,1294,1242,1234,1165],"reads":13768,"updates":18647,"maxRetained":2}
- elapsedMs=5019 rounds=211 executed=1304 expected=1304 expired=168 rejected=216 thrown=22 peak=8 pending=0 p95ms=33.325 handles=267 privateBytes=11059200 cpuMs=359 gc2=0
- {"seed":4109,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate instructionResult — f1d612c

84 commands and Release passed. 1765 mod, seven script suites, 123 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Eighteen modeled quick-menu and paired-editor cases passed with one click at most. Staged tree 42c4e2b49cd7cd9ecc7cf1003009600a6d1bb0dd. Logs artifacts/stability-gateinstructionResult-*.log and stability-instructionResult-build.log.

- seed=4120 frames=50000 valid=20143 rejected=29857 elapsedMs=388
- seed=4122 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4552 handles=275
- {"seed":4123,"count":2000,"totals":[260,265,246,228,239,257,250,255],"pauses":0,"idleMs":0,"reads":3754,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3057.6752}
- {"seed":4124,"count":10000,"totals":[1287,1273,1209,1215,1259,1251,1249,1257],"reads":13763,"updates":18700,"maxRetained":2}
- elapsedMs=5013 rounds=198 executed=1232 expected=1232 expired=184 rejected=168 thrown=16 peak=8 pending=0 p95ms=35.855 handles=271 privateBytes=10711040 cpuMs=406 gc2=0
- {"seed":4126,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate frequency — 74edcfb

85 commands and Release passed. 1765 mod, seven script suites, 123 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Nine routine-frequency cases passed with an original-row guard and at most one native click. Staged tree 4c0b340674f19f21c271f774a992121f2b97e27d. Logs artifacts/stability-gatefrequency-*.log and stability-frequency-build.log.

- seed=4134 frames=50000 valid=20060 rejected=29940 elapsedMs=357
- seed=4136 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4571 handles=275
- {"seed":4137,"count":2000,"totals":[241,251,253,260,251,258,267,219],"pauses":0,"idleMs":0,"reads":3747,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3005.591}
- {"seed":4138,"count":10000,"totals":[1245,1263,1241,1213,1332,1263,1261,1182],"reads":13860,"updates":18677,"maxRetained":2}
- elapsedMs=5032 rounds=216 executed=1360 expected=1360 expired=216 rejected=152 thrown=19 peak=8 pending=0 p95ms=33.388 handles=274 privateBytes=10838016 cpuMs=344 gc2=0
- {"seed":4140,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate search-retest — b2ac868

85 commands and Release passed. 1765 mod, seven script suites, 123 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The search-session harness covered native-filter and legacy selection, refusals, replacement screens and consecutive requests. Staged tree 96c8b1f5534225dca2111f1e666f6e6ed377b21f. Logs artifacts/stability-gatesearch-retest-*.log and stability-search-retest-build.log.

- seed=4149 frames=50000 valid=19861 rejected=30139 elapsedMs=405
- seed=4151 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4665 handles=275
- {"seed":4152,"count":2000,"totals":[261,235,269,247,224,266,234,264],"pauses":0,"idleMs":0,"reads":3731,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3037.8887}
- {"seed":4153,"count":10000,"totals":[1236,1300,1221,1256,1156,1293,1266,1272],"reads":13694,"updates":18739,"maxRetained":2}
- elapsedMs=5025 rounds=203 executed=1360 expected=1360 expired=144 rejected=120 thrown=19 peak=8 pending=0 p95ms=35.059 handles=273 privateBytes=10743808 cpuMs=312 gc2=0
- {"seed":4155,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate fixture-headings — 72d5e4a

86 commands and Release passed. 1765 mod, seven script suites, 123 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The Calendar fixture rendered 14 schedules in English and Portuguese, passed six axe scans and one controlled forward page turn. Staged tree c5a70417c4a66bf464feb88380da051c28e1aa2c. Logs artifacts/stability-gatefixture-headings-*.log and stability-fixture-headings-build.log.

- seed=4166 frames=50000 valid=19959 rejected=30041 elapsedMs=423
- seed=4168 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4663 handles=275
- {"seed":4169,"count":2000,"totals":[252,252,253,231,264,242,247,259],"pauses":0,"idleMs":0,"reads":3747,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3033.3982}
- {"seed":4170,"count":10000,"totals":[1211,1272,1284,1203,1228,1245,1287,1270],"reads":13808,"updates":18790,"maxRetained":2}
- elapsedMs=5042 rounds=198 executed=1304 expected=1304 expired=112 rejected=168 thrown=21 peak=8 pending=0 p95ms=33.893 handles=267 privateBytes=10670080 cpuMs=250 gc2=0
- {"seed":4172,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Calendar headings — REPORT-003

The prior maintained Steam 27314995 test in docs/TESTING.md used a 45-fixture calendar. Its saved report artifacts/tests/web/streamed-fixture-schedule.json records seven played and 38 upcoming fixtures. A native competition filter left only the seven played fixtures. The reverse test restored both groups. This is prior evidence.

The controlled fixture on 72d5e4a used the actual result-slot test, fixture grouping, table headings, pager and reading-view code with synthetic cells. Changing only the kick-off from 15:00 to blank retained all 38 upcoming rows. With 50 played and three future rows, the first page showed only played fixtures. Next page loaded all three upcoming fixtures with a single activation. Plain H on the Matches tab issued no Companion action. The original mixed schedule with one unresolved result had all 45 rows but no group headings. The updated fixture held each known group and displayed the unresolved row separately. Six axe audits passed. See artifacts/stability-fixture-browser-repro.log and stability-fixture-pending-after.log. Headless Chromium did not exercise NVDA browse-mode navigation.

## Combined gate step-confirmation — fa8b52d

87 commands and Release passed. 1765 mod, seven script suites, 123 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The controlled fixture checked ordinary steppers and search-condition adjustments in both directions. Staged tree 9e60981b171175cf6747b47b7fe6730c8f4752d1. Logs artifacts/stability-gatestep-confirmation-*.log and stability-step-confirmation-build.log.

- seed=4181 frames=50000 valid=19932 rejected=30068 elapsedMs=410
- seed=4183 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4555 handles=275
- {"seed":4184,"count":2000,"totals":[259,225,223,216,261,260,272,284],"pauses":0,"idleMs":0,"reads":3777,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3003.5901999999996}
- {"seed":4185,"count":10000,"totals":[1224,1256,1284,1244,1223,1269,1230,1270],"reads":13689,"updates":18793,"maxRetained":2}
- elapsedMs=5020 rounds=230 executed=1408 expected=1408 expired=208 rejected=224 thrown=17 peak=8 pending=0 p95ms=33.279 handles=281 privateBytes=10706944 cpuMs=375 gc2=0
- {"seed":4187,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Combined gate toggle-confirmation — 4712f22

88 commands and Release passed. 1765 mod, seven script suites, 123 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The chart and row-selection fixtures checked five selector outcomes and seven native-count scenarios with at most one activation. Staged tree fd747da7b182d4e332ded2a9d74199e946a27a3a. Logs artifacts/stability-gatetoggle-confirmation-*.log and stability-toggle-confirmation-build.log.

- seed=4197 frames=50000 valid=20034 rejected=29966 elapsedMs=413
- seed=4199 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4596 handles=275
- {"seed":4200,"count":2000,"totals":[224,244,219,258,280,276,258,241],"pauses":0,"idleMs":0,"reads":3781,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3079.264}
- {"seed":4201,"count":10000,"totals":[1248,1226,1250,1277,1216,1292,1257,1234],"reads":13736,"updates":18763,"maxRetained":2}
- elapsedMs=5023 rounds=208 executed=1280 expected=1280 expired=136 rejected=248 thrown=13 peak=8 pending=0 p95ms=33.648 handles=266 privateBytes=11145216 cpuMs=250 gc2=0
- {"seed":4203,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate installer-refresh — 7301e72

89 commands and Release passed. 1765 mod, seven script suites, 123 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Seven synthetic installer refresh cases checked empty and valid releases, damaged inputs and a missing update URL. The standalone Windows installer compiled in Release. See artifacts/stability-installer-refresh-winforms.log. Staged tree b19a6073a6fa13e5d5af9c0bdc97d6272527a5f7. Logs artifacts/stability-gateinstaller-refresh-*.log and stability-installer-refresh-build.log.

- seed=4211 frames=50000 valid=20082 rejected=29918 elapsedMs=437
- seed=4213 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4585 handles=275
- {"seed":4214,"count":2000,"totals":[259,230,273,267,253,232,268,218],"pauses":0,"idleMs":0,"reads":3727,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3067.9075000000003}
- {"seed":4215,"count":10000,"totals":[1245,1189,1262,1294,1217,1254,1277,1262],"reads":13777,"updates":18831,"maxRetained":2}
- elapsedMs=5041 rounds=215 executed=1384 expected=1384 expired=176 rejected=160 thrown=24 peak=8 pending=0 p95ms=33.514 handles=274 privateBytes=10858496 cpuMs=219 gc2=0
- {"seed":4217,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Repeated listener replacement — 7301e72

The isolated loopback model ran 25 complete cycles of the four interruption stages from tests/stability/events.ps1. The local driver artifacts/stability-restart-resources.ps1 reused the production server and worker code. It limited the test to 60 seconds, 2,000 handles and 256 MiB private memory. One hundred replacements completed in 1.621 s. Every replacement received one action and retired all clients. Twenty-five old handlers had already begun before shutdown, so each ran once and none armed the new listener. The other 75 interrupted requests produced zero old actions. No prior stream survived. See artifacts/stability-restart-cohort.log and stability-restart-resources.log.

The harness reached 1,227 handles and nine threads after cycle 25. The diagnostic idle sample retained 1,227 handles. A forced collection reduced the count to 255 with nine threads and no registered clients. The earlier thread-only control also released its temporary handles after collection. These measurements cover the isolated .NET process and the tested lifecycle, with no claim about native Unity allocation behavior.

## Combined gate journey — 1c59618

90 commands and Release passed. 1765 mod, seven script suites, 123 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The mixed navigation fixture covered all 25 ordered screen pairs, including interrupted writes, Calendar pages, pitch moves, Continue and reconnect. Staged tree 9767b9321a337cedb40f9aa320d5fdb3f7e49f3b. Logs artifacts/stability-gatejourney-*.log and stability-journey-build.log.

- seed=4232 frames=50000 valid=20093 rejected=29907 elapsedMs=409
- seed=4234 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4578 handles=275
- {"seed":4235,"count":2000,"totals":[284,225,265,238,272,234,239,243],"pauses":0,"idleMs":0,"reads":3735,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3002.9635}
- {"seed":4236,"count":10000,"totals":[1245,1318,1252,1237,1227,1228,1228,1265],"reads":13689,"updates":18705,"maxRetained":2}
- elapsedMs=5015 rounds=207 executed=1336 expected=1336 expired=168 rejected=152 thrown=15 peak=8 pending=0 p95ms=33.205 handles=259 privateBytes=10682368 cpuMs=203 gc2=0
- {"seed":4238,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Mixed navigation — 1c59618

The synthetic browser driver `node tests/stability/journey-browser.cjs 4223 512` ran all 25 ordered pairs of messages, forms, Calendar, pitch and reconnect. The original run failed at index 3 with the old inbox row focused. After correcting the client, the driver needed two explicit screen observations to test a superseded response, a task boundary for a repeated message-body announcement and a final read after a rejected form action. See artifacts/stability-journey-second.log, stability-journey-modal-cross.log and stability-journey-smoke.log. The corrected 512-step run completed 355 actions, 101 writes, 18 modal closes and 1,170 reads. The 10,000-step run with seed 4225 on the same client and earlier harness 58b3a4f7 completed 6,996 actions, 2,018 writes, 543 closes and 23,097 reads in 17.588 s. The 1,042 diagnostic requests followed injected transport failures. See artifacts/stability-journey-verified.log and stability-journey10k.log.

## Combined gate date-result — a461b32

90 commands and Release passed. 1765 mod, seven script suites, 123 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The date ownership model tested late confirmation, refusals, disabled dates and changed controls. Staged tree eaf9c30c72a41898a24bb140b67860d6e27ff800. Logs artifacts/stability-gatedate-result-*.log and stability-date-result-build.log.

- seed=4257 frames=50000 valid=20043 rejected=29957 elapsedMs=428
- seed=4259 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4605 handles=275
- {"seed":4260,"count":2000,"totals":[242,269,241,244,237,235,282,250],"pauses":0,"idleMs":0,"reads":3759,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3021.1684999999998}
- {"seed":4261,"count":10000,"totals":[1302,1268,1262,1205,1233,1244,1254,1232],"reads":13747,"updates":18665,"maxRetained":2}
- elapsedMs=5012 rounds=205 executed=1336 expected=1336 expired=112 rejected=192 thrown=15 peak=8 pending=0 p95ms=36.042 handles=277 privateBytes=10678272 cpuMs=328 gc2=0
- {"seed":4263,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Combined gate installer-locale — a700991

91 commands and Release passed. 1765 mod, seven script suites, 123 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Eleven language and guide startup cases passed. The Windows installer compiled in Release. See artifacts/stability-installer-locale-winforms.log. Staged tree 14675742df7de65e3917e43429fe82be62423e63. Logs artifacts/stability-gateinstaller-locale-*.log and stability-installer-locale-build.log.

- seed=4272 frames=50000 valid=19808 rejected=30192 elapsedMs=402
- seed=4274 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4585 handles=275
- {"seed":4275,"count":2000,"totals":[235,264,273,225,246,268,254,235],"pauses":0,"idleMs":0,"reads":3727,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3078.267}
- {"seed":4276,"count":10000,"totals":[1272,1305,1214,1272,1235,1251,1239,1212],"reads":13719,"updates":18638,"maxRetained":2}
- elapsedMs=5028 rounds=216 executed=1384 expected=1384 expired=176 rejected=168 thrown=26 peak=8 pending=0 p95ms=36.369 handles=272 privateBytes=10768384 cpuMs=297 gc2=0
- {"seed":4278,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Mixed paced navigation — 4243

Started 2026-12-30T17:09:35.964Z on Chromium 149.0.7827.55. `node tests/stability/journey-browser.cjs 4243 100000 300` passed in 300.006 s. Client 1c59618 SHA256 431ff6aaea0d2b981861982a3f285478e6c15534b793c7a789e2cc145b76207b. Harness SHA256 131346b86d0770745d31b1210d7aa109fce0f12461400dbb35c61487f6d0891f, generated Calendar fixture SHA256 949ae865da7f7b67b94ff92f99c31353791383d2763e856acb6db9075db78bbf and morph SHA256 1acff8c8dd54939e4d3d4452014bbffe1fdd0be0cfb9a890b07318a58047b4b9. See artifacts/stability-journey-pilot.log.

The five screen families ran 103, 104, 104, 109, 96 times in message, form, Calendar, pitch and reconnect order. All 25 ordered pairs were covered. 369/369 activations, 104 field writes, 28 message closes, 1184 body reads, 477 speech requests and 52 diagnostic requests. The final frame had no pending actions. 43 intentional idle intervals totaled 190.190 s. Median 1.80 ms, p95 3.60 ms excluding the pacing delays. 10 samples, runner RSS 105992192–107356160 bytes, JS heap 2423476–3853368 bytes, nodes 20–18992 and listeners 49–388. Builds and independent fixtures overlapped, so latency is descriptive.

## Combined gate config-encoding — d8ac340

91 commands and Release passed. 1765 mod, seven script suites, 129 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The installer checked valid Unicode configuration, rejected invalid bytes and restored the original settings after removal. Staged tree 7d05199f3808fa78aad6b2f6e199f3c256ddc681. Logs artifacts/stability-gateconfig-encoding-*.log and stability-config-encoding-build.log.

- seed=4310 frames=50000 valid=20085 rejected=29915 elapsedMs=413
- seed=4312 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4566 handles=275
- {"seed":4313,"count":2000,"totals":[270,272,273,226,239,220,249,251],"pauses":0,"idleMs":0,"reads":3727,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3076.1522}
- {"seed":4314,"count":10000,"totals":[1272,1223,1231,1282,1290,1181,1297,1224],"reads":13890,"updates":18732,"maxRetained":2}
- elapsedMs=5026 rounds=223 executed=1408 expected=1408 expired=216 rejected=160 thrown=31 peak=8 pending=0 p95ms=33.693 handles=273 privateBytes=10641408 cpuMs=547 gc2=0
- {"seed":4316,"count":1000,"events":14000,"frames":512000,"p50ms":0.40000003576278687,"p95ms":0.6000000238418579}

## Combined gate segment-result — 7618b68

92 commands and Release passed. 1765 mod, seven script suites, 129 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The opposition grid model exercised twelve selection outcomes. Staged tree 97410c5d842818eb3d216dc532e8494592ea2850. Logs artifacts/stability-gatesegment-result-*.log and stability-segment-result-build.log.

- seed=4327 frames=50000 valid=19949 rejected=30051 elapsedMs=404
- seed=4329 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4563 handles=275
- {"seed":4330,"count":2000,"totals":[269,235,241,258,217,278,239,263],"pauses":0,"idleMs":0,"reads":3759,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3087.8949000000002}
- {"seed":4331,"count":10000,"totals":[1277,1318,1236,1201,1253,1260,1230,1225],"reads":13719,"updates":18633,"maxRetained":2}
- elapsedMs=5025 rounds=207 executed=1328 expected=1328 expired=136 rejected=192 thrown=18 peak=8 pending=0 p95ms=35.716 handles=271 privateBytes=10694656 cpuMs=172 gc2=0
- {"seed":4333,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate fixture-result — 0dfe354

93 commands and Release passed. 1765 mod, seven script suites, 129 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Twelve Calendar fixture selection cases confirmed one native dispatch at most. Staged tree aca8e770f77e24907dc68cae2d3c1c843be65961. Logs artifacts/stability-gatefixture-result-*.log and stability-fixture-result-build.log.

- seed=4333 frames=50000 valid=19948 rejected=30052 elapsedMs=396
- seed=4335 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4589 handles=275
- {"seed":4336,"count":2000,"totals":[260,245,266,219,248,260,247,255],"pauses":0,"idleMs":0,"reads":3734,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3045.2832000000003}
- {"seed":4337,"count":10000,"totals":[1285,1169,1290,1217,1265,1241,1339,1194],"reads":13949,"updates":18743,"maxRetained":2}
- elapsedMs=5015 rounds=215 executed=1336 expected=1336 expired=168 rejected=216 thrown=21 peak=8 pending=0 p95ms=36.326 handles=263 privateBytes=10711040 cpuMs=328 gc2=0
- {"seed":4339,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Combined gate scratch — cc3bdb8

94 commands and Release passed. 1765 mod, seven script suites, 132 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The installer passed the three scratch-file collisions and the separate transaction matrix. Staged tree 137ea2fdaa13d58bd99ae4f9e83cd514febf0e71. Logs artifacts/stability-gatescratch-*.log and stability-scratch-build.log.

- seed=4343 frames=50000 valid=19969 rejected=30031 elapsedMs=417
- seed=4345 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4557 handles=275
- {"seed":4346,"count":2000,"totals":[230,253,275,258,231,242,245,266],"pauses":0,"idleMs":0,"reads":3725,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3072.4579000000003}
- {"seed":4347,"count":10000,"totals":[1255,1306,1245,1268,1219,1243,1256,1208],"reads":13737,"updates":18650,"maxRetained":2}
- elapsedMs=5024 rounds=215 executed=1344 expected=1344 expired=160 rejected=216 thrown=23 peak=8 pending=0 p95ms=36.526 handles=262 privateBytes=11132928 cpuMs=391 gc2=0
- {"seed":4349,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate state — c0ad73e

94 commands and Release passed. 1765 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The installer passed nine malformed-record cases and repeated the transaction matrix. Staged tree 6a1fa86b0fd7851bff0883e8620a3b92580b99cf. Logs artifacts/stability-gatestate-*.log and stability-state-build.log.

- seed=4357 frames=50000 valid=19934 rejected=30066 elapsedMs=419
- seed=4359 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4591 handles=275
- {"seed":4360,"count":2000,"totals":[266,246,252,245,226,253,263,249],"pauses":0,"idleMs":0,"reads":3748,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3023.5998}
- {"seed":4361,"count":10000,"totals":[1198,1249,1313,1284,1218,1269,1198,1271],"reads":13620,"updates":18827,"maxRetained":2}
- elapsedMs=5035 rounds=212 executed=1352 expected=1352 expired=128 rejected=216 thrown=28 peak=8 pending=0 p95ms=33.589 handles=266 privateBytes=10993664 cpuMs=188 gc2=0
- {"seed":4363,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Combined gate text-result — 084db62

93 commands and Release passed. 1765 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The shared text fixture exercised 32 protected, ordinary and conditional input cases. Staged tree d58df8afe8032cfc6b2fb36e42ff40a022d64975. Logs artifacts/stability-gatetext-result-*.log and stability-text-result-build.log.

- seed=4373 frames=50000 valid=20053 rejected=29947 elapsedMs=419
- seed=4375 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4579 handles=275
- {"seed":4376,"count":2000,"totals":[251,236,231,239,256,296,231,260],"pauses":0,"idleMs":0,"reads":3769,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3058.2458}
- {"seed":4377,"count":10000,"totals":[1234,1213,1321,1195,1221,1250,1306,1260],"reads":13839,"updates":18816,"maxRetained":2}
- elapsedMs=5012 rounds=205 executed=1360 expected=1360 expired=128 rejected=152 thrown=22 peak=8 pending=0 p95ms=35.767 handles=264 privateBytes=10522624 cpuMs=406 gc2=0
- {"seed":4379,"count":1000,"events":14000,"frames":512000,"p50ms":0.30000001192092896,"p95ms":0.5}

## Mixed paced navigation — 4293

Started 2026-12-30T17:16:56.646Z on Chromium 149.0.7827.55. `node tests/stability/journey-browser.cjs 4293 100000 1800` passed in 1800.016 s. Client 1c59618 SHA256 431ff6aaea0d2b981861982a3f285478e6c15534b793c7a789e2cc145b76207b. Harness SHA256 131346b86d0770745d31b1210d7aa109fce0f12461400dbb35c61487f6d0891f, generated Calendar fixture SHA256 949ae865da7f7b67b94ff92f99c31353791383d2763e856acb6db9075db78bbf and morph SHA256 1acff8c8dd54939e4d3d4452014bbffe1fdd0be0cfb9a890b07318a58047b4b9. See artifacts/stability-journey-paced30.log.

The five screen families ran 643, 619, 638, 604, 657 times in message, form, Calendar, pitch and reconnect order. All 25 ordered pairs were covered. 2193/2193 activations, 619 field writes, 172 message closes, 7268 body reads, 2776 speech requests and 326 diagnostic requests. The final frame had no pending actions. 263 intentional idle intervals totaled 1109.966 s. Median 1.70 ms, p95 3.50 ms excluding the pacing delays. 56 samples, runner RSS 104488960–109568000 bytes, JS heap 2521716–3519280 bytes, nodes 33–6622 and listeners 49–215. Builds and independent fixtures overlapped, so latency is descriptive.

## Combined gate numeric-results — e588151

94 commands and Release passed. 1765 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Thirty-seven numeric, slider and timeline cases passed. Staged tree ee2917d89ec6d5e5440a85fea36f5e8f7d42d429. Logs artifacts/stability-gatenumeric-results-*.log and stability-numeric-results-build.log.

- seed=4381 frames=50000 valid=20111 rejected=29889 elapsedMs=402
- seed=4383 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4565 handles=275
- {"seed":4384,"count":2000,"totals":[249,235,266,261,245,233,245,266],"pauses":0,"idleMs":0,"reads":3734,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3075.3432}
- {"seed":4385,"count":10000,"totals":[1266,1232,1238,1314,1238,1240,1308,1164],"reads":13860,"updates":18669,"maxRetained":2}
- elapsedMs=5029 rounds=211 executed=1312 expected=1312 expired=200 rejected=176 thrown=23 peak=8 pending=0 p95ms=33.627 handles=260 privateBytes=10776576 cpuMs=156 gc2=0
- {"seed":4387,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate settle-tactics — 2a01aee

94 commands and Release passed. 1765 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 15-request fixture covered three tactical mutation routes, two observation routes, normal replies and interrupted writes. Staged tree f250e2ff8c86ff3d3024f95bb078ddbb8444d660. Logs artifacts/stability-gatesettle-tactics-*.log and stability-settle-tactics-build.log.

- seed=4391 frames=50000 valid=20031 rejected=29969 elapsedMs=421
- seed=4393 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4578 handles=275
- {"seed":4394,"count":2000,"totals":[258,242,267,262,250,251,244,226],"pauses":0,"idleMs":0,"reads":3733,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3032.7142000000003}
- {"seed":4395,"count":10000,"totals":[1280,1246,1166,1304,1243,1315,1254,1192],"reads":13757,"updates":18669,"maxRetained":2}
- elapsedMs=5029 rounds=204 executed=1304 expected=1304 expired=176 rejected=152 thrown=16 peak=8 pending=0 p95ms=36.404 handles=268 privateBytes=10612736 cpuMs=297 gc2=0
- {"seed":4397,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate player-recheck — c76cfb1

94 commands and Release passed. 1765 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The expanded 31-case player-selection fixture included transient and persistent binding failures, unavailable dispatch and late cleanup. Staged tree e1f9fd5e293451049bdc217ae1876176e1cfd2d3. Logs artifacts/stability-gateplayer-recheck-*.log and stability-player-recheck-build.log.

- seed=4409 frames=50000 valid=20099 rejected=29901 elapsedMs=405
- seed=4411 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4594 handles=275
- {"seed":4412,"count":2000,"totals":[224,245,245,273,269,233,245,266],"pauses":0,"idleMs":0,"reads":3755,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3062.9863}
- {"seed":4413,"count":10000,"totals":[1263,1251,1220,1245,1237,1238,1312,1234],"reads":13867,"updates":18723,"maxRetained":2}
- elapsedMs=5025 rounds=212 executed=1328 expected=1328 expired=208 rejected=160 thrown=9 peak=8 pending=0 p95ms=33.729 handles=268 privateBytes=10805248 cpuMs=234 gc2=0
- {"seed":4415,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate dropdown-readback — 9dd5321

94 commands and Release passed. 1767 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The shared readback tests and 22 search cases exercised current, replaced and temporarily unreadable controls. Staged tree 6d4a4007e08972b4f97494ce984bff8fe247be1f. Logs artifacts/stability-gatedropdown-readback-*.log and stability-dropdown-readback-build.log.

- seed=4427 frames=50000 valid=19708 rejected=30292 elapsedMs=416
- seed=4429 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4589 handles=275
- {"seed":4430,"count":2000,"totals":[263,267,261,260,233,234,253,229],"pauses":0,"idleMs":0,"reads":3739,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3090.2419999999997}
- {"seed":4431,"count":10000,"totals":[1282,1226,1301,1300,1232,1215,1177,1267],"reads":13592,"updates":18762,"maxRetained":2}
- elapsedMs=5033 rounds=219 executed=1320 expected=1320 expired=232 rejected=200 thrown=24 peak=8 pending=0 p95ms=33.416 handles=263 privateBytes=10788864 cpuMs=203 gc2=0
- {"seed":4433,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate bound-choice — a7c99ec

94 commands and Release passed. 1767 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 34-case selection fixture covered ordinary controls alongside both substitution paths. Staged tree 0fb38e820aefb1a9ce67b41762cfb9e6ec56bb52. Logs artifacts/stability-gatebound-choice-*.log and stability-bound-choice-build.log.

- seed=4439 frames=50000 valid=20132 rejected=29868 elapsedMs=416
- seed=4441 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4558 handles=275
- {"seed":4442,"count":2000,"totals":[235,254,272,268,252,258,223,238],"pauses":0,"idleMs":0,"reads":3728,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":2997.4350000000004}
- {"seed":4443,"count":10000,"totals":[1289,1263,1233,1249,1234,1261,1258,1213],"reads":13756,"updates":18664,"maxRetained":2}
- elapsedMs=5032 rounds=220 executed=1368 expected=1368 expired=224 rejected=168 thrown=21 peak=8 pending=0 p95ms=33.526 handles=276 privateBytes=10743808 cpuMs=203 gc2=0
- {"seed":4445,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Combined gate bulk-selection — ab1d507

95 commands and Release passed. 1767 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The fifteen bulk-selection cases included page bounds, capped selection, invalid selection modes and callback failures. Staged tree 834ba8299b519241be403cdced0176fa76011dcb. Logs artifacts/stability-gatebulk-selection-*.log and stability-bulk-selection-build.log.

- seed=4463 frames=50000 valid=19865 rejected=30135 elapsedMs=413
- seed=4465 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4585 handles=275
- {"seed":4466,"count":2000,"totals":[250,239,268,234,243,273,254,239],"pauses":0,"idleMs":0,"reads":3732,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3072.4622}
- {"seed":4467,"count":10000,"totals":[1211,1269,1277,1276,1271,1276,1191,1229],"reads":13659,"updates":18752,"maxRetained":2}
- elapsedMs=5029 rounds=243 executed=1520 expected=1520 expired=224 rejected=200 thrown=29 peak=8 pending=0 p95ms=33.272 handles=297 privateBytes=10977280 cpuMs=234 gc2=0
- {"seed":4469,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate disclosure-readback — 3b47eec

95 commands and Release passed. 1767 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The table fixture passed seven multi-select checks, ten disclosure checks and a pending history dispatch. Staged tree f9d46cf38b2d1c8c8214fd5a79826ef787933ed6. Logs artifacts/stability-gatedisclosure-readback-*.log and stability-disclosure-readback-build.log.

- seed=4477 frames=50000 valid=20115 rejected=29885 elapsedMs=409
- seed=4479 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4576 handles=275
- {"seed":4480,"count":2000,"totals":[257,234,287,256,243,256,230,237],"pauses":0,"idleMs":0,"reads":3713,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3216.1049}
- {"seed":4481,"count":10000,"totals":[1306,1238,1219,1253,1259,1207,1279,1239],"reads":13823,"updates":18698,"maxRetained":2}
- elapsedMs=5022 rounds=222 executed=1416 expected=1416 expired=168 rejected=192 thrown=21 peak=8 pending=0 p95ms=33.456 handles=284 privateBytes=10850304 cpuMs=406 gc2=0
- {"seed":4483,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate continue-latency — 8188e25

95 commands and Release passed. 1767 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 23-case inbox suite covered delayed responses, explicit focus changes and expired observation. Staged tree 0d1ead99869e34f3329e5353e0a429906539c55f. Logs artifacts/stability-gatecontinue-latency-*.log and stability-continue-latency-build.log.

- seed=4501 frames=50000 valid=20236 rejected=29764 elapsedMs=419
- seed=4503 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4569 handles=275
- {"seed":4504,"count":2000,"totals":[237,270,242,241,249,283,237,241],"pauses":0,"idleMs":0,"reads":3758,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3072.0346}
- {"seed":4505,"count":10000,"totals":[1233,1264,1261,1311,1225,1274,1171,1261],"reads":13573,"updates":18767,"maxRetained":2}
- elapsedMs=5041 rounds=242 executed=1480 expected=1480 expired=240 rejected=216 thrown=22 peak=8 pending=0 p95ms=33.503 handles=295 privateBytes=11153408 cpuMs=234 gc2=0
- {"seed":4507,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate ribbon-result — af54a0d

96 commands and Release passed. 1767 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 17-case Continue model checked the shortcut and rendered-button entry points. Staged tree df71b0dc085b68c3ea65a6644aca457f24613e39. Logs artifacts/stability-gateribbon-result-*.log and stability-ribbon-result-build.log.

- seed=4537 frames=50000 valid=20240 rejected=29760 elapsedMs=411
- seed=4539 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4579 handles=275
- {"seed":4540,"count":2000,"totals":[268,257,250,229,226,245,260,265],"pauses":0,"idleMs":0,"reads":3750,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":2998.5953}
- {"seed":4541,"count":10000,"totals":[1236,1259,1256,1201,1227,1274,1271,1276],"reads":13775,"updates":18784,"maxRetained":2}
- elapsedMs=5043 rounds=242 executed=1448 expected=1448 expired=248 rejected=240 thrown=24 peak=8 pending=0 p95ms=37.197 handles=304 privateBytes=11141120 cpuMs=500 gc2=0
- {"seed":4543,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate frequency-cleanup — 4d88b59

96 commands and Release passed. 1767 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 13-case fixture covered ambiguous and unavailable frequencies and display synchronization failure. Staged tree cd5f6ee89158ae74ba93807947105cb19f69dfc6. Logs artifacts/stability-gatefrequency-cleanup-*.log and stability-frequency-cleanup-build.log.

- seed=4549 frames=50000 valid=19920 rejected=30080 elapsedMs=401
- seed=4551 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4605 handles=275
- {"seed":4552,"count":2000,"totals":[242,263,231,248,250,271,255,240],"pauses":0,"idleMs":0,"reads":3769,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3076.5658000000003}
- {"seed":4553,"count":10000,"totals":[1328,1193,1246,1263,1204,1249,1243,1274],"reads":13696,"updates":18756,"maxRetained":2}
- elapsedMs=5030 rounds=232 executed=1480 expected=1480 expired=176 rejected=200 thrown=23 peak=8 pending=0 p95ms=34.600 handles=303 privateBytes=10821632 cpuMs=484 gc2=0
- {"seed":4555,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate tactical-readback — cb1f20f

96 commands and Release passed. 1767 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 24-case editor fixture covered quick and paired instructions, transient reads and conflicting summaries. Staged tree 6ba05a4bbbaf90f4f014e86b5d439fdae3404291. Logs artifacts/stability-gatetactical-readback-*.log and stability-tactical-readback-build.log.

- seed=4567 frames=50000 valid=20024 rejected=29976 elapsedMs=426
- seed=4569 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4630 handles=275
- {"seed":4570,"count":2000,"totals":[233,269,259,244,242,238,268,247],"pauses":0,"idleMs":0,"reads":3741,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3058.9855000000002}
- {"seed":4571,"count":10000,"totals":[1295,1254,1246,1215,1302,1269,1226,1193],"reads":13760,"updates":18647,"maxRetained":2}
- elapsedMs=5031 rounds=237 executed=1544 expected=1544 expired=176 rejected=176 thrown=22 peak=8 pending=0 p95ms=33.557 handles=302 privateBytes=10813440 cpuMs=219 gc2=0
- {"seed":4573,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate recovery-ui — 2d9e647

97 commands and Release passed. 1767 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The installer form model passed eight state and recovery scenarios. Staged tree 6c5c7387fb5e34ae18507dbb19d9e1a14a2e18d4. Logs artifacts/stability-gaterecovery-ui-*.log and stability-recovery-ui-build.log.

- seed=4579 frames=50000 valid=20038 rejected=29962 elapsedMs=471
- seed=4581 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4587 handles=275
- {"seed":4582,"count":2000,"totals":[230,251,260,265,226,265,244,259],"pauses":0,"idleMs":0,"reads":3740,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3092.054}
- {"seed":4583,"count":10000,"totals":[1266,1260,1280,1266,1265,1267,1195,1201],"reads":13661,"updates":18678,"maxRetained":2}
- elapsedMs=5024 rounds=215 executed=1456 expected=1456 expired=112 rejected=152 thrown=23 peak=8 pending=0 p95ms=33.486 handles=290 privateBytes=10854400 cpuMs=344 gc2=0
- {"seed":4585,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate installer-timeouts — 7e995bd

97 commands and Release passed. 1767 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Ten isolated startup scenarios covered timeouts and explicit cancellation. Staged tree b00014057a2f4f81694a3416e4aa7bd1fd883813. Logs artifacts/stability-gateinstaller-timeouts-*.log and stability-installer-timeouts-build.log.

- seed=4591 frames=50000 valid=19967 rejected=30033 elapsedMs=377
- seed=4593 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4554 handles=275
- {"seed":4594,"count":2000,"totals":[243,242,246,227,268,270,242,262],"pauses":0,"idleMs":0,"reads":3754,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3046.2140999999997}
- {"seed":4595,"count":10000,"totals":[1192,1307,1210,1192,1199,1285,1333,1282],"reads":13871,"updates":18786,"maxRetained":2}
- elapsedMs=5020 rounds=232 executed=1504 expected=1504 expired=160 rejected=192 thrown=20 peak=8 pending=0 p95ms=33.330 handles=293 privateBytes=11268096 cpuMs=469 gc2=0
- {"seed":4597,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate intent-return — cb81560

97 commands and Release passed. 1767 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 24-case Continue fixture retained the player’s explicit return to the older row. Staged tree e5e36e4082502d1bdc8a31e2b076b5cc04e3ac72. Logs artifacts/stability-gateintent-return-*.log and stability-intent-return-build.log.

- seed=4603 frames=50000 valid=20217 rejected=29783 elapsedMs=416
- seed=4605 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4581 handles=275
- {"seed":4606,"count":2000,"totals":[229,250,244,253,250,242,256,276],"pauses":0,"idleMs":0,"reads":3756,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3024.4581000000003}
- {"seed":4607,"count":10000,"totals":[1223,1232,1277,1286,1223,1249,1251,1259],"reads":13731,"updates":18807,"maxRetained":2}
- elapsedMs=5041 rounds=243 executed=1584 expected=1584 expired=168 rejected=192 thrown=18 peak=8 pending=0 p95ms=33.130 handles=308 privateBytes=10981376 cpuMs=406 gc2=0
- {"seed":4609,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Continue regression sensitivity — cb81560

The four isolated mutations changed the client only in memory. Run `node artifacts/stability-continue-mutations.cjs` with late, held, stale or cancelled. The first three variants failed at slow-reply, held and direct. The initial cancelled variant required normalizing line endings. The original 23-case fixture then passed this mutation because the final active id had changed. Adding Shift+Tab followed by Tab back to the original row exposed the missed intent. The variant selected message 44 and failed at user-return. The production client preserved message 33. All 24 cases passed on the unmodified client. See artifacts/stability-continue-mutation-*.log and stability-continue-original-return.log.

## Mixed paced navigation — 4519

Started 2026-12-30T18:22:06.987Z on Chromium 149.0.7827.55. `node tests/stability/journey-browser.cjs 4519 100000 1800` passed in 1800.005 s. Client 8188e25 SHA256 b6a9a27d49a13039790a68d78606cdd0d3601f9f98d33753b4f63f6c35da7003. Harness SHA256 131346b86d0770745d31b1210d7aa109fce0f12461400dbb35c61487f6d0891f, generated Calendar fixture SHA256 949ae865da7f7b67b94ff92f99c31353791383d2763e856acb6db9075db78bbf and morph SHA256 1acff8c8dd54939e4d3d4452014bbffe1fdd0be0cfb9a890b07318a58047b4b9. See artifacts/stability-journey-reply30.log.

The five screen families ran 617, 629, 655, 619, 622 times in message, form, Calendar, pitch and reconnect order. All 25 ordered pairs were covered. 2199/2199 activations, 629 field writes, 159 message closes, 7223 body reads, 2843 speech requests and 309 diagnostic requests. The final frame had no pending actions. 261 intentional idle intervals totaled 1113.433 s. Median 1.70 ms, p95 3.40 ms excluding the pacing delays. 57 samples, runner RSS 104095744–109338624 bytes, JS heap 2433664–3453128 bytes, nodes 40–6468 and listeners 49–205. Builds and independent fixtures overlapped, so latency is descriptive.

## Rebuilt local package — 9f8d8f6cf11839368ce82bfb1bd8c1063ab4c8ab

`pwsh -NoProfile -File artifacts/stability-package.ps1` verified the local 32-file payload, production profile, absence of developer tools and debug symbols, and native reference checks on Steam 27314995 with 471 types and 5,341 members. Manifest SHA256 7FBFBD32A717953BC3F01E7509091ADDC967B88BF35C31846A0887C4FC6A6C90. Logs artifacts/stability-package-live-precheck.log and stability-roundtrip-precheck.log.

`pwsh -NoProfile -File artifacts/stability-roundtrip-precheck.ps1` used those exact 32 files in a disposable 37-file archive with a synthetic loader. Clean install and upgrade from a synthetic 0.9.0 both passed with 36 receipt files, exact payload bytes, simulated damage, repair and removal. The original configuration, synthetic save and unrelated mod survived. The game installation was read only for the compatibility check. No game launch, deployment or remote release occurred.

## Combined gate date-readback — e2fbd78

97 commands and Release passed. 1767 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Twelve date-picker cases passed, including temporary and persistent post-commit read failures. Staged tree 149cabb3ff643694cf0b2d378cc55036fbf2103c. Logs artifacts/stability-gatedate-readback-*.log and stability-date-readback-build.log.

- seed=4627 frames=50000 valid=20125 rejected=29875 elapsedMs=410
- seed=4629 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4610 handles=275
- {"seed":4630,"count":2000,"totals":[246,240,261,256,252,262,215,268],"pauses":0,"idleMs":0,"reads":3739,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3017.1978}
- {"seed":4631,"count":10000,"totals":[1219,1292,1193,1296,1267,1287,1211,1235],"reads":13695,"updates":18727,"maxRetained":2}
- elapsedMs=5032 rounds=246 executed=1480 expected=1480 expired=256 rejected=232 thrown=17 peak=8 pending=0 p95ms=33.241 handles=303 privateBytes=11075584 cpuMs=469 gc2=0
- {"seed":4633,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Calendar heading navigation on the game window — e2fbd78

The controlled navigation probe used the Release Navigation assembly, the shipped panel profiles and the test host from the mod suite. Run `./.tools/dotnet/dotnet.exe run --project artifacts/stability-calendar-h/probe.csproj -c Release`. The disposable probe source is under artifacts/stability-calendar-h and its output is in artifacts/stability-calendar-h.log. Program SHA256 B9823F91DDE217D90250AF4144D53957867884924F70975842B6D37D091E4A11. Navigation SHA256 B0BD1CEF152AFB3B02023A7E0A0DBD066E9B5D921A94F2067807F8455DB590D5.

All 28 jumps passed across CalendarTool, CalendarToolFixturesTab, CalendarFixturesToolSubtab and FixturesAIClubTool. The model started on Matches, followed by a completed row, an upcoming row, the selected fixture date and two news headings. Four forward and three backward jumps per profile checked the exact stop and one speech event. Both row dates were ordinary text. The first jump reached the selected fixture's date under HasData. The next two reached the team and opponent news. The last jump at either end kept its stop and emitted the configured boundary announcement.

This probe exercises the same navigation predicate and direction used by DefaultScreenHandler with modeled stops. It excludes live element traversal, Unity key polling, real speech and NVDA. The Companion document has its own generated fixture headings, verified by tests/stability/fixture-headings.cjs.

## One-hour concurrent dispatcher — a7c99ec

Run `pwsh -NoProfile -File tests/stability/dispatcher-concurrency.ps1 -Seconds 3600 -Workers 16 -Seed 4447`. Started 2026-12-30T18:07:30.1243260Z. Dispatcher SHA256 08FB256437CC97B07429E5DCD14E5A96732211987159ED9A44D9FE83BBC7D19C and harness SHA256 53F5056BC45A58F57863462271FAE2B8D091E63BEB31247BF389E30CDB99F9EF matched at completion. Log artifacts/stability-dispatch4447.log.

3600025 ms, 152161 batches, 2434576 attempts. All 1948704 expected callbacks executed exactly once, including 15164 injected exceptions. There were 245728 expirations and 240144 shutdown rejections. All 120 samples confirmed the expected counts with zero pending and a peak queue of 16. Interval p95 31.914–41.196 ms, handles 276–798, private bytes 18870272–23035904, process CPU 170578 ms, generation-two collections 10. The controlled frame and producer barriers include intentional latency. Other builds and independent fixtures overlapped.

## Cumulative comparison before the six-hour run — e2fbd78

The eight sequential comparisons ran after the one-hour dispatcher exited. The managed fixtures used .NET 10.0.14, 16 logical processors and 15 alternating pairs per input. The original code is 573003e for the registry, snapshots and frames. HTTP uses 08d6722 as its reference to isolate the header allocation change after the framing fixes. The original and current versions produced matching identities, snapshot results and failures, frame bytes and parsed requests. Timings and allocations below cover one complete sample with the repetition count in each log. The logs contain the full minimum, median and maximum, all workloads and run settings.

- `pwsh -NoProfile -File tests/stability/id-registry.ps1 -Samples 15`
- `pwsh -NoProfile -File tests/stability/snapshot-benchmark.ps1 -Samples 15`
- `pwsh -NoProfile -File tests/stability/http-benchmark.ps1 -Samples 15`
- `pwsh -NoProfile -File tests/stability/value-frames.ps1 -Samples 15`
- `node tests/stability/table-latency.cjs 573003e e2fbd78 50 150 1`
- `node tests/stability/table-latency.cjs 573003e e2fbd78 200 150 1`
- `node tests/stability/table-latency.cjs 573003e e2fbd78 50 150 4`
- `node tests/stability/table-latency.cjs 573003e e2fbd78 200 150 4`

Logs artifacts/stability-bench17-*.log.

| Fixture | Workload | Median ms before / after | Bytes before / after |
| --- | --- | ---: | ---: |
| id-registry | distinct 10000 | 1.480 / 0.761 | 800000 / 800000 |
| id-registry | mixed 10000 | 2.378 / 0.863 | 2144000 / 1184000 |
| id-registry | repeated 20 | 0.009 / 0.003 | 11632 / 2512 |
| id-registry | repeated 250 | 1.045 / 0.036 | 1525952 / 31952 |
| id-registry | repeated 1000 | 12.809 / 0.067 | 32000032 / 150392 |
| id-registry | repeated 2000 | 49.966 / 0.122 | 146604032 / 318392 |
| snapshot-benchmark | 0 / dictionary / 0 | 0.283 / 0.275 | 448000 / 448000 |
| snapshot-benchmark | 8 / dictionary / 0 | 2.209 / 2.047 | 2768000 / 1664000 |
| snapshot-benchmark | 32 / dictionary / 0 | 8.066 / 7.675 | 4944000 / 3120000 |
| snapshot-benchmark | 200 / dictionary / 0 | 4.032 / 3.498 | 11352000 / 3608000 |
| snapshot-benchmark | 1000 / dictionary / 0 | 4.133 / 3.487 | 10260800 / 3140800 |
| snapshot-benchmark | 5000 / dictionary / 0 | 6.307 / 4.973 | 9036320 / 3280320 |
| snapshot-benchmark | 200 / stream / 0 | 5.141 / 6.103 | 11384000 / 11384000 |
| snapshot-benchmark | 200 / dictionary / 8 | 0.373 / 0.362 | 261760 / 194400 |
| snapshot-benchmark | 200 / dictionary / 200 | 5.468 / 5.483 | 1356160 / 1356160 |
| http-benchmark | 128 | 23.158 / 21.399 | 12000000 / 11240000 |
| http-benchmark | 512 | 7.972 / 7.797 | 26060832 / 23967216 |
| http-benchmark | 4096 | 6.366 / 6.245 | 22529984 / 20519424 |
| http-benchmark | 65536 | 7.949 / 7.626 | 21670392 / 19704048 |
| value-frames | 50/0 | 4.967 / 4.906 | 272000 / 272000 |
| value-frames | 50/1 | 7.573 / 7.005 | 2256000 / 1968000 |
| value-frames | 50/5 | 6.195 / 8.482 | 4912000 / 4080000 |
| value-frames | 50/50 | 8.041 / 7.740 | 33872000 / 31200000 |
| value-frames | 200/0 | 1.641 / 1.635 | 68000 / 68000 |
| value-frames | 200/1 | 1.754 / 1.739 | 536000 / 464000 |
| value-frames | 200/20 | 2.369 / 2.321 | 3936000 / 3368000 |
| value-frames | 200/200 | 7.808 / 7.503 | 34780000 / 32696000 |
| value-frames | 1000/0 | 1.773 / 1.772 | 13600 / 13600 |
| value-frames | 1000/1 | 1.808 / 1.795 | 107200 / 92800 |
| value-frames | 1000/100 | 2.435 / 2.407 | 3401600 / 3171200 |
| value-frames | 1000/1000 | 7.513 / 7.541 | 31901600 / 31836800 |

Snapshot inputs show size, source shape and failed reads. Frames show rows and changed values. HTTP shows header bytes. After the 15-pair runs showed a slower 200-entry stream and a slower five-change frame, repeated the snapshot, frame and HTTP commands with `-Samples 31`. Logs artifacts/stability-bench17-repeat-*.log. The stream returned 5.705 versus 5.255 ms with the same 11,384,000 bytes. The five-change frame returned 2.592 versus 2.459 ms and 4,800,000 versus 3,968,000 bytes. Their earlier timing differences did not repeat. The 128-byte HTTP case had a wide spread, with 3.682–32.318 ms and 3.533–35.839 ms. The 31-pair medians were 4.040 and 3.866 ms. Interpret the allocation measurements separately from the timing variance.

Chromium 149.0.7827.55 measured 150 transitions after eight warm-ups per page in original, candidate, candidate, original order. Every refresh preserved the expected focused control, accessible name, role, total rows and read count. Every fifth transition used a full replacement. The rate of four is a simulated renderer slowdown. Results below are per-page p95 in milliseconds, with both pages shown for each revision.

| Rows / rate | Accessible before | Accessible after | DOM before | DOM after |
| --- | ---: | ---: | ---: | ---: |
| 50 / 1 | 6.432 / 6.689 | 5.552 / 6.154 | 1.900 / 1.800 | 1.800 / 2.000 |
| 200 / 1 | 20.838 / 21.657 | 20.773 / 20.794 | 6.500 / 6.400 | 6.800 / 6.600 |
| 50 / 4 | 36.306 / 32.412 | 32.049 / 31.980 | 13.600 / 10.300 | 10.900 / 10.600 |
| 200 / 4 | 94.364 / 92.560 | 97.363 / 96.520 | 34.500 / 33.300 | 39.000 / 36.000 |

Repeated three profiles with reversed revision arguments and the same warm-ups. Logs artifacts/stability-bench17-reversed*.log.

| Rows / rate | Accessible before | Accessible after | DOM before | DOM after |
| --- | ---: | ---: | ---: | ---: |
| 200 / 4 | 96.403 / 95.124 | 94.955 / 93.769 | 36.400 / 34.200 | 35.400 / 36.500 |
| 200 / 1 | 19.727 / 20.333 | 19.357 / 20.701 | 7.000 / 6.800 | 6.400 / 6.600 |
| 50 / 4 | 33.083 / 30.960 | 32.003 / 32.786 | 10.000 / 10.400 | 11.000 / 10.400 |

The 4,200 measured transitions all passed. The 200-row throttled accessible p95 was higher in the first comparison and lower in the reverse comparison. The ordering effect and overlap preclude a stable improvement or regression claim. The retained heap and listener counts are in the page logs. The test uses synthetic controls and Chromium accessibility data. Native rendering and speech onset remain open.

## Final short randomized checks before the long run — e2fbd78

All four commands passed sequentially against the current client. Logs artifacts/stability-sweep17-*.log. The disposable inbox probe has SHA256 8F893074BA5187FBB69DBCB275F2C0F15356378E6A189DC5A0FCFCAA3F55C012.

- `node artifacts/stability-inbox-soak.cjs 4641 10000` covered 10,000 advances across eight modes, 23748 reads and 11226 commands. The command total includes 1226 message closes. Every expected message identity matched, including the explicit focus moves, recycled controls and delayed updates. Controlled p95 1.60 ms.
- `node tests/stability/journey-browser.cjs 4642 10000` covered 10,000 steps and all 25 ordered pairs of screen families. 6986/6986 actions, 22976 reads, 1982 writes, 499 closes, 8905 speech events and 987 injected failures. Median 1.10 ms, p95 2.60 ms, elapsed 20.478 s.
- `node tests/stability/form-browser.cjs 4643 10000` checked 10,000 form transitions and all 64 ordered mode pairs. 66012 checks and 2513/2513 actions on synthetic text, number and password fields. Elapsed 56.060 s.
- `node tests/stability/audio-graph.cjs 10000 4644` processed 140000 events over 5120000 frames. 10000 cycles, median 0.20 ms and p95 0.30 ms for the update. The final graph retained 18 nodes after 110,021 creations and 110,003 removals. This fixture measures the offline graph only.

## Randomized Calendar page boundaries — e2fbd78

The disposable probe `pwsh -NoProfile -File artifacts/stability-schedule-random.ps1` uses the same production table, result and reading methods as tests/stability/fixture-headings.ps1. Seed 4645 passed 4,000 pages across seasons of 1–250 fixtures. The HTML and reading view preserved the expected heading sets in English and Portuguese. The HTML contained each of 153,627 expected opponent indices exactly once. The inputs included 54,648 upcoming rows with blank kick-off times and 1,334 pending results. A page with no settled status used the ordinary table and kept its row.

The first probe compared encoded HTML against literal Portuguese text. The second incorrectly required a pending section for a single unresolved row. The corrected probe decodes HTML and checks the ordinary-table fallback when every row is pending. Logs artifacts/stability-calRand{,2,3,4}.log. The passing probe has SHA256 6DB289AFE204098F1734E34699C574E19779D16FBD5C35DA908330F9439344B0. Live competition filters and native status settlement are still open.

## Player reports before the long run — e2fbd78

Six focused commands passed in sequence. Logs artifacts/stability-phase17-0.log through stability-phase17-5.log in this order.

- `node tests/stability/continue-inbox.cjs` — 24 message focus and timing cases.
- `pwsh -NoProfile -File tests/stability/substitution-outcomes.ps1` — 34 player and ordinary dropdown results.
- `pwsh -NoProfile -File tests/stability/move-readback.ps1` — 19 position and set-piece move results.
- `node tests/stability/fixture-headings.cjs` — 14 schedules, six axe scans and one page change.
- `pwsh -NoProfile -File tests/stability/fixture-result.ps1` — 12 fixture selection outcomes.
- `pwsh -NoProfile -File tests/stability/ribbon-result.ps1` — 17 Continue outcomes.

The controlled outcomes include accepted callbacks followed by exceptions, refusals, unconfirmed effects, delayed replies and explicit navigation. Live qualification remains open for all three reports.

## Combined gate loading-navigation — 04ffa05

97 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Six new loading navigation tests, 47 focused cases and 16 independent loading sequences passed. The six-hour Chromium workload continued with the original frozen script. Timing in this interval includes the independent build and regression load. Staged tree 889d3ff7018069a3071609a50b0fbf1be398a610. Logs artifacts/stability-gateloading-navigation-*.log and stability-loading-navigation-build.log.

- seed=4660 frames=50000 valid=19904 rejected=30096 elapsedMs=411
- seed=4662 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4557 handles=275
- {"seed":4663,"count":2000,"totals":[248,240,245,261,272,254,223,257],"pauses":0,"idleMs":0,"reads":3755,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3088.3557}
- {"seed":4664,"count":10000,"totals":[1245,1246,1266,1224,1290,1208,1235,1286],"reads":13766,"updates":18798,"maxRetained":2}
- elapsedMs=5036 rounds=208 executed=1312 expected=1312 expired=184 rejected=168 thrown=19 peak=8 pending=0 p95ms=37.482 handles=271 privateBytes=10682368 cpuMs=250 gc2=0
- {"seed":4666,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## REPORT-001 — Provisional message identity, pending integration

The client at 8188e25 can treat a previously visible row as newly arrived when its native identifier finishes binding after Continue. HtmlRenderer emits the provisional marker for a missing MessageId. NativeMessageIdentity.Read may return null during binding. The controlled probe removed the first row's identifier before pressing Continue and restored it on the next response. With the same three messages, the cursor moved from 33 to 11. When a second response then introduced 44, the old first row had already consumed the handoff.

The 25-case probe `node artifacts/stability-unbound-recycled.cjs` recorded 12 mismatched expectations in artifacts/stability-unbound-final-baseline.log. Its exit status alone reports completion of the probe. The isolated first variant retained the old id but missed three recycled-origin cases. The revised in-memory candidate passed 25 of 25 in `node artifacts/stability-inbox-variant4.cjs`, log artifacts/stability-unbound-variant4.log. It accounts for unresolved prior rows, waits for enough distinct native identities to establish an arrival and still follows the original record when the first row remains ambiguous. The expanded 33-case regression passed with `node artifacts/stability-inbox-variant5.cjs`, log artifacts/stability-unbound-regression.log.

The proposed patch is in artifacts/stability-unbound-pending.txt, SHA256 939BB72099B3E1B00C8F336061209389A14136A42213D6F82BA8E09B3B5F9489. It is pending the frozen client run, a separate local branch, targeted red and green comparisons, a complete regression and Release build. No change to the measured client. Actual message visibility and NVDA qualification remain open.

## Combined gate step-readback — 9ed1554

97 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 56 adjustment checks passed. The frozen browser continued during this independent build and regression. Staged tree 27c03667ed87a0bf00e0682d155ce9a661506066. Logs artifacts/stability-gatestep-readback-*.log and stability-step-readback-build.log.

- seed=4671 frames=50000 valid=19742 rejected=30258 elapsedMs=401
- seed=4673 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4552 handles=275
- {"seed":4674,"count":2000,"totals":[248,212,241,262,260,255,231,291],"pauses":0,"idleMs":0,"reads":3759,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3042.8962}
- {"seed":4675,"count":10000,"totals":[1231,1241,1257,1278,1223,1258,1258,1254],"reads":13745,"updates":18785,"maxRetained":2}
- elapsedMs=5012 rounds=213 executed=1360 expected=1360 expired=128 rejected=216 thrown=23 peak=8 pending=0 p95ms=33.518 handles=268 privateBytes=10620928 cpuMs=391 gc2=0
- {"seed":4677,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Combined gate move-observation — 0458915

97 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 31 pitch and set-piece cases passed. The browser soak continued against the unchanged frozen JavaScript. Staged tree d8a7d49d310dc3f0ac681c2533b3969cbc75fd03. Logs artifacts/stability-gatemove-observation-*.log and stability-move-observation-build.log.

- seed=4682 frames=50000 valid=20107 rejected=29893 elapsedMs=390
- seed=4684 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4538 handles=275
- {"seed":4685,"count":2000,"totals":[230,239,242,279,217,271,252,270],"pauses":0,"idleMs":0,"reads":3758,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3060.0643}
- {"seed":4686,"count":10000,"totals":[1246,1315,1181,1260,1208,1282,1281,1227],"reads":13776,"updates":18669,"maxRetained":2}
- elapsedMs=5019 rounds=214 executed=1376 expected=1376 expired=208 rejected=128 thrown=18 peak=8 pending=0 p95ms=35.436 handles=275 privateBytes=10977280 cpuMs=391 gc2=0
- {"seed":4688,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## REPORT-002 — Player menu recovery after a lost reply, pending integration

The controlled player session at 8188e25 kept the uncertain owner across a new menu with the same id. A lost replacement reply followed by a card collapse also skipped the authoritative body read. The inline leaf and a second submenu could still send commands to the uncertain session. A detached response remains distinct from a confirmed native substitution.

The probe `node artifacts/stability-player-loss.cjs` reproduced four failures in seven scenarios. The isolated variant `node artifacts/stability-player-loss-candidate.cjs` passed all seven. The expanded player suite in artifacts/stability-player-loss-full.cjs failed three of 89 cases against the original client. `node artifacts/stability-player-loss-full-green.cjs` passed all 89 by applying the candidate in memory. Logs artifacts/stability-player-loss-final-red.log and stability-player-loss-final-green.log. The original 85 cases remain part of the expanded test.

The proposed patch is in artifacts/stability-player-loss-pending.txt, SHA256 6C5D2C7FD053E3DF6354E07974E9B0A810568018FF05ED9374838002B9528198. It routes an uncertain card closure through the existing dropdown recovery, blocks leaf and submenu requests on that uncertain session and releases its marker after a new session is adopted or the visit ends. Integrate and run the complete gate after the frozen workload. A separate post-response probe established that a new explicit playback or activation request can still be sent while an uncertain menu remains open. The pending command path already blocks queued follow-ups. Review the separate explicit gesture and its recovery boundary before deciding whether to change that behavior.

## Combined gate many-identity — 3b4377a

97 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 26 native selection and 17 selector/chart cases passed. The frozen browser continued on e2fbd78. Staged tree 329cf948cefd72855fd3e84bcd8cfd6a77afe461. Logs artifacts/stability-gatemany-identity-*.log and stability-many-identity-build.log.

- seed=4693 frames=50000 valid=20033 rejected=29967 elapsedMs=381
- seed=4695 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4569 handles=275
- {"seed":4696,"count":2000,"totals":[253,256,230,274,254,232,239,262],"pauses":0,"idleMs":0,"reads":3770,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":2982.2188}
- {"seed":4697,"count":10000,"totals":[1222,1281,1254,1312,1220,1233,1273,1205],"reads":13772,"updates":18705,"maxRetained":2}
- elapsedMs=5013 rounds=214 executed=1344 expected=1344 expired=176 rejected=192 thrown=24 peak=8 pending=0 p95ms=34.627 handles=266 privateBytes=10895360 cpuMs=250 gc2=0
- {"seed":4699,"count":1000,"events":14000,"frames":512000,"p50ms":0.30000001192092896,"p95ms":0.5}

## Retention control during the long workload — 8188e25

An independent Chromium session used `node --expose-gc artifacts/stability-gc-control.cjs 4704 6000 diagnose` on the same 50-row workload with a fixed set of screen tokens. The diagnostic driver ran without pacing and requested collection from the test runner and the renderer after every 1,000 transitions. Its SHA256 is 29EB92FE10E67392867AAA118C0368FBF1EF2B62FE199050FC239A5D9D68C77D. The six-hour workload ran concurrently and retained its original sampling behavior.

All 6000 transitions passed in 11.930 s, with 750 expected and observed actions, 802 injected failures, 11266 reads and zero queued at every sample. After collection the runner used 51586912–51722400 heap bytes and 215174–215179 buffer bytes. The renderer used 2124824–2238928 heap bytes with 278–333 DOM nodes and 50–50 listeners. Positions held at 14 and history at 33. The runner retained a latency sample for each transition. Log artifacts/stability-gc-control.log.

The comparison separates normal allocation between collections from retained objects in this control. The paced run uses natural collection. Its memory measurements include test runner overhead. Do not infer a native leak or force collection in the game.

## Combined gate possession-boundary — 2753f06

97 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 24 possession and replay checks passed. The seeded sequence retained the current holder across 20,000 late observations. Staged tree 465becd6300b8feb898dcecab98fcdb5cffdc8bc. Logs artifacts/stability-gatepossession-boundary-*.log and stability-possession-boundary-build.log.

- seed=4711 frames=50000 valid=19900 rejected=30100 elapsedMs=443
- seed=4713 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4685 handles=275
- {"seed":4714,"count":2000,"totals":[273,236,241,233,257,272,241,247],"pauses":0,"idleMs":0,"reads":3759,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3100.2598000000003}
- {"seed":4715,"count":10000,"totals":[1232,1285,1255,1167,1274,1253,1246,1288],"reads":13772,"updates":18774,"maxRetained":2}
- elapsedMs=5023 rounds=208 executed=1336 expected=1336 expired=144 rejected=184 thrown=24 peak=8 pending=0 p95ms=34.001 handles=263 privateBytes=10514432 cpuMs=172 gc2=0
- {"seed":4717,"count":1000,"events":14000,"frames":512000,"p50ms":0.30000001192092896,"p95ms":0.5}

## Combined gate match-lifecycle — 4def78a

97 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 34 possession and replay checks include four match exit or replacement sequences. The browser client and its measured harness remained frozen. Staged tree 25c3014923d798596600feceb32011e48e4b64e0. Logs artifacts/stability-gatematch-lifecycle-*.log and stability-match-lifecycle-build.log.

- seed=4722 frames=50000 valid=20089 rejected=29911 elapsedMs=404
- seed=4724 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4570 handles=275
- {"seed":4725,"count":2000,"totals":[263,247,245,271,247,253,251,223],"pauses":0,"idleMs":0,"reads":3755,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3010.7367000000004}
- {"seed":4726,"count":10000,"totals":[1207,1220,1326,1217,1290,1226,1253,1261],"reads":13802,"updates":18837,"maxRetained":2}
- elapsedMs=5038 rounds=215 executed=1344 expected=1344 expired=192 rejected=184 thrown=13 peak=8 pending=0 p95ms=35.900 handles=269 privateBytes=10678272 cpuMs=312 gc2=0
- {"seed":4728,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate live-recovery — 25a7b15

97 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The seven live source cases and the 3,200 per-reader observations passed. The original browser client stayed frozen. Staged tree b0f345769a383ed8d3250c7aa3a33a3fb6b7d80b. Logs artifacts/stability-gatelive-recovery-*.log and stability-live-recovery-build.log.

- seed=4733 frames=50000 valid=19947 rejected=30053 elapsedMs=402
- seed=4735 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4568 handles=275
- {"seed":4736,"count":2000,"totals":[243,249,254,224,245,254,267,264],"pauses":0,"idleMs":0,"reads":3746,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3022.5339}
- {"seed":4737,"count":10000,"totals":[1273,1241,1268,1259,1207,1232,1268,1252],"reads":13749,"updates":18741,"maxRetained":2}
- elapsedMs=5038 rounds=222 executed=1376 expected=1376 expired=168 rejected=232 thrown=16 peak=8 pending=0 p95ms=33.972 handles=268 privateBytes=10674176 cpuMs=219 gc2=0
- {"seed":4739,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate text-readback — efc8390

97 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 40 field and search condition scenarios passed, including changed protection, disposal and persistent failures. Staged tree 77365d0d7e182189a205ca3009a380ced54f4938. Logs artifacts/stability-gatetext-readback-*.log and stability-text-readback-build.log.

- seed=4744 frames=50000 valid=19908 rejected=30092 elapsedMs=378
- seed=4746 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4566 handles=275
- {"seed":4747,"count":2000,"totals":[241,267,240,246,259,256,239,252],"pauses":0,"idleMs":0,"reads":3760,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3101.8596}
- {"seed":4748,"count":10000,"totals":[1257,1247,1251,1225,1229,1322,1229,1240],"reads":13693,"updates":18739,"maxRetained":2}
- elapsedMs=5020 rounds=207 executed=1280 expected=1280 expired=184 rejected=192 thrown=14 peak=8 pending=0 p95ms=39.031 handles=264 privateBytes=10539008 cpuMs=375 gc2=0
- {"seed":4750,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate many-readback — 554f4ce

97 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 34 table selection scenarios passed. A transient exception after the native action triggered an observation only, and no action was repeated. Staged tree d7a2d716ada65e6ca593200ce60fda30bed8f9ed. Logs artifacts/stability-gatemany-readback-*.log and stability-many-readback-build.log.

- seed=4717 frames=50000 valid=20053 rejected=29947 elapsedMs=396
- seed=4719 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4585 handles=275
- {"seed":4720,"count":2000,"totals":[249,231,240,254,253,234,283,256],"pauses":0,"idleMs":0,"reads":3760,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":2997.1800000000003}
- {"seed":4721,"count":10000,"totals":[1275,1255,1224,1280,1268,1227,1239,1232],"reads":13752,"updates":18705,"maxRetained":2}
- elapsedMs=5018 rounds=201 executed=1352 expected=1352 expired=144 rejected=112 thrown=20 peak=8 pending=0 p95ms=36.516 handles=265 privateBytes=10465280 cpuMs=281 gc2=0
- {"seed":4723,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Combined gate page-selection-2 — ca2306f

97 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 26 bulk selection cases and the page-context browser checks passed. The user sees the count for a complete current page. A stale, incomplete or resized page cannot dispatch an unintended selection. Staged tree d5af9a6a57cfb46b511820fe9731cb4c5108f2f3. Logs artifacts/stability-gatepage-selection-2-*.log and stability-page-selection-2-build.log.

- seed=4721 frames=50000 valid=19932 rejected=30068 elapsedMs=458
- seed=4723 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4613 handles=275
- {"seed":4724,"count":2000,"totals":[259,247,265,271,221,267,229,241],"pauses":0,"idleMs":0,"reads":3735,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":2980.2965000000004}
- {"seed":4725,"count":10000,"totals":[1274,1245,1218,1298,1236,1307,1209,1213],"reads":13660,"updates":18697,"maxRetained":2}
- elapsedMs=5017 rounds=211 executed=1320 expected=1320 expired=232 rejected=136 thrown=23 peak=8 pending=0 p95ms=36.027 handles=264 privateBytes=10465280 cpuMs=344 gc2=0
- {"seed":4727,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Combined gate native-checkbox-2 — 308e8be

98 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 76 checkbox, toggle and category scenarios passed. The model verifies the new state of the same owner after one action. Staged tree adc466227e1456124cdb723383ede6941c984f3d. Logs artifacts/stability-gatenative-checkbox-2-*.log and stability-native-checkbox-2-build.log.

- seed=4733 frames=50000 valid=19947 rejected=30053 elapsedMs=416
- seed=4735 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4593 handles=275
- {"seed":4736,"count":2000,"totals":[243,249,254,224,245,254,267,264],"pauses":0,"idleMs":0,"reads":3746,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3014.1711999999998}
- {"seed":4737,"count":10000,"totals":[1273,1241,1268,1259,1207,1232,1268,1252],"reads":13749,"updates":18741,"maxRetained":2}
- elapsedMs=5014 rounds=208 executed=1272 expected=1272 expired=160 rejected=232 thrown=15 peak=8 pending=0 p95ms=37.151 handles=270 privateBytes=11206656 cpuMs=203 gc2=0
- {"seed":4739,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Combined gate rule-toggle — 35f70c3

98 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 108 checkbox, switch, category and condition checks passed, including the two search controls and a replacement binding with the same caption. Staged tree a1294b5aacfcd897ed9a85c6e67efffd735b5b9a. Logs artifacts/stability-gaterule-toggle-*.log and stability-rule-toggle-build.log.

- seed=4741 frames=50000 valid=19903 rejected=30097 elapsedMs=434
- seed=4743 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4578 handles=275
- {"seed":4744,"count":2000,"totals":[291,270,243,249,239,238,214,256],"pauses":0,"idleMs":0,"reads":3757,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3071.7055}
- {"seed":4745,"count":10000,"totals":[1227,1253,1284,1206,1253,1297,1239,1241],"reads":13737,"updates":18764,"maxRetained":2}
- elapsedMs=5031 rounds=214 executed=1320 expected=1320 expired=200 rejected=192 thrown=19 peak=8 pending=0 p95ms=34.934 handles=266 privateBytes=10805248 cpuMs=156 gc2=0
- {"seed":4747,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate row-binding — aa1358c

98 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 29 selector and chart cases and 34 selection model cases passed. The native row, table and screen must remain current for a confirmation. Staged tree 594d94432cce886fab7cb32385e458267a086c1e. Logs artifacts/stability-gaterow-binding-*.log and stability-row-binding-build.log.

- seed=4753 frames=50000 valid=19920 rejected=30080 elapsedMs=413
- seed=4755 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4552 handles=275
- {"seed":4756,"count":2000,"totals":[260,244,249,262,251,239,239,256],"pauses":0,"idleMs":0,"reads":3751,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3047.9592000000002}
- {"seed":4757,"count":10000,"totals":[1288,1279,1215,1345,1218,1213,1216,1226],"reads":13656,"updates":18662,"maxRetained":2}
- elapsedMs=5021 rounds=219 executed=1304 expected=1304 expired=192 rejected=256 thrown=17 peak=8 pending=0 p95ms=34.897 handles=264 privateBytes=10825728 cpuMs=484 gc2=0
- {"seed":4759,"count":1000,"events":14000,"frames":512000,"p50ms":0.30000001192092896,"p95ms":0.5}

## REPORT-002 — Substitution followed by Alt+P, pending integration

A confirmed replacement can return the right speech but leave the previous player displayed. The queued playback request inherits the next refresh from the selection. Its spoken result, such as “resuming”, does not trigger that refresh. A refusal prevents the playback request and can leave the table stale as well.

The controlled probe at client 8188e25 failed six of eight cases in artifacts/stability-playback-refresh-before.log. The eight cases passed with the candidate in stability-playback-refresh-candidate.log. The keyboard fixture sent Alt+P while the player selection was still pending. Three of five cases lacked the authoritative read. The empty navigation and lost playback reply already recovered. A missing DOM matches method was corrected in the test model. See stability-playback-key-red2.log and stability-playback-key-green2.log.

The isolated change waits for playback before reading the body after a spoken result. A refusal that closed the dropdown triggers one read and no playback. A changed visit prevents a stale refresh. The combined menu recovery and queued playback suite passed all 102 cases in memory, up from 90 on the frozen client. See artifacts/stability-playback-suite-before.log and stability-playback-suite-after.log. The pending change is artifacts/stability-playback-pending.txt, SHA256 D8004D021C4B9F0E85C900B894A6A1CFA0DBFD74C3D25809905DCB74CCE80DCC. Apply it after the pending player recovery patch and repeat the full gate after the long run. The live player and manual NVDA checks remain open.

## Two-hour checkpoint of the six-hour workload — seed 4651

At 7203833.1 ms, the client had completed 15040 transitions, 1876/1876 activations, 1855 injected failures, 28173 reads and 940 deliberate pauses. The queue was empty. The interval p95 was 2.90 ms. The full run remained active on client 8188e25 and harness 138c036.

Across 236 samples, the first and most recent 20-sample windows after the first five minutes averaged 102.59 to 107.99 MiB of runner RSS and 234.06 to 243.82 MiB of browser working set. The average JS heap moved from 2.49 to 2.69 MiB. The first and most recent means were both 247 runner handles and 1,674 browser handles. Mean DOM nodes moved from 3432.85 to 3429.2, with 59.5 listeners in both windows. The runner buffer sample fell to 348,049 bytes after the second hour. Continue observing browser private memory and renderer allocations. The rolling windows include independent builds and tests and are descriptive.

## REPORT-003 — Archive cross-check and section transitions

Read-only evidence from the earlier Steam qualification in artifacts/fixture-schedule-headings confirms the English headings and seven played plus 38 upcoming rows, seven functional groups and five clean axe results. Two later Portuguese accessibility snapshots each contain eight played and 37 upcoming rows. Each heading directly precedes a table with the same accessible name. Every row has one radio and both tables have eight column headers. The check used `node artifacts/stability-schedule-archive.cjs`. See artifacts/stability-schedule-archive.log. The older unsplit HTML snapshots predate the section renderer and cannot establish the current behavior.

The separate controlled run `node artifacts/stability-calendar-transitions.cjs` applied 12 changes using the current section and pager renderers and synthetic radios with stable identities. The ten retained rows kept their focus and checked state through pending, resolved and filtered views. When the focused row vanished from a filtered or empty view the browser focus ended on the body. This was a neutral refresh without a filter-button action. Verify real filter activation and NVDA browse position separately. No calendar command was sent to a game. See artifacts/stability-calendar-transitions.log.

## REPORT-003 — Focus when a Calendar row disappears, pending integration

The controlled calendar refresh retained the exact fixture whenever the record was still present, including a changed ordinal after filtering. Four of 18 transitions left focus on the document body when the focused fixture disappeared. The model uses stable record keys. Its first version reused ordinal ids across two different schedules and was corrected before the 18-case run.

The proposed change marks each section with the id of the shared schedule table. The same-screen refresh can then restore focus to the schedule without selecting a different fixture. The test includes a user who moved to the tab before the reply and a replacement table without a schedule owner. The marker and focus change passed all 18 cases, the 14 heading cases, six axe scans, the page turn and eight additional focus cases in memory. See artifacts/stability-calendar-focus2-before.log, stability-calendar-focus-rendered.log and stability-calendar-full-candidate.log. The pending patch is artifacts/stability-calendar-focus-pending.txt, SHA256 4165F590AEB02A894008D2BDE1B4A5502FF34B5BA72B9F8342A1B87BA4B7FD04. This is a controlled focus defect. The cause of the original H report remains open.

## Combined isolated client before integration

The four proposed changes passed together with the frozen client and the separate schedule renderer model. The script in artifacts/stability-combined-client.cjs injects the candidate only into the process running the test. Its SHA256 for the client is 9776f415c892d0f801fb11dbba560471d19f5afdd96e5142c6ecfdb5925ec3c3. The playback, message and calendar suites passed 102, 33 and 14 heading plus eight focus cases respectively. The navigation run with seed 4762 completed 10,000 transitions and 18,761 reads. The mixed run with seed 4763 completed 10,000 transitions, all 25 ordered pairs, 7,020 of 7,020 actions, 1,908 writes, 501 closes, 22,905 reads and 1,013 injected faults. See artifacts/stability-combined-*.log. These checks are independent of the running six-hour workload. The final committed candidate still needs its own full gate.

## Combined gate popup-action-owner — 4c68e43

98 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The popup ownership and edit checks passed, including 10,000 overlapping requests, 40 protected and ordinary edits and 108 toggle cases. Staged tree f5b9f403c252d40ecd1143b90b7046aaca9b5c4b. Logs artifacts/stability-gatepopup-action-owner-*.log and stability-popup-action-owner-build.log.

- seed=4773 frames=50000 valid=19948 rejected=30052 elapsedMs=408
- seed=4775 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4562 handles=275
- {"seed":4776,"count":2000,"totals":[256,250,249,238,257,247,258,245],"pauses":0,"idleMs":0,"reads":3751,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3057.7882999999997}
- {"seed":4777,"count":10000,"totals":[1244,1303,1197,1302,1287,1199,1216,1252],"reads":13725,"updates":18708,"maxRetained":2}
- elapsedMs=5018 rounds=197 executed=1352 expected=1352 expired=88 rejected=136 thrown=19 peak=8 pending=0 p95ms=33.569 handles=262 privateBytes=10809344 cpuMs=312 gc2=0
- {"seed":4779,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate numeric-recovery — b85ed10

98 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 51 numeric results passed. The number, slider and timeline readbacks recovered after one interrupted observation without replaying a write. Staged tree 05f6886a10426a6213f39c893f477df5bca6a713. Logs artifacts/stability-gatenumeric-recovery-*.log and stability-numeric-recovery-build.log.

- seed=4783 frames=50000 valid=20131 rejected=29869 elapsedMs=417
- seed=4785 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4567 handles=275
- {"seed":4786,"count":2000,"totals":[248,251,259,228,242,249,261,262],"pauses":0,"idleMs":0,"reads":3741,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":2998.5432}
- {"seed":4787,"count":10000,"totals":[1193,1285,1280,1287,1243,1224,1303,1185],"reads":13855,"updates":18710,"maxRetained":2}
- elapsedMs=5022 rounds=209 executed=1328 expected=1328 expired=120 rejected=224 thrown=16 peak=8 pending=0 p95ms=37.323 handles=270 privateBytes=10801152 cpuMs=297 gc2=0
- {"seed":4789,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Combined gate playback-outcome — 3b766b3

99 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. All 36 playback cases passed. An interrupted toggle with a verified sprite transition retained the correct direction. Unavailable controls received no clicks. Staged tree 18b0f279c2af1589d80c6d7a68b697790acc4314. Logs artifacts/stability-gateplayback-outcome-*.log and stability-playback-outcome-build.log.

- seed=4791 frames=50000 valid=20075 rejected=29925 elapsedMs=401
- seed=4793 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4573 handles=275
- {"seed":4794,"count":2000,"totals":[247,232,268,239,258,261,225,270],"pauses":0,"idleMs":0,"reads":3732,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3062.3597}
- {"seed":4795,"count":10000,"totals":[1262,1226,1247,1264,1247,1262,1234,1258],"reads":13721,"updates":18773,"maxRetained":2}
- elapsedMs=5024 rounds=206 executed=1360 expected=1360 expired=160 rejected=128 thrown=19 peak=8 pending=0 p95ms=33.869 handles=264 privateBytes=10928128 cpuMs=375 gc2=0
- {"seed":4797,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Rebuilt local package — 789bb14828efa2022204f9b48e111c2c1d775084

`pwsh -NoProfile -File artifacts/stability-package.ps1` verified the local 32-file payload, production profile, absence of developer tools and debug symbols, and native reference checks on Steam 27314995 with 471 types and 5,341 members. Manifest SHA256 D935C7D8DC27B6B3BB7C99FF25A0CF3C5864982729E983050F05F6936123CBAE. Logs artifacts/stability-package-playback.log and stability-roundtrip-playback.log.

`pwsh -NoProfile -File artifacts/stability-roundtrip-playback.ps1` used those exact 32 files in a disposable 37-file archive with a synthetic loader. Clean install and upgrade from a synthetic 0.9.0 both passed with 36 receipt files, exact payload bytes, simulated damage, repair and removal. The original configuration, synthetic save and unrelated mod survived. The game installation was read only for the compatibility check. No game launch, deployment or remote release occurred.

## Combined gate popup-open-owner — b0e1cb2

99 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 17 card and dropdown checks, search-session and date-owner models passed. The eight stale popup openings were prevented. Staged tree f1519e30d49407781a85dd49014de8cca52ea043. Logs artifacts/stability-gatepopup-open-owner-*.log and stability-popup-open-owner-build.log.

- seed=4805 frames=50000 valid=20052 rejected=29948 elapsedMs=390
- seed=4807 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4536 handles=275
- {"seed":4808,"count":2000,"totals":[254,249,242,257,242,263,236,257],"pauses":0,"idleMs":0,"reads":3758,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3024.0031}
- {"seed":4809,"count":10000,"totals":[1224,1249,1256,1301,1231,1260,1221,1258],"reads":13679,"updates":18788,"maxRetained":2}
- elapsedMs=5034 rounds=214 executed=1408 expected=1408 expired=176 rejected=128 thrown=15 peak=8 pending=0 p95ms=33.505 handles=270 privateBytes=11182080 cpuMs=391 gc2=0
- {"seed":4811,"count":1000,"events":14000,"frames":512000,"p50ms":0.30000001192092896,"p95ms":0.5}

## Combined gate continue-popup — 58b5c71

99 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 29 ribbon scenarios passed. The shortcut suppressed duplicate processing and stale controls with and without a supplied context. Staged tree 12e3f528a2266594700681e1c721fd59e91015fb. Logs artifacts/stability-gatecontinue-popup-*.log and stability-continue-popup-build.log.

- seed=4813 frames=50000 valid=19880 rejected=30120 elapsedMs=385
- seed=4815 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4553 handles=278
- {"seed":4816,"count":2000,"totals":[242,238,237,268,245,254,244,272],"pauses":0,"idleMs":0,"reads":3763,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3025.6782}
- {"seed":4817,"count":10000,"totals":[1228,1260,1253,1279,1248,1262,1244,1226],"reads":13742,"updates":18741,"maxRetained":2}
- elapsedMs=5022 rounds=213 executed=1360 expected=1360 expired=192 rejected=152 thrown=16 peak=8 pending=0 p95ms=38.005 handles=271 privateBytes=10563584 cpuMs=172 gc2=0
- {"seed":4819,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## REPORT-001 — Continue and a popup left open after a refused or lost reply

A controlled open menu received Alt+Enter while its owner was current. The success path issued one body read. A refusal, a callback interruption, a changed ribbon and a lost response each left the client with the old menu and zero body reads. The candidate uses the original session's close path and then reads the current body once. The native action is never replayed. An intervening menu generation is protected.

The controlled browser runs in artifacts/stability-continue-refusal-before.log, stability-continue-dropdown-final-candidate.log and stability-continue-search-proposed.log covered the ordinary menu and searchable list. The candidate also passed the existing dropdown suite. One temporary launcher reused a test filename and was replaced with a distinct test and launcher. The proposed patch is artifacts/stability-continue-refusal-pending.txt, SHA256 475D78A6D46C65E5A1E7154AD8625A9813B53F3520150215FBD3323510DCB685. Confirm actual popup behavior, refusal speech and reader focus in an isolated native session.

The five pending changes passed together in memory. The resulting client SHA256 is ba53b7901b9aed3b70207ac540f98b96bdb38b1773a7e32d5535f0f0e3ac13c2. The new run covered the 102 player cases, 33 Continue cases, Calendar headings and transitions, dropdown, searchable popup and full Companion checks. The mixed workload at seed 4823 completed 10,000 transitions, 25 ordered pairs, 7,039 of 7,039 actions, 1,980 writes, 504 closes, 22,972 reads and 974 injected faults in 17.233 s. See artifacts/stability-five-0.log through stability-five-6.log. The six-hour worker retains its original client.

## Five pending patches — application rehearsal

All five edits were applied in order to copies of the six affected source and test files under artifacts/stability-proposed-five. The first text patches for the player and Calendar changes ended on partial lines. The full-line versions are artifacts/stability-player-loss-apply.txt, SHA256 B36E55EA9923E51F04F7B12B8DA2458208B2A246E7B897020962FD287AB1505F, and artifacts/stability-calendar-focus-apply.txt, SHA256 C29EB869E54221449C83B3D3EC67E47414F871AD888C7DCC839D6675211CDE50. Use these two apply files instead of their earlier pending files.

The resulting client matches the five-change browser run at SHA256 ba53b7901b9aed3b70207ac540f98b96bdb38b1773a7e32d5535f0f0e3ac13c2. The renderer matches the tested model after normalizing line endings. All four test scripts match the isolated suites. The working branch and frozen browser inputs remained untouched by this rehearsal.

## Three-hour checkpoint of the six-hour workload — seed 4651

By 10851.835 s, all 2774 expected activations had executed across 22656 transitions, 42445 reads and 2814 injected failures. All 354 samples had zero queued requests. The full run was still active. The conversation had reached 20 active hours.

The first and latest 20-sample windows after five minutes averaged 101.99 to 116.88 MiB of browser private memory, 234.06 to 249.33 MiB of browser working set, 102.59 to 109.15 MiB of runner RSS and 2.49 to 2.70 MiB of JS heap. DOM node means moved from 3432.85 to 3190.05. Listener means moved from 59.5 to 58.75. Mean handle counts stayed at 247 and 1,674. The runner buffer and renderer heap fluctuate between collections. The browser working set still rises, so use separate comparison runs to distinguish browser retention from data held by the application.

## Renderer memory experiment — 8188e25 and isolated candidates

The six-hour run stayed on its frozen client. Independent copies of the browser fixture isolated the renderer with seed 4831. In five 10,000-step tests, the mean browser private bytes over samples at steps 2500–4000 and 8500–10000 changed as follows.

| Isolated workload | Earlier mean | Later mean | Change |
| --- | ---: | ---: | ---: |
| Full client and periodic collection | 136873984 | 184367104 | 47493120 |
| Full client, final collection only | 180542464 | 225038336 | 44495872 |
| Table morph alone | 99141632 | 100491264 | 1349632 |
| Idle page | 89650176 | 90195968 | 545792 |
| Five pending changes | 141144064 | 189848576 | 48704512 |

The first client retained 50 listeners, with mean node counts of 333 and 319.25 and used JS heaps of 2179424 and 2244023 bytes after collection. A separate 4000-step process sample showed renderer private memory rising from 62554112 to 79302656 bytes between steps 1000 and 4000. The browser, network and GPU processes varied by about 20 KiB each. See artifacts/stability-iso-*.log and stability-iso-proc.log. These runs identify a renderer allocation trend. A retained application object or a leak in WebView2 would require separate evidence.

The component probes at seed 4831 isolated screen changes, focus, values, history, logging, callback registration and replacement. The same-screen case showed the strongest growth, and removing the 50-row table reduced it. A logging-off probe initially failed its expected diagnostic count. Its revised control counts intentional suppression separately. The focus-off variant failed its focus assertion and was excluded. See artifacts/stability-component-*.log, stability-compared-*.log and stability-variants-*.log.

A repeated assignment to the page language was isolated with a mutation observer and the browser's style counters. The probe at seed 4951 ran 4000 transitions in each of two fresh pages, discarding the first 1000 steps for private-memory deltas. The same-screen case made 5011 writes and triggered 5985 style recalculations. The proposed equality guard made one write and triggered 1466 recalculations. Renderer private growth fell from 78569472 to 26906624 bytes. The changing-screen case went from 24068096 to 19607552 bytes. Both variants had 7506 body reads, 333 nodes and 50 listeners after collection. The same-screen refresh-only control went from 19808256 to 782336 bytes of growth. Repeated assignments on an otherwise static page showed little growth. See artifacts/stability-languageSet-*.log and stability-language-growth.cjs.

The first test with the unmodified client recorded a write when the original language was already English. The isolated guard passed seven observations including a regional change, a missing header and a return to English. The full Companion fixture passed with all six pending patches loaded. The combined client SHA256 is ae7575069404af893c5cb06d8e45f100e915276f55841a2d598417078907d71a. The language patch is artifacts/stability-language-pending.txt, SHA256 8B991A016605A7425ADF9C59CD4A380084C43E8CA80A1BEE518EE067BF50B6F7. See artifacts/stability-language-baseline.log, stability-language-candidate.log and stability-language-full-six.log.

The same probe in artifacts/stability-language-size.cjs varied table size and the seed. Each pair started with a fresh browser. The difference in renderer private bytes spans the first 1000-step sample to the final sample. The p95 covers all transitions in each respective run. The only client difference was the language guard.

| Seed | Rows | Steps | Screen | Language writes | Style recalculations | Renderer growth in bytes | p95 in ms |
| --- | ---: | ---: | --- | ---: | ---: | ---: | ---: |
| 4987 | 20 | 4000 | Same | 5040 → 1 | 6141 → 1658 | 31129600 → 15437824 | 1.7 → 1.2 |
| 4987 | 20 | 4000 | Changing | 5040 → 1 | 1983 → 1658 | 19005440 → 8658944 | 1.2 → 1.1 |
| 4981 | 50 | 4000 | Same | 5059 → 1 | 6126 → 1601 | 76881920 → 26107904 | 2.6 → 2.0 |
| 4981 | 50 | 4000 | Changing | 5059 → 1 | 1981 → 1601 | 27095040 → 22179840 | 1.9 → 1.8 |
| 4993 | 100 | 3000 | Same | 3784 → 1 | 4587 → 1211 | 81424384 → 29847552 | 4.1 → 3.3 |
| 4993 | 100 | 3000 | Changing | 3784 → 1 | 1683 → 1211 | 25395200 → 21577728 | 3.4 → 3.4 |
| 4999 | 200 | 2000 | Same | 2489 → 1 | 2994 → 761 | 69943296 → 11886592 | 7.3 → 6.1 |
| 4999 | 200 | 2000 | Changing | 2489 → 1 | 1266 → 761 | 23392256 → 9678848 | 5.6 → 5.1 |

All pairs kept the same number of reads, activations, failures, final nodes and listeners. All queues drained. See artifacts/stability-lang20-*.log, stability-lang50-*.log, stability-lang100-*.log and stability-lang200-*.log. The latency samples are descriptive. The controlled result is the elimination of redundant language writes and fewer style recalculations. Hard replacement and long-term native memory behavior remain under investigation.

## Combined gate message-actions — 5f57ba1

100 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 21 message action cases covered suppressed stale activations, exact identity after callback exceptions, interrupted reads, retained history and unavailable rows. Staged tree bf318a244892399f497bcdd0571c8acfc31173d1. Logs artifacts/stability-gatemessage-actions-*.log and stability-message-actions-build.log.

- seed=5011 frames=50000 valid=20091 rejected=29909 elapsedMs=424
- seed=5013 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4557 handles=275
- {"seed":5014,"count":2000,"totals":[240,253,272,226,247,277,241,244],"pauses":0,"idleMs":0,"reads":3728,"p50ms":0.30000001192092896,"p95ms":0.6000000238418579,"elapsedMs":3010.6465}
- {"seed":5015,"count":10000,"totals":[1243,1235,1211,1239,1259,1269,1206,1338],"reads":13677,"updates":18863,"maxRetained":2}
- elapsedMs=5044 rounds=215 executed=1368 expected=1368 expired=160 rejected=192 thrown=27 peak=8 pending=0 p95ms=36.066 handles=261 privateBytes=11153408 cpuMs=266 gc2=0
- {"seed":5017,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Combined gate submenu-ownership — 6f28358

100 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 31 menu cases covered submenu teardown and adoption, active option labels, stale screens, presentation-only changes and the original controller. Staged tree af0fd998fe8e347b38d1f82f1d921b51c9721ebb. Logs artifacts/stability-gatesubmenu-ownership-*.log and stability-submenu-ownership-build.log.

- seed=5039 frames=50000 valid=20101 rejected=29899 elapsedMs=402
- seed=5041 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4576 handles=275
- {"seed":5042,"count":2000,"totals":[269,255,251,231,259,256,256,223],"pauses":0,"idleMs":0,"reads":3749,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3037.2138}
- {"seed":5043,"count":10000,"totals":[1247,1281,1256,1260,1240,1254,1236,1226],"reads":13718,"updates":18701,"maxRetained":2}
- elapsedMs=5048 rounds=199 executed=1288 expected=1288 expired=120 rejected=184 thrown=13 peak=8 pending=0 p95ms=38.423 handles=259 privateBytes=10694656 cpuMs=266 gc2=0
- {"seed":5045,"count":1000,"events":14000,"frames":512000,"p50ms":0.30000001192092896,"p95ms":0.5}

## Renderer controls with and without full body replacement

With seed 5003 and 3000 same-screen transitions, suppressing hard replacement in the diagnostic fixture reduced the guarded renderer growth from 16949248 to 1196032 bytes. The 348 full replacements in the regular profile still served legitimate refreshes. A raw innerHTML control without the client grew by 48111616 bytes. This is evidence of allocation during replacement, with no application object identified as the cause. The forced-replacement control retained 278 nodes and 50 listeners after collection. See artifacts/stability-hard-measure-*.log.

The 6000-step repeat at seed 5023 measured the same private-memory difference from step 1000 to 6000. Without hard replacement, the language guard changed growth from 82837504 to 2052096 bytes, with the same 10528 reads. With 757 full replacements, it changed growth from 114933760 to 38166528 bytes, with the same 11285 reads. Both profiles ended near 2.2 MB used JS heap. See artifacts/stability-long-control-*.log.

The isolated six-change client at seed 5029 completed 10000 transitions in both the changing-screen and the same-screen variants. Each made 18775 reads and one language write. Both retained 278 nodes and 50 listeners after collection. Private growth was 55005184 and 72376320 bytes over the last 9000 transitions. The browser still allocates during hard refreshes, which remain necessary for native reconciliation and focus recovery. The accelerated profile and the long paced workload have different cadences. See artifacts/stability-mixed-six-*.log.

## REPORT-001 — A read-only message becomes actionable after Continue

The native message renderer includes a row and its identifier even when the subject is plain text or a read-only span. The pending Continue logic counted only buttons. In the controlled case the first message was already present as text, then became a button on the next body. The reader moved from message 33 to 11 with no new arrival. The button path moved from Continue to 11. Five of nine cases had a wrong focus, including two intermediate failures before the next body. See artifacts/stability-readonly-red2.log.

The seventh isolated change inventories the rows of the actual message tables, including plain text, and continues to focus an actionable row only. The new cases retain the previous position when an old row becomes actionable, including an initially missing identity. They preserve an explicit user move and recognize a genuine arrival. All nine passed, alongside the original 33 Continue cases. See artifacts/stability-readonly-green.log and stability-readonly-final-0.log.

The combined client at SHA256 a51028b78e5b56cfae1b2280192f48093464cd9c506af69e430eabacba1df396 passed 10000 advances at seed 5053 across twelve modes, with 22607 reads, 10879 commands and a 1 ms p95 for the measured browser portion. A separate mixed workload at seed 5059 completed 10000 transitions and 25 ordered pairs, 6976 of 6976 actions, 23034 reads, 2042 writes, 497 closes and 1032 injected faults in 17.194 s. See artifacts/stability-readonly-final-1.log and stability-readonly-final-2.log. No native or manual screen-reader evidence was added.

The patch applied to the six-change copies in artifacts/stability-rehearsal-seven reproduced the tested client and fixture. The patch is artifacts/stability-readonly-pending.txt, SHA256 AAEB57CD21FA3D4DA9AF719FCAA0279C9EB4A93797BDC8D4257D7B042667EE41. Compare both files against artifacts/stability-proposed-seven after applying the earlier six patches. The frozen client remains in use for seed 4651.

## Expanded browser journey — seven isolated changes

Seed 5077 extended the five-screen journey with a player card, native substitution submenu, queued playback and uncertain reply recovery. A first pass stopped at step 55 when the test demanded one tap on consecutive Alt+P gestures. The actual match route handles both tap counts for playback. The corrected driver requires one playback request with a valid tap count and keeps the exact action count. The renewed 10000-step run passed all 36 ordered pairs and 8339 of 8339 actions. See artifacts/stability-expanded-smoke.log and stability-expanded-smoke2.log.

The next probe added a read-only message turning into a button, the pending Calendar renderer, a plain H key event and a removed fixture. Its first attempt used a heading-only fixture without radio controls. The updated version supplies the actual table markup from stability-schedule-render.ps1 and models the radio inputs. Seed 5081 passed 100 transitions after this change. Seed 5087 passed 10000 transitions, 36 ordered pairs, 8343 of 8343 actions, 23038 reads, 1656 writes, 421 modal closes, 3736 menu requests and 1699 injected faults in 19.936 s. See artifacts/stability-real-smoke.log, stability-real-smoke2.log and stability-real10000.log.

The one-hour run uses the same client and fixture. Command `node --require ./artifacts/stability-combined-seven.cjs artifacts/stability-journey-real.cjs 5099 100000 3600`. Started 2026-12-30T23:02:18.810Z. Log artifacts/stability-real60.log. The six-hour worker uses its original client. These are independent controlled Chromium runs. Native confirmation and manual NVDA heading behavior remain pending.

## Combined gate settings-confirmation — e4e202c

100 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 42 playback cases include six interrupted settings actions. Only the newly visible native card confirmed the callback. Staged tree eff79547e914c1f75806fe12399b8b3ea4a65728. Logs artifacts/stability-gatesettings-confirmation-*.log and stability-settings-confirmation-build.log.

- seed=5111 frames=50000 valid=20138 rejected=29862 elapsedMs=412
- seed=5113 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4588 handles=275
- {"seed":5114,"count":2000,"totals":[257,247,247,252,241,249,267,240],"pauses":0,"idleMs":0,"reads":3753,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":2990.9137}
- {"seed":5115,"count":10000,"totals":[1251,1269,1169,1268,1256,1257,1295,1235],"reads":13852,"updates":18718,"maxRetained":2}
- elapsedMs=5029 rounds=200 executed=1328 expected=1328 expired=96 rejected=176 thrown=18 peak=8 pending=0 p95ms=37.905 handles=261 privateBytes=10711040 cpuMs=281 gc2=0
- {"seed":5117,"count":1000,"events":14000,"frames":512000,"p50ms":0.30000001192092896,"p95ms":0.40000003576278687}

## Four-hour checkpoint — navigation seed 4651 and mixed seed 5099

At 14406.683 s the frozen navigation run had 30085 transitions, 3705 of 3705 activations, 56372 reads and 3770 injected failures. The 470 samples showed zero queued work. The initial and latest twenty-sample means after five minutes showed browser private memory moving from 101.99 to 124.14 MiB, working set from 234.06 to 256.57 MiB and JS heap from 2.49 to 2.67 MiB. The DOM and listener means were 3432.85 to 3043.7 and 59.5 to 58.3. Handle counts averaged 247 for the runner and 1674 for the browser in both windows.

The concurrent mixed workload had 1540 transitions, 1299 of 1299 actions, 3524 reads, 576 menu requests and all 36 ordered pairs at 881.497 s. The 28 samples had a peak JS heap of 3793180 bytes. Both workers still had time remaining. The active campaign time crossed 21 hours. Concurrent work counts once.

## Combined gate native-inbox — eb5c819

100 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 33 message cases include twelve native selection checks and the previous 21 row and history cases. Staged tree 49ba49a48d8834b9dbd3efb876b420150af4bc21. Logs artifacts/stability-gatenative-inbox-*.log and stability-native-inbox-build.log.

- seed=5123 frames=50000 valid=20221 rejected=29779 elapsedMs=378
- seed=5125 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4559 handles=275
- {"seed":5126,"count":2000,"totals":[274,275,268,258,224,260,236,205],"pauses":0,"idleMs":0,"reads":3732,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":2963.9407}
- {"seed":5127,"count":10000,"totals":[1185,1238,1253,1265,1267,1248,1249,1295],"reads":13771,"updates":18875,"maxRetained":2}
- elapsedMs=5037 rounds=210 executed=1328 expected=1328 expired=176 rejected=176 thrown=12 peak=8 pending=0 p95ms=37.146 handles=261 privateBytes=10760192 cpuMs=453 gc2=0
- {"seed":5129,"count":1000,"events":14000,"frames":512000,"p50ms":0.30000001192092896,"p95ms":0.5}

## One-hour mixed browser run — seven pending changes

`node --require ./artifacts/stability-combined-seven.cjs artifacts/stability-journey-real.cjs 5099 100000 3600` completed in 3600.009 s with Chromium 149.0.7827.55 and 115 samples. All 6244 transitions covered 36 ordered pairs. The six families recorded 1028, 1008, 1064, 1066, 1031, 1047 runs for inbox, form, calendar, pitch, reconnect and player menu respectively. 5229 of 5229 expected actions, 14365 reads, 1008 writes, 254 message closes, 2356 menu requests, 7578 speech requests and 1006 injected faults. The runner recorded 520 pauses and 2229.872 s idle. Median 1.80 ms and p95 4.10 ms excluding pacing. The JS heap range was 2683968–3867420 bytes, the node range 20–7560 and the runner RSS range 106430464–114094080 bytes.

The client SHA256 was a51028b78e5b56cfae1b2280192f48093464cd9c506af69e430eabacba1df396. Harness 1f73daa11665f7866fa53cdcbc31512203eb2dd0dc8525c83d3c022b4aee87d7, fixture 5030b9a16ef68e93e10f7af3af971042f9725d7b5e9a37379f3e2999af41ebd8 and morph 1acff8c8dd54939e4d3d4452014bbffe1fdd0be0cfb9a890b07318a58047b4b9. The worker verified the queue and pending action state at each transition. The test used synthetic messages, fixtures and callbacks. Plain H left the selected fixture in place. Selection recovery, played and upcoming headings and queued playback were verified in Chromium. Native gameplay and manual NVDA remain open. See artifacts/stability-real60.log.

## Mutation checks — seven pending browser changes

Seven individual in-memory mutations challenged the integration tests. Each probe used the combined candidate and a copy of its matching test. The provisional message test rejected unconditional arrival, the read-only fixture rejected counting only buttons, the player tests caught a second command under uncertain ownership, and the playback test caught a missing refresh after a spoken result. The Calendar fixture caught the missing focus handoff, and the language test caught a redundant write on the first English body.

The initial dropdown probe used the older unmodified script and passed. The copy containing the new refusal case correctly failed when the cancellation was suppressed. That same fixture passed on the intact candidate. Logs artifacts/stability-mutant-*.log and stability-menu-with-fixture.log. No mutation was written to the working source or either long-running worker.

## Five-hour checkpoint — seed 4651

The navigation run reached 18050.854 s and 37700 transitions. All 4608 expected actions executed with 70612 reads, 4694 injected failures and zero queued work in 589 samples. The first and last 20-sample windows after five minutes showed browser private memory moving from 101.99 to 130.12 MiB, working set from 234.06 to 262.53 MiB and JS heap from 2.49 to 2.69 MiB. The node means fell from 3432.85 to 2880.3. The handle means stayed at 247 and 1674. The separate 32-producer workload had 2881024 completed calls with no outstanding queue at 3062.352 s. The campaign crossed 22 active hours. Both workers were still running.

## One-hour dispatcher workload — 32 producers, seed 5131

`pwsh -NoProfile -File tests/stability/dispatcher-concurrency.ps1 -Seconds 3600 -Workers 32 -Seed 5131` ran on eb5c819 with 120 samples, 132147 rounds and 3600014 ms of measured time. The queue reached 32 and returned to zero. All 3381632 expected actions executed once. The fixture counted 421152 expired requests, 425920 rejected requests and 13305 injected exceptions. Exceptions are included in the executed count. The measured interval p95 was 33.738–39.08 ms, with 324–376 handles and 19845120–25051136 private bytes. CPU time was 302047 ms and the final generation-two collection count was 21. All accounting checks passed. Log artifacts/stability-dispatch5131.log. This run exercised the managed dispatcher with bounded waits and a synthetic frame pump. It overlapped independent browser workers.

The latest code preserved the tested dispatcher, surface health and log sources. The worker test began at 2026-12-30T23:26:00.4807409+00:00.

## Combined gate late-review-serial — eb5c819

100 commands and Release passed. 1773 mod, seven script suites, 141 installer, 281 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The original checkpoint attempt returned 99 of 100 commands. The compiler reported CS2012 on the shared FM27Access.Speech output during concurrent mod and installer test builds. The same staged tree was rerun with those two commands serialized. The original failure and the successful repeat are retained in artifacts/stability-gatelate-review-4.log and stability-gatelate-review-serial-4.log. Neither code nor assertions changed. Staged tree ed8d06fa4d9f85ce5ec6df2e818ff4ca4ae88d4e. Logs artifacts/stability-gatelate-review-serial-*.log and stability-late-review-serial-build.log.

- seed=5161 frames=50000 valid=19902 rejected=30098 elapsedMs=425
- seed=5163 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4542 handles=275
- {"seed":5164,"count":2000,"totals":[234,246,263,223,253,261,256,264],"pauses":0,"idleMs":0,"reads":3737,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3021.9271}
- {"seed":5165,"count":10000,"totals":[1267,1212,1267,1251,1220,1284,1273,1226],"reads":13772,"updates":18750,"maxRetained":2}
- elapsedMs=5045 rounds=217 executed=1280 expected=1280 expired=160 rejected=296 thrown=27 peak=8 pending=0 p95ms=36.216 handles=270 privateBytes=10948608 cpuMs=234 gc2=0
- {"seed":5167,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Resource comparison before the final hour

The first and last 20-sample windows after five minutes in seed 4651 showed 33630003.2 additional private browser bytes and 34033049.6 additional working-set bytes. The used JS heap changed by 45017 bytes. Average live nodes and event listeners fell by 646.25 and 2 respectively. The paced independent browser and dispatcher workers had finished. The remaining comparison will use the same initial sample window and an equal-length window on the integrated client. The trial cannot establish whether WebView2 has the same allocation pattern.

## Runner working set near the end of seed 4651

At step 42368 the runner reported 113025024 bytes RSS, 116625408 private bytes and 51232216 used heap bytes. At step 42432 the corresponding values were 122413056, 117620736 and 51437392 bytes. The browser private memory moved from 140873728 to 140697600 bytes in the same interval. The runner RSS step therefore merits separate tracking from browser memory and retained JavaScript data. All queues were empty. See artifacts/stability-pace6h.log.

## Paced navigation — client 8188e25, harness 138c036

Run started 2026-12-30T19:16:38.606Z with Chromium 149.0.7827.55. `node tests/stability/navigation-browser.cjs 4651 1000000 paced 21600` exited 0 after 21600.326 s. Frozen code loaded at startup. Log artifacts/stability-pace6h.log.

- Client SHA256 b6a9a27d49a13039790a68d78606cdd0d3601f9f98d33753b4f63f6c35da7003 and harness SHA256 3477e1b6f3f479e1c9ed9aa8689b3327eca027e5e3ad9c5dc8463f109ad6a81b. Morph SHA256 1acff8c8dd54939e4d3d4452014bbffe1fdd0be0cfb9a890b07318a58047b4b9.
- 45120 transitions, 5564/5564 activations, 5625 injected failures, 84561 reads and 2820 intentional pauses totaling 12708.868 s. Median 1.70 ms and p95 3.00 ms excluding pauses. Runner CPU 54.48 s and browser CPU 378.66 s.
- 705 samples. Queue 0–0, positions 14–14, history 33–33, runner handles 247–247, browser handles 1672–1682, sampled processes 4–4, pipes 6–6, runner timers 0–0 and listeners 50–69. After 300 s, the first and last ten samples averaged 102.42 to 117.51 MiB runner RSS, 233.76 to 269.43 MiB browser working set and 2.39 to 2.81 MiB used JS heap. The sampled heap ranged from 2242572–3285596 bytes. Concurrent independent fixtures and builds ran during the soak. Treat latency as descriptive. Offline navigation only.


Resource sampling after the first 300 s. The first and last mean each use ten samples.

| Metric | Minimum | Maximum | First ten | Last ten |
| --- | ---: | ---: | ---: | ---: |
| runnerPrivate | 112676864 | 118968320 | 113032806.4 | 118313369.6 |
| browserPrivate | 105291776 | 143937536 | 106441113.6 | 143229747.2 |
| runnerHeapUsed | 49144024 | 58786712 | 53945679.2 | 52920985.6 |
| runnerHeapTotal | 55623680 | 61378560 | 55859609.6 | 59416576 |
| runnerExternal | 4376560 | 6938308 | 4566310.1 | 5890609.3 |
| runnerBuffers | 216277 | 2771967 | 399679.3 | 1730040.7 |
| runnerSamples | 643 | 45120 | 928.9 | 44833.1 |
| rendererBacking | 415264 | 464856 | 438038.2 | 440882.8 |
| rendererEmbedder | 806320 | 17471464 | 5151927.2 | 14654731.2 |
| JSHeapUsedSize | 2242572 | 3285596 | 2506334.8 | 2946011.2 |
| Nodes | 278 | 6560 | 3431.5 | 3827.7 |
| JSEventListeners | 50 | 69 | 59.5 | 60.7 |
| rss | 107061248 | 123351040 | 107392204.8 | 123215872 |
| intervalP95ms | 2.100000023841858 | 4.300000011920929 | 2.63 | 2.86 |
| queued | 0 | 0 | 0 | 0 |
| positions | 14 | 14 | 14 | 14 |
| history | 33 | 33 | 33 | 33 |
| runnerHandles | 247 | 247 | 247 | 247 |
| browserHandles | 1672 | 1682 | 1676 | 1674 |
| browserWorkingSet | 243875840 | 283668480 | 245118156.8 | 282514636.8 |
| runnerTimers | 0 | 0 | 0 | 0 |
| runnerPipes | 6 | 6 | 6 | 6 |
| sampledChildren | 4 | 4 | 4 | 4 |

## Combined gate closeout — 0d7225a

100 commands and Release passed. 1773 mod, seven script suites, 141 installer, 298 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. Final clean checkpoint 9cdab147f18645efb0349cc166645902fc7f269c includes the verified resource, performance and package records. No production or test changes followed 0d7225a. The standalone build and all automated checks passed. Staged tree 80763a2de4ce3e7a83cda0b75afb4a44d48f773c. Logs artifacts/stability-gatecloseout-*.log and stability-closeout-build.log.

- seed=5273 frames=50000 valid=19928 rejected=30072 elapsedMs=441
- seed=5275 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4583 handles=275
- {"seed":5276,"count":2000,"totals":[263,236,261,253,251,233,244,259],"pauses":0,"idleMs":0,"reads":3739,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":3094.3815999999997}
- {"seed":5277,"count":10000,"totals":[1271,1256,1287,1214,1271,1254,1222,1225],"reads":13721,"updates":18701,"maxRetained":2}
- elapsedMs=5040 rounds=217 executed=1352 expected=1352 expired=192 rejected=192 thrown=21 peak=8 pending=0 p95ms=36.786 handles=272 privateBytes=10698752 cpuMs=234 gc2=0
- {"seed":5279,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5999999642372131}

## Final integrated journey — seed 5261

`node artifacts/stability-journey-integrated.cjs 5261 100000 900` ran against the committed source at 0d7225a with the repository schedule fixture. Chromium 149.0.7827.55 ran 900.015 s. The 29 samples cover 1568 transitions in the six families, all 36 ordered pairs, 1350 of 1350 actions, 3590 reads, 245 writes, 61 closes, 587 menu requests, 1896 speech requests and 244 injected faults. Every transition drained its queue and cleared pending actions. The median was 1.90 ms and p95 4.00 ms excluding waits. The 130 pauses accounted for 554.082 s. JS heap 2588720–3555556 bytes, runner RSS 105738240–107896832 bytes.

The SHA256 values were a51028b78e5b56cfae1b2280192f48093464cd9c506af69e430eabacba1df396 for the client, 5030b9a16ef68e93e10f7af3af971042f9725d7b5e9a37379f3e2999af41ebd8 for the schedule fixture, ee65d921c3b91b18da47061a193886aafd19bd21307415185d0d3b14e6b46d91 for the workload and 1acff8c8dd54939e4d3d4452014bbffe1fdd0be0cfb9a890b07318a58047b4b9 for the morph library. All checks exited 0. See artifacts/stability-integrated15.log.

## Final performance comparisons — 0d7225a

The registry used 30 alternating pairs and the three other managed drivers used 31 pairs on the local .NET runtime. The registry, snapshots and frame drivers use 573003e as the reference. The HTTP driver isolates the header allocation change at 08d6722. Each pair verified the same functional output. Times are medians in milliseconds per sample. Allocation is in bytes per sample. Each figure gives the reference followed by the integrated candidate.

| Driver | Input | Work per sample | Median ms | Bytes |
| --- | --- | ---: | ---: | ---: |
| id-registry | distinct ids=10000 | 10000 IDs | 1.580 / 1.069 | 800000 / 800000 |
| id-registry | mixed ids=10000 | 10000 IDs | 4.053 / 1.392 | 2144000 / 1184000 |
| id-registry | repeated ids=20 | 20 IDs | 0.007 / 0.002 | 11632 / 2512 |
| id-registry | repeated ids=250 | 250 IDs | 0.980 / 0.026 | 1525952 / 31952 |
| id-registry | repeated ids=1000 | 1000 IDs | 17.717 / 0.109 | 32000032 / 150392 |
| id-registry | repeated ids=2000 | 2000 IDs | 56.286 / 0.131 | 146604032 / 318392 |
| snapshot-benchmark | count=0 stream=False failures=0 | 2000 | 0.420 / 0.407 | 448000 / 448000 |
| snapshot-benchmark | count=8 stream=False failures=0 | 2000 | 3.509 / 3.236 | 2768000 / 1664000 |
| snapshot-benchmark | count=32 stream=False failures=0 | 2000 | 3.252 / 2.806 | 4944000 / 3120000 |
| snapshot-benchmark | count=200 stream=False failures=0 | 500 | 5.130 / 4.107 | 11352000 / 3608000 |
| snapshot-benchmark | count=1000 stream=False failures=0 | 100 | 5.290 / 4.265 | 10260800 / 3140800 |
| snapshot-benchmark | count=5000 stream=False failures=0 | 20 | 8.186 / 6.356 | 9036320 / 3280320 |
| snapshot-benchmark | count=200 stream=True failures=0 | 500 | 6.484 / 6.496 | 11384000 / 11384000 |
| snapshot-benchmark | count=200 stream=False failures=8 | 20 | 0.563 / 0.543 | 261760 / 194400 |
| snapshot-benchmark | count=200 stream=False failures=200 | 20 | 5.311 / 5.277 | 1356160 / 1356160 |
| http-benchmark | header=128 | 5000 | 6.377 / 6.289 | 12000000 / 11240000 |
| http-benchmark | header=512 | 3906 | 12.951 / 12.844 | 26060832 / 23967216 |
| http-benchmark | header=4096 | 488 | 10.726 / 10.553 | 22529984 / 20519424 |
| http-benchmark | header=65536 | 30 | 7.340 / 7.145 | 21670880 / 19704080 |
| value-frames | rows=50 changes=0 payload=0 | 2000 | 7.495 / 7.465 | 272000 / 272000 |
| value-frames | rows=50 changes=1 payload=90 | 2000 | 4.761 / 4.688 | 2256000 / 1968000 |
| value-frames | rows=50 changes=5 payload=210 | 2000 | 2.590 / 2.471 | 4800000 / 3968000 |
| value-frames | rows=50 changes=50 payload=1645 | 2000 | 7.971 / 7.726 | 33872000 / 31200000 |
| value-frames | rows=200 changes=0 payload=0 | 500 | 1.640 / 1.642 | 68000 / 68000 |
| value-frames | rows=200 changes=1 payload=90 | 500 | 1.772 / 1.754 | 536000 / 464000 |
| value-frames | rows=200 changes=20 payload=685 | 500 | 2.414 / 2.334 | 3936000 / 3368000 |
| value-frames | rows=200 changes=200 payload=6545 | 500 | 7.802 / 7.509 | 34780000 / 32696000 |
| value-frames | rows=1000 changes=0 payload=0 | 100 | 1.778 / 1.783 | 13600 / 13600 |
| value-frames | rows=1000 changes=1 payload=90 | 100 | 1.803 / 1.798 | 107200 / 92800 |
| value-frames | rows=1000 changes=100 payload=3249 | 100 | 2.494 / 2.478 | 3401600 / 3171200 |
| value-frames | rows=1000 changes=1000 payload=32949 | 100 | 7.607 / 7.572 | 31901600 / 31836800 |

The Chromium comparison against 573003e used 150 measured refreshes per page after eight warm-ups. Each pair ran in both orders. The DOM and accessibility checks verified the current row count, focused control, accessible role and updated name at each step. The 4× profile used emulated CPU throttling. The table gives p95 milliseconds for the original followed by the candidate.

| Rows | CPU rate | Order | DOM | Full replacement | Through accessibility read |
| ---: | ---: | --- | ---: | ---: | ---: |
| 50 | 1× | Original first | 2.500 / 1.800 | 2.800 / 2.700 | 6.798 / 5.702 |
| 50 | 1× | Candidate first | 1.800 / 2.000 | 2.500 / 2.700 | 5.738 / 6.282 |
| 200 | 1× | Original first | 7.300 / 7.500 | 8.800 / 8.000 | 22.489 / 21.555 |
| 200 | 1× | Candidate first | 6.200 / 6.500 | 8.500 / 8.600 | 21.569 / 19.124 |
| 50 | 4× | Original first | 10.000 / 10.500 | 15.700 / 14.300 | 31.217 / 30.214 |
| 50 | 4× | Candidate first | 10.300 / 11.100 | 14.400 / 14.100 | 32.115 / 30.081 |
| 200 | 4× | Original first | 35.500 / 35.300 | 52.400 / 47.700 | 95.519 / 89.167 |
| 200 | 4× | Candidate first | 35.900 / 34.200 | 49.000 / 51.300 | 92.060 / 91.744 |

The browser and managed fixtures use synthetic controls. These measurements do not include game frame time or spoken feedback. The full sample ranges are in artifacts/stability-finalbench2-*.log. The initial registry invocation requested 31 samples, one beyond its limit. The script rejected the input before measurement. The corrected driver used its maximum of 30 samples. See artifacts/stability-finalbench-id-registry.log. The repeated 1000-ID candidate had one 10.047 ms maximum versus a median of 0.109 ms. Treat timing outliers separately from the verified identity and allocation results. The two run orders produced opposite directions for the 50-row accessible p95 at normal speed. The 200-row p95 was lower in both orders and at both CPU rates.

- `pwsh -NoProfile -File tests/stability/id-registry.ps1 -Samples 30`
- `pwsh -NoProfile -File tests/stability/snapshot-benchmark.ps1 -Samples 31`
- `pwsh -NoProfile -File tests/stability/http-benchmark.ps1 -Samples 31`
- `pwsh -NoProfile -File tests/stability/value-frames.ps1 -Samples 31`
- `node tests/stability/table-latency.cjs 573003e 0d7225a 50 150 1`
- `node tests/stability/table-latency.cjs 573003e 0d7225a 200 150 1`
- `node tests/stability/table-latency.cjs 573003e 0d7225a 50 150 4`
- `node tests/stability/table-latency.cjs 573003e 0d7225a 200 150 4`

## Matched navigation windows — original and integrated browser clients

The first 49 samples after 300 s and before 1800 s in each run form the common comparison. These are the first and last ten means in that interval. Both used the same browser version, morph code, pacing and harness. The seeds differ and the original workload overlapped other checks. The figures describe browser activity rather than a direct WebView2 measurement.

| Metric | 8188e25, seed 4651 | 0d7225a, seed 5231 |
| --- | ---: | ---: |
| browserPrivate | 106441113.60 → 108797132.80 | 105508454.40 → 106072883.20 |
| browserWorkingSet | 245118156.80 → 247206297.60 | 243454771.20 → 244254720.00 |
| JSHeapUsedSize | 2506334.80 → 2820963.20 | 2634253.60 → 2651067.20 |
| rendererEmbedder | 5151927.20 → 6455453.60 | 4495557.60 → 3987168.00 |
| Nodes | 3431.50 → 3934.30 | 3069.10 → 2704.60 |
| JSEventListeners | 59.50 → 61.00 | 58.40 → 57.30 |
| browserHandles | 1676.00 → 1672.00 | 1676.60 → 1671.00 |
| runnerHandles | 247.00 → 247.00 | 247.00 → 247.00 |
| rss | 107392204.80 → 109833011.20 | 106547200.00 → 109653196.80 |
| intervalP95ms | 2.63 → 2.81 | 2.61 → 2.52 |

## Targeted integrated checks — 0d7225a

- `node artifacts/stability-readonly-soak.cjs 5093 10000` exited 0. Log artifacts/stability-final-target-0.log.
- `node tests/stability/companion-browser.cjs` exited 0. Log artifacts/stability-final-target-1.log.
- `node --check FM27Access.Plugin/Server/app.js` exited 0. Log artifacts/stability-final-target-2.log.
- `node --test tests/companion/match-player-change.test.cjs` exited 0. Log artifacts/stability-final-target-3.log.
- `node tests/stability/continue-inbox.cjs` exited 0. Log artifacts/stability-final-target-4.log.
- `node tests/stability/fixture-headings.cjs` exited 0. Log artifacts/stability-final-target-5.log.
- `node tests/stability/dropdown-browser.cjs` exited 0. Log artifacts/stability-final-target-6.log.
- `node artifacts/stability-continue-refusal-search.cjs` exited 0. Log artifacts/stability-final-target-7.log.
- `node artifacts/stability-unbound-recycled.cjs` exited 0. Log artifacts/stability-final-target-8.log.
- `node artifacts/stability-inbox-soak.cjs 4901 10000` exited 0. Log artifacts/stability-final-target-9.log.
- `node tests/stability/journey-browser.cjs 4902 10000` exited 0. Log artifacts/stability-final-target-10.log.
- `node tests/stability/navigation-browser.cjs 4903 10000` exited 0. Log artifacts/stability-final-target-11.log.
- `node artifacts/stability-journey-integrated.cjs 5171 10000` exited 0. Log artifacts/stability-final-target-12.log.
- `node tests/stability/navigation-browser.cjs 5179 10000 overlays` exited 0. Log artifacts/stability-final-target-13.log.
- `node tests/stability/navigation-browser.cjs 5189 10000 reports` exited 0. Log artifacts/stability-final-target-14.log.
- `node tests/stability/values-browser.cjs 5209 10000` exited 0. Log artifacts/stability-final-target-15.log.
- `node tests/stability/audio-graph.cjs 10000 5227` exited 0. Log artifacts/stability-final-target-16.log.

The ordinary and read-only inbox runs finished 10000 advances each. The six-family sequence completed 8287 of 8287 expected actions, 23096 reads and 1709 injected failures, with all 36 ordered pairs. The original five-family sequence completed 7054 actions and all 25 pairs. All 42 Continue, 102 player, 14 fixture heading and eight additional schedule cases passed. Controlled browser results only.

The Windows checkout initially applied the client patch with CRLF line endings. The normalized file matched the tested 400594-byte client. Restoring the exact LF bytes reproduced SHA256 a51028b78e5b56cfae1b2280192f48093464cd9c506af69e430eabacba1df396. The same normalization was needed after switching back to the audit branch. The staged and committed source tree was verified before the integrated run.

## Combined gate report-recovery — 0d7225a

100 commands and Release passed. 1773 mod, seven script suites, 141 installer, 298 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The 42 Continue cases, 102 player tests, 18 schedule transitions, 12 popup recovery cases and the language guard passed. The targeted run also covered the two 10000-advance workloads and the mixed and navigation workloads. Staged tree 702eeb29e49842ec05ea6ebcb775820afc35bb03. Logs artifacts/stability-gatereport-recovery-*.log and stability-report-recovery-build.log.

- seed=5241 frames=50000 valid=20158 rejected=29842 elapsedMs=430
- seed=5243 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4587 handles=275
- {"seed":5244,"count":2000,"totals":[260,214,264,247,235,248,267,265],"pauses":0,"idleMs":0,"reads":3736,"p50ms":0.30000001192092896,"p95ms":0.6000000238418579,"elapsedMs":2984.2456}
- {"seed":5245,"count":10000,"totals":[1190,1216,1301,1219,1253,1283,1304,1234],"reads":13867,"updates":18831,"maxRetained":2}
- elapsedMs=5023 rounds=202 executed=1304 expected=1304 expired=128 rejected=184 thrown=14 peak=8 pending=0 p95ms=33.583 handles=264 privateBytes=10596352 cpuMs=156 gc2=0
- {"seed":5247,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Final local production package — 9e5beaed64fd69bbbc567bbc10db054062f78a50

The code at 0d7225a was packaged after documentation updates at 9e5beae. The diff between these two revisions contains only the audit records. The local candidate used the current 0.10.0 version metadata, Steam 27314995, production Release and developer tools disabled. Its manifest SHA256 is bc1371959f435f49d5af79863c1fd4dc590d0098ee7d777fcbe277c21f7b179b. The independent check of all 32 payload files covered 136730615 bytes and 35 native reference entries. The API guard passed for 471 types and 5341 members. No debug symbols or developer endpoints were enabled.

The clean installation and the synthetic 0.9.0 upgrade used a disposable 37-file archive with a synthetic loader and 36 receipt entries. Both passed exact-byte verification, repair and removal. The 82 interrupted transactions passed in 12324 ms, with 30 cases each for installation and update and 22 for removal. Only the native reference input was read from the game directory. No player data or live installation was used for the installer tests.

Run `pwsh -NoProfile -File artifacts/stability-package.ps1`, `pwsh -NoProfile -File artifacts/stability-roundtrip-final.ps1` and `pwsh -NoProfile -File artifacts/stability-transaction-matrix.ps1`. The roundtrip fixture points to the exact candidate directory recorded by the package script. See artifacts/stability-package-final.log, stability-roundtrip-final.log and stability-rollback-final.log.

## Combined gate final-quality — 0d7225a

100 commands and Release passed. 1773 mod, seven script suites, 141 installer, 298 JS, nine distribution, 20 guide languages and eleven Chromium fixtures. The final clean checkpoint 5dd1374 contains integrated source 0d7225a. Only the audit records differ. The mod and installer compilers ran sequentially. All commands finished successfully. The production package and isolation checks are recorded separately. Staged tree 58be335f76a5f041342777139c516d895d3435ff. Logs artifacts/stability-gatefinal-quality-*.log and stability-final-quality-build.log.

- seed=5257 frames=50000 valid=20232 rejected=29768 elapsedMs=405
- seed=5259 batches=13 unique=3328 duplicates=0 clients=0 elapsedMs=4626 handles=275
- {"seed":5260,"count":2000,"totals":[243,244,267,246,242,246,254,258],"pauses":0,"idleMs":0,"reads":3733,"p50ms":0.30000001192092896,"p95ms":0.699999988079071,"elapsedMs":2964.713}
- {"seed":5261,"count":10000,"totals":[1281,1235,1258,1259,1267,1245,1225,1230],"reads":13723,"updates":18717,"maxRetained":2}
- elapsedMs=5018 rounds=205 executed=1304 expected=1304 expired=176 rejected=160 thrown=21 peak=8 pending=0 p95ms=36.444 handles=270 privateBytes=10862592 cpuMs=297 gc2=0
- {"seed":5263,"count":1000,"events":14000,"frames":512000,"p50ms":0.3999999761581421,"p95ms":0.5}

## Paced navigation — client 0d7225a, harness 138c036

Run started 2026-12-31T01:24:08.241Z with Chromium 149.0.7827.55. `node tests/stability/navigation-browser.cjs 5231 1000000 paced 1800` exited 0 after 1800.317 s. Frozen code loaded at startup. Log artifacts/stability-afterpatchpace.log.

- Client SHA256 a51028b78e5b56cfae1b2280192f48093464cd9c506af69e430eabacba1df396 and harness SHA256 3477e1b6f3f479e1c9ed9aa8689b3327eca027e5e3ad9c5dc8463f109ad6a81b. Morph SHA256 1acff8c8dd54939e4d3d4452014bbffe1fdd0be0cfb9a890b07318a58047b4b9.
- 3770 transitions, 474/474 activations, 465 injected failures, 7069 reads and 235 intentional pauses totaling 1057.919 s. Median 1.70 ms and p95 2.70 ms excluding pauses. Runner CPU 5.13 s and browser CPU 27.27 s.
- 59 samples. Queue 0–0, positions 13–13, history 33–33, runner handles 247–247, browser handles 1671–1685, sampled processes 4–4, pipes 6–6, runner timers 0–0 and listeners 50–68. After 300 s, the first and last ten samples averaged 101.61 to 104.66 MiB runner RSS, 232.18 to 233.15 MiB browser working set and 2.51 to 2.61 MiB used JS heap. The sampled heap ranged from 2308216–3139384 bytes. Concurrent independent fixtures and builds ran during the soak. Treat latency as descriptive. Offline navigation only.


Resource sampling after the first 300 s. The first and last mean each use ten samples.

| Metric | Minimum | Maximum | First ten | Last ten |
| --- | ---: | ---: | ---: | ---: |
| runnerPrivate | 111198208 | 114044928 | 111724953.6 | 113732812.8 |
| browserPrivate | 104804352 | 106856448 | 105508454.4 | 106137600 |
| runnerHeapUsed | 53542304 | 56514376 | 53866374.4 | 56010412 |
| runnerHeapTotal | 55091200 | 57450496 | 55169843.2 | 57214566.4 |
| runnerExternal | 4513655 | 5366317 | 4566376.6 | 5287326.5 |
| runnerBuffers | 347314 | 1199976 | 399744.7 | 1120985.5 |
| runnerSamples | 643 | 3770 | 928.8 | 3488.7 |
| rendererBacking | 411715 | 455524 | 431838.2 | 431464.1 |
| rendererEmbedder | 680064 | 8676576 | 4495557.6 | 4308863.2 |
| JSHeapUsedSize | 2308216 | 3139384 | 2634253.6 | 2734184 |
| Nodes | 333 | 6220 | 3069.1 | 2933.9 |
| JSEventListeners | 50 | 68 | 58.4 | 58 |
| rss | 106311680 | 110166016 | 106547200 | 109745766.4 |
| intervalP95ms | 2.199999988079071 | 3.199999988079071 | 2.61 | 2.49 |
| queued | 0 | 0 | 0 | 0 |
| positions | 13 | 13 | 13 | 13 |
| history | 33 | 33 | 33 | 33 |
| runnerHandles | 247 | 247 | 247 | 247 |
| browserHandles | 1671 | 1685 | 1676.6 | 1671 |
| browserWorkingSet | 242192384 | 245305344 | 243454771.2 | 244470988.8 |
| runnerTimers | 0 | 0 | 0 | 0 |
| runnerPipes | 6 | 6 | 6 | 6 |
| sampledChildren | 4 | 4 | 4 | 4 |
