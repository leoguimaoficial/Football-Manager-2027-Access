# Findings

## RACE-001 — Expired requests retained without frames

P1, MainThreadDispatcher.Invoke. Reproduced on 573003e. After an initial Drain, invoke 128 commands with a zero budget on a worker while withholding frames. Every caller times out. The queue retains all 128 closures until Drain or Stop. Expected zero. This can retain native screen references through repeated failed reads. The existing ticket prevents late execution but leaves the entry queued. See [change record](CHANGE_LOG.md) for evidence and rollback.

## A11Y-001 — Delayed player panel refresh

P1, Companion. Confirmed on f9037e7 in controlled transport. A delayed role reply after navigation or Escape inserts stale HTML, reopens the panel and can move focus away from the current control. The response originally used only the card id. Fixed in 485026d and verified in JS. Native qualification pending.

## A11Y-002 — Lost panel response after a confirmed role

P1, Companion. Confirmed on 485026d. A failed panel read left the previous menu active and gave no failure feedback. Corrected in 8f9cce6. Controlled browser and unit checks passed. Native qualification pending.

## RACE-002 — Popup sent after abandonment

P1, Companion requestText. Confirmed on 8f9cce6. A deferred popup POST reached transport after navigation, including when the outgoing token had not yet changed. Fixed in de06e7e. Native dispatch after a request has already left the browser is a separate investigation.

## RACE-003 — Player requests already in transit

P1 potential, server. The original player panel requests omit the originating token. OpenPanel originally closes the current session before resolving the card. A matching element path can reuse the id. Controlled client tests verify the missing ownership information. Native misdirection remains a hypothesis. Isolated candidate 0316705 on codex/stability-player-ownership, pending live qualification.

## A11Y-003 — Deferred screen update stranded

P1, Companion dropdown.load. Confirmed on de06e7e. A screen update parked during an opening remains pending after refusal, lost response or Escape. Corrected in 2e8692c. Native qualification pending.

## A11Y-004 — Full refresh lost when a popup opens

P1, Companion core.refresh. Reproduced on 2e8692c. A required full DOM replacement became a morph after a pending popup interrupted the body read. Fixed in 46118d4. Native qualification pending.

## RACE-004 — Repeated tactical instruction submissions

P1, Companion FM.ti. Three Enter presses before the first reply produced three requests. An old reply also cleared the active dropdown on another screen. Fixed in 4f6444b. Controlled transport only.

## RACE-005 — Duplicate set-piece move and premature focus

P1, Companion FM.spmove. Two Enter presses sent two move requests and an unrelated refresh could displace focus before confirmation. Fixed in 223571a. Native move and NVDA pending.

## A11Y-005 — Recycled unread row after a second reorder

P1, Companion FM.msgview.restoreUnreadFocus. After the unread origin disappeared, a second reorder could recover focus on an unrelated message. Fixed in 19c5e57. Live inbox and NVDA pending.

## A11Y-006 — Failed speech suppressed the next request

P1, SpeechPipeline. A failed output attempt was recorded before the backend accepted it. An explicit repeat within 50 ms was suppressed. Backward clock changes could also suppress speech beyond that window. Fixed in 221bb94. Confirmed with controlled speech output and a synthetic clock.

## STAB-001 — Audio startup blocks the screen stream

P1, Companion. Simulated AudioContext constructor failure stopped execution before EventSource creation. Fixed in abadd64. Production device and match checks pending.

## RACE-006 — Reconnect during sustained audio

P1, Companion. SseStreamer initializes lastContested and lastAir to off on each connection. A simulated reconnect after a missed stop left two active sources. Fixed in 43ebcf1.

## RACE-007 — Late decoding misses an active cue

P1, Companion. Sustained states reported before the decoder completed did not start after the buffers arrived. Fixed in 930e7ff. Match runtime pending for both audio races.

## STAB-002 — Rejected audio resume

P2, Companion. A suspended audio context received concurrent resume attempts, with an unhandled rejection on failure. Fixed in fbbf275. Actual device pending.

## RACE-008 — Connection accepted after shutdown

P1, AccessibilityServer.AcceptLoop. A connection held after accept but before registration can reach a worker after Stop. Reproduced with real local TCP on an ephemeral port, corrected in 3fce625. The request handler was a fixture. Full runtime shutdown and reload remain pending.

## BUG-001 — Malformed local framing accepted

P2, HttpRequestReader. Control characters in the request target and at header value boundaries passed validation. Corrected in 52b7db9. No real game requests used.

## RACE-009 — Duplicate message close

P1, FM.msgview. Repeated Escape submitted three close requests and a delayed refusal could clear a new inbox search intention. Fixed in aefc68c. Controlled transport only.

## RACE-010 — Search cancellation repeated after failure

P1, FM.search.cancel. Repeated cancellation, a lost reply or navigation before a failed reply could send a second close. Fixed in a1a1d92. Controlled transport only.

## RACE-011 — Superseded body retries

P1, Companion core.refresh. A retry timer could issue an obsolete full replacement after a successful recovery. Fixed in 86e7860. Controlled clocks and transport only.

## RACE-012 — Unconfirmed history after a failed read

P1, Companion core.historyCommand. A failed body read could authorize a history command from the preceding index. Fixed in 20fef8a. Controlled transport.

## RACE-013 — Superseded context menu responses

P1, Companion FM.contextmenu.open. Repeated gestures issued extra requests and a delayed response replaced a newer menu's origin. Fixed in 54d46ea.

## RACE-014 — Standalone reading pane polls

P1, Companion FM.messages. Interleaved refresh and activation replies scheduled multiple polls, and an old body could move focus on another screen. Fixed in 721d552.

## A11Y-007 — Double-tap detail interrupted by a late summary

P1, FM.matchchord. A delayed first response interrupted the second, more detailed readout. Old shortcut responses could also target a later screen. Corrected in 270472b. Controlled Chromium only.

## A11Y-008 — Stale Alt+I error

P1, FM.describe. An obsolete failure interrupted the latest description of the same focused control. Fixed in c0e7b8c. Chromium fixture passed.

## A11Y-009 — Live revisions across screen changes

P1, Companion FM.core. A reused ID could copy an outgoing checked state or disabled Continue command to a new screen. Corrected in a822972. Both full replacement and incremental updates passed controlled Chromium tests.

## A11Y-010 — Stale sound controls

P1, Companion FM.soundsettings. A body read or a delayed settings load could replace a player's local volume and switch changes before confirmation. Reopening could show a disabled cue even though it was active. Corrected in e931ed2 with controlled keyboard and transport checks.

## RACE-015 — Multiple quick-save requests from a held chord

P1, FM.save. The browser sent three requests for a single held Alt+S. Corrected in 411b18e. Only the client request count is established. The native handler's availability gate and actual save effects remain outside this test.

## A11Y-011 — Navigator empty result focus

P1, FM.navigator. Typing in the tree hid every result and dropped focus to the document body. Corrected in e192456. The search field now receives focus, with Escape and Down available for recovery.

## A11Y-012 — Obsolete Navigator result count

P1, FM.navigator. A delayed result count could interrupt the next page's speech. Corrected in ebaa67a. The controlled browser fixture preserves the current search announcement.

## RACE-016 — Repeated Navigator destinations

P1, FM.navigator. Repeated Enter dispatched overlapping navigation requests from both the tree and the search box. Corrected in 8b5197c. Test transport only.

## BUG-002 — Localized idle connection reported as an error

P2, HTTP worker. A normal timeout on an unused connection appeared as a failed request on Portuguese Windows. Corrected in 08d6722. A stalled partial request still reports a failure.

## RACE-017 — Lost response skips action follow-up

P1, AccessibilityServer.HandleRequest. A completed action could lose its structural follow-up if the socket write failed. Corrected in 8741a81 with controlled response failures. The actual game effect remains unqualified.

## A11Y-013 — Missing wing and pressure signals during startup

P1, FM.drone and FM.pressure. The first level could arrive before audio buffers or player preferences and be lost until the server sent a different value. Corrected in 5c6b633. Simulated audio only.

## RACE-018 — Previous visit delivered after returning to the same screen

P1, FM.core.refresh. A response from the original visit could change markup before the queued re-read on an A → B → A transition. Corrected in a58aab5. The browser fixture verifies the intermediate DOM as well as final convergence.

## A11Y-014 — Player menu focus after a role response

P1, FM.player.panelRefresh. A successful response could take focus back from a new control. A refusal left an empty expanded card and focus on the document body. Corrected in 85387a8.

## RACE-019 — Late close clears a new menu

P1, FM.dropdown and FM.player. A close response could remove another menu or move focus away from the user's choice. Corrected in 30ac428. The client-side fix leaves the native ownership hypothesis RACE-003 open.

## RACE-020 — Held history chord dispatches more than once

P1, FM.nav and global key handling. A held Back chord sent repeated commands and displaced the first focus handoff. Corrected in cf55d72.

## RACE-021 — Repeated navigation shortcuts

P1, keyboard dispatch. Holding a calendar, vacation or bookmark shortcut sent repeated requests. Corrected in 3be57ba. The browser fixture intercepted every request.

## RACE-022 — Calendar opens after the originating interaction ends

P1, FM.date.openCal. An old menu close could open a date picker after navigation or displace a newer calendar. Corrected in cb5a02f. The stale callback no longer sends a calendar read.

## A11Y-015 — Delayed calendar steals focus

P1, FM.date. A month response returned focus to the grid after the player chose a different control. Corrected in fdec5bd with a production calendar grid and controlled browser transport.

## RACE-023 — Holding Enter commits a preview

P1, FM.ti and FM.dropdown. A key repeat could submit the option that was just opened before the player chose it. Corrected in 5ce6ab2. Controlled Chromium only.

## A11Y-016 — Tactical cancellation strands a screen update

P1, FM.ti.restore. Escape or focus loss collapsed a tactical instruction but left an already requested refresh pending. Corrected in e8f374f.

## A11Y-017 — Tactical selection and return to browse mode

P1, FM.core.refresh and FM.ti.commit. The checked instruction could retain the entire option list after confirmation. Late confirmation and the ensuing body could also take focus from a different control. Corrected in 4f0c3cc.

## RACE-024 — Held Enter selects a search result

P1, FM.search.key. A repeat from the key that loaded a result list could select its first item. Corrected in dadc603.

## RACE-025 — Superseded search failure and duplicate cleanup

P1, FM.search. A failed old filter interrupted a new query. A simultaneous focus change also caused a second close request. Corrected in a992be8.

## RACE-026 — Repeated native tab activation

P1, FM.core.act. The normal activation guard excluded native tabs. A held key and another press before the reply submitted three actions. Corrected in 450cf14. The renderer remains the shared FM26 component.

## OBS-001 — Per-screen cursor memory grows with distinct bindings

P2 investigation, FM.core.pos at 3300f42. In the synthetic report sequence, the number of retained entries followed the number of distinct screen tokens. Forced collection restored a stable DOM size while cursor entries persisted. This map provides exact return focus. Measure actual binding reuse and retention across a career boundary before selecting any eviction or reset policy. No production change.

## RACE-027 — Context menu actions repeated before confirmation

P1, FM.core.act. A held Enter and another press sent three activation requests for one checked menu entry. Corrected in 12d7563. The separate Back and folder movement rules remain in effect.

## RACE-028 — Late Unread refresh affects a later visit

P1, FM.msgview.refreshUnread. The selected Unread button's delayed refresh could run after navigation or a new message opening. Corrected in d27a42e. The controlled inbox fixture verified the normal return as well.

## A11Y-018 — Reading pane focus survives a change of owner

P1, FM.messages. A late body could displace a new focus choice. Alt+Left could follow an old button ID reused on a different page. Corrected in 7a8a308.

## RACE-029 — Queued key reaches a replacement shortcut field

P1, FM.keycapture. A delayed second key used the new screen token after navigation. Corrected in ca142af. Only the in-memory client transport was exercised.

## RACE-030 — An unfinished edit follows a recycled input ID

P1, FM.core.refresh. A new club form showed the previous manager draft. Fixed in f5d2244. Reproduced with synthetic screen identities in Chromium.

## A11Y-019 — A delayed edit confirmation interrupts the next screen

P1, FM.core.sayPost. A response from the former form initiated speech and another body read after the new form had already loaded. Fixed in 64d2754.

## A11Y-020 — Removing the focused control drops modal focus

P1, FM.dialog. Chromium moved focus to the document body when a neutral refresh removed the focused action from the active dialog. Fixed in 68413e8.

## RACE-031 — Late activation responses interrupt a new screen

P1, FM.core.act and FM.core.actradio. Delayed errors issued speech requests and refreshed the new screen, where a different action was pending. Fixed in af20d32.

## A11Y-021 — A late page announcement contradicts the displayed page

P1, FM.tablepager. After two presses, page 3 was visible and the client requested speech for page 2. A late page response also interrupted another screen. Fixed in 20ef4fd.

## A11Y-022 — A single-page result loses the pager focus anchor

P1, TablePagerHtml and HtmlRenderer. The browser lost focus when the page count fell to one. The client already supported a table target but the markup omitted it. Fixed in 624cc1c.

## RACE-032 — An old value event reverses a pending checkbox selection

P1, FMES values handler. The browser unchecked a selected player before the command completed, even though the body guard already protected the same choice. Fixed in 56c4041.

## A11Y-023 — Escape restores an obsolete dropdown value

P1, FM.dropdown.syncValue. A change while the list was open disappeared on Escape and the closed select showed the old value. Fixed in 8d9de99.

## RACE-033 — Repeated keys start overlapping dropdown level changes

P1, FM.dropdown. Two Enter presses submitted two requests for the same remaining options. A late submenu response could still target the same id after a reopen. Fixed in 36c911e.

## A11Y-024 — Submenu refusal is treated as a successful close

P1, FM.dropdown.back. A failed collapse silently exposed a stale parent and kept the dead session active. Fixed in 02fa7c0.

## TEST-001 — A loopback shutdown can reset an incomplete connection

P2, test fixture. Windows reported 10054 during a deliberately interrupted request. Fixed in 4b16343. This is a test correction outside the count of product defects.

## A11Y-025 — Changed attributes violate the announced sort order

P1, FM.attrs and FMES values. A live stat update left a lower value before a higher one while the column still reported descending order. Fixed in 4b7721e.

## RACE-034 — An uncertain continuation can skip choices

P1, FM.dropdown.changeLevel. A second Enter sent another continuation after the first response was lost. The native offset may already have advanced. Fixed in 58f86f2.

## A11Y-026 — Enter cannot reopen an unchanged search after Escape

P1, FM.search. Closing the list retained a marker for results that no longer existed. The next Enter sent no request and did not highlight an option. Fixed in 473d804.

## A11Y-027 — A delayed player card takes focus back after Tab

P1, FM.player.open and FM.player.key. The delayed menu focused its original card even after Tab moved to another action. Escape during opening had no effect. Fixed in 23bffd0.

## BUG-003 — A rebuilt player submenu loses the native choice index

P1, FM.dropdown.restore. After switching from Role to Duty, the rebuilt Role select lacked its submenu flag, card and index. Fixed in 7846d4c.

## RACE-035 — A late player menu reply interrupts the destination profile

P1, FM.player.select. A completed root command announced its result and read the body again after the profile was already visible. Fixed in b224120.

## RACE-036 — Repeated Enter sends the same pitch move three times

P1, FM.pitch.doMove and FM.core.refresh. Held and repeated Enter produced three identical move commands. A delayed reply or later body could also override a new focus choice. Fixed in 2f74f7e.

## A11Y-028 — Refreshing the formation hides the active move grid

P1, FM.pitch.openMove and FM.core.refresh. An incoming formation closed the visible move grid while the source remained selected in client state. Removal of the source left focus on the body. Fixed in 82fd0a3.

## A11Y-029 — The pitch action menu disappears during a formation update

P1, FM.pitch.openActions. A refreshed formation returned a hidden menu and left the highlighted action without focus. Fixed in 4b6a127.

## A11Y-030 — Filtering hides the keyboard entry into the menu tree

P1, FM.navigator. Right Arrow targeted a hidden child, and Tab skipped the whole tree when filtering hid the old tab stop. Fixed in f17c003.

## A11Y-031 — An ordinal tree ID can redirect a keyboard action after reordering

P1, FM.navigator.focusBox and FM.core.refresh. A reordered menu left focus on the same ordinal ID with a different destination. Fixed in 6953dbf.

## RACE-037 — An older menu request blocks navigation on the next screen

P1, FM.navigator.goEl. A pending navigation request from the first screen prevented Enter on a destination in the next screen. Fixed in 7c5b6ea.

## A11Y-032 — A background read repeats the unchanged search count

P2, FM.navigator.filter. A neutral body read repeated the search count even with the same text and results. Fixed in 5a29f4b.

## RACE-038 — Repeated modal shortcuts submit duplicate navigator commands

P1, FM.navigator.focusMenuTree and close. Two Alt+M responses during an unfinished open issued two requests. Repeated Escape could submit a second close. Fixed in 22ad796.

## BUG-004 — The right-click menu targets the wrong player

P1, FM.contextmenu.owner. A right-button event over Bia’s nested label opened Ana’s menu while Ana held keyboard focus. Fixed in bf3a838.

## RACE-039 — An outgoing menu action can fire after a submenu request

P1, FM.contextmenu and FM.core.act. A rapid Right, Down, Enter sequence submitted the previous menu’s leaf after requesting its submenu. Fixed in 2d4f087.

## RACE-040 — A late Continue reply detaches a newer dropdown

P1, FM.continuebtn. A successful reply cleared a later dropdown session after its options were already visible. Fixed in d8a4449.

## A11Y-033 — A late Continue read announces the previous action or time

P1, FM.continuebtn. Two status replies delivered in reverse order announced an old game time after the current one. Fixed in 3fece5b.

## A11Y-034 — An old description survives a change of command

P1, FM.describe. The same focused Continue control changed to Read message and the old description was still spoken. Fixed in f800156.

## RACE-041 — Match sounds outlive their event stream

P1, FMES. The last possession could keep ticking and fast-forward could keep looping while the stream was disconnected. Fixed in e7fff73.

## A11Y-035 — Older match readings interrupt later shortcuts

P1, FM.matchchord. A delayed distance answer interrupted the newer possession reading. A reused screen token could also revive the previous visit’s answer. Fixed in 1bad0bc.

## A11Y-036 — An old simulation moves focus on a later visit

P1, FM.sim. A simulation was overtaken by another screen. Its pending heading focus was applied on a later visit to the original panel. Fixed in ef5ac39.

## A11Y-037 — A shortcut announces a refusal on a different page

P1, FM.bookmarks and FM.core.failPost. The previous page’s bookmark and vacation refusals interrupted the new one and triggered a refresh. Fixed in 5782e4a.

## A11Y-038 — Tab escapes a modal at a radio group

P1, FM.dialog. A selected radio followed by another option at the end of the dialog allowed Tab to move focus out of the modal. Fixed in 77430fc.

## A11Y-039 — A held Enter loses the next conversation reply

P1, FM.conversation. A held answer key sent one request but the new dialogue left focus on the answer button. Fixed in 2962a4f.

## A11Y-040 — A refused message replaces the reading pane return target

P1, FM.messages. A failed message open replaced the return target and continued polling while the old content was visible. Fixed in 6df3dd5.

## A11Y-041 — A retained inbox button changes its subject under focus

P1, FM.msgview. A late inbox reorder kept the focused button connected while rebinding it to another message. Fixed in 7c6358c.

## A11Y-042 — A delayed reading pane steals attachment focus

P1, FM.msgview. Tab reached an attachment while the body was loading. The subsequent body update moved focus back to the reading pane. Fixed in ab89e06.

## A11Y-043 — The unread filter steals a newer cursor choice

P1, FM.msgview. A delayed unread refresh moved focus away from the player’s chosen control after the inbox had already returned. Fixed in b1ac8f1.

## A11Y-044 — An obsolete calendar read interrupts the newer choice

P1, FM.date. A cancelled month failed during a new opening and triggered generic feedback and refresh. A pending flip could override movement within the original grid. Fixed in 72da38e.

## A11Y-045 — A cancelled tactical reading speaks and invalid indices select the first instruction

P1, FM.ti. A cancelled read still requested speech and an invalid index could display a different instruction as current. Fixed in fabb8d2.

## RACE-042 — Repeated set-piece taker commands during one move

P1, FM.takers. Two presses sent two priority actions. A delayed success could steal focus and an old refusal could interrupt another page. Fixed in 618845f.

## A11Y-046 — A set-piece move focuses a similar category or overrides later input

P1, FM.spmove. A shorter name matched a different category first. A successful move also stole focus after the user left the select. Fixed in 0911a07.

## A11Y-047 — Search condition focus moves before the command settles

P1, FM.core.restoreActionFocus. An unrelated body returned during a pending rule action and consumed the intended focus transfer. Fixed in bded835.

## A11Y-048 — A focused slider announces a different value from its position

P1, FM.core and the values stream. A focused playback slider displayed one position while its accessible label described another. Fixed in c8aed1b.

## RACE-043 — A live slider update overwrites an active drag

P1, FM.core.editingSlider. A native value arriving between pointer down and release reset the position chosen by the player. Fixed in 4a5cd8c.

## RACE-044 — A refused history move survives its command

P1, FM.core.historyCommand. A refused Back or Forward remained eligible to restore the cursor on a later unrelated transition. Fixed in 349ea5e.

## RACE-045 — A pending menu blocks the next visit to the squad

P1, FM.contextmenu.open. A pending menu on Ana blocked a new menu on Bia after leaving the squad and returning to it. Fixed in cc878e2.

## RACE-046 — Activation feedback from an earlier visit interrupts a form

P1, FM.core.act, actradio, sayPost and command. Three previous responses interrupted the new form when the player returned to the same screen. Fixed in 2f14d0e.

## A11Y-049 — Cancelled dropdowns announce old failures

P1, FM.dropdown.load and FM.player.subload. A cancelled opening still interrupted the player with a refusal. A delayed submenu could also announce options after the player had moved to a different field. Fixed in 25fe55c.

## RACE-047 — An earlier search closes the new visit’s popup

P1, FM.search. A failed filter on a previous visit sent a close using the current screen’s recycled search id. Fixed in bf3f57b.

## RACE-048 — A queued confirmation survives a screen round trip

P1, FM.core.requestText and FM.dropdown.resolve. An old selection could authorize another command after the player returned to the match screen. Fixed in 6745803.

## A11Y-050 — A delayed squad update removes keyboard focus

P1, FM.dropdown.resolve. Keyboard return to the same role selector before the delayed refresh left focus on the document body. Fixed in 1b459fc.

## RACE-049 — A role commit leaves live controls with no session owner

P1, FM.player.panelRefresh and FM.dropdown. A second Enter and sibling submenu interaction both sent requests with a blank owner while the card was reopening. Fixed in 442853d.

## RACE-050 — A draft from an earlier condition is submitted under the new context

P1, FM.core.refresh and settext. A rule replacement retained the old age draft and sent it under the new context when the user pressed Tab. Fixed in 5905bfa.

## RACE-051 — A replaced rule inherits the previous checkbox state

P1, FM.core.preserveCheckedValue and toggle guards. An unchecked replacement rule initially appeared enabled while the old command was pending. Fixed in b7473d0.

## RACE-052 — A delayed body overwrites a live progress update

P1, HtmlRenderer and Companion live values. After a newer progress event, a delayed body returned the visible percentage and screen-reader description to an earlier state. Fixed in bd46b27.

## RACE-053 — A delayed match heading loses the latest score

P1, SseStreamer, match score rendering and Companion. A goal reported before the heading appeared was lost. An older report could also replace the current score during a refresh. Fixed in f6e1378.

## RACE-054 — A new match stream inherits the previous possession cadence

P1, resetMatchCues. The first cue on a fresh connection could use the old attacking distance, pan and flight level before the first new readings. Fixed in 68ab064.

## A11Y-051 — A quiet reconnect retains the earlier commentary line

P1, Companion FMES.open. A quiet stream after a disconnect left the old goal commentary in the persistent live region. Fixed in a8b4012.

## A11Y-052 — Keyboard focus disappears at the minimum of an amount field

P1, FM.core.step. A money control without a preset list lost keyboard focus when its decrease button became unavailable. Fixed in 08b0ea8.

## A11Y-053 — A focused number field retains the rejected value

P1, FM.core.setvalue and refresh. Enter left an out-of-range holiday duration in the focused field even after the reply and body agreed on the accepted number. Fixed in c8ae96b.

## A11Y-054 — An earlier refusal cancels the next interview question

P1, FM.core.act and FM.conversation. A delayed refusal for one answer erased the handoff for a second selection, leaving focus on its recycled button. Fixed in 3da1de6.

## RACE-055 — Repeated Enter sends several standalone message activations

P1, FM.messages.open. Four Enter events submitted four requests while the first message was still opening. Fixed in afbea2a.

## A11Y-055 — An earlier reading pane takes focus for a new email

P1, FM.messages.focusBody. The first email's content received focus as the second email was opening, preventing the second response from completing its handoff. Fixed in 25f4b30.

## A11Y-056 — Alt+Left follows a retired email label on a later visit

P1, FM.messages and FM.core. A screen round trip let an unrelated button with the same id receive focus. Fixed in 34d0478.

## Rejected hypothesis — Wrong first modal message

A controlled response with a different message id consumed the client's handoff (artifacts/stability-modalbefore.log). That test bypassed the actual server contract. MessageViewSurface.OpenNow records the verification key. TryBuildSection waits for a matching first delivery, and AccessibilityServer checks the streamed delivery before completing it. The injected first-body mismatch is therefore insufficient evidence of a reachable defect. Removed that temporary scenario. Retained the valid provisional-pane and delayed focus checks. No product change for this hypothesis.

## RACE-056 — An old menu browser request blocks a new visit

P1, FM.navigator.changeModal and FM.core. Returning to the same screen allowed a previous menu request to block Alt+M. Fixed in 3ce89d7.

## RACE-057 — The menu accepts an extra command before the new body appears

P1, FM.navigator. The command guard ended at the reply, permitting another Enter, Alt+M or Escape before the next screen appeared. Fixed in af1e3b3.

## A11Y-057 — A zero-result filter leaves Alt+M without a keyboard target

P1, FM.navigator.focusMenuTree and focusBox. The browser treated a filtered title-bar tree as absent and tried to open a modal. Fixed in 743af9f.

## A11Y-058 — Down Arrow selects a hidden tree item

P1, FM.navigator.key and setExpanded. A result hidden by a manual collapse received the only tab stop while focus remained in the input. Fixed in cbc9ecd.

## A11Y-059 — Previous descriptions and status readings interrupt a reopened screen

P1, FM.describe and FM.continuebtn. Returning to the same screen and command made an obsolete description and status audible. Fixed in 5f5da47.

## BUG-005 — A recycled table row disappears from a supposedly complete window

P1, StreamedTableReader, HtmlRenderer and ScreenWalker. A row that became unavailable after scrolling returned a null model. A missing row was skipped by the renderer without an incomplete status. Fixed in 1036e2f.

## BUG-006 — A short page is reported complete despite the known native count

P1, StreamedTableReader, StreamedTableLoader and FixtureScheduleLoader. The first failed row realization was treated as a normal end even when the observed count required more rows. Fixed in 3457c59.

## RACE-058 — A partial search window is accepted after an interrupted observation

P1, SearchFilterProgress and SearchableDropdownAdapter. A missing or inconsistent window could be followed by a matching active count and immediately treated as stable. Fixed in 71a2a5d.

## A11Y-060 — The next search is lost during a pending selection

P1, FM.search. Typing in a different field and pressing Down while the previous choice was pending left the new text with no results. Fixed in 0f2b250.

## A11Y-061 — Delayed menu levels take focus from a different field

P1, FM.dropdown.resolve and back. A result arriving after Tab to another selector pulled focus back to the original menu. Fixed in aa41aee.

## RACE-059 — Opening a calendar discards the pending dropdown selection

P1, FM.date.openCal. Tab and Enter on a date field sent a close against the menu that was still confirming the previous choice. Fixed in b6afa12.

## RACE-060 — A calendar sends a second close for the same search session

P1, FM.date.openCal and FM.search.cancel. Tab from an active search followed by Enter on a date field sent two close commands. Fixed in 38091fe.

## A11Y-062 — Alt+Enter selects a date instead of continuing

P1, FM.date.key. The day grid consumed Alt+Enter as a date selection and Alt+Left as day navigation. Fixed in 5236a59.

## A11Y-063 — A held key retries a refused date

P1, FM.date.gridKey. A repeated keydown sent a second date command after the first response had released the pending guard. Fixed in 6a18f7f.

## RACE-061 — A pending calendar opens a replacement rule

P1, FM.date.openCal. A search close replaced a rule behind a focused date button. The client's pending request opened the new rule with its new capability. Fixed in 4ea2040.

## BUG-007 — An answer returning to a rebuilt panel loses its label grace

P1, MarkerHold.Apply. Replacing an answer with another while retaining the number of controls kept its old grace counter. A returning answer exposed the unlabeled marker immediately. Fixed in 3fd707a.

## RACE-062 — A late body reverts a live slider

P1, HtmlRenderer and FM.core.preserveCheckedValue. A delayed response restored the prior range and value over a newer live update even with no edit pending. Fixed in a762c04.

## A11Y-064 — A previous search removes focus from a new query

P1, FM.search.onInput and run. Typing in a search field after a successful choice but before its body arrived lost focus and cancelled the next filter. Fixed in 0346c18.

## RACE-063 — A search popup opens after its original visit ended

P1, FM.core.requestText. A queued popup survived a round trip to another panel before the original body arrived. The client sent a search open even though the interaction had been abandoned. Fixed in 02f9733.

## A11Y-065 — Enter after a dropdown choice is silently lost

P1, FM.dropdown.resolve and prime. An ordinary root select kept its loaded marker after the native session ended. A new Enter before the body arrived hit the exhausted list. Fixed in 807a4c5.

## A11Y-066 — A held key reopens a closed dropdown

P1, FM.dropdown.key. A held Enter reopened the menu after a refusal and the body refresh, without a second deliberate activation. Fixed in 25191cf.

## A11Y-067 — Alt+Enter submits an unintended tactical change

P1, FM.ti.key and FM.spmove.key. With a tactical option highlighted, Alt+Enter submitted it instead of using Continue. Both the instruction selector and the set-piece destination reproduced the same shortcut error. Fixed in 3684b63.

## RACE-064 — A confirmed set-piece move can be submitted twice

P1, FM.spmove.key and commit. A new Enter on the old select after acknowledgement and before the body sent a second activation against a spent move handle. Fixed in ce577bf.

## RACE-065 — Reviewing a just-confirmed instruction submits it again

P1, FM.ti.commit and key. An acknowledged instruction retained a loaded select until the body arrived, so a fresh Enter submitted the same action again. Fixed in 26e8371.

## RACE-066 — A late dropdown close removes the current search

P1, DropdownSessionManager.Close. An ordinary dropdown close with an owner id invoked shared teardown when the ordinary stack was already gone. A replacement search received HideDropdown. Fixed in 177579b.

## RACE-067 — A button on the previous player acts on the new card

P0, FM.player.toggle and open. A rapid switch across three cards left the first card open and its button sent a selection for the third player's session. This was reproduced in controlled transport. Fixed in 4063376.

## RACE-068 — Opening a player card races the previous search close

P1, FM.player.toggle. Leaving the search and activating the card issued a second close against the same field. A delayed search response could then release the new card's session. Fixed in 9417876.

## A11Y-068 — A delayed cursor restore overrides manual movement

P1, CursorMemory.RecordPosition. A saved row appeared after the player moved from the temporary header to Filter. The pending restore moved the cursor back to the earlier row. Fixed in 6ed62a1.

## BUG-008 — A repeated load restores an already closed panel

P1, PanelTracker.OnPanelReady. A second callback for the same loading or deferred panel added another copy to the history. Closing it once restored the closed panel. Fixed in 61ef6de.

## BUG-009 — Closing a nested loading screen enables the underlying screen too early

P1, PanelTracker. When an inner loading screen closed, the outer one acquired an ordinary cursor and stopped deferring other panels. Fixed in 27ff82a.

## EXP-001 — Dialog close clears the restored reading profile

P1, PanelClosedPatch.Postfix. The test host restored Home and activated its profile. The hook then cleared the active profile. Isolated 6f3539b on codex/stability-panel-profile. No change to the audit candidate pending native qualification.

## BUG-010 — Closing a browsed window restores its closed instance

P1, PanelTracker.OnPanelClosed. Cycling to a stacked window or jumping to its Continue control left that window in history. The next close restored its own stale entry. Fixed in 16a35ec.

## A11Y-069 — A short visit overwrites the saved row with a loading fallback

P1, CursorMemory.CommitCursorPosition and NavigationSession. A second dialog opened during deferred restoration. The temporary header replaced the original saved row and the next return lost that row. Fixed in d363c66.

## A11Y-070 — A second rescan silently jumps to an obsolete control

P1, CursorNavigator.RescanPanel. The cursor moved from a vanished button to Filter and announced it. A second rebuild reused the old label and pulled the cursor back without an announcement. Fixed in 1fc4ca5.

## EXP-002 — Paged rows and page totals diverge during harvesting

P0, StreamedTableLoader. A controlled change from 100 to 120 rows retained two pages. Shrinking a second page to 20 rows returned an empty page. Two changes or a change during scrolling mixed rows from different generations. Isolated candidate 7ff93b3 on codex/stability-table-snapshot.

## EXP-003 — The full fixture schedule loses rows and combines distinct lists

P1, FixtureScheduleLoader. The schedule kept the initial cap after the list grew, flagged a valid shrink as incomplete and mixed fixture generations on further changes. Isolated candidate 992d926 on codex/stability-table-snapshot.

## RACE-069 — A previous search clears the active dropdown

P1, FM.dropdown.load and FM.search.cancel. Shift+Tab from City to Role and Enter opened Role before the search close returned. The late reply cleared the new owner and left the menu unusable. Fixed in b681d88.

## RACE-070 — Typing into a search drops the preceding selection

P1, FM.search.run. Tab to City and type before Role finishes. The search claimed dd, so the Role reply was discarded. The choice had no speech or accompanying body read. Fixed in a210fff.

## RACE-071 — A late player panel takes ownership back from the current search

P1, FM.player.open and FM.search.run. An open panel returned after the search list appeared. It replaced the search owner with the card id, keeping obsolete menu controls on the page. Fixed in b27e25d.

## EXP-004 — A closed search is dereferenced on the next dispatched slice

P1, SearchDropdownSession.Open and Filter. A controlled render between dispatches cleared the search adapter. The visibility check, initial filter and legacy row read each produced a null reference. Isolated candidate 0434ead on codex/stability-search-session.

## EXP-005 — A closed search publishes retired choices

P1, SearchDropdownSession.Filter. The legacy search returned a selectable Porto item and retained one choice after teardown between reading and publishing. The closed session rejected the later selection. Isolated candidate 0434ead on codex/stability-search-session.

## RACE-072 — A search typed during date confirmation is lost

P1, FM.search.waitForDropdown and FM.core.replaceBody. A new search took ownership before the accepted date could trigger its hard refresh. The next filter was never delivered. Fixed in 8d99f5c.

## RACE-073 — A rejected date still opens the next dropdown

P1, FM.dropdown.load. Enter on Role during a date change sent an open request after the date was refused. A successful hard refresh could also cancel the pending intent during DOM replacement. Fixed in 559917e.

## RACE-074 — A player card sends a close command for a calendar

P1, FM.player.toggle. Activating Ana while a date was being committed emitted a dropdown close for the calendar. The player card also needed to verify its label after a full rebuild. Fixed in 2c8030c.

## EXP-006 — A dropdown retries after losing its native screen

P0, DropdownSessionManager.WaitForPopupWithReshow. Teardown left 155 unnecessary polls. A changed panel still received a second ShowPopup. Candidate e672e0a on codex/stability-dropdown-owner.

## EXP-007 — A stale dropdown scrolls or prepares a choice after a screen change

P0, DropdownSessionManager.ResolveAndPop. The old owner could still scroll and report readiness after its binding changed. Candidate e672e0a on codex/stability-dropdown-owner.

## EXP-008 — A disabled dropdown can reopen and prepare a selection

P0, DropdownSessionManager. A control disabled after initial opening still accepted a retry and row preparation. Candidate cffd91c on codex/stability-dropdown-owner.

## PERF-001 — Repeated screen IDs scan every previous suffix

P2, IdRegistry.Allocate. The per-render shared pool performed a quadratic number of lookups and string allocations for repeated element keys. In a synthetic 2000-key repetition the baseline allocated 146,604,032 bytes. Fixed in 6f713da.

## BUG-011 — Malformed live updates disrupt the Companion listener

P2, the values event listener. JSON null and an unexpected property name caused two unhandled exceptions. Non-string entries could also replace a label with invalid text. Fixed in ff0b2c0.

## RACE-075 — A delayed update restores an obsolete player name

P1, the values listener and FM.core.refresh. An older live update rewrote the current player label. A body read before a newer event could also overwrite that event when its response arrived last. Fixed in 43959a5.

## RACE-076 — An early live update is lost before its control exists

P1, FMES values and FM.core.refresh. The server registered a new label before its HTTP response was delivered. A newer event arrived first and was discarded, leaving the earlier label on the page. Fixed in 8d2c615.

## EXP-009 — Name-only revisions are timed as new reads behind a filter

P2, PlayerNameRequests.NameObservation. A trailing filter or Navigator signature caused the SSE poll timestamp to replace the earlier native callback time. Isolated candidate e46174c on codex/stability-name-observation.

## RACE-077 — The preceding screen owns updates after an optimistic body arrives

P1, live value ownership. Two reads for a new screen preceded its notification. A newer player name was attributed to the preceding screen and discarded on the second render. Fixed in 5b98e4c.

## EXP-010 — A detached source throws and leaves an obsolete value visible

P1, LiveValues.Snapshot. A failed detached read was removed from tracking without signaling a replacement body. The ordinary marker path did request one. Isolated candidate 8e19bd1 on codex/stability-live-source.

## RACE-078 — Refocusing a rejected text field leaves the rejected value visible

P1, FM.core.settext and refresh. Tab submitted a text edit and focus returned before the refusal. The native body supplied Existing but the browser still displayed Unavailable name. Fixed in 24d7841.

## RACE-079 — An older reply announces a superseded edit

P1, FM.core.sayPost. Two intentional text submissions produced two acknowledgements. The reply for Alpha arrived after Beta and spoke the obsolete choice over the newer result. Fixed in b6f0cb4.

## EXP-011 — An ordinary button can overtake a pending edit

P0, FM.core.requestText. Tab submitted the text and Enter sent Confirm before the edit reply. The two requests could arrive out of order. Candidate 3fbee89 on codex/stability-form-order. The test proves the ordering risk without observing a native write.

## EXP-012 — A closed or changed calendar still receives confirmation

P0, DateSelectorSession.Apply. Between selecting a day and confirming it, the simulated widget closed, the date became unavailable or the field was replaced. All three cases sent Confirm and returned success. Candidate 8596553 on codex/stability-date-owner.

## EXP-013 — A destroyed panel interrupts all pending callbacks

P1, PanelOpenedObserver.DrainPending. A failed attachment read escaped the per-panel failure boundary and delayed two queued callbacks and both follow-up drains. Candidate 78a0170 on codex/stability-panel-callbacks.

## EXP-014 — A missed Back click authorizes an unrelated later event

P1, PanelHistoryBackPatch. An unused explicit permit survived the click window indefinitely. This also occurred when a button armed both allowances. Candidate 5e52a96 on codex/stability-panel-callbacks.

## EXP-015 — An obsolete history command renews the form bindings

P1, NativeEditSessionRefresh.DrainPending. The original operation still caused a renewal after a detached or moved button, a changed event or a replaced command. Candidate eb770c0 on codex/stability-edit-owner.

## RACE-080 — A waiting history shortcut runs on another screen

P1, FM.core.historyCommand. A Back intent waited for a confirmed index. An unrelated screen change overtook the request, and the shortcut ran against the new page. Fixed in c26a434.

## EXP-016 — A disappearing indicator interrupts pitch capture

P1, PitchNameLookup.FindShirt. A missing ancestor indicator caused a null dereference before the action could be verified. Candidate b8a9959 on codex/stability-pitch-identity.

## EXP-017 — A player action can bypass identity checks

P0, PitchActionHandle and PitchMoveSourceHandle. Without a movement phase, a role command reached a different person. A missing person or reference also allowed the action. Candidate b8a9959 on codex/stability-pitch-identity.

## A11Y-071 — A pitch menu offers a movement without an available source

P1, FM.pitch.openActions and doAction. A cell with no movement handle exposed Change pitch position as an enabled menu item. A missing role had no feedback. Fixed in f75f24e.

## A11Y-072 — A held pitch key selects the first menu action

P1, FM.pitch.key. Holding Enter to open the menu immediately sent the role action on the repeated keydown. A held key could also cross into the destination grid. Fixed in 5bc716b.

## A11Y-073 — Tab leaves the pitch menu or the destination grid open

P1, FM.pitch. Tab reached the next control, but both the local menu and the movement grid remained available to the reader instead of restoring the browse grid. Fixed in 9dced59.

## A11Y-074 — A replaced destination cell loses focus after a move

P1, FM.pitch.doMove. The destination grid was rebuilt while a response was outstanding. Its focused replacement was treated as a focus departure and the confirmed move left focus on the document. Fixed in d1f1069.

## A11Y-075 — Early lineup update left focus on the origin

P1, FM.pitch.restoreMove returned to the origin as the move identity changed. The later confirmation lost its destination. Preserve the temporary focus for the outstanding request and follow the confirmed destination while the user stays there. Fixed in 3d1152c.

## A11Y-076 — Refresh dismissed the pitch menu without a move handle

P1, FM.pitch.restoreMenu required a move handle even for an unchanged role or instructions menu. Use the first available command identity, and verify that the selected action still matches. Fixed in f6bb2b6.

## RACE-081 — A cancelled instruction read ignored new input

P1, Escape marked the in-flight read cancelled and a new key could not reactivate it. Leaving the select also left old movement keys eligible on return. Discard abandoned keys and reuse the read only on renewed input. Fixed in 5e6f5ac.

## EXP-018 — A replacement instruction editor accepts an old action

P0, TeamInstructions.WithPairEditor. The read and click paths searched for any active card again. A replacement panel or a changed binding with identical option names received the old click. A later replacement could also falsely confirm the selection. Candidate 14adcbb on codex/stability-pair-editor.

## EXP-019 — A disabled instruction option receives a simulated click

P1, TeamInstructions.RemoteSet. The option lookup matched the label without checking the button's enabled state. Candidate 14adcbb on codex/stability-pair-editor.

## RACE-082 — A missed dialog replaced the current page after reconnection

P1, the first event after reconnect repeated the original owner, leaving its visit revision unchanged. An earlier body from a missed intermediate dialog replaced the confirmed page. Compare every screen observation when accepting the body and preserve visit identity for live commands. Fixed in 9b044cd.

## RACE-083 — A pending dropdown used the wrong keyboard intent

P1, FM.dropdown.buffer ignored fresh input after cancellation and retained old keys across a focus round trip. Discard abandoned movements and reuse the outstanding read only on renewed intent. Fixed in 9c4c3cb.

## RACE-084 — Reopening a dropdown could race its own close

P1, the client sent a second open while a close against the same id remained outstanding. The server checks only the current owner id. A late close could target the new session. Track the pending close per id and release only renewed intent that still matches the live control. Fixed in 0ea444d.

## RACE-085 — An old search condition blocked its replacement

P1, FM.core.pendingButtonAction used the button id alone within a page. A replacement rule kept the id and inherited the old action guard. Check the native command context and suppress old button and checkbox feedback on the replacement. Fixed in fc5e3db.

## RACE-086 — An earlier condition adjustment spoke over a newer value

P1, FM.core.step used the unguarded feedback path. A delayed response announced 12 after the replacement control showed 16. Use the existing edit guard for a select and its native command context. Fixed in 4790797.

## EXP-020 — Sort feedback survives a detached or changed column

P1, HeaderHandle.Activate. The delayed callback read and announced a detached or hidden header, a replacement column and a previous screen. Candidate 1ce576d on codex/stability-sort-feedback.

## EXP-021 — Two quick sorts interrupt speech with the same result twice

P1, HeaderHandle.Activate. Two handles observed the final sort state independently. Candidate 1ce576d on codex/stability-sort-feedback.

## RACE-087 — A delayed page turn returned to a new visit

P1, the table pager checked only its owner token. Leaving and returning to the same table allowed a stale response to speak and trigger another body read. Clear outstanding turns at a screen transition and accept each remaining reply once. Fixed in f720d2e.

## RACE-088 — An HTTP-only screen round trip revived an old action

P1, FM.core.act and related feedback relied on the screen token and the stream revision. Two intervening bodies could expose another page and return before the stream tick. Bind replies to both kinds of observation. Fixed in b05f8fc.

## RACE-089 — Delayed readouts interrupted a subsequent visit

P1, Alt+I, Continue status and match readouts accepted old speech after a body-only screen round trip. A tap from the earlier visit could also turn a fresh press into a double tap. Reuse the visit guard for all three. Fixed in ac3f8a7.

## RACE-090 — Shortcut refusals returned to a later visit

P1, delayed holiday, bookmark and Continue replies spoke after a body-only departure and return. Apply the originating visit guard and limit Continue refusal deduplication to the same visit and command context. Fixed in 4eca38e.

## RACE-091 — A queued key reached a later shortcut editor

P0, FM.keycapture.press allowed a queued key to dispatch to a reused field after a body-only round trip. Require the same visit before sending the key or processing its response. Fixed in 2ba48fe.

## EXP-022 — Chart reduction can act on a different row or screen

P0, SingleAttributeChart.Reduce and CellHandle. The automatic reduction created a handle with no native row or screen identity. The isolated model clicked a different bound row and a previous screen. Candidate cbe944b on codex/stability-attribute-chart.

## EXP-023 — Chart reduction can click the wrong kind of control

P0, the same path activated a replacement button or rechecked a now-clear toggle. Candidate cbe944b on codex/stability-attribute-chart.

## EXP-024 — An incomplete relationship can hide the mentoring key

P1, MentoringDiagram. A visible but unbound arrow was discarded while other arrows produced a table and hid the legend. Candidate 20c9cdb on codex/stability-mentoring-matrix.

## EXP-025 — A mentoring table can misrepresent its players or directed pairs

P1, repeated person ids, duplicate edges and self-relationships produced a misleading matrix. Candidate 20c9cdb on codex/stability-mentoring-matrix.

## EXP-026 — Missing results can create a false winning streak

P1, TeamFormReader.ReadList. A missing binding or chronological slot collapsed two wins into a consecutive run. Duplicate positions and conflicting values also produced false results. Candidate 57c4f22 on codex/stability-team-form.

## EXP-027 — A hidden form list can replace the visible result

P1, TeamFormReader.FindTyped. The named wrapper path used the first list even when hidden. Candidate 57c4f22 on codex/stability-team-form.

## EXP-028 — Hidden positions can displace visible recruitment controls

P0, PositionPicker. The capture could choose a hidden indicator or hidden button for the visible position. Candidate 4d80b9f on codex/stability-position-picker.

## EXP-029 — An ambiguous position picker omits choices

P1, repeated slots, multiple buttons, unnamed and unsupported positions produced a partial grid. Candidate 4d80b9f on codex/stability-position-picker.

## BUG-012 — Additional match statistics disappeared during formatting

P1, MatchStatsHtml.FoldCell discarded a third value whenever a tally and percentage were present. Limit the special formatting to exactly two nonempty leaves and preserve source order otherwise. Fixed in 5bd1854.

## EXP-030 — Hidden match statistics displace the current team or value

P1, MatchStatsTableReader. Hidden rows, team headers, labels and value containers produced stale or misattributed statistics. Candidate bd0703d on codex/stability-match-stat-reader.

## EXP-031 — An incomplete comparison silently omits information

P1, MatchStatsTableReader.TryReadRow accepted a missing team value, extra wrapper or second visible label. Candidate bd0703d on codex/stability-match-stat-reader.

## EXP-032 — A missing player rating shifts the remaining history

P1, FormRatingsReader.TryReadModel. Missing ratings and absent positions were discarded. Duplicate and invalid indices read as valid matches. Candidate e65ea4c on codex/stability-player-form.

## EXP-033 — A hidden player form can supply a previous rating

P1, FormRatingsReader. Hidden streamed lists and hidden realized bindings could override the active display or the column caption. Candidate e65ea4c on codex/stability-player-form.

## EXP-034 — A secondary squad flag can acquire the primary badge's action

P0, StatusFlagsReader. When the visible badge was unresolved, an overflow entry appeared first and could inherit the button label. Candidate 95a8d8f on codex/stability-status-flags.

## EXP-035 — A detached badge can supply another cell's status

P1, StatusFlagsReader.FindExpandingList. The ancestor walk accepted a widget before proving that it belonged to the requested cell. Candidate 95a8d8f on codex/stability-status-flags.

## BUG-013 — The final table window overflowed at the integer limit

P2, TablePaging, StreamedTableReader and StreamedTableLoader. Page-count addition and the end index could wrap. Use bounded arithmetic at the native integer limit and omit the impossible one-past-end probe. Fixed in f28e0a4.

## BUG-014 — A malformed score revision can block all subsequent score updates

P2, Companion score stream. An infinite revision replaced the score and prevented later legitimate scores from passing the ordering check. Reject invalid sequence numbers before updating the heading or the cached score. Fixed in dd9c029.

## RACE-092 — An old set-piece reply refreshes a later visit

P1, FM.takers.submit. A delayed reorder response could restore the previous player after a body-only departure and return with a reused button id. Check the full visit before applying feedback, focus or the follow-up read. Fixed in b6d97ef.

## RACE-093 — A delayed Unread filter speaks over the reopened inbox

P1, FM.msgview.refreshUnread. After returning to the same token without an intervening stream event, a previous filter reply could speak and schedule another cursor restore. Require the complete visit in the existing return guard. Fixed in b6d97ef.

## RACE-094 — An old menu count speaks after the player returns

P2, FM.navigator.announceCount. The pending timer could speak a stale count when the menu returned between stream ticks. Require the original visit and the live input. Fixed in b6d97ef.

## RACE-095 — A calendar can block refresh after the body changes screens

P1, FM.core.refresh. An earlier body that returned a new screen after the date picker opened left its interaction gate closed. Abandon the old popup on a changed token before replacing its controls. Fixed in 05730b1.

## RACE-096 — Queued commands outlive the match selection that authorized them

P1, FM.core.requestText and FM.dropdown.resolve. In the command model a token round trip without stream events let a stale selection authorize a confirmation or playback. Require the original visit for the selection and its follow-up. The full browser gate also releases open interactions on a body change. Fixed in 05730b1.

## RACE-097 — The final squad read can follow a player into a later visit

P2, FM.dropdown.resolve. The last role update remained eligible after a body-only departure and return. Use the selection visit for the delayed reread. Fixed in 05730b1.

## BUG-015 — A malformed audio switch enables a pending sound

P2, FM.soundsettings.load. Coercing a string such as false to truthy could enable the wing drones and activate pending levels. Require a real boolean and finite slider values. Fixed in 3e8711e.

## BUG-016 — An inherited name can schedule a phantom metronome

P2, FM.metronome.set. A property inherited from the object prototype could start a beat chain for an unknown zone. Check the map's own keys. Fixed in 3e8711e.

## BUG-017 — An inherited name reaches the sound source

P2, FM.audio.play and playDirect. A prototype property could be passed as a decoded buffer. Store decoded buffers in a dictionary without inherited keys. Fixed in 3e8711e.

## BUG-018 — A nonfinite match reading replaces a pending position

P2, Companion audio channels. Infinite values could replace delayed readings and produce invalid gain targets. Require finite inputs before changing position, cadence, level or stage. Fixed in 6dcacb4.

## BUG-019 — An out-of-range position amplifies the touchline bed

P2, FM.drone.set. A value four times the normalized position yielded four times the intended amplitude. Clamp the signed reading before storing or applying it. Fixed in 6dcacb4.

## BUG-020 — Integer overflow can drop or interrupt a distant match cue

P2, ShotOneShot, DefenceOneShot and PutInPlayOneShot. Subtracting two signed slices in 32 bits could report adjacent events at opposite extremes or throw when taking the absolute value. Use a signed 64-bit difference in the four dedupe checks. Fixed in 9ac9c33.

## EXP-036 — Partial commentary windows skip late match events

P1, MatchBallLocation. Five scans reported the playback index even when the event list stopped earlier. In the controlled model, a late goal, restart, defence, shot and turnover were all lost. Candidate 1cf5502 on codex/stability-event-window. Native list timing and live event delivery require qualification.

## RACE-098 — An older viewer can reverse the latest possession claim

P1, TurnoverClaim.Observe. A scan captured before the latest possession could arrive late and move the shared bookmark backwards or repeat a claim. Reject a live scan that does not advance the index, retaining the explicit reset on a break. Fixed in 6d711cd.

## EXP-037 — A hidden server group can supply the visible search state

P1, OnlineLobbySurface.ReadSearchState. The first matching group could belong to a hidden browser or a previous layout. The model returned an obsolete row count and an ambiguous owner. Candidate 3301623 on codex/stability-lobby-visibility.

## EXP-038 — An invitation can announce a hidden account

P1, OnlineLobbySurface.InviteButtonLabel. The model accepted an invisible account, action or enclosing row as the source for an invitation name. Candidate 3301623 on codex/stability-lobby-visibility.

## EXP-039 — A hidden template can supply the invitation title

P2, OnlineLobbySurface.InviteTitleElement. The first template could hide the actual visible heading or choose an ambiguous title. Candidate 3301623 on codex/stability-lobby-visibility.

## EXP-040 — A recycled league row can direct removal to a different nation

P0, LeagueTableContext, LeagueRowHandle and DropdownSession. The controlled row kept its index while Portugal changed to Spain. Both its removal and rule controls still resolved. The model also covered the open dropdown after its anchor changed. Candidate 8cdad0f on codex/stability-league-owner.

## EXP-041 — An unready or ambiguous league control can be exposed as actionable

P1, LeagueTableContext and LeagueRowHandle. Rebinding, hidden nation text, duplicate rows and hidden or disabled controls still returned an actionable element in the model. Candidate 8cdad0f on codex/stability-league-owner.

## EXP-042 — Another request can clear the screen guard on a deferred action

P0, ServerHandles.Run and Handle. The registry stored the originating screen on a shared handle. A second call with no screen cleared the first request's guard. The held callback then activated after the model moved from A to B. Candidate 92e8e54 on codex/stability-deferred-owner.

## EXP-043 — A protected write can reach a replacement field

P0, AccessibilityServer and ServerHandles. The protected route passed the submitted body to the ordinary setter even when the current handle represented a plain field or shortcut. The modeled response could repeat the submitted value. Candidate 3e1006d on codex/stability-protected-entry.

## EXP-044 — A protected write can expose a value during a native callback

P1, StopHandle.SetText and SetProtectedText. The field type could change during a write, exposing the value to the response. An exception containing the value could also escape to a generic diagnostic. Candidate 3e1006d on codex/stability-protected-entry.

## BUG-021 — A focused password draft becomes ordinary visible text

P0, Companion morph. A password field and an ordinary text field reused one id. Preserving the active value while the type changed exposed the old draft in the new input. Fixed in 2ca482a.

## BUG-022 — A renamed protected field inherits a previous draft

P1, FM.core.localPasswordValue. Reusing an id with a different accessible label could retain the old protected value. Compare the label and command context in both replacement paths. Fixed in 2ca482a.

## RACE-099 — An old context-menu reply can trigger a new read

P1, FM.contextmenu.open. A body-only departure and return left an earlier menu request eligible to capture the old page and trigger a read. Use the complete screen visit for the request and the duplicate guard. Fixed in d86e60a.

## RACE-100 — A menu snapshot survives a close delivered through the body

P1, FM.core.refresh. A close that reached the browser without a stream notification retained the original menu snapshot into later visits. Fixed in d86e60a.

## RACE-101 — An intervening body leaves an obsolete simulation arrival armed

P1, FM.sim and FM.core.refresh. A later visit to the anticipated panel could focus the old heading even after a different panel had arrived. Fixed in d86e60a.

## EXP-045 — Distinct profile bindings accumulate cursor positions

P2, FM.core.pos. The controlled run retained 8756 positions after 10,000 transitions even though native history held only 19. This is an observed growth pattern under synthetic identities. Candidate 37b2909 on codex/stability-cursor-cache.

## RACE-102 — A late search value can replace another text field

P1, FM.core.applyPlainValue. A search result could overwrite an ordinary editor after its id was reused. The same path could write into a protected input. Require a searchable control or its disabled text representation and discard the obsolete cached value. Fixed in 8a3b940.

## RACE-103 — A plain value update can erase a nested control

P1, FM.core.applyPlainValue. A late caption could replace a button's entire child tree after its id was reused. Protect structured content and discard the obsolete cached text. Fixed in acdbcf4.

## BUG-023 — An unknown toggle state clears a selection

P2, applyLiveValues. The default false branch interpreted an unrecognized state as a deselection. Keep the state on an unknown token. Fixed in acdbcf4.

## BUG-024 — Invalid slider bounds replace an audible value

P2, applyLiveValues. Reversed bounds or an out-of-range value could make the browser clamp a slider while it reported a contradictory caption. Fixed in acdbcf4.

## EXP-046 — A mismatched answer can consume the next name request

P1, PlayerNameRequests.OnName. The controlled source returned a foreign reference on a pending key. Removing the request before verifying the record caused its later valid response to disappear. Candidate 15480d8 on codex/stability-name-callbacks.

## EXP-047 — Two controlled requests on one key can lose their answers

P1, PlayerNameRequests.NameFor and OnName. A synchronous cached answer on a reused key displaced the pending request for a different record. Candidate 15480d8 on codex/stability-name-callbacks.

## A11Y-077 — Held Enter reverses attribute sorting

In Chromium two Enter keydowns with a single release reversed the expected descending order to ascending. The same gesture now leaves Passing, Pace and Vision in descending order with the correct aria-sort. A new press reverses the order and retains header focus. Fixed in 1277f5c.

## A11Y-078 — Held Enter dismisses an opening calendar

Two Enter keydowns before the February response left focus on the opener instead of February 29. The same controlled response now focuses day 29, passes the grid accessibility audit and retains ordinary date selection. Fixed in 1277f5c.

## A11Y-079 — Held Enter closes a player card after the response

On the completed response a repeated keydown cleared the current player before a genuine selection. The same gesture now keeps the card open, and a separate Profile press emits exactly one selection with focus back on the card. Fixed in af46f78.

## A11Y-080 — A held inbox key interrupts return focus

P1, FM.msgview.open. A repeat after the command reply left a second pending intent, interrupting unread-row focus on return. A held Enter now leaves the original open and return intact. Fixed in 3228c19.

## RACE-104 — A second inbox choice reports a false error over a completed modal

P1, FM.msgview.open. A genuine second press after acknowledgement but before the body had arrived prompted a false missing-message notice and an extra read. A confirmed modal now supersedes the older list intent. Fixed in 3228c19.

## RACE-105 — An undispatched message crosses a return to the same inbox

P1, FM.msgview.open. The original command reached a new DOM row in another visit with the same inbox id. An intervening body or screen event now revokes the selection. Fixed in 3228c19.

## RACE-106 — A stale failure interrupts a later inbox visit

P1, FM.msgview.open. A failed read after a return to the same inbox triggered a warning and reread there. The old visit now releases its own pending intent without interrupting the reader. Fixed in 3228c19.

## RACE-107 — A history shortcut survives an HTTP-only departure and return

P1, FM.core.historyCommand. The first provisional body had no history index and a different owner. On returning to the original page an old Back command dispatched. The visit counter now cancels the stale command for both shortcuts and the native button. Fixed in dc81d16.

## EXP-048 — A new card opens before a root choice settles

P1, FM.player.select. A second deliberate press sent another panel request before Instructions had returned. The isolated experiment closes the inline controls and uses the existing selection gate. Candidate 2817c7a on codex/stability-card-leaf.

## EXP-049 — An activation overtakes the selected player command

P1, FM.core.requestText. In the model an activation was already sent when the first choice was still in flight. The isolated guard preserves the current reply and prevents an unconfirmed action. Candidate 2817c7a on codex/stability-card-leaf.

## EXP-050 — A positive reply releases a command before its destination is known

P1, FM.player.select. The first experimental guard released a command after the affirmative reply but before the new page was available. Wait for the relevant body and recheck the visit. Candidate 2817c7a on codex/stability-card-leaf.

## EXP-051 — An activation follows a recycled id to another player

P0 model, FM.core.requestText. A same-page replacement changed the visible name behind a queued command. The prototype rejects a changed or unavailable target before dispatch. Candidate 2817c7a on codex/stability-card-leaf.

## RACE-108 — A stale settings page erases a persistence warning

P1, FM.soundsettings. A body started before a failed write erased the visible persistence warning when it arrived. The write result now survives that single stale read. Fixed in cb7c5d2.

## RACE-109 — A stale settings page restores a resolved warning

P1, FM.soundsettings. A previously failed write was followed by a successful master change, yet an older body restored the old warning. The pending read now respects the successful write. Fixed in cb7c5d2.

## PERF-002 — Live snapshot allocation

P2, LiveValues. The snapshot allocated a growing dictionary for every populated read. Defer the size reservation until the first successful read and preserve the uncounted stream path. Fixed in ed0146e. The combined 5e88de9 test measured 11,352,000 versus 3,608,000 allocated bytes over 500 reads of 200 populated sources. An all-failure pass retained the original allocation.

## PERF-003 — Live values serialization allocation

P2, JsonMap.Encode. An otherwise small live value frame allocated several intermediate character buffers while the payload grew. With 20 changes in a 200-row snapshot, 500 iterations allocated 3,936,000 bytes. A bounded reservation based on the actual diff reduced this to 3,368,000 bytes with identical UTF-8 output. Candidate 07f25b7.

## RACE-110 — A stream tick uses the next action baseline

P1, SseStreamer. A second publication between epoch observation and baseline use supplied the next action’s shape to both ticks. The controlled stream now uses the first and second shapes in order. Fixed in fd83bc0.

## RACE-111 — A simulation notification uses the next page token

P1, SseStreamer. A new token could appear between the observed epoch and the payload read. In the controlled interleaving the newer arrival was emitted twice and the first was skipped. Fixed in fd83bc0.

## RACE-112 — Concurrent publishers lose action revisions

P1, SseStreamer.ArmSettleAfterAction. Eight independent producers made 160,000 calls but the volatile increment counted 81,585. A short writer lock now preserves every publication. Fixed in fd83bc0.

## RACE-113 — A queued form action crosses a return to the same screen

P0 model, Companion. The first form-order integration dispatched the old button after two HTTP-only screen changes. The current visit now invalidates the pending activation even when the old token returns. Fixed in e737e49.

## RACE-114 — A text reply releases a button before the replacement form is known

P0 model, Companion. A successful text reply removed the pending edit while the old button remained visible. A subsequent press issued the stale command before the button could become a different action. Fixed in e737e49.

## RACE-115 — A failed form read authorizes a queued activation

P0 model, Companion. A successful edit and a failed authoritative body left the old control readable. Without checking the body result, the queued activation reached transport even though the target was unresolved. Fixed in e737e49.

## BUG-025 — A hidden mentoring group invalidates the visible matrix

P1, MentoringDiagram. A hidden group retained a duplicate arrow and a stale player. The controlling subtree was hidden, while the descendants still had visible flags. The visible table now remains complete. Fixed in 914ef53.

## BUG-026 — An incomplete mentoring player disappears from the matrix

P1, MentoringDiagram. A visible third player without a readable identity was omitted while the remaining two generated a confident matrix. The original diagram and legend now remain available. Fixed in 914ef53.

## BUG-027 — A relationship outside the traversal budget disappears

P1, MentoringDiagram. A visible nested arrow beyond the traversal cap was skipped while a partial matrix still hid the legend. The incomplete graph now retains its original representation. Fixed in 914ef53.

## BUG-028 — Visible match statistics disappeared with an incomplete row

P1, MatchStatsTableReader. A visible PossessionRow without a TextBlock was skipped in a table of three other rows. The generic walk now retains the complete frame. Fixed in 8588d26.

## BUG-029 — Competing blocks suppressed visible statistics

P1, MatchStatsTableReader.FindChild took the first Content or TextBlock when another visible block also contained data. Ambiguous layouts now fall back to the raw controls. Fixed in 8588d26.

## BUG-030 — An earlier team name displaced the live heading

P1, MatchStatsTableReader. A duplicate visible HomeTeam header named Former displaced Porto. The reader now declines ambiguous attribution. Fixed in 8588d26.

## BUG-031 — Deep match values were truncated during consolidation

P1, MatchStatsTableReader. An extra visible value below the traversal limit was silently omitted. The bounded reader now rejects incomplete cells. Fixed in 8588d26.

## BUG-032 — A hidden form switch displaced the current ratings

P1, FormRatingsReader. A hidden HasMatches switch masked 7.7, and hidden NoMatches branches displaced the active caption or exposed former text. Only visible switches and captions participate. Fixed in dae2d87.

## BUG-033 — Competing form branches produced arbitrary data

P1, FormRatingsReader. The first visible list won when a second was present. A simultaneous empty branch also suppressed the populated list. Conflicting branches now return the read failure marker. Fixed in dae2d87.

## BUG-034 — An invalid chronology was replaced by a partial window

P1, FormRatingsReader. Duplicate chronological indices fell back to a realized 8.6 pip. Reject malformed model data while retaining realized readings for unbound lists. Fixed in dae2d87.

## BUG-035 — Duplicate rating properties selected an arbitrary value

P1, FormRatingsReader.TryRatingFromNode. Multiple MatchRating100 leaves yielded the first number. Keep the index and mark its value unavailable. Fixed in dae2d87.

## BUG-036 — A truncated realized window appeared complete

P1, FormRatingsReader. A visible rating beyond the depth cap disappeared while the first 8.6 was reported as complete. Depth and node limits now invalidate the entire partial walk. Fixed in dae2d87.

## BUG-037 — A foreign primary badge attached another player’s flag

P1, StatusFlagsReader. A detached primary badge or a sibling badge supplied Suspended for an Injured control. A hidden widget could also supply flags. The current control must belong to the visible primary on the same widget. Fixed in 9a0b4c6.

## BUG-038 — Ambiguous status records published a single arbitrary flag

P1, StatusFlagsReader.ReadBoundFlag. Duplicate records and visible sibling binding roots both selected the first flag. The model now signals a gap. Fixed in 9a0b4c6.

## BUG-039 — A hidden caption triggered a false status warning

P2, StatusFlagsReader.HasText. A hidden SIText caused an otherwise empty badge to be marked unreadable. Only visible text triggers the check. Fixed in 9a0b4c6.

## BUG-040 — An incomplete commentary tail named a stale restart

P1, MatchBallLocation.TryLatestRestart. When playback was at index 7 and the list ended at 2, a superseded corner was returned. The on-demand reader now declines an incomplete window. Fixed in 853d766.

## BUG-041 — Incomplete search controls were reported as settled

P1, OnlineLobbySurface. An overlapping, missing, blank or hidden status could report an arbitrary search state. Display text and stream observations now share the same live switch check. Fixed in 6142740.

## BUG-042 — Hidden results contributed an apparent lobby count

P1, OnlineLobbySurface.ReadSearchState. A hidden table still supplied five rows. A searching switch now ignores hidden results, and a ready switch requires visible results. Fixed in 6142740.

## BUG-043 — Hidden or competing lobby headers masked the current title

P1, OnlineLobbySurface.TitleElement. The first hidden frame masked the current password, guest, syncing and server titles. Two visible frames also selected an arbitrary caption. Fixed in 6142740.

## BUG-044 — Hidden or competing league lists supplied the wrong row

P1, LeagueTableContext. A hidden list still supplied an action and a second active list was ignored. A hidden row preceding a valid row also suppressed its controls. Resolve only unique visible list and frame owners. Fixed in b172b43.

## BUG-045 — Multiple nations or controls allowed an arbitrary league action

P0 model, LeagueTableContext.RealizeControl. The first visible nation, remove button or dropdown won despite a competing control. Refuse ambiguous targets and leave an unknown nation disabled. Fixed in b172b43.

## BUG-046 — Ambiguous data indices survived league table loading

P1, LeagueTableContext. Duplicate active indices were rejected by action validation but accepted by the displayed row readers. Both now reject ambiguous indices while preserving other rows. Fixed in b172b43.

## RACE-116 — A delayed context menu could target a departed screen

P1, ServerHandles.MenuLeafHandle. A valid leaf on screen B remained dispatchable after a transition to A. Check the action owner and visible hierarchy on each menu attempt. Fixed in ba913c2.

## RACE-117 — A responsibility action could survive a screen change

P0 model, ServerHandles.ResponsibilityRowHandle. The duty path did not recheck its originating screen after dispatch. The delayed action now refuses a changed screen or detached list. Fixed in ba913c2.

## RACE-118 — A delayed history button could move the wrong screen

P1, ServerHandles.History. A delayed button planned a move after navigation and could supersede a valid restore. Validate the originating screen before starting the move or advancing the generation. Fixed in ba913c2.

## BUG-047 — A replacement password field accepted the previous field’s text

P0 model, HtmlRenderer and ServerHandles. A second protected field reused the same DOM id and accepted the former field’s text. A missing field context also allowed a write. Render and validate a field-specific context without including the submitted value. Fixed in 4e11e11.

## BUG-048 — An ordinary text request reached a protected field

P0 model, AccessibilityServer. The ordinary route wrote into a protected field after a control replacement. Reject this mismatch and keep ordinary text and shortcuts working. Fixed in 4e11e11.

## RACE-119 — A join action overtook its protected edit

P1, Companion. A Tab and Enter sequence sent Join before the protected edit finished. Track the write without retaining its value in the ordinary edit guard. Refuse the activation on an unsuccessful response or a changed action. Fixed in 4e11e11.

## A11Y-081 — Name revisions before overlays lost the remembered control

P1, Companion. A name-only revision before a filter, Navigator or menu segment changed the screen identity and hid the opener. Preserve all other token segments and recognize the exact revision for body ordering. Fixed in c3e5c94.

## RACE-120 — A reused record and binding key accepted a former name

P1, PlayerNameRequests. A pending callback from the former scope wrote a stale name when the same key and record were used again. Preserve unresolved pairs across the existing five-second answer interval and reject ambiguous reuse. Fixed in 13ce68d.

## RACE-121 — Two readers competed for a single pending name

P1, PlayerNameRequests. A flag and a scatter point requesting the same record competed for the same binding key. Use one verified name and one request per record in the current panel set and language. Fixed in 13ce68d.

## RACE-122 — A queued activation followed a changed control

P1, Companion. A same-labelled replacement reached transport despite a changed role, type or handler, an unavailable state or detachment. Match the original action properties after the body read. Fixed in 0997581.

## RACE-123 — An earlier card response adopted a changed player

P1, Companion. The player could change or become disabled while an earlier session closed or a menu response was pending. The replacement now requires a fresh gesture. Fixed in 0997581.

## RACE-124 — A leaf selected from a detached or disabled card

P1, Companion. A detached, disabled or aria-disabled owner could still submit a root selection. Close the old session and report the change. Fixed in 0997581.

## PERF-004 — Repeated overlay signatures retain obsolete cursors

P2, Companion history. Repeated changes to a single filter produced a history entry per signature at a fixed native slot. The integrated client 5e88de9 bounds recent overlay positions and releases their message metadata. Native and message destinations retain their separate history entries.

## RACE-125 — A retired request reached a replacement server

P0 model, AccessibilityServer. An old worker holding a complete local request resumed after Stop and Start. It ran the previous handler once even after its client was closed. Check current registration after the trace and after a potentially blocking settle baseline. Fixed in bd38a6a.

## RACE-126 — A retired stream observed a replacement listener as live

P1 model, AccessibilityServer. The event loop probed only the server-wide running flag. A stopped listener could be replaced before the old stream checked it again. Require the old socket to remain registered. Fixed in bd38a6a.

## RACE-127 — An abandoned screen walk left the wrong speech profile active

P1 model, AccessibilityServer. An interrupted multi-panel read left the first walked panel active for speech after the caller timed out. A thrown adapter had the same effect. Restore the current navigation owner when the walk or render exits. Fixed in 2067c88.

## RACE-128 — Streamed table reads used an unrelated speech profile

P1 model, StreamedTableLoader and FixtureScheduleLoader. A second panel could restore its speech profile between frames, leaving the first table’s rows and headers under the wrong rules. Each load now passes its owner to the dispatcher wrapper, which restores current speech in a finally scope. Fixed in 31e8c9a.

## BUG-049 — Partial drone startup retained an active loop

P2 controlled Web Audio. A failure on the second source escaped the level update and retained the first looping source. Subsequent updates accumulated silent loops. Publish the gain set only after every source starts. Stop and disconnect the partial graph on failure and log once per failure episode. Fixed in 76d7939.

## BUG-050 — Partial pressure startup retained an active loop

P2 controlled Web Audio. A failure on the second source escaped the level update and retained the first looping source. Subsequent updates accumulated silent loops. Publish the gain set only after every source starts. Stop and disconnect the partial graph on failure and log once per failure episode. Fixed in 76d7939.

## STAB-003 — Audio cleanup failure interrupted browser startup

P1 controlled startup. A synchronous close failure during graph initialization escaped the startup guard and prevented the event stream from opening. Clear partial node references and handle both synchronous and asynchronous close failures. Fixed in 76d7939.

## STAB-004 — A first tick failure stopped the possession metronome

P1, Companion. The first source start could throw before the next beat was scheduled. Isolate failed source creation and release incomplete connections. Duck only for effects that started. Fixed in 05e7824.

## RACE-129 — Fast-forward teardown interrupted stream recovery

P1, controlled Companion. A fast-forward disconnect failure stopped stream reset before releasing the other cues, restoring neutral cadence or clearing the previous screen identity. Guard source cleanup and finish the reset. Fixed in 05e7824.

## BUG-051 — A completed flight retained its audio graph

P2, Companion. A completed flight retained its source and gain until an off signal. Clear them on completion and track the finished flight separately. Fixed in 05e7824.

## BUG-052 — A completed preview retained its source

P2, Companion. The preview controller kept the last source after natural completion. Clear its reference on the matching end event. Fixed in 05e7824.

## RACE-130 — A stale source notification reached only the first stream

P1 model, LiveValues and SseStreamer. A destructive counter let the first SSE connection consume a stale-source notice. Other clients could retain an obsolete native caption. Record a main-thread revision alongside the snapshot and acknowledge it independently per stream on successful full ticks. Fixed in 1eedb9d.

## RACE-131 — An unchanged screen remained unavailable after a successful watch

P1 model, InteractivePanels. The background watcher could recover without a new render, so the unavailable page could remain until manual refresh. Publish one recovery revision after the first good watch or render while preserving the render-only failure threshold. Fixed in 1eedb9d.

## RACE-132 — A recovered panel notification was consumed by a single stream

P1 model, SseStreamer. When another render recovered the panel query, a shared flag allowed only one stream to reread the same screen. Track the recovery revision per connection. Fixed in 1eedb9d.

## RACE-133 — A failed audio dispatch cleared confirmed possession

P1 model, SseStreamer. A failed read supplied the same empty control pair as a real break. The shared arbiter and event bookmark were cleared even though no break was observed. Only a successful native audio read can advance shared evidence. Fixed in 6e71611.

## RACE-134 — A delayed gap erased a newer possession claim

P1 model, SseStreamer. A delayed viewer could process an old gap after a newer claim, bypassing the turnover index check. Order updates under the shared lock and stamp the spoken holder there. Fixed in 6e71611.

## RACE-135 — A delayed restart replaced the current touch holder

P1 model, TouchPossession. The touch tracker received late restarts independently of the arbiter. Accept the same native revision at the separate touch lock and guard goal resets against newer play. Fixed in 6e71611.

## RACE-136 — An unreadable sample suppressed replay arrival

P1 model, Companion audio. A missing playback sample erased the previous state before a replay started. Preserve its state until a successful sample or a new match. Fixed in 6e71611.

## RACE-137 — A missed sample suppressed the replay exit cue

P1 model, Companion audio. A timeout during replay hid the return to live play. Use the same observation guard on both edges. Fixed in 6e71611.

## RACE-138 — An ordinary button overtook a numeric edit

P0 model, FM.core.setvalue. Tab submitted the holiday day count and Enter immediately dispatched Confirm. The game could act on the prior day count. Route numeric fields through the existing form-write barrier and retain the original control check. Fixed in b0a7045.

## STAB-005 — Repeated live captions flooded the warning log

P2, TextFilters.ConvertSpriteTags. The speech and HTML cleaning paths issued a warning on every read of the same unknown sprite. Keep a bounded case-insensitive set of names and one overflow notice. Preserve known names and the fallback text. Fixed in 8982ee4.

## STAB-006 — A slow navigation could be replaced by another retry

P1 model, CompanionApp Program. The retry timer continued firing while the previous navigation was in flight. Slow initial loads could therefore be restarted repeatedly. Stop the timer before navigating and rearm on the current failure only. Fixed in 4bbbbab.

## RACE-139 — A stale completion could restart a successful page

P1 model, CompanionApp Program. A late failure from an earlier navigation restarted the timer after a newer success. Track the WebView2 navigation id and ignore superseded completions. Fixed in 4bbbbab.

## RACE-140 — A pending retry could navigate a closing Companion

P2 model, CompanionApp Program. A queued timer could navigate while the form was disposing. Check form lifetime before navigation, completion handling and after asynchronous initialization. Fixed in 4bbbbab.

## RACE-141 — A cooldown admitted simultaneous expensive screen walks

P1 model, ComposeBreaker and BuildBody. The first request at the cooldown boundary cleared the open state before its own compose finished. All other requests could enter the same expensive walk. Keep the probe exclusive until the outcome and release it on an unexpected exception. Fixed in 8f47362.

## RACE-142 — An old timeout blocked a replacement panel

P1 model, ComposeBreaker. A timeout from the previous panel could reopen the breaker after a panel switch had cleared it. Scope the timeout to the generation that admitted the walk. Fixed in 8f47362.

## RACE-143 — An older successful compose cleared a newer timeout

P1 model, ComposeBreaker. A concurrent success could clear an already recorded timeout. Advance the generation on timeout and accept recovery only after building the full response header. Fixed in 8f47362.

## RACE-144 — A failed body could suppress later structural recovery

P1 model, AccessibilityServer.BuildBody. A failed history read replaced the page with a busy fragment after the server already recorded a complete shape. The stream could suppress a necessary refresh. Publish the receipt after the header is ready. Fixed in 71dd603.

## RACE-145 — A future shape receipt suppressed an earlier observation

P1 model, ComposedShape. A receipt issued after a tick was sampled passed the freshness test with negative age. Require a nonnegative age and retain the existing inclusive limit. Fixed in 71dd603.

## PERF-005 — Temporary copies during header decoding

P2, HttpRequestReader. Copying the complete header list allocated another array for each request. The local list is complete before decoding, so 230771d reads only the finished header span. The connection buffer retains subsequent body and request bytes.

## A11Y-082 — A disabled slider retained the caption of a pending edit

P1 controlled Companion, FM.core.preserveCheckedValue. A pending edit carried its previous caption into a disabled 0–0 range. Accept that control’s native state. Fixed in eeea33c.

## A11Y-083 — A changed range or step could leave an impossible value caption

P1 controlled Companion, FM.core.preserveCheckedValue. A narrower range clamped the pending choice and retained its old label. Compare the browser-normalized position and restore the native default when it differs. Fixed in eeea33c.

## RACE-146 — A failed body read exposed an incoming label on the previous page

P1 controlled Companion, applyLiveValues. When a read failed, the previous page remained visible but no request was in flight. A new label then patched its reused id. Ignore foreign values during that gap and keep versioned updates for the new page only during an active read. Fixed in 22d38e3.

## BUG-053 — The loading route inserted a full document inside the active page

P2 model, AccessibilityServer.BuildRoutes and SurfaceStartupHtml. During dispatcher loading, /body returned a full document including a title and startup script. Reuse the waiting markup as a fragment. The initial document retains its health poll. Fixed in 373a9fa.

## A11Y-084 — Recovery after a waiting page dropped the keyboard position

P1 controlled Companion, FM.core.refresh. A temporary waiting fragment removed the active button. A same-screen event then recovered the page with focus on the document. Preserve a single target for the current visit and history position, requiring the same actionable control and no intervening input. Fixed in 373a9fa.

## RACE-147 — An idle screen stayed busy after the cooldown expired

P1 controlled Companion and server model. The busy response was HTTP success, so the ordinary failure recovery path had no timer. When the screen stayed still, no later notification was guaranteed. Return the existing cooldown on busy responses and allow one read per consecutive busy episode. Fixed in c4482ae.

## BUG-054 — A changed staging file could prevent rollback on installation or update

P1 isolated installer, InstallationService.Transact. A staged file changed after journal preparation. Its bytes replaced the target, which then matched neither journal hash. Recovery refused to continue. Validate the temporary copy before replacing the installed file so recovery can restore the other changes. Fixed in be9e4b5.

## BUG-055 — A UTF-8 byte order mark hid the first logging section

P1 isolated installer and player scripts. Decoding a configuration beginning with a UTF-8 byte order mark let the old console section survive and added a second section. Separate the prefix before matching and restore it when producing updated text. Fixed in c86f5d1.

## BUG-056 — Indented logging settings were duplicated or missed by ambiguity checks

P1 isolated installer and player scripts. The parser only recognized a section or setting at the start of a line. Include horizontal whitespace in both types of boundary and preserve the key prefix during replacement. Fixed in c86f5d1.

## BUG-057 — A malformed version tag could interrupt a valid release catalog

P1 isolated installer, SemVersion.Parse and GitHubReleaseService.GetAsync. A mixed-script number passed the lexical check but failed numeric conversion with a different exception. A trailing line feed was accepted and huge components overflowed. Require ASCII digits, complete input and representable components before returning the version. Fixed in 179ef09.

## BUG-058 — A failed download deleted an existing partial file

P1 isolated installer, DownloadService.DownloadAsync. A failure before opening the file could remove an earlier partial download. Record ownership after successful creation and relinquish it after publication. Fixed in 645e692.

## BUG-059 — Guide refresh removed an earlier staged document

P1 isolated installer, DocumentationService.GetAsync. Guide refresh used one fixed staging path and cleaned it even after an offline response. Use a private name for each fetch, keeping the last guide until validation succeeds. Fixed in 645e692.

## RACE-148 — A completed pitch move could report failure after a late exception

P1 modeled match control, PitchMoveEngine.TryMove and MoveAndSettle. An exception raised inside the drop call discarded an already applied move. Keep the intended result, check the original formation for the direct keyboard handler and allow the server to verify the complete move on later frames. Fixed in 093fc2a.

## RACE-149 — Set-piece moves could report failure even after the requested chip arrived

P1 modeled set-piece control, SetPieceInstructions.TryMove and SetPieceMoveHandle.Activate. An exception after dispatch prevented readback. An unrelated header change alone could also be insufficient evidence. Check both the changed header and the requested slot under the original destination. Fixed in 093fc2a.

## RACE-150 — A substitution callback could report an error after changing the player

P1 model, DropdownSessionManager.Select and MatchPlayerChange. Both a picker and a quick substitution leaf could report a generic error after a callback had already changed the player. Preserve the selected target and read the original position through the existing bounded watch. Keep an unknown outcome separate from a refusal. Fixed in 514ac42.

## RACE-151 — A second dropdown reading could contradict a verified player change

P1 model, DropdownSessionManager.Select. The ordinary dropdown index could be absent even after the requested person occupied the original position. Restrict ordinary readback to value controls and keep the existing native identity gate for substitutions. Fixed in 514ac42.

## RACE-152 — A cleanup failure overwrote a confirmed quick substitution

P1 model, DropdownSessionManager.Select. A quick substitution confirmed the target, but an exception closing the submenu converted the result into a generic error and triggered another hide. Use the existing main-thread close path after observing the change. Fixed in 514ac42.

## A11Y-085 — Continue left focus at the bottom of the growing inbox

P1 controlled Companion, FM.msgview. A new first message appeared while the browser retained its previous focus at the bottom. Track the visible native message identities before the command and follow the new first record on an accepted advance. Fixed in 4f72d7e.

## A11Y-086 — A recycled inbox button could change the subject under focus

P1 controlled Companion, FM.msgview.restoreContinue. Reordering and replacement both reused a previous button id. Resolve the target using the native message id and reject ambiguous matches. Fixed in 4f72d7e.

## A11Y-087 — Closing a native message selected by Continue returned to an older row

P1 controlled Companion, FM.msgview. The native selection bypassed the manual open path and missed its return metadata. Capture the delivered item and reuse the existing unread and all-message return paths. Fixed in 4f72d7e.

## RACE-153 — A message arriving before the Continue reply lost the return target

P1 controlled Companion, FM.core.command. A native screen event completed before the press response. The later response established acceptance but missed the previous focus hook. Reconcile an already-present modal and respect subsequent input. Fixed in 4f72d7e.

## BUG-060 — A failed engine update left a backup that blocked the next attempt

P1 model, InstallerUpdateService.Apply. File.Replace changed the backup as well as the executable. On failed launch the target was restored, but the previous backup was lost or a new backup orphaned. Retain the old backup until launch and restore its exact bytes with the receipt. Fixed in 5ec1941.

## BUG-061 — A missing process result could be treated as a successful update

P1 model, InstallerUpdateService.Apply. A null launch result left the replaced installer active despite no process being returned. Treat the missing launch as an update failure and perform the same rollback. Fixed in 5ec1941.

## BUG-062 — An interrupted extraction left files that prevented a retry

P2 offline, InstallationService.ExtractAsync. A canceled copy, late collision or last-file checksum mismatch left partially extracted files in the caller’s staging directory. Track only successful CreateNew paths and validate each path again during rollback. The GUI already isolates its own working directory. Fixed in 85532ca.

## BUG-063 — Cancellation during the final extraction progress callback returned success

P2 offline, InstallationService.ExtractAsync. Only an incoming entry polled the token. Check cancellation at the completion boundary and unwind the extracted files. Fixed in 85532ca.

## BUG-064 — Malformed native data bypassed the managed startup refusal

P1 offline, NativeBuildGuard.Validate. InstallationInspector, SafeFile and ManagedApiContract.Validate can throw InvalidDataException, which derives from SystemException. The existing IOException filter let these errors escape before HostPlugin could present the unsupported build notice. Include the specific exception in the rejection filter. Fixed in 73343b1.

## BUG-065 — One invalid installation stopped discovery of other stores

P1 offline, GameDiscoveryService.Discover. InvalidDataException from a rejected native installation or invalid Steam manifest bypassed the discovery filters. Handle it at the existing per-game and per-source boundaries and retain diagnostics. Fixed in 7a0ffd2.

## BUG-066 — Damaged Epic records interrupted discovery or supplied an empty location

P2 offline, GameDiscoveryService.EpicPaths. A JSON value of the wrong type threw during enumeration. A blank path was returned as a location. Read only object records with a string title and nonblank string path. Fixed in 7a0ffd2.

## BUG-067 — A missing update helper process was treated as a successful launch

P1 offline, InstallerUpdateService.StageAsync. Process.Start could return null and the installer would close without handing off to an update process. Enter the existing failed-stage cleanup when launch returns no process. Fixed in 8c19b6d.

## BUG-068 — An invalid helper receipt interrupted installer startup

P1 offline, InstallerUpdateService.CleanupCompletedHelper. A null document raised InvalidDataException and a missing helper name caused a null argument exception before InstallerForm was constructed. Reject incomplete metadata before checking the name and include invalid data in the cleanup filter. Fixed in 8c19b6d.

## BUG-069 — A locked unchanged file prevented rollback of earlier writes

P1 offline, InstallationService.Recover and Distribution.RestoreState. Rollback rewrote every file in the journal, including the unchanged configuration or receipt that blocked the initial move. Validate the full journal and backup set first, then restore only changed targets in reverse order. Skip identical state documents. Fixed in 0a20f05.

## BUG-070 — Saving state consumed a preexisting staging file

P1 offline, Distribution.Save. A fixed .new path was overwritten and moved, losing earlier staging data. A failed move could also leave new bytes in that location. Use an exclusive unique sibling and clean up only the file created by this attempt. Fixed in 0a20f05.

## BUG-071 — Malformed release responses hid an available cached catalog

P2 offline, GitHubReleaseService.GetAsync. Invalid JSON, missing fields or unexpected entry types could bypass the existing fallback and interrupt the installer. Scope structural errors to the entry parser and use the previous catalog only on a failed refresh with a cache and no requested cancellation. Fixed in cb021f4.

## BUG-072 — A null package file could stop manifest validation with an internal exception

P2 offline, Distribution.Validate. A null file entry reached the path check and threw NullReferenceException. Reject the missing item with the same invalid-data result as malformed file metadata. Fixed in eb1192c.

## BUG-073 — A missing receipt file list or null item interrupted ownership checks

P2 offline, InstallationStateService.Read. A missing list or null file could bypass the existing invalid receipt path. Check collection length and entry presence before assigning ownership. Fixed in eb1192c.

## BUG-074 — Incomplete journal entries interrupted recovery before diagnosis

P2 offline, InstallationService.Recover. Missing entries, null paths and null backup names caused unrelated runtime exceptions. Check the collection and required entry fields before verifying the backup and target. Fixed in eb1192c.

## RACE-154 — A late instruction callback or menu error hid the applied quick setting

P1 model, TeamInstructions.Set. An exception during the menu interaction or close bypassed the existing live-cell readback. Preserve the one dispatch, log the interruption and wait for the requested value on the originating screen. Report an uncertain outcome when the binding cannot be verified. Fixed in f1d612c.

## RACE-155 — A paired editor reported failure after its click applied the target

P1 model, TeamInstructions.RemoteSet. A callback exception returned before the editor could report the applied value. Keep the original card identity and primary-half check while verifying the requested half after the exception. Fixed in f1d612c.

## RACE-156 — A replacement screen could confirm a different instruction by the same name

P1 model, TeamInstructions.Set. The live cell lookup matched by instruction and context after a screen change. Validate the screen again before menu dispatch and when reading the result. Fixed in f1d612c.

## RACE-157 — A committed routine frequency could report an error after the checkbox callback

P1 model, SetPieceFrequencyHandle.Activate. The native click could tick the requested frequency before throwing. Recheck the original checkbox and row after the callback and synchronize the other ticks only when the selected control is still current. An unchanged control reports uncertainty. Fixed in 74edcfb.

## RACE-158 — A replacement or disabled frequency control could receive a stale action

P1 model, SetPieceFrequencyHandle.Activate. A disabled checkbox still received a click. A callback could replace a row or detach the table before sibling tick cleanup. Recheck visibility, row ownership and checkbox identity before synchronizing the exclusive selection. Fixed in 74edcfb.

## RACE-159 — A search selection could report a failure after the requested text arrived

P1 model, SearchDropdownSession.Select. An exception during confirmation could bypass readback after changing the original control. Retain the selected adapter, clean up the failed session and accept the requested caption only if the interrupted action changed the prior text. Do not select again. Fixed in b2ac868.

## RACE-160 — A different screen could still accept or confirm a stale search choice

P1 model, SearchDropdownSession.Open and Select. A stale request carried only the dropdown id. Capture the opening screen for the active search and validate it before dispatch and for each readback. Fixed in b2ac868.

## A11Y-088 — An unresolved result removed every Calendar fixture heading

P1 model, FixtureScheduleSections.Build. One missing result status collapsed the entire page into a generic table. Native results now classify only their own rows. Known sections keep their original row indices, month labels and table names. Unconfirmed rows have a separate heading when at least one status is known. An entirely unreadable schedule retains the ordinary table. Fixed in 72d5e4a.

## RACE-161 — An adjustment could report a failure after a changed value arrived

P1 model, ServerHandles.Step and ConditionRowHandle.Step. A callback exception could bypass value observation after a native increment or decrement. Keep the one dispatch and run the existing readback with the original screen or condition owner. Fixed in fa8b52d.

## RACE-162 — An unreadable condition value could be changed without a baseline

P1 model, ConditionRowHandle.Step. The search row could dispatch with a missing previous value. Use the ordinary stepper’s baseline guard before the first click. Fixed in fa8b52d.

## RACE-163 — A changed row selection could report a failure after the checkbox callback

P1 model, ServerHandles.CellHandle.ActivateCore. A callback exception could skip the existing post-click verification. Keep the original row identity and observe the bound toggle without dispatching again. Missing confirmation remains uncertain. Fixed in 4712f22.

## RACE-164 — A callback or label exception hid an applied multi-row selection

P1 model, TableContext.ToggleRowSelection and CellHandle.ToggleManyRow. A native count change could be lost when the controller or a later label read threw. Observe the count once after the single selection attempt. Keep a confirmed state if the label cannot be read. An unknown or unchanged count receives an unconfirmed result. Fixed in 4712f22.

## BUG-075 — A damaged local manifest or catalog aborted installer discovery

P1 offline, InstallerForm.BindVersions and Refresh. InvalidDataException from a local manifest or a rejected release response escaped the existing error filters. Handle the specific exception at the two optional data boundaries and retain the ordinary offline or no-release state. Fixed in 7301e72.

## BUG-076 — A damaged installer update response interrupted the ordinary release view

P1 offline, InstallerUpdateService.FindAsync and InstallerForm.Refresh. Missing fields, malformed entries and inconsistent sizes could escape the optional update check. Reject the metadata as invalid and log the diagnostic without offering that update. Fixed in 7301e72.

## A11Y-089 — A held Continue shortcut canceled the new-message handoff

P1 browser, app.js keydown and FM.msgview.cancelPendingFocus. A repeated Alt+Enter passed through focus cancellation before the shortcut handler rejected the duplicate. The action executed once but the cursor returned to the old row. Ignore held and already-pending Continue chords before resetting focus. Fresh input still cancels the handoff. Fixed in 1c59618.

## RACE-165 — Date confirmation could report an error after the selected day was applied

P1 model, DateSelectorSession.Apply. The callback could update the date and close the popup before throwing. Preserve the single click and use the existing owner, screen and date checks to confirm the result. Leave uncertain results unconfirmed. Fixed in a461b32.

## BUG-077 — A null language preference prevented installer startup

P1 offline, LocalizationService. Distribution.Read rejects a null document with InvalidDataException, outside the existing fallback filter. Apply the same system-language path as malformed JSON without rewriting the preference. Fixed in a700991.

## BUG-078 — A null guide origin prevented the bundled guide from loading

P1 offline, InstallerForm startup. An empty JSON origin record fell outside the malformed-document handler. Use the existing bundled guide path and verify the saved origin against the actual guide hash. Fixed in a700991.

## BUG-079 — The installer decoded an existing UTF-16 configuration as UTF-8

P1 offline, InstallationService.InstallAsync. Reading an existing configuration as UTF-8 unconditionally corrupted a UTF-16 file. Decode its known encoding before applying the logging settings and retain the original bytes for removal. Fixed in d8ac340.

## BUG-080 — Unreadable configuration bytes were silently replaced during installation

P1 offline, InstallationService.InstallAsync. The default UTF-8 decoder silently substituted replacement characters in a damaged file. Report invalid data before creating or changing the logging receipt. Fixed in d8ac340.

## RACE-166 — The opposition grid announced a selection before the game applied it

P1 model. CellHandle.SetSegment returned success for an unchanged choice. A callback exception could escape after the choice took effect. Confirm the result within the existing readback budget without repeating the click. Fixed in 7618b68.

## RACE-167 — An ambiguous or replaced segment could appear selected

P1 model. The selected-index reader inferred the second option even when neither was selected. The handler also accepted a disabled choice. Require one active segment, the original row and the requested label. Fixed in 7618b68.

## RACE-168 — A completed fixture selection could report a failure

P1 model. FixtureScheduleContext.SelectRow could throw after SetSelection had applied the choice or when reading the optional date and opponent. A transient confirmation read could also abort the whole request. Observe the actual selection within the original budget and keep the callback single-shot. Fixed in 0dfe354.

## RACE-169 — A different selected index could pass fixture confirmation

P1 model. A checked row and a matching reference could still confirm an inconsistent native index. Require the actual index and reference across four consecutive stable observations. Fixed in 0dfe354.

## BUG-081 — Logging staging overwrote an existing file during installation

P1 isolated installer. The install path wrote production settings into an existing logging-production.cfg. Use a unique, exclusively created temporary file and remove it after the transaction. Fixed in cc3bdb8.

## BUG-082 — Uninstall deleted an existing logging restore file

P1 isolated installer. Uninstall overwrote and removed an unrelated logging-restore.cfg. Limit temporary file ownership to the new transaction and retain the original configuration. Fixed in cc3bdb8.

## BUG-083 — Rollback removed an unrelated recovery file

P1 isolated installer. Recovery overwrote and moved recovery-tmp.bin. Prepare each restoration under an exclusively created name before replacing the changed destination. Fixed in cc3bdb8.

## BUG-084 — An inconsistent logging receipt could cause loss of the existing configuration

P1 isolated installer. A missing original configuration, contradictory existence flag or unreadable applied hash could change ownership or remove a configuration. Refuse inconsistent records before writing files. Fixed in c0ad73e.

## BUG-085 — An inconsistent journal could discard the only available recovery backup

P1 isolated installer. A duplicate target or an empty journal with backups allowed recovery to alter files and remove the journal. Check unique paths, sequential backup identity and the presence of entries before recovery. Fixed in c0ad73e.

## RACE-170 — A text edit could fail after the game accepted it or confirm a refused value

P1 model. StopHandle.SetText announced the proposed text without reading the actual value. A callback could throw after storing it. Use the active owner, current field and exact value. Preserve the dedicated protected and shortcut routes. Fixed in 084db62.

## RACE-171 — A changed search condition could receive a false edit confirmation

P1 model. ConditionRowHandle.SetText returned the requested value even if a different rule replaced it during the callback. Read the actual slot and compare the rule context without the intentionally edited value. Fixed in 084db62.

## RACE-172 — A numeric or playback position change could receive false feedback

P1 model. StopHandle.SetValue reported success on an unchanged selection or escaped when a committed callback or a value label read threw. Verify the current owner and numeric state, preserve live labels and return an unconfirmed result on ambiguous reads. Fixed in e588151.

## BUG-086 — A nonfinite slider value was dispatched to native controls

P1 model. Invariant floating-point parsing accepted NaN, infinities and overflowing input. Check finiteness before sending the value to the slider or timeline. Fixed in e588151.

## RACE-173 — Three tactical commands missed the structural follow-up window

P1 controlled listener. AccessibilityServer omitted segment selection and both team instruction commits from its mutation routes. The handlers could change the panel while the streamer still held the previous action baseline. Use the existing single-dispatch settle contract for all three. Fixed in 2a01aee.

## RACE-174 — A transient read failure could hide a completed substitution

P1 model, MatchPlayerChange.Observe. A read failure escaped immediately even when the new player occupied the original position. Keep observing within the existing budget after a transient interruption. Unreadable state remains unconfirmed. Fixed in c76cfb1.

## RACE-175 — A late menu cleanup could reverse a confirmed substitution announcement

P1 model, DropdownSession.Select. The cleanup dispatcher could time out after verifying the selected player. Keep the verified result and use the existing idempotent close on failure. Fixed in c76cfb1.

## RACE-176 — A completed dropdown choice could report an error if its first value read failed

P1 controlled, DropdownReadback.Confirm. A transient read exception escaped after the selection was already applied. Retain the exact index and caption checks, clear stale data and bound observation to the existing 2500 ms. Stop on disposal, timeout or a missing owner. Fixed in 9dd5321.

## RACE-177 — A verified dropdown value could be reported as a failed choice after an interrupted callback

P1 model. DropdownSession.Select only preserved the observation path for player selections. A regular selection could change a bound value before its callback threw. Close the menu and use its existing key, index and caption readback. A previously selected value alone cannot verify a new action. Fixed in a7c99ec.

## RACE-178 — A refused range anchor could select unintended rows

P0 model. TableContext.SelectRowRange extended the previous native selection after the new anchor was refused. Require a Many list and the original first index as the sole selected row. A single-row range needs only the anchor. Fixed in ab1d507.

## RACE-179 — A completed bulk selection or clear could return a generic action failure

P1 model. Exceptions escaped before the count readback. Preserve the native count and report partial results without repeating any uncertain operation. Fixed in ab1d507.

## RACE-180 — Single-choice tables could announce a refused or unavailable row

P1 model. TableContext.SelectRow treated controller dispatch as proof of selection. Check bounds, selection mode and availability, then confirm the selected index. Keep the separate frame-based history observation intact. Fixed in 3b47eec.

## RACE-181 — A completed row selection could fail on a callback or optional label read

P1 model. Controller and label exceptions escaped even after the correct index was selected. Check the native index after the callback and keep optional label failure separate from selection. Fixed in 3b47eec.

## A11Y-090 — A delayed Continue reply consumed the inbox focus window before the new message arrived

P1 controlled Companion, FM.core.command and FM.msgview.beginContinue. A delayed accepted command exhausted the 2500 ms budget before the first authoritative body. Keep the original window and start it only on acknowledgment. Preserve owner, user intent and refusal handling. Fixed in 8188e25.

## RACE-182 — Continue could report failure after the native flow advanced

P1 model. A callback exception escaped on both ribbon entry points even after processing began or a message opened. Check native flow changes after the recorded dispatch, a newly opened message or processing state. Preserve the existing duplicate guard and leave an unobserved action unconfirmed. Fixed in af54a0d.

## RACE-183 — An inconsistent frequency row could receive a new command

P1 model. The renderer marks zero or multiple checked cells unavailable, but a retained handle could still click them. Confirm a single current selection before dispatch. Fixed in 4d88b59.

## RACE-184 — A completed frequency change could be reported as failed during display cleanup

P1 model. A callback could clear the old tick and throw before returning. Verify the resulting display without repeating the frequency choice. Fixed in 4d88b59.

## RACE-185 — A temporary instruction read failure could hide an applied choice

P1 model. TeamInstructions.Set and RemoteSet interrupted the entire response when a post-commit read threw. Allow only the existing bounded verification to continue. Do not repeat the click. Fixed in cb1f20f.

## RACE-186 — Hidden or conflicting instruction summaries could misidentify the chosen option

P1 model. ReadEditorIndex searched hidden descendants and picked the first matching option. Inspect the visible editor once, exclude button captions and decline conflicting indices. Fixed in cb1f20f.

## BUG-087 — An unreadable receipt could hide an available recovery action

P1 isolated installer. InstallerForm.UpdateState read the receipt before checking the journal. An interrupted receipt could prevent the player from reaching recovery. Derive availability from the selected game and busy state first. Fixed in 2d9e647.

## BUG-088 — An invalid receipt could retain actions from the previous game

P1 isolated installer. The exception path retained local installation and previous recovery availability. Clear stale information and all install and removal actions when state is unreadable. Fixed in 2d9e647.

## BUG-089 — An uncached catalog timeout interrupted installer startup

P1 isolated installer. InstallerForm.Refresh treated a timed-out catalog request as a cancelled operation. Continue with the existing offline path only when the caller did not cancel. Fixed in 7e995bd.

## BUG-090 — A self-update timeout interrupted an otherwise completed refresh

P1 isolated installer. The optional update check could abort discovery after binding release choices. Retain the existing choices and reset the optional update label. Fixed in 7e995bd.

## RACE-187 — A temporary date read error could hide a confirmed change

P1 model. DateSelectorSession.Apply aborted after an interrupted read even though the game had committed the day. Keep observing within the original deadline and retain the screen and condition guards. Fixed in e2fbd78.

## RACE-188 — A verified date could be lost on a supplementary label failure

P1 model. A label read could fail after day, month and year were confirmed. Use the native caption when available and format the verified components otherwise. Fixed in e2fbd78.

## RACE-189 — Panel cycling can strand the next screen during a load

P1 navigation model. Ctrl+Left or Ctrl+Right moved the cursor to an underlying panel while the loading flag still belonged to the previous active panel. Closing the load then left later screens deferred. Block cycling during the active load. Fixed in 04ffa05.

## RACE-190 — A Continue jump can leave later panels deferred

P1 navigation model. Shift+Tab moved to the ribbon during loading. The normal closing event removed the old panel without releasing the loading state. Keep the previous owner until close or dismissal. Fixed in 04ffa05.

## RACE-191 — A temporary combobox read error can hide a committed adjustment

P1 model. ServerHandles.Step treated the first interrupted caption read as a failed adjustment even when the change had already landed. Observe the same control within its existing budget and keep the screen and handle checks. Fixed in 9ed1554.

## RACE-192 — A search condition can report failure after a committed adjustment

P1 model. ConditionRowHandle.Step returned a generic failure after a transient read. The shared observation retries the caption only after validating the original rule and column. Fixed in 9ed1554.

## RACE-193 — A changed formation can remain unconfirmed after a transient read

P1 model. PitchMoveEngine.MoveAndSettle stopped its observation after an interrupted occupant read. Retry that read inside the original budget, while the screen, owner and pitch still match. Confirm both halves of a swap before announcing it. Fixed in 0458915.

## RACE-194 — A set-piece category can conceal a completed move while rebinding

P1 model. The set-piece move lost confirmation when the destination header first threw. Read the original category again and require both its changed header and the requested chip. Fixed in 0458915.

## RACE-195 — A disabled row can reach the multiple-selection controller

P0 model. TableContext.ToggleRowSelection could dispatch on a row refused by IsItemSelectable. The original held a live controller and a valid index, but no availability check. Refuse the row before dispatch. Fixed in 3b4377a.

## RACE-196 — A change in selection count can belong to a different row

P1 model. An unrelated selection could increase or decrease the total and make the original row sound checked or unchecked. Observe the native indices and count before and after the single command. Fixed in 3b4377a.

## RACE-197 — A transient toggle read can hide an applied selection

P1 model. CellHandle.ActivateCore stopped observing on a transient native read failure after a checked-state change. Retry within the confirmation budget and recheck the row identity on each attempt. Fixed in 3b4377a.

## RACE-198 — A missing checkbox label can hide the confirmed state

P1 model. A supplementary announcement threw after the original toggle had changed. Use the confirmed checkbox state when the optional label cannot be read. Fixed in 3b4377a.

## RACE-199 — A sample from before a playback gap could recreate a forfeited claim

P1 model. TouchPossession.Reset cleared the tracker without invalidating an already sampled stream batch. A later callback could restore a holder and restarter across the gap. Use the same native observation order as the audio reader when clearing the claim. Fixed in 2753f06.

## RACE-200 — Delayed evidence could cross live and replay boundaries

P1 model. TouchPossession.SetReplayPass routed a pending sample to whichever pass was current at delivery. Advance the observation boundary on entry, rewind and exit. Keep repeated same-pass observations and the live claim intact. Fixed in 2753f06.

## RACE-201 — An outgoing match could leave the possession tracker in replay mode

P1 model. TouchSampler cleared its own replay flag on exit and shutdown while TouchPossession kept the replay tracker active. The next live passage then populated that stale replay tracker. Close the pass in both owners and clear the previous match history. Fixed in 4def78a.

## RACE-202 — The same controller can serve a different match while delayed evidence remains pending

P1 model. A still-present controller with MatchID.None or a different match id bypassed the old disappearance check. Reset the sample boundaries, merge clocks, replay and player history on an actual match change. Fixed in 4def78a.

## RACE-203 — A transient read could permanently stop a visible control from updating

P1 model. LiveValues.Snapshot removed an attached source after its first exception. A new value on the following tick never reached the diff. Keep it for one additional observation, reset the retry after success and retain the existing immediate drop for detached sources. Fixed in 25a7b15.

## RACE-204 — A transient read could hide an accepted ordinary text edit

P1 model. SetOrdinaryText left an accepted write unconfirmed after a temporary exception during its first read. Recheck the current owner and field type before a second observation. Preserve the original single write. Fixed in efc8390.

## RACE-205 — A search condition could lose its confirmed edit during rebinding

P1 model. ConditionRowHandle.SetText uses the same readback on a search slot. Validate the unchanged rule and edited slot again. A protected replacement or disposed field must end the observation immediately. Fixed in efc8390.

## RACE-206 — A temporary selection read error could hide an accepted multi-select change

P1 model. The native row selection changed but an interrupted count or index read prevented confirmation. Read both together once more on the same selection mode. Require the original row membership and count delta to agree. Fixed in 554f4ce.

## RACE-207 — An interrupted disclosure read could hide the selected row

P1 model. An interrupted read of the native single selection hid a completed disclosure. A second read can confirm exactly the requested row when the list still supports one selection. A changed mode or disposed list ends observation. Fixed in 554f4ce.

## RACE-208 — A page turn could select a different group of players

P0 model. A request for the three visible rows on page three selected 50 other players when the pager moved before the action ran. Reusing the button id after a refresh had the same effect. Carry the rendered page context in the ordinary activation request and reject a mismatch before dispatch. Fixed in ca2306f.

## RACE-209 — A changed row count could move or extend a page selection

P0 model. A shorter list changed the three-row request into a 45-row selection. A longer list selected five rows. The current page and live row count must agree with the visible window before the first write. Incomplete pages omit the page-specific selection command. Fixed in ca2306f.

## RACE-210 — A checkbox or switch could report its previous state after activation

P1 model. StopHandle.Activate prepared its reply before the callback. A change from unchecked to checked reported unchecked, and a silent refusal received an activated reply. Verify the opposite state on the same control and screen. Preserve the dedicated row selector paths. Fixed in 308e8be.

## RACE-211 — An interrupted switch callback could report failure after applying its change

P1 model. Native checkbox and category actions could throw after changing state. Perform one dispatch and observe the same control. Allow a second observation for a transient read failure. A changed owner, disposal or unsupported starting state must prevent false confirmation. Fixed in 308e8be.

## RACE-212 — A search checkbox could report the old state or dispatch while disabled

P1 model. ConditionRowHandle.Activate used its pre-click label and did not check the live availability of the control. The enable and And/Or paths now share checkbox confirmation. An unavailable control receives no click. Fixed in 35f70c3.

## RACE-213 — A recycled search condition could receive a stale toggle confirmation

P1 model. Confirm a toggle only when its original rule, other values and native binding remain current. Ignore just the changed field in the comparison. If the row, cell or screen changes, withhold confirmation. Fixed in 35f70c3.

## RACE-214 — A changed row could supply another player’s name after selection

P1 model. A row at the requested index changed inside the single-select or multi-select callback. The announcement named its replacement. Check the original row reference on the same table after selection. Keep the existing path for rows without a native identity. Fixed in aa1358c.

## RACE-215 — A detached table could still announce selection success

P1 model. A detached table or changed screen could still return a successful selection. Revalidate the current owner before accepting the result. An unreadable reference remains uncertain without issuing another action. Fixed in aa1358c.

## RACE-216 — Closing a popup could dispatch to a control that had just changed

P0 model. Run validated the target before closing a popup. A close callback could change screens, remove the control or replace the registered handle. Verify the live owner again when a popup was actually open. Recheck the ribbon dispatch marker before a second Continue. Fixed in 4c68e43.

## RACE-217 — An inline edit could lose its original screen during the callback

P1 model. The ordinary text and value routes validated the request screen before sending an edit. The registered handle lacked that owner when the callback returned. Use the existing per-action clone for inline edits and preserve the separate protected route. Fixed in 4c68e43.

## RACE-218 — A transient range read could hide a successful number edit

P1 model. A committed integer change was unconfirmed after a temporary range error. Revalidate the original screen and current field before a second observation. Never repeat the write. Fixed in b85ed10.

## RACE-219 — A slider or timeline adjustment could lose its confirmed result

P1 model. Slider and timeline readback lost a completed change on the first interrupted observation. A changed screen, a different timeline role or disposal prevents the second read. A persistent error stays unconfirmed after two reads. Fixed in b85ed10.

## RACE-220 — A disabled or detached playback control could receive a command

P0 model. The shared native click path could send play, pause or settings to an unavailable control. Confirm that the button is attached, visible and enabled before dispatch. Preserve the explicit neutral toggle when the sprite is unknown. Fixed in 3b766b3.

## RACE-221 — A playback callback could fail after the game changed state

P1 model. The playback callback could change the native sprite before throwing. Observe the same button once and require the opposite state before confirming the direction. Missing proof leaves the action unconfirmed. Fixed in 3b766b3.

## RACE-222 — A closing menu could replace the screen before the next popup opened

P0 model. A dropdown, card or search request checked its screen only before the old popup closed. A native hide callback could switch to another binding or menu. Validate the request again before resolving the new control. Retain the existing presentation-only name changes. Fixed in b0e1cb2.

## RACE-223 — An old date control could open after its owner changed

P0 model. DateSelectorSession.Apply resolved the field before closing another popup. A changed screen, replacement field or changed search condition could open the stale picker before the next check. Revalidate the original field or rule immediately after the close. Fixed in b0e1cb2.

## RACE-224 — Alt+Enter could advance the wrong action after closing a popup

P0 model. The shortcut located Continue before the native menu closed. If the callback changed or covered the ribbon, disabled its action or already initiated processing, the shortcut still sent the old press. Keep the original ribbon context and recheck the live action before dispatch. Fixed in 58b5c71.

## RACE-225 — An unavailable or unidentifiable message could receive a click

P0 model. The handler activated a disabled row or a row with neither an identifier nor a subject. The latter returned an identification error only after dispatch. Check availability and obtain the verification key before changing selection. Recheck read-only and disabled rows on history restoration. Fixed in 5f57ba1.

## RACE-226 — A stale history restore could select a message on another panel

P0 model. A newer history command could take over while the old activation waited for the main thread or while it searched for the row. The old request also clicked a covered or replaced panel. Check the deadline, supersession and top panel before dispatch. Leave the history entry available if the panel or request changes. Fixed in 5f57ba1.

## RACE-227 — A message could open while the companion reported a failed action

P1 model. An interrupted callback could already have changed the selected message. The original click returned an error or retired its history entry before checking the result. Wait for the original pane identity after a single native activation. Fixed in 5f57ba1.

## RACE-228 — A temporary pane read error could hide the requested message

P1 model. The first read could fail while the native flip was binding its title. This hid an already selected message or retired its history entry. Keep the existing timeout and verify the original key before opening. Fixed in 5f57ba1.

## RACE-229 — A child close could leave an action aimed at a replacement menu

P0 model. A native child hide callback could replace the screen, disable the root or clear or replace the session. The loop continued hiding another child, selected the replacement parent or threw on the cleared stack. Keep the original stack and requested level, then recheck the binding and availability after each callback. Fixed in 6f28358.

## RACE-230 — A recycled option could receive the previous option’s command

P0 model. The action validated the option index and enabled flag without comparing the realized label with the label supplied to the browser. An enabled replacement could receive the old choice. Use the existing native row read and compare its current label with the captured choice before selection or expansion. Fixed in 6f28358.

## RACE-231 — An expansion could attach to a different child menu

P0 model. A changed screen, replaced parent, disabled root, replaced rule or recycled controller could arrive before the submenu was adopted. A screen change during the final lookup was also accepted. Preserve the original parent and screen, check their ownership around the lookup and compare the visible child with the controller that received the open. Fixed in 6f28358.

## RACE-232 — An opened match settings card could be announced as unavailable

P1 model. The Alt+M callback could open MatchPreferencesCard and then throw. The outer handler reported unavailable without checking the card. Compare the current native panel visibility before and after an interrupted activation. Only a newly visible, attached match preferences card confirms the result. An unchanged or unavailable observation stays uncertain. Fixed in e4e202c.

## A11Y-091 — A provisional reading pane could reopen the previous message after Continue

P1 model. The visible pane had a subject but no identifier at dispatch. The next read bound the old identifier and the mod opened the old message as an unread arrival. Remember the previous pane and subject until its identifier appears. Preserve an explicit required message and accept a changed pane or subject. Fixed in eb5c819.

## RACE-233 — A transient read could interrupt a native message arrival

P1 model. The native selection observer could throw while the resolved message was binding. Preserve the current request and continue observing within its original budget. Log the first interruption only. Fixed in eb5c819.

## A11Y-092 — A late message identity could move focus to an old row

P1 browser. The previous list contained a subject without its native identifier. Completing that identity after Continue looked like a new first message. Track unresolved rows and require a complete, distinct set before confirming a new arrival in the ambiguous case. Fixed in 0d7225a.

## RACE-234 — The player menu could send another command after losing a reply

P1 browser. A missing selection reply could leave the player menu available to a second leaf command or a new submenu. The card now respects the dropdown’s uncertainty gate until a fresh session is adopted. Fixed in 0d7225a.

## RACE-235 — A lost player selection reply could leave the old lineup visible

P1 browser. Closing the player card used a separate path that skipped the recovery read after a lost selection reply. Use the existing dropdown close and refresh for the uncertain owner. Fixed in 0d7225a.

## RACE-236 — Queued playback could leave the old lineup on screen

P1 browser. The selection ceded the next read to queued Alt+P. A spoken playback status or a refusal could end the sequence without that read. Refresh after the playback reply or a closed refusal, only on the originating visit. Fixed in 0d7225a.

## A11Y-093 — Removing the focused fixture could strand focus on the page body

P1 browser. A refreshed or filtered schedule could remove the active fixture, leaving focus on the body. The renderer identifies the original table across schedule sections. When the old control disappears, anchor the same schedule without selecting another match or moving later user focus. Fixed in 0d7225a.

## RACE-237 — An interrupted Continue could leave a popup blocking refresh

P1 browser. A refusal or a lost response kept the old dropdown or searchable menu gate set. The browser could not obtain a fresh body. Close the original menu through its existing recovery path and refresh once if the same visit still owns it. Fixed in 0d7225a.

## A11Y-094 — An existing read-only message could be mistaken for a new arrival

P1 browser. A subject rendered as plain text or a span could gain a button after Continue. The previous inventory omitted it. Count the message table’s rows, including those with no action, and keep focus on the original actionable row unless a new arrival is confirmed. Fixed in 0d7225a.

## PERF-006 — Repeated language assignment on unchanged bodies

P2, FM.core.refresh. A repeated assignment to the document language triggered unnecessary style recalculation. Apply a supplied language only when it differs from the current document language. Enabled in 0d7225a.
