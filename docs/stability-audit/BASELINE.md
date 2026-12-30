# Baseline

Started 2026-12-29 23:05:20 UTC−03 on Windows, clean main at 573003e63d116bca7c04c57ed9e33f91f88d8418. No submodules. Local branch codex/stability-audit in the original checkout. FM26 reference 4d38a0256f29b97376845ef59edfcd64d7f165ed. PowerShell 7.7, Node 24.20.0, repository SDK 10.0.403. System dotnet lacks an SDK. Steam interop present, automatic reference publishing disabled. NVDA running, game closed.

Read the [architecture](../architecture.md), [transport constraints](../TRANSPORT_STABILITY.md), [testing evidence](../TESTING.md) and [UI protocol](../UI%20modification%20guide.md). BepInEx Host owns the Unity pump and speech. Plugin owns native handles, HTML, loopback HTTP and SSE. WebView2 runs the embedded client. Commands use POST, native access crosses MainThreadDispatcher, and the browser observes the resulting state. Installer receipts protect ownership and recovery.

Run from the repository root. All baseline commands exited 0, with zero reported failures or skipped cases.

| Command | Result |
| --- | --- |
| `pwsh -NoProfile -File scripts/test.ps1` | 1709 mod cases and seven script suites |
| `./.tools/dotnet/dotnet.exe test installer/FM27Access.Installer.Tests -c Release --logger trx --results-directory artifacts/installer-tests` | 73 installer cases |
| `npm --prefix tests/companion run test:unit` | 151 JS cases |
| `node --test tests/distribution/*.test.cjs` | 9 distribution cases |
| `node tests/distribution/guide-browser.cjs` | 20 languages, keyboard, reflow and axe |

Logs in ignored artifacts/stability-*.log. No startup, native frame or speech latency measurements yet. The first Release solution build ran after RACE-001.
