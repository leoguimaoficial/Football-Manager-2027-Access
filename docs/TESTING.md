# FM27 Access testing

## Published 0.12.0 installer qualification — 2026-12-31

The local release checks passed 1,799 mod tests, seven script suites,
141 installer tests, 304 Companion tests and nine distribution tests.
The guide passed browser and axe checks in all 20 languages. The
trusted main build 52962794784 and reviewed publication 52963729094 passed.

All eight public downloads matched the selected artifact. The unchanged
installer 1.0.6 found 0.12.0 first in the anonymous GitHub catalog, downloaded
the mod and retrieved the canonical guide. It offered no engine update.
Both the selected package and the online download passed isolated clean
Steam installation and upgrade from 0.11.0. Each verified 259 receipt
files. The upgrade preserved fixture saves, bookmarks and settings. The
production guard and the interop freshness check passed on Steam 27314995.

The six personal saves and 35 local source-deployment files matched their
original hashes. The game and Companion were closed. Player installation
is separate from these checks. The native tests below used the local Debug
runtime. The public package was qualified in isolation.
[Distribution record](DISTRIBUTION.md)

## Additional native stability hour — December 31

The final FMPedia pass covered all ten categories and 173 links.
All twelve tested articles returned to the exact originating link
in the same history slot. The game closed without saving. The six
original saves, three archived checkpoints and 35 deployment files
matched their hashes. The last full run passed 1,799 mod tests,
seven script suites and 304 Companion tests. Release compilation
passed with no warnings or errors.

### Continue, inbox and controlled workloads

Five rounds of the five medical tabs returned 1, 9, 2, 0 and 14
rows. The empty state and the native action menus matched the
selected group. The calendar header retained its season, 50 rows
and focused fixture. Global search closed four times from Squad
and once from Portal while preserving the history slot and opener.

A delayed Continue under the exit dialog was refused. The old test
expected a speech request on the new modal. The stale action was
silent, the dialog stayed open and cancellation restored the same
clock. A separate pair of requests from Portal was held while
opening Squad. The first advanced the disposable career and the
duplicate returned an empty reply. The game returned to Portal
instead of the driver's expected Squad and showed 11 unread items
on September 13 at 20:45. Alt+Backslash read the matching status.
Opening the message and pressing Escape reached Messages with ten
unread. These were in-memory changes only.

Eight message-return checks and three axe scans passed, including
a delayed body, a held native command, a cancelled pending open,
the exact non-first message across Portal and Messages, and the
next row after unread removal. The driver now follows the real
pressed filter buttons. The calendar driver identifies the week by
date and checks the full session date. Both revised scripts passed
again in the running career.

The controlled journey with seed 6201 used the initial client
and completed 5,243 transitions and all 3,642 expected actions
with 531 injected faults in 3,000.003 seconds. Seed 6203 used the
corrected client and completed 2,365 transitions and all 1,634
expected actions with 253 injected faults in 1,350.014 seconds.
The dispatcher run at seed 6202 used 24 workers for 1,800.012
seconds. All 1,316,352 expected executions completed. The test
accounted for 163,632 timeouts, 165,960 stopped-queue rejections
and 6,737 deliberate exceptions. No work remained pending. These
controlled workloads overlapped each other and the native session.

### Squad records, table navigation and tactical views

The senior squad's native sorting moved Bukayo Saka between rows
without changing his control ID. With the new body held, the game
rebound the old display slot to Viktor Gyökeres. Both stale commands
were refused. The current profile and lineup menus still worked.
Back, delayed focus restoration, a neutral read and cancellation by
Tab preserved the expected target. The initial sort, checked state
and lineup assignments were restored. Eight checks and two axe scans
passed.

The native speech cursor entered the sixteenth and last column.
Right stayed at the boundary. Left and Right, then Down and Up,
returned to the original player and announcement. The driver used
the actual table edge after its first attempt expected a further
column. The database selection inverse and page return retained the
original 50 rows. The attribute selector retained focus and all five
options during its preceding commit's delayed refresh. Both tests
passed two axe scans each.

The tactics planner exposed 20 enabled and 11 disabled name-cell
selectors. Three opened and cancelled with exact focus and Tab
round trips. The four views each retained 31 player rows. The
additional pitch tables accounted for the larger total row counts
in the possession views. Both rounds through all four views passed
axe and restored Overview.

### Complete navigator repeat and conditional controls

The two focus fixes were present in module
`b09241db-b64f-4921-b33b-0f5a9abc697a`. The live pass took 643.603
seconds and matched all 173 tree entries and all 143 enabled destination
and context pairs in order. The pages contained 12,330 controls,
including 602 disabled, 245 tables and 3,316 rows. All 11,989 native
registrations were coherent. All 5,443 availability comparisons
agreed. No duplicate IDs, generic selection names, axe violations,
browser errors or failed requests were recorded.

Visible counts depend on the actual window. The Portal showed 41
messages. The competition list passed through all 80 items in five
forward and five reverse steps with overlapping windows. The mentoring
group was initially unselected. Selecting Criadores exposed the three
players and all six directed influence values. Back from Saka's
profile restored the table and original link. The senior squad
matched the first complete ratings read after entering from Portal and
Agenda, including the second run with fourfold browser CPU throttling.
The senior, under-21 and under-18 tables contained 31, 27 and 21 rows.
Four overlapping body reads and first/last selection commands restored
every original senior row and focus. Three axe scans passed.

The September 21 training week and session commands refused after the
native October rebind, including while the replacement body was held.
The old IDs were unknown after delivery. The October picker cancelled
with exact focus. The September return restored every original cell and
both date-scoped commands. The session used the full date 2026-09-21
instead of the driver's old day-only expectation. Four checks and
three scans passed.

Six controlled transport refusals covered the navigation, Continue,
Quick Save, bookmark, navigator destination and context menu paths.
Each sent one request. Actual Messages and Portal navigation recovered
without unexpected failures. The standalone reconnect check requires
the loopback fixture from events.ps1. That fixture completed the startup
retry and reconnect, restored focus and released every connection.
The other controlled checks included command ownership, dropdowns,
calendar, selections, forms, recovery and the client browser suite.

### History, paging and diagnostic reads

The September 12 Arsenal copy opened on Portal at 17:15. Back and
Forward passed through the keyboard, native buttons and held replies.
The inbox message returned to its exact row. Both stale pager requests
were refused after leaving Messages. The current pager still worked
in both directions. The database passed 40 page turns across the
first two of four pages, with 50 rows each time, no browser errors
and no failed requests. Observed action and settling time ranged
from 2,033 to 3,964 ms. A diagnostic read retained 40 command handles,
45 value registrations, the open language menu and its focus. Tactics
retained its pitch state. The two diagnostic scans passed.

On module `b09241db-b64f-4921-b33b-0f5a9abc697a`, the opposing
shortcut was tested with the genuine parent body held in transport.
Previously, Forward during a pending Back raised a screen-change
warning and sent no request. After the fix, General, Training and
Calendar each restored the selected tab, original rows and exact
focus with one Forward request. The inverse returned to Portal with
one Back request using both the shortcut and the enabled Back button.
The original Forward button was disabled on the last Agenda entry.
Tab cancelled an undispatched Forward and preserved the newly chosen
navigator focus. All six scans passed. The driver used the live
senior Agenda context instead of the previous career's identifier.

The controlled tests cover cancellation, a changed owner, a different
index, a second visit, a new screen event and repeated direction. The
1,799 mod tests, seven script suites, 304 Companion tests, full client
browser check and Release compilation passed.

### Main menu, file browser and profile creation

Steam 27314995, Portuguese, Debug with developer tools. The cold
MainMenu passed axe. The Local and Cloud save sources agreed with
their native selections, the empty Cloud result and available space
matched the game, and Local listed all six original saves and the
disposable copy. The driver used the current save hashes after the
historical inventory was missing. Closing restored the exact opener.

The recent career description had 86 characters. The test originally
assumed an inline caption even beyond the 85-character limit. The
corrected check confirmed the full native description through Alt+I.
All six menu labels, the open More menu, section titles, the return
from the new-career entry and two axe scans passed.

On module `7e8d53b8-7c30-4388-834a-3ac6bd15433b`, opening the
optional name fields moved focus from the disappearing button to
Middle Name. Before the fix it returned to the page heading twice.
The two original fields retained their identities and values. Tab
and Shift+Tab reached the preferred first name and returned to Middle
Name. A separate run held the actual body response. Shift+Tab to
Surname retained that new focus after delivery. Both scans passed.
The new profile was cancelled. The 1,799 mod tests, seven script
suites, 303 Companion tests and Release compilation passed.

## Native stability follow-up — Arsenal, September 12

### Portal card focus and final checks

The first Data Hub to Player Database swap left focus on the document
body. The native slot retained its identity and the driver restored the
original card. Module `a82d79f8-bf83-4c58-9251-96f0823312cd` now
focuses the rebuilt selector if it still owns the action. The client
test covers a user moving focus before acknowledgement.

All 26 alternatives in the 27-option menu replaced the same slot.
Each retained its own title, native content, selected value on reopening
and exact focus after selection and cancellation. The original Data Hub
card matched its native snapshot after restoration. All 28 axe scans
passed. FMPedia Training returned from Mentoring to its exact link.

The inbox driver expected an obsolete tab. It now uses the actual
Tudo button and its pressed state. The 41-row window, the 20-row
older window and return to the newest message passed three axe scans.
The native record bindings agreed. An evicted message command was
refused without changing the reading pane.

The last build passed 1,799 mod tests, seven script suites, 302 Companion
tests and Release compilation with zero warnings or errors. The final
controlled client at seed 6101 completed 318 transitions and all 214
expected actions with 38 injected faults in 180.005 seconds.

### Navigator and browser regression before the Portal card fix

Steam 27314995, Portuguese, local Debug with developer tools, module
`e5b5228b-e42b-40e5-bcd8-a608a48a10dc`. The final pass matched
all 173 tree entries and revisited the same 143 enabled destination
and context pairs in order. The captures contained 12,420 controls,
including 602 disabled controls, 246 tables and 3,288 rows. All 12,079
registrations and 5,567 native availability comparisons agreed. Every
route passed its axe scan. No duplicate IDs, generic Select actions,
browser errors or failed requests were reported.

Portal showed ten message rows at the start of this pass and 41 on
a subsequent visit. The older window contained 20 rows. All 20 shared
message IDs retained their controls. Returning to the native start
restored the original first message in a 15-row window. The counts
describe visible windows, which can vary between visits. Three axe
scans passed across this round trip.

The controlled browser journey on this client at seed 6099 ran
for 900.014 seconds. It completed 1,585 transitions and all 1,093
expected actions with 168 injected faults. This revision passed
1,799 mod tests, seven PowerShell suites, 301 Companion tests, 141
installer tests and nine distribution checks. Release compiled with
zero warnings and errors. Native navigation and the controlled
workloads overlapped.

### Advice settings and message search

On module `b7e5848e-6c5e-4f68-a03a-095eb0371a29`, the four report
frequency menus and eight advisor menus retained their values and exact
focus after cancellation. Two frequency edits and one youth advisor
change passed individual Undo and Redo steps. Reset restored all rows
and reopening the settings confirmed the original values. Five checks
and two axe scans passed.

The inbox search kept the query and caret during a neutral refresh.
Close and Escape returned to the exact older message found by searching
its body. Clearing the query restored the list. Tab cancelled a delayed
focus transfer and Close returned to the search opener. Five checks
and four axe scans passed. Neither run submitted a save or advanced time.

### FMPedia and navigator regression

The original FMPedia Back left focus on its toolbar when an article
changed within the same history slot. All ten categories exposed 173
related links. The first article in every category and the two remaining
training articles returned to their exact links. Forward and a second
Back also passed on Mentoring. The client test covers ambiguous links,
other history slots, later focus and expired returns. Both Credits pages
and their inverse retained the original text.

The complete navigator pass on module
`43e976e3-55f1-4e6f-95ac-1a06f8b5730a` matched all 173 native tree
entries and 143 enabled destination and context pairs. All 12,464
controls and 246 tables were inventoried, with 12,123 registrations
and 5,598 availability comparisons. All 143 native observations were
coherent. There were no duplicate IDs, generic Select actions, axe
violations or request failures. The original sweep had 361 generic
selectors. These counts describe the visible pages, including repeated
controls on different routes. The controlled browser journey at seed
6088 completed 4,200 transitions, 2,916 expected actions and 443
injected faults in 2,400.011 seconds.

### Installer regression checks

The standalone refresh test used 1.0.6 as a future update after the
engine itself reached 1.0.6. The test now derives the next patch from
the actual engine and separately checks the current version. All eleven
scenarios passed. Two simultaneous fixture builds initially contended
for the same installer output. Sequential runs passed the localization
and refresh checks. Discovery, update rollback and recovery UI passed,
along with 141 installer tests and nine distribution tests.

### Preferences and controller mapping

The career's Preferences page passed all eleven detailed categories,
16 menu cancellations, the return to Quick and Close. The original
controls and values matched. Training frequency and the initial Training
page now have their own native section names. Their six and seven options
respectively returned to the correct control.

The navigation menu previously stopped at its second item. Its first
item announced only the default marker. The two stick menus and sixteen
button menus now identify their actual icons. All 260 option positions,
the default markers, selected indices, original mappings and exact
Escape returns passed. The selected numeric values matched the native
write-back bindings. The read-only test used the original Portuguese
career settings. The 1,799 mod checks, seven script suites, 300 Companion
tests and Release passed.

### Hall of Fame and game status

World, continent, nation and nationality were checked under All, Men
and Women. The 142 ranking rows across those twelve views used their
own rank and manager instead of the generic Select label. Eight
populated lists passed selection and inverse with the original honours
restored. Two single-entry lists and two empty women's lists passed.
The Guardiola profile returned to its exact link. Fourteen axe checks,
1,799 mod checks, seven script suites, 300 Companion tests and Release
passed. The offline Game Status manager and details tabs returned to
the original controls and administrator availability.

### League editor in an active career

The FM Menu opened the men's and women's league lists. Four men's
rows and one women's row retained their country and division links,
both selectors and their removal states. The English men's removal was
disabled with its Premier League reason. The English women's action
was available. All ten row menus returned to their own controls.
The five continental folders exposed 59 choices and closed with their
original focus. The Spain draft changed from playable to view only.
Undo restored the exact original settings and 40,500 players. The
confirmation remained unsubmitted. Six axe checks, 1,799 mod checks,
seven script suites, 300 Companion tests and the Release build passed.

### Match detail settings

The native match detail screen initially exposed 67 selectors with five
distinct names. Each setting now announces its own subject and value.
The nine groups contained 144 competitions, including entries without
a profile link. The test compared all their captions and values with the
native rows, checked both bulk selectors and the nine group selectors,
and returned to the initial 67 controls. Five menus per visit opened
and closed with Escape and exact focus. Ten axe checks passed. No setting
was applied. The full 1,799 mod checks, seven script suites, 300 Companion
tests and the Release build passed.

The controlled dispatcher run at seed 6077 completed 3,600.011 seconds
with 32 workers, 3,476,160 of 3,476,160 expected executions and zero
pending operations.

### News return, global search and recruitment

Four world news articles matched their native opening descriptions and
returned to their original controls. The two news headings survived
neutral refresh with their story groups intact. The Libertadores report
returned to its exact link in the article. Closing that article then
landed on Portal at the NewsAroundTheWorldSite history slot, through
both Close and Alt+[. The explicit return action reopened the world
news page at the same slot and restored the original story focus. Direct
Close and ordinary visits to For You, the news home and Portal had no
extra action. The match report and article retain their own native values.
For COR against FLA the away xG was 2.26 in the report and 2.25 in the
article. Depay's ratings were 8.07 and 8.10 respectively.

The native search overlay closed four times on the squad page and once
on Portal. Back, Escape and Alt+[ preserved their original history slots
and focus. Ordinary navigation advanced the history as expected.
Four recruitment pages contained 50, 50, 50 and 43 rows. All 193
effectiveness cells reported unknown. The 118 realized native gauges
checked at their actual indices agreed. The unscouted profile kept the
scouting action, no visible stars and the unknown values after Back.
The 1,799 mod checks, seven script suites, 300 Companion tests and
Release build passed.

### Native bookmarks and club navigation

The game applied the Suggested filter and showed six rows while the
Companion reported an unconfirmed selection. The native index cleared
after the event. The fixed reader verified all five filters, including
the inverse to All. Suggested, Club, Recruitment and Squad showed 6,
3, 8 and 2 entries. Two overlapping windows exposed 32 distinct native
records. All five pinned destinations matched their native IDs, and
reopening retained the exact bar. The test covered the native tabs,
keyboard movement, menu cancellation and Alt+1 without editing pins.
Seven axe checks, 1,799 mod checks, seven script suites, 300 Companion
tests and Release passed.

The club history link opened Arsenal. Four trips to Sunderland via SUN
and back alternated Enter and Alt+[. Each restored the exact source
control and original history slot. Three axe checks passed.

### Club history and staff roles

The linked Arteta report originally exposed 19 generic Select radios.
The three management, seven coaching, seven scouting and two medical
choices now match their own native role and rating. Selecting and
restoring a role in each category passed with the original focus and
all gauge values. Back returned to the manager's history row. Four
history cards returned to their exact origins. Six full destinations,
including the empty best eleven, passed. Eleven axe checks, all 1,799
mod checks, seven script suites, 300 Companion tests and Release passed.

The staff overview's workload button announced all four counts. The
assignment table footer matched the nine native areas with five medium
and four light workloads. Two coach selections and the inverse preserved
all 144 uniquely named assignment checkboxes and their states. The
assignment card and Back passed with the original workload summary.

### Mentoring groups

The original Arsenal youth diagram exposed three players and six directed
scores. The player controls were present but the matrix disappeared when
the arrow reader reached the deeper portrait and flag branches. After the
fix, the 24-candidate editor, group creation, profile return, cancelled
edit, confirmed replacement and reopening passed. Deletion restored the
original empty youth list. Cancelling the initial creation editor leaves
an empty group in the game. That separate test group was also removed.

The senior Criadores group was already present. The test selected it
without editing it. Saka and Ødegaard each had significant influence on
Dowman. The four other directions showed none. All six values matched the
native arrows and legend. Each of the three profile links returned to its
own row. Six axe checks passed. All 18 matrix cases, 1,799 mod checks,
seven script suites, 300 Companion tests and the Release build passed.

### Search, tactical effectiveness and career controls

The delayed player database returned 193 results across four pages.
Page selection, clearing, global selection and clearing again passed
with the original focus. The search test now records the existing rule
before adding a Corners condition. Presets, keyboard steps and their
inverses passed. Reopening after Cancel confirmed the original enabled
transfer status rule, operator and listed value. Three axe checks passed.

Each of the five tactical summary actions opened the same 17 factors.
The detail view adds the native description Bom to the overall score of
58 out of 100. The test checks the numeric summary and the complete
native detail separately. Five player tables matched all 55 gauge values.
The first and last individual links, the native team-view reset, Back
and the subsequent keyboard move passed. Eight axe checks passed.

Four league statistics categories exposed 92 choices. The average rating
and goals tables each showed 50 players. Profile return, filter Escape
and the inverse metric passed three axe checks. The squad test checked
first and last player selection and its inverse while the 31-row body
refreshed. All five medical risk views returned 1, 9, 2, 0 and 14 rows
on each of five rounds, including the empty Normal view.

All 13 financial destinations passed 15 axe checks. Six budget and
spending values matched their native sources, including the weekly
units. Three visible progress bars had their own contexts. Escape
returned to each of three customization controls. Cancelling the keyboard
budget draft preserved all six amounts. The three holiday modes and the
date picker passed with the original selection and career date restored.
No holiday started.

Eight Portal metrics matched the Data Hub values. Five radar summaries,
two player charts, an expanded defenders' physical performance chart
and the linked player report passed four axe checks. Back restored the
exact chart point. The controlled browser journey at seed 6055 ran for
3,600.014 seconds with 6,318 transitions, 4,446 expected actions and
637 injected faults.

### Competition navigation and award history

All 68 enabled navigation paths across the Premier League, Champions
League, FA Cup, Carabao Cup and Community Shield passed 136 axe checks
and 68 exact returns. This included 19 native panels and 184 tables at
the destinations. The native return can rebuild a binding. The test
compares the actual history slot and panel with the original focus.

The season preview, two award lists and five ranking views contained
370 generic selectors. The corrected names were unique within each table.
All cells, links, checked states and groups matched their initial captures.
The Premier League preview selected Man City. The 2024–2025 Mohamed Salah
award and its inverse to 2025–2026 Bruno Fernandes confirmed the complete
names and retained focus after the game scrolled to the selected rows.
The 50-row first page, 30-row final page and return matched all 80 seasons.
The ranking selection confirmed Serie A and Italy. The 1,799 mod checks,
seven script suites, 300 Companion tests and Release build passed.

The controlled 24-worker dispatcher workload at seed 6066 ran for
3,600.021 seconds with 2,627,016 of 2,627,016 expected executions and
zero pending operations.

### World navigation and site fixtures

Ten destinations opened from the retained World tree and returned to
the exact Portal dropdown. Twenty axe checks passed. Both Chelsea
routes showed the corresponding competition in the native header and
content. The other clubs were F.C. Andorra, Dijon Football Côte-d'Or
and Blu-neri Milano. Europa, Portugal, the Brazilian men's team,
the Portuguese women's team and BWSL also passed.

The national headers contained three Brazilian and four Portuguese
fixtures. The BWSL header showed 24 rows, ten completed with scores and
14 with kickoff times. Both scroll arrows were native list commands,
separate from history. Their keyboard activations kept the full set of
rows. The London City 1–2 Man Utd match link opened the actual report
and Back restored the exact link and all 24 rows. All 1,799 mod checks,
seven script suites, 300 Companion tests and Release compilation passed.

### Returning from a view submenu

The native folder callback advanced the internal index to the folder
even though the visible view and table remained unchanged. After
returning with Left and Escape, the transfer centre reported 5 of 5
instead of 1 of 5, senior and under-21 Reports reported 12 of 21
instead of 9 of 21, and Tactics reported 5 of 10 instead of 1 of 10.
The four native cases now retain their captions, counts, table headers
and exact focus, and reopen on the current leaf. A real change to
Aptidão física and its inverse restored the tactics columns. Tab reached
Filtrar and Shift+Tab returned to the original view control. The 1,799
C# checks, seven script suites, 300 Companion tests and Release build passed.

### Dropdowns and row selectors

The native navigator pass opened and cancelled 959 enabled ordinary
dropdowns in 143 destinations. Every origin regained focus. Two complete
World trees from Portal and Messages agreed across 758 submenus and
2,613 options each. Another 139 World roots opened and closed with the
same options. The run visited 2,073 nested folders in total. Only the
verified shared navigation descendants used retained evidence. No leaf
selection went through the dropdown command. All 117 squad pickers
retained their closed value.

Seventeen destination and context pairs had 361 radios named Select.
The corrected names identify the native player, staff member, manager,
vacancy, role or formation on the same row. The comparison retained every
row's values, links, selected state and radio group. Both Tactics entries
still named their three empty form links. The native selection reply now
includes the same name, including the club and vacancy when switching and
restoring job listings. The 1,792 C# checks, seven script suites, 300
Companion tests and Release build passed.

A separate hour of simulated dispatcher traffic with 16 workers verified
1,781,888 expected executions and zero pending work at seed 6033. The
one-hour browser journey at seed 6044 covered 6,264 transitions, 4,349
expected actions and 612 injected faults. Both ran alongside native tests.

### Additional tab and training checks

Another 13 destinations passed 58 tab activations and 71 checks of
focus, control names, identifiers and axe results. The additional tab
sweeps now cover 50 multi-tab destination and context pairs with 220
activations. The single-tab management statistics and FPF views passed
their initial checks too.

The native training calendar passed ten axe checks across six scenarios
including all five schedule categories, Escape with exact return focus,
and the unsent editor. The edit test now targets the unique unmodified
week starting on September 21. The earlier week already had an override.
Both the weekly preset and an independent single-session trial exposed
the same change after Limpar. The individual edit to Construção and its
inverse restored all 35 days before clearing the override. Clearing
disabled the button and changed two passing sessions to pressing
intensity on September 21 and 23. The native SIText confirmed the
displayed values. The exact restoration assertion remains in place.
Each reload of the untouched test file restored the full calendar.

### Instant Result and a shootout in the same cup round

Cancelling Instant Result at 3:32 briefly exposed the match before the
preferences card returned. Both the default and a changed plan now return
to the original control. The nine plan choices were read. One confirmation
with Jogar para ganhar finished the second disposable Walsall match 0–4.
The intervening match view, a different match, expiry and later input
were covered by a client history regression.

The news table listed all 22 Swansea and Aston Villa shootout takers as
goalscorers. The fixture now shows Vipotnik at 14 minutes and Manzambi
at 19 minutes in the scoring column. The two ordered lists show nine
of eleven and ten of eleven, with the three misses in the right positions.
All entries matched the actual icons, the news article and the past match
report. The report and its expanded card each had 24 distinct incident
names, including the 22 attempts at 90+4. The five fixtures and ten club
actions remained available.

The historical chart and both shot maps agreed on 8 and 6 shots with
0.32 and 0.66 xG. The report showed 12 and 8 with 0.52 and 0.78.
The chart retained its existing discrepancy notice. The sampled pages
passed axe. The first new tests needed the native null cases and test
document stubs. After correction, 1,792 C# cases, seven script suites,
300 client cases, nine controlled checks and Release compilation passed.

### Second Walsall entry and sound settings

Reloading W repeated the 20:00 team selection, both reserve replacements
and the team news. During the entrance, the live shirt numbers in the
pitch matched the eleven names in each team roster. Both tables matched
all 22 positions and marked Connolly and Rüdiger as captains. A brief
empty frame occurred as the animation switched clubs. Both settled tables
passed axe. The kickoff was followed by a pause at 0:04.

The sound settings page exposed 23 previews, six volume controls and
two switches. Three preview commands were exercised. Both Escape and
Enter on Close now restore the exact original control in Preferences.
The sound settings readback remained identical. The established resume
behavior was checked and Alt+P paused the game again. The audio graph
test processed 512,000 frames and 14,000 events. The 1,785 C# cases,
seven script suites, 299 client tests and Release compilation passed.

The mixed journey seed 6022 finished at 3,600.007 seconds on the client
from 96a22f5. All 4,430 expected actions occurred across 6,325 transitions,
including 649 injected faults. The independent 16-worker dispatcher run
started with seed 6033. Both runs overlap native work.

### September 16, 21:45, post-match messages

The six unread items and the match report all returned to their own
inbox rows. The native count reached zero. The Salmon fitness report,
the eight rest options and the empty injury history opened. The rest
menu was cancelled. Saka's praise conversation returned to Messages.
The player acknowledged the praise and the response action disappeared.
The in-memory changes followed the separate X save.

The Bolton draw now identifies all 16 badges and eight fixture actions.
The Arsenal–Bolton link reached the fourth round. Back restored that
exact button and Escape returned to the draw message. The prize-money
card previously labelled every graph with its subject. The four captions
now match the balance, projections, income and expenses headings. The
graphs kept 2, 32, 2 and 2 points. The income and expenditure tables kept
17 and 21 rows, with eight separate sort names. Each Total sort changed
only its own table in both directions. The first expenses test expected
the initial unsorted order after two presses. The actual cycle alternates
descending and ascending. The corrected inverse passed. The table and
inbox checks, axe, 1,785 C# cases, seven script suites, 299 client cases
and Release compilation passed.

### Final team talk and quick interview

The final talk showed 20 reactions after the assistant's advice. The
game enabled 16 players and disabled four. The interview moved from
the comeback to a question about Viktor Gyökeres and focused its text.
His name opened the player report. The history shortcut returned to the
question, but the report had no Back button. Its hidden toolbar repeatedly
requested a refresh and exposed a paging action that could not realise
any of the eight hidden tabs.

The report now offers one Back action. Returning with Enter in the same
client restored the exact player link and question. The hidden tab paging
action disappeared. The technical, set-piece, mental and physical sort
buttons identify their group and passed both sort directions on 10, 4,
14 and 8 attributes. The second answer opened the news, the press link
opened the competition site, and the ribbon returned to Messages.
The views passed axe. The 1,785 C# cases, seven script suites, 299 JS
cases and Release build passed.

### Walsall away, full time

The second half reached the native report at 1–3. The monitor logged
61 samples and ten clean axe scans, with no duplicate IDs or request
failures. The match showed replays, restored the score after each replay
and displayed five added minutes. The report and expanded events agreed
on four goals and five bookings, including Ahui at 90+5. The live shortcut
listed the four players still on the pitch with a booking. Crew had left
the field. The xG card showed 41 shots, 13 and 28, with totals of 1.00
and 3.54. The two club profiles, statistics, momentum, xG and latest
results cards all opened and returned to the report.

The full-time formation test initially expected the goalkeeper's role to
change. Ward retained GRC while the outfield roles and positions changed.
The corrected check compares all roles and verifies both original teams
after the inverse. The latest results view reported a failed selection
after the game had switched to Detalhado. The popup called it Detalhes.
Both directions now confirm, retain the original anchor and show five
results. The detailed view includes all four scorers in the Walsall row.

Selecting September 9 left all five September 16 fixtures on screen.
The picker, round date and all five native references were checked.
The card now announces September 16 when those dates differ. Selecting
September 16 removes the warning even when the picker includes a time.
The first test attempt passed integers to nullable double parameters.
After correcting the test data types, 1,785 C# cases, seven script suites,
299 client tests, the formation check and Release compilation passed.

### Walsall away, interval

At 45:00 the EFL ribbon and team talk both repeated the loose score
under the live heading. Each now reads WAL 1–0 ARS once. The expanded
event card matched the report's three rows and retained the three native
actions and both club links. Enter on the 19th-minute goal reached the
game's incident command. The name included Sprangler and Crew's assist.
Connolly and Hincapié had separate yellow cards for the correct teams.
The score remained 1–0 after closing the card.

The momentum chart had nine periods and the xG chart had 15 shots.
The momentum card displayed 0–0 in its native header while the match,
events and xG card showed 1–0. The Companion now announces that difference
and keeps both figures. Both statistics tabs and the return to the interval
passed. After the assistant's recommended talk, bulk selection covered
11 starters only. Defence, midfield, forwards and individual selected
5, 5, 1 and 0 respectively. The individual check and clear passed. The
four remaining reserves and five replaced players stayed disabled.
The tested pages passed axe. The 1,775 C# cases, seven script suites,
299 client cases and Release compilation passed.

At 8:10 the quick card accepted Salmon for Konsa. Edit pending changes
opened Tactics, where Madueke replaced Tzolis. The engine recorded both
at slice 2002. At 9:15 the score was 0–0, the allowance was 0/5 and one
stoppage remained. A sixth request opened the native refusal in 153 ms.
The queued Alt+P sent no playback request. Merino stayed on the pitch.
Both dugout formation selectors cycled through the two phases and the
player statistics. All three viewer modes returned to their original
state. The team and individual orders, group selectors, individual
adjustments and expanded advice menu passed their keyboard checks.

The eight-producer dispatcher completed 3,600.025 seconds, 164,366
rounds and 1,050,592 of 1,050,592 expected calls with zero pending.
The next mixed browser run initially failed to compile its fixture
because the test model lacked the advice flag and description parameter.
Updating both stubs restored the fixture and the calendar browser run.

The expanded xG and momentum cards had exposed the chart labels with
no data table. The Walsall match at 8:10 showed the same two shots
as the compact view, 0.04 and 0.02 for Arsenal. Both current periods
matched the compact values of 0.65 and 1.00. Full cards used the club
names. Closing each card restored focus and the original compact data.
The club profiles, match statistics and return actions also passed.

The match opposition editor had 100 controls across 20 player rows
and 96 across 24 positions. All names now match their native row.
The two tabs retained their controls on return. James Connolly's
pressing menu opened and cancelled with focus. Always changed only
that field. The inverse restored all 100 values. The position and
player switch worked in both directions. Declining the discard retained
the editor. Confirming discard returned to the match at 8:10.
The 1,775 mod tests, seven script suites, 299 Companion tests, full
client and dropdown fixtures, Release and both hash checks passed.

The match set-piece view paired all ten attacking markers with their
own numbered slots. Switching sides changed the taker from Rice to
Saka. The original ten pairs returned on the inverse. The defensive
preview included the keeper and all ten outfield players. Wide free
kicks and defensive-third throw-ins each exposed ten pairs. The corner
taker card, both scenarios, both sides and the preview toggle passed.
The native corner view returned with confirmation still disabled.

Match penalties originally selected 20 rows, including two disabled
takers. All 20 position actions now identify the player. Select all
checked only the 18 available rows. Clearing restored zero. Moving
Saka to first and back retained his focus and announced both new
positions. Removing him focused Gyökeres. Removing the final taker
focused his newly enabled squad checkbox. Both were added again in
their original order. Cancel returned to the paused match at 8:10.
The 35 controlled bulk cases, 1,775 mod tests, seven script suites,
299 Companion tests, pitch checks and Release compilation passed.

At 6:43 the quick card refused White for Aarons with a changed-player
message. The nine incoming identities were readable. Both the registered
card and its original slot lacked an identity because the match used
playerInfo. With the corrected binding the 1,300 ms delayed request
selected Aarons once. The pending notice and edit and cancel commands
appeared. Cancel restored White. A 750 ms delay on the menu and submenu
preserved keyboard replay and skipped the disabled allowance header.

Tactics accepted Aarons for White at 500 ms and Rice for Gómez at
1,700 ms. Repeated Enter and Escape did not replay the commands.
Confirm Changes waited for the second selection. The quick substitution
of Saka for Dowman then held Alt+P until the single 1,800 ms delayed
selection completed. The engine recorded the exact three pairs at slice
1780. At 8:10 the allowance was 2/5 and the pending notice had cleared.
The speech endpoint received the selection, resume and pause messages.
All 20 picker labels matched their players in the four Tactics views.
Five later axe scans, 36 controlled outcomes, 1,775 mod tests, seven
script suites, 299 Companion tests, pitch checks and Release passed.

The pre-match interview covered three questions and the final reply.
Four linked cards opened from the questions and returned exact focus.
The additional actions expanded and collapsed. Both EFL lineup
animations showed shirt numbers apart from the player list. The
match started automatically. Alt+P paused Walsall against Arsenal at
6:43. The score, ratings, condition, body language, attendance, crowd,
possession and distance shortcuts returned native values. All 12
requests including the unassigned Alt+6 reached the speech endpoint.
The match controller and preferences returned focus to their controls.

All five Stats tabs switched with focus and clean axe checks. The
compact live table reported its native unavailable state. Its full
card showed 16 cup ties, including five enabled V links. All 16
score controls now identify both clubs and retain their availability.
The second-round menu and inverse returned to the third round. The
Liverpool link reached the fixture table with five live scores, no
observation menus and the match's own View button. The new Back
control restored the originating live table button at 6:43. The
1,775 mod tests, seven script suites, 299 Companion tests, navigation
run and Release build passed.

The pre-match talk initially showed two bulk actions above a disabled
roster. The table and its enclosing gate were disabled despite Many
selection mode. The actions disappeared after reload. The assistant's
recommended talk enabled the 11 starters. Before the range correction,
Select all checked all 20 players, including nine disabled substitutes.
Clear selection restored zero. The corrected command selected only the
11 enabled starters, revealed the three native choices and cleared to
zero. Kepa's individual selector and its inverse passed. The defenders,
midfielders and forwards selected five, five and one respectively.
Individual restored an empty selection. The browser briefly reported
items 1 to 0 while loading the answers. The new message gave the correct
count for one and three pending items before the choices arrived.

Seven additional cases in the bulk-selection fixture verified the
disabled table, stale action, contiguous starter and middle ranges,
gaps, pending rows and an empty eligible set. The 1,775 mod tests,
seven script suites, 299 Companion tests, full browser fixture and
Release build passed. All six original saves and 35 files verified.

The Walsall match selection warning named White, Rüdiger and the
acting captain. Declining retained the revised bench. Accepting
reached the warm-up and Team News. The home and away lists reversed
the shirt and name order. The four new tables matched every native
pair across 11 starters and nine reserves per club. The captain markers
identified James Connolly and Antonio Rüdiger. The opposition formation,
team headings and both player report actions remained available. Closing
the reports for Ryan Leak and Rico Browne restored the correct button
and all 40 pairs. Five axe scans, 1,775 mod tests, seven script suites,
299 Companion tests, the pitch and navigation checks and Release passed.

In pre-match Team Selection, the native validation dialog named Emerson
Nwaneri and Saurap Sampang as already used elsewhere that day. The
original overview had nine numbered menus and 17 identical Choose
menus. All 26 now identify their own player and position. Five menus
opened and cancelled with exact focus. Selecting Saka for S6 and Rice
for S9 removed the two ineligible players. All 11 starters remained
in place. A further S6 exchange with Ødegaard and its inverse restored
Saka. The committed field followed the established focus and blur
sequence. The four views then showed 24, 24, 24 and 48 slot controls
for 35 players. Each name matched its row. Both phase menus opened
and cancelled independently. Five axe scans on the final module,
1,775 mod tests, seven script suites, 299 Companion tests, the dropdown
and table browser runs and Release compilation passed.

The controlled journey on client 97dd200, seed 6011, completed
3,600.011 seconds, 6,272 transitions and 4,373 of 4,373 expected
actions with 656 injected faults. This ran alongside live exploration.

The Carabao Cup on September 16 used a different fixture list from the
ordinary competition screen. The five upcoming matches had appeared
as plain expandable labels. The table now retains all ten club links,
five kickoff times and four observation menus. Opening and cancelling
each menu restored its focus. The roundup tab and return also retained
focus. The eight ties in the phase card had 16 generic badge actions
and eight score links. All 40 controls now identify the correct teams.
The Walsall and Arsenal badges opened League Two and the Premier League.
The Bournemouth 2–1 Southampton score opened the match report. Back
restored the exact origin each time. Four axe scans, 1,775 mod tests,
seven script suites, 299 Companion tests and the Release build passed.

On Steam 27314995, the Portuguese disposable career opened all 143
enabled navigator destination and context pairs from 173 tree entries.
The original 0.11.0 Debug client recorded 12,330 controls and 241 tables.
Each destination passed axe, unique-ID and command registration checks.
The sweep inspected the initial view of each destination. Individual tab
and command results require separate tests.

The agent offers card had 40 identical Delete buttons and 165 headings.
After the change, all 40 action names matched their own native player
reference. All 160 value captions remained readable. The five remaining
headings and unchanged controls passed axe. Enter discarded only Pau
Navarro from the in-memory career. The old ID returned Unknown element.
Reloading the disposable checkpoint restored the original 40 offers.

The calendar originally reported a 0–0 win against Coventry. The match
report confirmed a 0–0 draw. Four native scroll sequences showed the
previous win badge with zero pending cells, then the draw badge on the
following frame. The revised client passed six rereads and both page
directions, with 12 played and 38 upcoming matches on page one and four
more upcoming on page two. Disabling Premier League, UEFA Champions
League and Carabao Cup left seven played fixtures. Restoring the three
filters restored the exact first page, the Walsall selection and filter
button focus. The live message pager also refused stale commands and
restored the original newest message. Its test now reads the current
pressed button as well as the earlier tab form of the All filter.

In the September 16 unread list, three closes initially left focus on
the document body. The pressed Unread filter had already removed the
message before a second filter action interrupted the return. After the
change, 11 consecutive closes preserved the expected subject or the
empty filter, including first, middle and last positions. All reopened
the full inbox. The 299 Companion tests, inbox and Continue browser runs,
the 1,775 mod tests, seven script suites and Release build passed.

The Walsall selection message showed 11 positions, seven proposed
replacements and four unchanged players. The new columns retained the
original names, positions and reasons across both possession views.
Four axe scans passed. Kepa Arrizabalaga and David Raya opened their
own reports and Back restored each origin. Declining the suggested
team returned to the inbox. Reopening preserved all rows. Confirming
the suggestion in the disposable career selected all 11 expected
players in Tactics. The separate checkpoint W retained the team.

On September 16, the tactical advice message contained 12 recommendations
across two tables. The 36 action controls now reference the 12 individual
reasons. Chromium reported the matching description for every button and
dropdown. Three menus opened and cancelled with exact focus. Acknowledging
one recommendation changed only that row to Ciente after native binding.
The maintained live test acknowledged a second recommendation and verified
its persistence on reopening, with four checks and two clean axe scans.
Six development advice tables retained all ten recommendations and their
own actions. Switching to the three observations and back preserved the
message's return focus. The nine-message inbox sweep, dropdown browser
regression, 298 Companion tests and Release build passed.

The player report reached from Ødegaard's work permit message showed
six in-possession and four out-of-possession roles. Each radio had been
named Select. The revised labels matched each role. Selecting the second
role and restoring the first preserved focus, ratings and both views.
All five axe scans passed.

The Arsenal and Fulham under-18 match report opened both shot maps.
Each map retained 13 zones, its displayed attempts and xG, the long-range
note and totals. Arsenal had 21 shots and 3.48 xG, Fulham ten and 0.34.
Independent native bindings confirmed the order within each side column.
Both maps passed axe. Close restored focus to the Arsenal map button.
The main and additional statistics tabs restored the original table and
opener. The news story opened from the Manchester derby message also
returned to its exact origin.

The full mod and script suites, 298 Companion tests, values and Continue
browser checks and Release build passed. A further Alt+Enter from the
older inbox row advanced to Wednesday, September 16 at 09:00 in memory.

From the eleventh visible inbox row, one Alt+Enter advanced September 12
17:15 to September 13 20:45. The Portal showed ten unread messages. The
Messages ribbon opened a native message in the full inbox. Escape
initially lost the origin or landed on the navigation tree. With the
correction, Enter and Space on the Portal each opened the expected next
message and Escape restored its exact subject. A separate selection from
the unread filter returned to the current full list after native reading.
The four added browser cases covered a direct pane, an intermediate
inbox, a later user choice and a different career shell. All 46 Continue
cases, 33 message checks, 298 Companion tests, the inbox browser run and
Release build passed.

The Tactics form column showed three buttons containing only a dash.
The native NoMatches branch was visible for Mitchell, Timber and Saliba.
All three now include the native column caption. The original 31 rows
and 17 headers matched on reopening. The Mitchell report opened and Back
restored its exact button. One view immediately after a development reload
had 16 header actions without menu markers. A fresh navigation restored
all 17 menu markers and retained them on return. The 50 targeted tests,
axe and Release build passed.

The additional tab sweeps reached 37 different destination and context
pairs with 162 recorded tab activations. The four focus failures in
Individual Training were reproduced and corrected below. The sweeps
included both TransferRoom views, discipline, international fixtures,
medical risk, club vision, partnerships, financial periods, history,
opposition instructions, performance feedback and Data Hub subtabs.
The installer and distribution suites passed 141 and nine tests.

The under-21 and under-18 Individual Training views rebuilt both tab
handles on each switch. Focus initially returned to the section heading.
After the fix, both directions retained the selected tab for the senior,
under-21 and under-18 squads, with 29, 24 and 21 players respectively.
The browser regression checked repeated Enter, a later keyboard choice
and duplicate tab groups. The 298 Companion tests, tab, navigation and
inbox browser runs and Release build passed.

The senior and two youth staff overviews exposed six, five and five
menus respectively. All 16 initially lacked an accessible description.
The revised client linked each to the current department heading. The
Chromium accessibility tree reported the correct department and count.
All menu options matched the baseline. Each menu opened and cancelled
with exact origin focus and no business action. The 298 Companion tests,
dropdown browser regression and Release build passed.

The 1,775 mod tests, seven script suites, 298 Companion tests, calendar,
fixture heading and paging browser checks and the Release build passed.
The native tests used the original client in Chromium. Manual NVDA and
the player's own calendar state remain separate checks.

## Published 0.11.0 installer qualification — 2026-12-31

The local release checks passed 1,773 mod tests, seven script suites,
141 installer tests, 298 Companion tests and nine distribution tests.
The guide passed browser and axe checks in all 20 languages. The trusted
main build 52888423393 and reviewed publication 52889330300 passed.

The original 1.0.5 installer service discovered and downloaded the exact
1.0.6 executable. The 1.0.6 service used the public GitHub catalog without
authentication, listed 0.11.0 first, downloaded the package and retrieved
the canonical guide. All eight public assets matched the hosted build.

The selected and public packages each passed an isolated clean Steam install
and upgrade from 0.10.0. Each path verified 259 receipt files. The upgrade
preserved fixture saves, bookmarks and settings and passed the interop
freshness check. The production guard accepted the installed Steam files.
All six real saves and 35 local deployment files matched their recorded hashes.

The [stability audit](stability-audit/FINAL_REPORT.md) documents the controlled
reproductions, performance measurements and scope of the gameplay evidence.
[Distribution record](DISTRIBUTION.md)

## Published 0.10.0 installer qualification — 2026-12-29

Trusted main build 52522998032 and reviewed publication 52524073658
passed. All eight unauthenticated downloads matched the selected build.
The local checks passed 1,709 mod tests, 73 installer tests, 151 Companion
tests and nine distribution tests. The guide passed the browser and axe
checks in all 20 languages.

GitHub rate-limited the anonymous catalog request. The test harness supplied
the current authenticated GitHub catalog response to the original installer
services. Engine 1.0.4 selected and downloaded the exact 1.0.5 executable.
Engine 1.0.5 listed 0.10.0 first, downloaded the mod and retrieved the canonical
twenty-language guide. All asset and guide downloads were unauthenticated.
The direct anonymous catalog request remains unverified for this release.

A fresh Steam install and an upgrade from 0.9.0 each verified
259 receipt files. The upgrade preserved fixture saves,
bookmarks and settings. All six real saves and 35 local deployment files
verified.

The production guard accepted the current Steam files and the isolated
upgrade passed the interop freshness check. A cold launch of the exact
published payload, fresh Xbox PC and Epic checks, and manual NVDA and JAWS
checks on the reporter’s laptop remain pending.
[Distribution record](DISTRIBUTION.md)

## Installer 1.0.5 donations — December 29

The local Windows x64 Release build reports version 1.0.5. All 73 installer
tests and nine distribution checks passed. The launch tests cover six browsers
and the Windows HTTPS fallback. The local HTTPS association resolved to Chrome
with `--new-window https://ko-fi.com/leoguima`.

An isolated Windows Forms check used a temporary cache and skipped startup
discovery. It verified accessible names, forward and reverse tab order,
button bounds and the Escape action at 920 × 760 and 780 × 670 in all 20
languages. The browser checks verified one accessible Ko-fi link per guide
edition, narrow layouts and axe results. The launch checks inspected the
command without opening a browser window or making a donation.

## Arsenal career follow-up — December 29

Portuguese Steam 27314995, FM27 27.2.1.2536568, local Debug with developer
tools. The Playwright log spans 10:05–11:51 UTC. The original Companion
client drove the live game after the desktop Companion closed. The driver
recorded 591 screen checks across 194 distinct titles and 597 axe runs
with zero reported violations for the selected WCAG 2A, 2AA, 2.1 AA and
2.2 AA tags. These runs include repeated readings and intermediate builds.
The driver also recorded 22 errors, including timeouts, diagnostic probes
and a disconnected read on exit. The page error counter stayed at zero.

Continued from September 10 to September 12. Sunderland 0–1 Arsenal,
12–16 shots, 0.87–0.66 xG. Rice scored in the 31st minute. Replaced
Calafiori and Rice with Hincapié and Lewis-Skelly at half-time. Mané,
Bruno Guimarães and Havertz replaced Saka, Merino and Gyökeres at 56:42.
Checked the match report, the calendar, press questions, the tunnel
interview and the remaining substitutions and stoppages. Repeated the
pre-match sequence from U on disposable branches and used Instant Result
there. Returned to the played result in V.

The two pre-match standings views each showed ten clubs. Checked the
native headings, club links and positions 1–20. Across 29 readings the
club buttons carried names. The forecast showed 29, 27 and 44 percent.
The referee had 11 yellow cards and zero red cards. Checked the live
table's xG and league stage round trip. The game retained ordinary columns.

Checked Finta and Remates de Longe with the same Equilibrado option,
Paciência and Zona de Pressão. Checked the part-time contract in the
promise and terms steps with a Preston prospect, then cancelled talks.
Read the club's financial projections, budgets, partners, transfers,
staff, training, medical reports, social groups, promises and goals.
Checked the U21 and U18 squads, training, fixtures and competitions
using their individual team identities. Opened the Walsall report, cup
and league pages, the continental header, Europe and World. Verified
the links to Europe and World and the return navigation.

The 51 clause rows across two pages named the player in each selector.
Checked both transfer directions, Crystal Palace and Newcastle crests and
the keyboard selection of Joe Willock. Checked loan reports for Bradford
and Borussia Dortmund, the in-career save browser and injury history.
Expanded Enterprise North and South independently and opened the South
stage and rules controls. The unscheduled stage kept its 35-day notice.

The Arsenal passes report showed 496.33 attempts and 88.52 percent,
14th and 11th. The crosses report showed 36.25 attempts per game,
first of 20, in the overview and expanded chart. Checked the youth
attacking and creativity comparisons, including 2.04 versus 0.51
progressive passes for Joshua Sesay. Back restored the exact chart links
for Gabriel, Calafiori and Raya. Reversed the visualisation selection.

Release compiled with zero warnings or errors. All 1,709 C# and 151
Companion unit tests passed, including the overlay history regression.
See KNOWN_ISSUES for the remaining scope.

## Men's career playthrough — December 29

Steam 27314995, FM27 27.2.1.2536568, Portuguese, local Debug with developer
tools. The disposable Arsenal career ran from August 17 to September 10,
2026. The browser log spans 04:22–08:20 UTC. The original Companion client
ran in Playwright against the live game. The automatically started desktop
Companion also ran until 04:57 UTC. Later checks used one client.

| Played fixture | Result | Shots | xG |
| --- | --- | --- | --- |
| Arsenal vs Coventry | 0–0 | 19–15 | 1.62–0.52 |
| Aston Villa vs Arsenal | 0–1 | 13–11 | 0.55–0.41 |
| Arsenal vs Chelsea | 4–0 | 21–6 | 2.11–0.49 |
| Arsenal vs Atlético de Madrid | 1–0 | 17–4 | 0.83–0.45 |

Played through all four fixtures with team talks, opposition instructions,
pauses, substitutions, match reports and press questions. Checked five
substitutions per match, including cancelling and reapplying the first
change against Coventry. Checked the goal prompt while changes were pending,
the replay of Saka's winner at Villa and disallowed goals against Chelsea
and Atlético. The last fixture report confirmed Ødegaard's 61st-minute
winner and all five replacements. The player strip showed zero substitutions
remaining and two stoppages left. The change from attacking to positive
returned the selected caption and the live strip changed from 6 to 5 of 7.

Signed Aarons, Rüdiger and Mané, loaned in Gómez and renewed White. Checked
registration, squad numbers, an outgoing loan, deadline interviews, scouting
focus, mentoring, medical advice, training, youth reports and two cup draws.
The fourth-round draw paired the winner of Walsall vs Arsenal with Bolton.
In Ødegaard's renewal talks, changed the second assist threshold from 20
to 25 and back. The first stayed at 15. Removed only the 20-assist bonus,
submitted terms and received the agent's final reply and exit button. The
player's decision was pending. The U21 invitation confirmed 45 minutes
for Aarons and 60 for Rüdiger in separate rows.

The training-change message had eight weekly calendars and 56 cells.
Repeated body reads took about 7.2–7.8 seconds before the scoped weekday
search. The observed maximum after the fix was 688 ms. Checked Portuguese
weekday captions, full dates, the August 31 to September 1 boundary and a
session change. Verified the U18 and U21 position labels in both phases.
Moved a corner assignment to an empty group and back, with counts changing
from 4/0 to 3/1 and back to 4/0. Checked all nine assignments in the
match editor against Chelsea.

The driver recorded 117 distinct navigation captions, 349 distinct screen
titles and 1,433 axe runs across iterations. Two early runs flagged the
same unlabelled set-piece option. The other 61 runs on that screen passed.
The log includes 44 driver errors, including locator mismatches, submenu
response expectations and timeouts. Checked the live state before retrying
actions. Counts include repeated visits and transient screens.

The final Release build matched the pinned compiler references and completed
with zero warnings and errors. All 1,709 C# tests and 150 Companion unit tests
passed. See KNOWN_ISSUES for the remaining coverage limits.

## Player Database — December 29

Steam 27314995, Portuguese Arsenal career, August 17, one browser client.
Four runs per Debug build from Agenda, with 1,000 results and 50 rows of
14 columns per page. The opening interval ends at the first full table.
Neutral refresh ends at body completion. Page and checkbox times include
the test driver's stability waits before and after the command, so they
are useful for paired comparisons but overstate the player's wait.

| Operation | Before median (ms) | After median (ms) |
| --- | ---: | ---: |
| Alt+4 from Agenda | 1,438.5 | 1,340.5 |
| Neutral refresh | 776.5 | 931.5 |
| Next page | 2,466.5 | 2,427 |
| Previous page | 2,484.5 | 2,340.5 |
| Select player | 2,561.5 | 2,361 |
| Deselect player | 2,573.5 | 2,417 |

The four openings requested 4, 2, 2, 2 bodies before and 1, 1, 2, 2
after. Paged harvests built 50 rows instead of 51. All 24 corresponding
table snapshots matched across builds, including text, control names,
availability and checked states. The neutral refresh median increased.
Its last table load alone took 515.5 and 523.5 ms respectively.

An intermediate run returned an unavailable effectiveness value for one
player. The final samples all showed the native unknown caption. The
recommendations flag initially read Nationality before Portugal arrived.
The final delayed test checked the first complete body, including the
recommendations, against the live page. The first driver compared DOM
text with layout line breaks. It now compares textContent on both sides.

Run `node tests/companion/live-player-database.cjs` on the disposable
Arsenal career. With fourfold browser CPU throttling, the held incoming
body, command and outgoing body yielded 2, 1 and 1 database responses.
The held page change, first and last row selections and their inverses,
page-wide and global selection (50 and 1,000), both clears and exact
return focus passed with four clean axe audits.

The squad test restored the 27 senior rows after the U21 switch. The
native control comparison passed on five screens, including dropdown
cancellation and return focus. Six delayed and ordinary transitions
between Agenda and Squad passed with slow browser processing. Message
search, cancellation and return focus passed. The Arsenal save opened the tactics setup
wizard, so the separate tactics table probe had no table to inspect.
Release built with zero warnings or errors. All 1,709 C# and 150 Companion
cases passed.

## Shared screen and audio reads — December 29

Steam 27314995, Portuguese Arsenal career, August 17. A single browser client
sampled seven main-thread dispatches per screen before and after reloading
the Debug Plugin. Times in microseconds include the native match lookup and
the subsequent audio read on the same frame. They measure that part of the
poll, which runs every 125 ms, rather than total navigation latency.

| Screen | Before median | After median | Audio read alone |
| --- | ---: | ---: | ---: |
| Portal | 2,873 | 1,552 | 1,353 to 5 |
| Agenda | 2,749 | 1,407 | 1,379 to 4 |
| Arsenal | 2,863 | 1,416 | 1,426 to 5 |
| Player Database | 2,962 | 1,437 | 1,438 to 5 |
| Messages | 2,752 | 1,353 | 1,368 to 3 |

Run `node tests/companion/live-idle-reads.cjs` outside a match. The probe
checks the native frame stamps, silent audio, missing slice, possession gap,
motion, commentary and score. The first probe used the wrong tuple index for
the slice. The corrected probe reads the integer at Rest.Item7.

Five neutral refreshes per screen preserved the rendered text and control
states in each run. Across builds, 2,386 of 2,390 compared elements matched.
The four differences reflected one message marked read and the unread total
falling from nine to eight. Median refresh times in ms were 83 to 83 for
Messages, 411 to 394 for Agenda, 393 to 386 for Arsenal and 729 to 779
for Player Database. These samples show mixed end-to-end results.

The native controls check covered 79 buttons, 26 dropdowns and 21 calendar
images, including menu cancellation and exact focus. Six held or ordinary
screen transitions passed with fourfold browser CPU throttling. Four inbox
openings each used one body. Message search and cancellation restored focus.
The database restored the first 50 rows after selection and paging. Squad
opened with one body from Portal and Agenda, switched to the 26-player U21
team and restored the original 27-player table. Release built with warnings
treated as errors. All 1,700 C# and 148 Companion cases passed.

## Squad opening — December 29

Steam 27314995, Portuguese Arsenal career, August 17, one browser client.
Measured from Alt+2 to the first rendered player table. Each measured entry
had 27 rows and 16 columns. The six paired runs used the same Agenda source
and compared all cell text, controls, labels, checked and disabled states.

| Route | Before (ms) | After (ms) | Body requests per opening |
| --- | ---: | ---: | --- |
| Agenda to Squad | 891 median | 709 median | 2 to 1 |
| Portal to Squad | 1,575 first visit | 642 median of five repeats | 2 to 1 |

Agenda samples were 954, 898, 934, 884, 856, 883 and 753, 711, 707, 654,
735, 680. The matching Portal repeats took 662, 656, 637, 642 and 607 ms.
The first Portal visit is a single observation with a different warm-up state.

The first native star callbacks could be ready while both mapped values were
still -1. The initial body briefly reported zero instead of four stars.
The final regression compares the first response with a fresh body, including
both ratings per player. It also checks focus after a neutral refresh,
the 26-player U21 squad and exact senior restoration. Run
`node tests/companion/live-squad-opening.cjs` from Portal.

The first and last row selectors passed four overlapping native harvest
actions with exact record identities, counts, focus and inverse selection.
Six transitions passed with fourfold browser CPU throttling and held command,
incoming and outgoing responses. The database restored all 50 rows after
selection and paging. The scoped axe checks passed. Release compiled with
warnings as errors. All 1,698 C# and 148 JavaScript tests passed.

## Live values and native labels

Steam 27314995, Portuguese Arsenal career, one browser client. Six samples
per screen per Debug build. The table compares median durations of the
live value snapshot on Unity's main thread. The baseline is the preceding
panel-selection run on the same career. Both runs tracked the same counts.

| Screen | Sources | Before (ms) | After (ms) |
| --- | ---: | ---: | ---: |
| Portal | 102 | 16.26 | 12.35 |
| Agenda | 49 | 5.58 | 4.87 |
| Arsenal | 26 | 4.40 | 4.08 |
| Player Database | 37 | 8.61 | 6.56 |

Messages took 3.61 ms for 22 sources in the final run. A separate five-sample
breakdown on Portal measured 10.22 to 6.16 ms for 28 ordinary buttons and
4.14 to 1.97 ms for 21 images. The live comparison
checked both text parts of 79 ordinary buttons, the exact native fields of
26 dropdowns and six properties per calendar image across 21 images. It
compared the entity-name scope with a fresh panel selection and verified
that the scoped set was released. The FM Menu reopened with identical
options and returned focus on Escape. Five axe audits passed. Run
`node tests/companion/live-value-observations.cjs` from Portal.

The senior and U21 calendar test retained all 42 training days and the
original selections. Four message openings passed. Six transitions between
Agenda and Arsenal preserved focus with Chromium at fourfold CPU throttling,
including delayed incoming, outgoing and command responses.

The first database run caught a player status arriving after the initial
table. The repeated run passed. The test now requires two matching native
reads before taking the baseline. The exact comparisons after selection,
inverse selection and paging passed with the original 50 rows restored.
Release built with warnings as errors. All 1,689 C# and 148 JavaScript
tests passed.

## Panel selection and streamed screen checks

Steam 27314995, Portuguese Arsenal career, one browser client. Six samples
per screen per Debug build on Unity's main thread. Each value is a median in
milliseconds. The shape comparison measures two separate walks before the
change and one combined walk afterward. These are individual operations.

| Screen | Panels before | Panels after | Shapes before | Shapes after |
| --- | ---: | ---: | ---: | ---: |
| Portal | 8.86 | 1.77 | 17.42 | 9.82 |
| Agenda | 9.59 | 1.97 | 8.67 | 5.85 |
| Arsenal | 9.62 | 1.91 | 12.97 | 10.66 |
| Player Database | 9.43 | 1.89 | 15.36 | 12.01 |

All 24 paired captures agreed with both independent signatures. The live
panel check also compared interactivity, title and menu ownership for six
panels per observation. Five new unit cases cover duplicates, hidden and
replaced panels, streamed descendants, nested tables and projected headers.

The native tab regression used the actual Arsenal senior and U21 IDs and
six weeks of training. It checked 42 days, the original focus, history and
the inverse selections. The database test restored the original 50 rows
after paging and toggling selection twice. Four message openings each
required one body. Search, Close, Escape, same-slot history and delayed
Back and Forward preserved focus. Six screen changes passed with Chromium
at fourfold CPU throttling, including held command, incoming and outgoing
responses. The scoped axe audits passed. Release built with zero warnings
and all 1,686 C# and 148 JavaScript tests passed.

## Screen updates and delayed navigation

Steam 27314995, Portuguese Arsenal career, one browser client and local
Debug builds. Six native samples per screen measured the median duration
of the live value snapshot on Unity's main thread. These timings cover the
value read alone, with the same number of tracked elements before and after.

| Screen | Sources | Before (ms) | After (ms) |
| --- | ---: | ---: | ---: |
| Portal | 102 | 40.89 | 29.09 |
| Agenda | 49 | 9.19 | 4.91 |
| Arsenal squad | 26 | 8.50 | 4.52 |
| Player database | 37 | 24.56 | 16.08 |

The live delay test held the real command response until the squad arrived.
The baseline made three body requests. The updated runs made one or two,
depending on native readiness and name changes. Ordinary shortcut runs
often still required two reads. The driver also held outgoing and incoming
bodies until the native screen changed, checked one command per press,
verified the destination and focus, and ran axe on each screen.

Run `node tests/companion/live-screen-delays.cjs --slow` in the Portuguese
Arsenal career. The six transitions passed with Chromium CPU throttling
set to 4x and at normal speed. This affects the test browser only. The
database pagination and selection, history, and message opening tests
also passed. The original and native slot searches agreed for all 315
checks on seven screens. The tracked buttons in that sample had no named
warning, lock or active-toggle slots.

Release compiled with zero warnings and errors. All 1,681 core and 148
JavaScript tests passed. Spoken NVDA and lower-spec hardware remain
outside this test.

## Streamed table refreshes

Steam 27314995, Portuguese Arsenal career, local Debug, one Companion
client. Measured from a neutral refresh to completion of the body request
and DOM update. Each run compared table rows, cell text, control labels,
availability and checked states, and verified focus after each refresh.

| Screen | Samples per version | Before median | After median |
| --- | ---: | ---: | ---: |
| Agenda, 45 fixtures | 5 | 748 ms | 527 ms |
| Portal, 45 fixtures and 20 standings rows | 6 | 1,039 ms | 853 ms |

Agenda samples in ms were 538, 746, 790, 748, 810 and 527, 513, 541,
481, 742. Portal samples were 975, 1171, 877, 901, 1186, 1103 and 858,
919, 848, 1091, 801, 827. The first Portal comparison had different
sender menus and unread state after navigation. Reloading the baseline
in the same session reproduced the three sender menus. The paired runs
above used that state and matched across all three tables.

The 45 Agenda radio controls supported selection and exact inverse with
Space. The player database passed checkbox selection and inverse, two
50-row pages, pager focus and exact first-page restoration. Run
`node tests/companion/live-streamed-tables.cjs` on a disposable career.
Four axe audits passed across the measured screens and database pages.
Release built with warnings as errors. All 1,679 core and 142 JavaScript
tests passed. These timings are local observations.

## Opening messages

On Steam in a disposable Portuguese career, the local Debug Companion
client measured Enter to focus on the requested message text. Each run
opened the third, second, third and first inbox rows, closing with Escape.
The body count includes requests until the message settled, before close.

| Message | Before (ms) | After (ms) | Body requests before | Body requests after |
| --- | ---: | ---: | ---: | ---: |
| Text | 368 | 247 | 2 | 1 |
| One table row | 455 | 584 | 2 | 1 |
| Text again | 292 | 236 | 2 | 1 |
| Twenty table rows | 958 | 856 | 2 | 1 |

The four observations reduced eight reads to four. The one-row message
was slower in this run. A separate seven-open trace on the final module
also used one read per open, with focus times of 281–889 ms. Table harvest
and native binding times vary. These are local measurements, not a speed
guarantee. Run `node tests/companion/live-message-open.cjs` on a disposable
Portuguese career. Reading changes the in-memory unread state.

The live checks covered the exact native record, one command, text focus,
Escape, Close, filtered search and unread removal. The return-focus driver
used the exact disposable filename and the current pressed-button filters
in a local copy. Holding a real body before dispatch allowed Tab to cancel
the pending action. Holding the command prevented a competing read. The
history test passed Back, Forward and exact row return. Nine axe audits
passed across the message, search, return-focus and history checks.

All 1,677 core and 142 JavaScript tests passed. Release built with warnings
as errors. Manual NVDA speech remains unverified.

## History screen refreshes

On Steam with the local Debug runtime and a disposable career copy, we
measured from the key press to the confirmed destination and completed
refresh. The first shortcut and button round trips between Agenda and
Portal produced these observations. Body requests include the settle period.

| Navigation | Before (ms) | After (ms) | Body requests before | Body requests after |
| --- | ---: | ---: | ---: | ---: |
| Shortcut to Portal | 3337 | 2803 | 3 | 2 |
| Shortcut to Agenda | 2388 | 2319 | 2 | 2 |
| Button to Portal | 2734 | 2356 | 2 | 2 |
| Button to Agenda | 2395 | 1656 | 2 | 1 |

These are individual observations. Native timing and the arrival of new
names vary between runs. The live history test held each history response
until the screen event was queued and verified zero intermediate body reads.
It also checked one command per move, the Agenda axe audit and focus on the
message text and original news row during same-slot navigation.

All 1,677 core and 138 JavaScript tests passed. Release built with warnings
treated as errors. Manual NVDA testing remains pending. After closing the
game and Companion, all six original saves and 35 deployment files matched
their recorded hashes.

## Clean compiler diagnostics

The clean solution build reported 233 warnings. Of these, 229 concerned
nullable values in test fixtures and shared production sources. The other
four covered an unreachable branch, a dispatcher flag with implicit initial
state, an unused test field and reversed xUnit assertion arguments.

Clean Release and Debug builds passed with zero warnings and errors,
including Debug with developer tools. Companion, installer and game-inspect
also built in both configurations. The 1,673 core tests and 64 installer
tests passed in both configurations, along with 133 JavaScript tests.
The new session test covers missing, empty and valid credentials.
The build profile check and dispatcher source comparison passed.

## Editable search response time

With the list closed before each search, eight alternating Lisboa and
Harare queries in the same Portuguese biography took a median of 405 ms
before overlapping popup preparation with the typing pause and 366 ms
afterward. Each trial checked the exact result and closed with Escape.
The live filter test held the native opening while typing L then Lisboa
and pressing Enter. One opening and one filter for Lisboa reached the
game. The three biography selections and WCAG audit passed. Six new
client cases cover typing, Enter, cancellation, blur, navigation and
refusal during opening. All 133 JavaScript and 1,672 C# tests passed.
The Release build succeeded. Spoken output remains unverified.

Steam 27314995, Portuguese Debug, unsaved biography. With the birthplace
list open, eight successful searches took a median of 479 ms before the
change and 354 ms afterward in the first comparable run. Timing runs from
field input to displayed results and includes the 300 ms typing debounce.
The first opening took 615 ms before and 461 ms afterward. One empty
search took 713 ms before and 334 ms afterward.

Four live-search-filter.cjs runs covered alternating single results,
eight visible rows, empty results, Escape and reopening the same query.
Enter and Down during a held response sent one filter and highlighted
the first result. live-biography-search.cjs verified the three editable
fields with delayed selection, focus transfer and a clean WCAG axe audit.
The draft was discarded. The 1,672 C# and 127 JavaScript cases passed.
Release compiled without warnings or errors. The search source comparison
passed separately. Manual screen reader checks remain open.

## Arrange Friendly landmark

On Steam 27314995, Portuguese Debug, live-date-field.cjs passed the full
axe audit with the calendar closed and open. The accessibility tree showed
one unnamed main landmark, one native heading and the original controls.
Keyboard focus reached the title, returned to the date after a selection
and returned to the exact Agenda opener after Cancel. The holiday card
retained its div wrapper and heading focus. No fixture was submitted.
The 1,669 C# and 126 JavaScript cases and Release build passed. Spoken
NVDA output remains unverified because audio capture was unavailable.

## Calendar response time

Steam 27314995, Portuguese Debug, disposable Arsenal career on 17 August 2026.
On Arrange Friendly, eight alternating selections of 18 and 19 August took
a median of 652 ms before the change and 169 ms after it. The two month
changes between August and September took 727 and 741 ms before, 205 and
209 ms after. Timing runs from Enter to the completed /date/set response.

The final module passed live-date-field.cjs and live-holiday-date.cjs.
The friendly draft covered keyboard navigation, inverse selection, stale
owner refusal, a lost reply and a 1.2 s delayed reply with Escape, Enter
and one queued Cancel. The holiday draft selected 1 August 2027 and
18 August 2026. FM27 retained the custom date after cancellation. The
test restored the next-week option. No fixture or holiday was submitted.
The full axe report recorded the existing region and landmark-one-main
advisories for the covering card. Manual screen reader checks remain open.
The 1,669 C# and 126 JavaScript cases passed. Six saves and 35 deployment
files verified after closing the game and removing the disposable copy.

## Dropdown response time

On Steam 27314995 with the Portuguese Debug runtime, eight alternating wage
selections in Preferences took a median of 193 ms before the change and 56 ms
after it. The measurement runs from Enter to the completed selection response.
The same game process passed all 13 native checks in live-dropdown-commit-order.cjs
and restored weekly wages. The readback tests cover delayed values up to 2.5 s,
disappearing controls, index and caption disagreement and time spent in Unity.

On page 2 of a new unsaved biography, live-biography-search.cjs held each
native reply for 1.2 s while sending Enter, Escape and Tab. Birthplace,
nationality and language each received one selection and kept the next
control focused. The axe audit passed and the draft was discarded. The saved
QA profile required by live-search-dropdown.cjs was unavailable. Controlled
transport tests cover refusal, lost replies and navigation. Spoken output
still needs manual screen reader verification for these changes.

## Live match substitutions — 2026-12-28

Steam 27314995, Portuguese Arsenal–Coventry, disposable career. The original
Your Squad menu accepted Mosquera for White after a 900 ms request delay.
The native slot already held Mosquera, but the Companion still displayed
White and opened Mosquera's menu under that card. The native pending notice
was missing. The Tactics picker applied the same change while the Companion
requested three full bodies.

The corrected Companion exposed the outgoing player, allowance, pending
notice, edit and cancel actions. The live test held requests for 500, 1,300
and 1,700 ms. Repeated Enter and Escape sent one selection. Confirm Changes
followed the verified second Tactics choice. The quick change read back
Mosquera and cancellation restored White. Opening the card and submenu
with 950 ms delays preserved keyboard replay, role browsing and return
focus. The live test observed two body requests per change. Dispatch to
reply took 225 ms for the card and 366 and 336 ms for the Tactics choices.

Alt+P followed the delayed quick selection. The engine reported a triple
substitution at slice 183 with Mosquera for White, Merino for Rice and
Tzolis for Eze. The full squad submenu and quick card then produced a
double substitution at slice 1108 with Hincapié for Saka and Lewis-Skelly
for Calafiori. The native allowance fell from 5/5 to 2/5 and then 0/5.

Temporary Debug instrumentation withheld the observed player change for
1.2 seconds and then beyond the 2.5-second limit in a separate trial. The
first succeeded and the second reported uncertainty without replay or
playback. The instrumentation was removed. A real sixth attempt opened
the native refusal dialog. Recognising that dialog reduced the reply time
after dispatch from about 2.6 seconds to 0.22 seconds. The match stayed
paused and Gabriel remained in place. The timing measurements are local
observations and do not measure the reporter's hardware.

Release compiled. All 1,658 C# and 118 Companion unit tests passed. Axe
passed on the replacement menu, pending squad, Tactics and post-change
squad. The live driver is `tests/companion/live-match-player-change.cjs`.
It requires the disposable paused Arsenal fixture. Spoken NVDA and JAWS
remain unverified. [Issue #2](https://github.com/leoguimaoficial/Football-Manager-2027-Access/issues/2#issuecomment-8090329284)

## Recruitment Focus table — 2026-12-28

Steam 27314995, Portuguese Arsenal test career, 17 August 2026. The original
seven active focuses appeared as a radio group. The completed filter initially
showed the native empty message. Completing Northern Ireland in the disposable
career gave six active rows and one completed row for the table checks.

In the installed Companion, NVDA's T shortcut reached the table. Ctrl+Alt+Down
scrolled to the last focus and Ctrl+Alt+Up returned to Scotland. The checked
focus stayed on Scotland during reading. Enter on the selection column chose
Brazil. Returning to Scotland and pressing Space restored the selection.
The viewport and game details confirmed these actions. Audio capture was
unavailable.

The browser checks verified one radio group, row headers, localized counts,
two named actions per row, and the active and completed filter round trip.
Arrow keys and Space updated the native details and retained radio focus.
Premier League showed 20 results and 20 matches. Cancelling completion
returned focus to the France button. The edit wizard opened and was cancelled
without applying changes. Axe passed on the active list, matched players,
completed list, editor, cancellation dialog and return. All 1,658 C# and
107 JavaScript tests passed.

## Published 0.9.0 installer qualification — 2026-12-20

Trusted main build 50634737468 and reviewed publication 50635458786
passed. All eight unauthenticated downloads matched the selected build.
The exact installer engine 1.0.4 listed 0.9.0 first in the stable catalog,
downloaded the mod and retrieved the canonical twenty-language guide.
A fresh Steam install and an upgrade from 0.8.1 each verified
259 receipt files. The upgrade preserved fixture saves,
bookmarks and settings. All six real saves and 35 local deployment files
verified.

The production guard accepted the current Steam files and the isolated
upgrade passed the interop freshness check. A cold launch of the exact
published payload, fresh Xbox PC and Epic checks, and manual NVDA and JAWS
checks for the reported dropdown regression remain pending.
[Distribution record](DISTRIBUTION.md)

## Dropdown selection order — 2026-12-19

On Steam 27314995, the real Preferences wage field accepted Monthly and Yearly
with Enter or Space to open and Enter to apply. A controlled delay held the
real selection request before dispatch. On the preceding core, repeated Enter
sent three requests. Moving focus to Confirm, pressing Escape, or activating
Confirm during that delay closed the native list first and left Monthly in place.
This reproduces one possible cause of the reversion in issue #2.

On the corrected core, eight normal keyboard selections and five delayed
cases passed. The delayed cases covered repeated Enter, moving focus, Escape
after Enter, immediate Confirm and opening the adjacent Temperature dropdown.
All thirteen selections matched the native field and the Companion value. The
server recorded a native value readback for each. Confirm and reopening
preserved Yearly. Escape before Enter still cancelled browsing. The original
Weekly preference was applied again and verified after reopening.

The median Enter-to-reply time in the eight ordinary selections was 199 ms
before and 192 ms after. The test measured the real local requests and used
the added delay only for the overlap cases. It did not measure game frame rate.
The native graphics dropdown regression also passed. A blocked request and a
lost success response both reported uncertainty, preserved Escape recovery and
did not replay the selection. The test now releases the held body after observing
the queued popup, in the order used by the existing body-first guard.

In a disposable men's Arsenal career, the native tactic wizard reached the
planner. Four Mentality selections alternated between Very Defensive and
Positive. Reopening the native picker reported the chosen option each time.
Add Tactic, Quick Pick and Selection Information also opened and cancelled,
with 3, 7 and 10 options and exact return focus. The planner's axe scan had
zero violations. The career returned to MainMenu without saving. The six
original saves and 35 deployed files verified. Live substitutions, opposition
instructions and contract clauses were outside this regression.

The Release build, 1,658 C# tests and 107 Companion unit tests passed.
Spoken NVDA and JAWS, physical Alt+Tab, and the player's installation remain
untested. Local evidence is in `artifacts/dropdown-commit-order`.

## Press conference invitation — 2026-12-25

On Steam 27314995, a disposable Portuguese Arsenal career reached the
post-match invitation against Coventry. Before the fix, two ribbon presses
selected the invitation in the native reading pane while the Companion
showed the list. The Portal transition also briefly exposed only the title
bar, cancelling the pending selection.

Run `node tests/companion/live-press-invitation.cjs` from the Portal with
the invitation pending. Enter from Portal and Space, click and Alt+Enter
from Messages each opened the same native item with one command and body
focus. Escape restored the inbox and the original button for inbox presses.
The game clock stayed fixed. Opening the row directly and attending reached
the press room. An answer moved the count from 1 of 8 to 2 of 8. Leaving,
opening the invitation from the ribbon and choosing the native return action
resumed question 2. Axe checks passed on the invitation, first question and
resumed conference.

Release compilation, 1,658 C# tests and 107 Companion tests passed. Live
checks used the local Debug plugin. Pre-match invitations, other stores and
spoken NVDA remain unverified.

## Press conference question count — 2026-12-19

After Arsenal–Coventry on Steam 27314995, the native press conference
displayed `Pergunta 1 de 7` while the Companion read `Progress`. Reloading
the panel profile during the same question replaced that one paragraph in
the accessibility tree. The in-game speech cursor also read `Pergunta 1 de 7`.

The live media regression answered all eight questions by keyboard and
matched the Companion paragraph to the native caption at each turn. The
game increased the total from seven to eight, and the Companion followed
that change. Each new question received focus. The final question count
disappeared at completion, the native Finish command worked and the axe
scan was clean. The Release build, 1,658 C# cases and 107 Companion unit cases
passed. Manual NVDA, other languages and other press formats were outside
this walkthrough. Local evidence is in `artifacts/press-conference-progress`.

## Custom database player estimates — 2026-12-19

Steam 27314995 used the official Football Manager 27 database and the existing
advanced setup with four active nations. The initial medium estimate was
39,320. Adding Spain, Liechtenstein and England to Custom Setup with every
nation rule unchecked kept that estimate. The same three countries had 35
available women's division checkboxes (25, 1 and 9). With all 35 checked and
the nation rules unchecked, the estimate reached 41,780 and survived Confirm
and reopening. The game discarded the three nation groups whose rules were
all unchecked.

On the original runtime, adding the Spanish women's group briefly exposed 11
correct names and 14 checkboxes labelled with an aggregate of their neighbours.
With the fix, the live Companion DOM exposed 11 correctly named choices while
the remaining rows bound and then all 25 correctly named choices. The count
used the native caption and value on one line. Space set the rule for players
based in Spain. The estimate reached 50,680. Cancel restored 41,780 and the
same 35 selected divisions. Repeating the edit and confirming preserved the
Spanish rule and 50,680 after reopening.

The setup dialog reported 12 active championships in four nations. The native
Load Database command reached Choose Team after generation, with no career
started or saved. The reported 20-player estimate and failure to proceed were
unobserved with this database. The player's editor data and spoken NVDA remain
untested. Two axe scans reported zero violations. All 1,658 C# and 107 Companion
unit tests passed and the Release Plugin built.

## Published 0.8.1 installer qualification — 2026-12-16

The trusted main build and all eight public downloads passed the distribution
verifier. All 1,658 C# tests, 107 Companion tests, 64 installer tests, eight
distribution checks and browser checks for all twenty guide editions passed.

Official installer engine 1.0.4 listed 0.8.1 first in the public stable catalog,
matched its manifest, retrieved the updated guide and verified the ZIP download.
It ran a clean Steam installation and an upgrade from 0.8.0 with the selected hosted
package and repeated both from the public download. Each verified 259 receipt
files. The upgrades preserved save, bookmark and settings markers and passed
interop freshness. The production guard read the actual Steam installation
and accepted its native API.

The live Tactics and career ribbon walkthroughs below used Steam 27314995.
They exercised the native keyboard handler and Companion controls. See the
screen-reader career playthrough below for the maintainer's broader coverage.
Cold startup of the exact public payload and fresh Xbox PC and Epic runtime
checks remain pending.

## Screen-reader career playthrough

The maintainer reported on 2026-12-16 that they played through a full
Football Manager 2027 career using FM27 Access with a screen reader. This
confirms practical career play in the maintainer's setup. The walkthroughs
below identify the game builds, scenarios and verification methods used for
individual changes. The [known issues](KNOWN_ISSUES.md) record the outstanding
store and mode checks.

## Player-swap focus during a match — 2026-12-16

On Steam 27314995, paused Arsenal–Coventry and opened `MatchTactics` in the
0.8.0 source runtime. Ctrl+Alt+Down from David Raya's native selector kept
the Name column and entered Benjamin White's profile action. The Companion
also placed the profile before the selector in each of the 20 name cells.

Reloaded the corrected Plugin in the same paused match. The native shortcut
handler kept the selector through Raya, White and Ezri Konsa in both
directions. Enter opened White's seven choices and Escape returned to his
selector. The Companion retained all 20 pairs of control IDs, names and
availability, with each enabled selector before its profile. The live
`tests/companion/live-tactics-table-focus.cjs` check opened and cancelled
three real menus with exact focus return, exercised Tab and Shift+Tab between
the two controls and passed an axe audit. Spoken NVDA was unavailable because
the desktop helper could not activate the Companion window.

The native dropdown substituted Cristhian Mosquera for White. After playback
applied the change, the native allowance was 4/5. Reopened Tactics, moved down
nine rows and back up nine rows in the Name column, and observed Mosquera's
selector in the new lineup.

In Opposition Instructions, the same native keys moved through the Tight
Marking dropdowns in rows one to three. Enter exposed the destination's three
native choices and Escape returned to that row. No instruction was changed.
The opponent's player report opened from its row and exposed seven tables,
with at most one control per cell in the captured report.

In the 27-row first-team Squad table, the Player column moved from David Raya
to Illan Meslier and back. Enter on the native disabled `Escolhido` dropdown
kept the same row without opening a popup. The 50-row Player Database check
moved from Michael Olise to Ousmane Dembélé and back in the Player column.
Neither table exposed multiple interactive controls in a single cell.

On the career Tactics screen, the same native row and popup round trip passed.
The Companion check with `--planner` found 20 enabled and seven disabled
selectors, ran three popup and focus round trips, and passed axe.
The final opt-in Debug module `237fd1f8-7cc8-4cbf-bc59-9894b0d8de00` also
passed the native and Companion checks in a fresh Arsenal–Coventry match.

The 1,658 C# tests, 107 Companion unit tests and Release build passed. The
game and Companion are closed. All six original saves and the 35 files in
the local source deployment receipt matched their expected hashes. Evidence
is in `artifacts/match-table-focus`.

## Published 0.8.0 installer qualification — 2026-12-16

The trusted main build and all eight public downloads passed the distribution
verifier. All 1,658 C# tests, 107 Companion tests, 64 installer tests, eight
distribution checks and browser checks for all twenty guide editions passed.

Official installer engine 1.0.4 listed 0.8.0 first in the public stable catalog,
matched its manifest, retrieved the existing guide and verified the ZIP download.
It ran a clean Steam installation and a 0.7.0 upgrade from the selected hosted
package and repeated both from the public download. Each verified 259 receipt
files. The upgrades preserved save, bookmark and settings markers and passed
interop freshness. The production guard read the actual Steam installation
and accepted its native API.

The Calendar, post-match and competition walkthroughs below used Steam
27314995. The Portal, one-to-one chat and unread-message walkthroughs used
Steam 27154886.

Cold startup of the published payload, spoken NVDA and fresh Xbox PC and Epic
runtime checks remain open.

## League player statistics — 2026-12-16

Steam 27314995 opened the native Premier League `CompetitionSitePlayerStatsCard`
from the Portal's player statistics card. Before the first matchday the game
displayed “Sem dados disponíveis.” After the assistant manager played the
first match in a disposable Arsenal career, the Companion exposed the league
rankings. The previous module folded the General metrics into the disclosure
name, lost the Attacking name on expansion and left the old table on the page
after the native result title changed.

The corrected Companion opens and closes the four named categories with
Enter and Space. The Portuguese live regression changes Average Rating to
Goals and back, retaining control focus and updating the headings and table
columns. Goals returned 31 results and the 100-player Average Rating results
paged in both directions. The first Goals player opened the correct report
and Back returned to the same player link. Escape dismissed the position
filter and restored focus to its button. Three WCAG-tagged axe scans passed.
Run `node tests/companion/live-competition-player-stats.cjs` with Portuguese
Premier League Player Stats open after the first matchday.

In English, both Portal → Player Stats and Premier League → Stats →
Player Stats opened the same native card. Attacking → Goals updated the
named table and its Gls column. One further axe scan passed and the
original Portuguese preference was restored.

The Release Plugin compiled. All 1,658 C# tests and 107 Companion unit tests
passed. The live checks used the actual game document in Chromium. Spoken
NVDA remains unverified.

## Match report roles, full standings and Competitions Hub — 2026-12-15

On Steam 27314995, the post-match report for Arsenal–Coventry displayed native
role badges for all 22 players. The original Companion read Raya as
`Goalkeeper, Raya, 1` in both formations. The corrected grid and reading view
match the native role badge for every occupied slot, including Raya's change
from `GRC` in possession to `GR` out of possession. Arrow-key focus and the
formation dropdown round trip were verified. The test also covers the earlier
Arsenal–Man City Community Shield report, which used dashes in the role slot.
Run `node tests/companion/live-match-report-roles.cjs` with the Portuguese
Arsenal–Coventry report open, or add `--unavailable` for the Community Shield
report. The league match was delegated to the assistant manager in a
disposable save. Four axe scans passed across the formations and their return.

In the English Companion, `Alt+M` focused the Menu browser. Typing
`Competitions Hub` and activating the matching result opened the actual hub.
The menu tree also opened it through `Portal`, `News`, `Competitions Hub`
without the shortcut. The updated Overview places `Goals against` beside
`For`. Choosing `Stages` in the `Stages` menu opens the complete native table
with `For` and `Ag`. Goals for and against match for all 20 Premier League and
24 Sky Bet Championship teams, including nonzero totals. Native goals-for
sorting keeps the values with the same club. Five axe scans passed across the
two standings views and the hub. The original Portuguese preference was
restored and its Overview read `Golos sofridos`. The Release plugin compiled,
and the 1,658 C# and 107 Companion checks passed. Live checks used the game's
actual document in Chromium.
Native quit closed the game and the Companion. All six original saves and 35
local deployment files verified after discarding the temporary career.

## Played and upcoming fixture headings — 2026-12-15

On Steam 27314995, the Calendar's Companion document exposed the seven
played Arsenal fixtures and 38 upcoming fixtures as separately named
tables under real headings. Both tables carried all eight native columns
and shared one selection group. August retained its native month label
in each section. The reading output used the same boundaries.

The native competition filters produced a played-only table and an
upcoming-only table, then restored both. The existing report, opponent,
competition, arrange-friendly and adjacent-team actions also passed,
including exact focus and selected-fixture restoration. The live driver
passed seven functional groups and five axe scans. Release compiled and
the 1,658 C# and 107 Companion cases passed. The live accessibility checks
used Chromium and the Companion's actual document.
The English Fixture Schedule exposed the same seven and 38 rows under
`Played fixtures` and `Upcoming fixtures`. The original Portuguese
preference was restored.

## Accessible fixture schedule — 2026-12-15

The Steam 27314995 fixtures tab uses the game's generic streamed table.
`tests/companion/live-streamed-fixture-schedule.cjs` exercises all eight
columns and 45 Arsenal fixtures on 17 August 2026. It checks the eleven
native month groups, TV markers, score and team actions, exact selection
and focus on Back, the neutral filter and its inverse, and cancellation
of the arrange-friendly form. The original season selector and header
availability follow the native controls. The Valência fixture exposes its
scorers, named attendance and previous-meeting outcome. The Manchester City
score remains `0 - 0 p` with the game's win indicator.

The adjacent-team controls use the native `previoussibling` and
`nextsibling` commands. Aston Villa's UEFA Super Cup row against PSG
exposes the game's defeat indicator with its original `1 - 2` score.
The reverse command returned to Arsenal through the native
`CalendarToolFixturesTab` panel. The fixture test passed six functional
groups and five axe scans against the Companion document and Chromium
accessibility tree. The English Fixture Schedule exposed the same seven
scores with `Win` and `Draw`. The original Portuguese preference was
restored. The Release build, 1,658 C# tests, 107 Companion unit
tests and the distribution fixtures passed. Spoken NVDA, other stores
and the published package on this build are outside this verification.

## Played fixture outcomes — 2026-12-15

On FM27 27.2.1.2536568 (Steam 27314995), the Arsenal career's Calendar
fixture tab and Portal's Agenda opened the same 45-row schedule. Both
presented only the score for all seven played fixtures. Each score control
was matched to its own native fixture reference. Six rows had the game's
win glyph and one had its draw glyph. The Community Shield row against
Manchester City had the win glyph beside `0 - 0 p`. The Companion exposed
only `0 - 0 p` for that row.

The native `FixturesTable` is a `StreamedTable`. The FM26 renderer at
`4d38a025` and the FM27 adaptation in F152 add the outcome beside the score
through the dedicated fixture list reader. The generic streamed-table
reader used here omits the score button's native outcome glyph. The screen
was verified through the local Debug Companion document and its Chromium
accessibility tree. This case covers wins and a draw. Defeats, spoken NVDA
and the published package on this build remain unverified.

The in-memory career stayed on 17 August 2026. The game and Companion
closed, and all six original saves and 35 source deployment files retained
their hashes. Local evidence is under `artifacts/fixture-outcome-investigation`.

## Native Portal layout restored — 2026-12-15

On Steam 27154886, the Portal on the eve of Arsenal–Coventry exposed the
message table first, with the opponent report, agenda and standings directly
available in the same view. The live regression
`node tests/companion/live-portal-message-tables.cjs` checks the Chromium
accessibility tree and confirms that Back restores exact focus to the native
opponent report action. A neutral refresh retains that focus. Opening a
message and pressing Escape returns to its subject in the standalone Inbox,
which exposes a single table.

The calendar regression opened Agenda from the Portal and verified all 45
fixture rows, the native disabled season selector and exact fixture-link
focus after refresh. All three axe audits, 1,658 C# tests and 107 Companion
unit tests passed. Release compiled. The NVDA T key was not exercised
directly in this run.

## Portal card disclosure trial — 2026-12-15

This trial was superseded by the restoration of the native Portal layout.

On Steam 27154886, the Portal on the eve of Arsenal–Chelsea exposed the
message table, agenda and standings in one reading order. The opponent card
followed the inbox and the populated player-statistics card listed key and
completed passes. The standalone Inbox exposed only the message table.

The trial verified the Chromium accessibility tree in the disposable
eve-of-match career. With Portal cards
collapsed, the native `MENSAGENS` table is the sole exposed table. Enter opens
the disclosure and Space closes it. All dashboard table values remain intact.
A neutral body refresh preserves the focused report action. The native team
report opens from the Portal, and Back restores the open disclosure and the
exact report action. Opening a message and pressing Escape restores the
native Inbox focus. The expanded Portal also opens the real Calendar, where
the actual disabled season selector and all 50 fixture rows survived a refresh
with exact fixture-link focus. All four axe audits passed.

The native card-customization dropdown opens and Escape returns to its exact
control. After marking the disposable Inbox read, the empty Unread filter
exposes zero tables while the two secondary tables remain inside Portal cards.
All restores the named message table and retains filter focus. The additional
Portal search check for a `Política de Contratações` result returned to the
Portal heading on both the old and new modules. This search-origin focus case
remains open. Release compilation, 1,658 C# tests and 107 Companion unit tests
passed.

The Windows helper returned `failed to activate captured window` twice for
the Companion. NVDA's actual T key and spoken output remain unverified.

## Continue with unread messages — 2026-12-16

Steam 27314995 reproduced the misleading `Continuar, Mensagens` caption.
On the Arsenal checkpoint at 09:00, that press reached the inbox at 09:00.
The same native control now reads `Mensagens`. The caption is shared by
the Companion, the status shortcut and the speech cursor.

`live-continue-with-unread.cjs` tests the native Continue Button preference
in the Portuguese Barcelona career. Start on the Portal in the disposable
`FM27 Continue Messages QA` save after a one-day holiday from the 13 July
UI checkpoint. The driver checks a cancelled setting, an applied setting
read back on reopening, and a subsequent Continue press that advances
from 00:00 to 08:00. All eleven unread NewsItem IDs remain unread and two
new records arrive. The destination's required response remains pending.
In this checkpoint the game can already have scheduled a Messages visit
before the preference is applied. A stock stop can still enter the Inbox,
including with the ordinary Messages frequency set to Never.

The Barcelona unread regression checks the 2 → 1 → 0 native countdown,
exact record identities, mouse and keyboard, the covered ribbon and return
focus. At zero unread, Space and click re-open the required Barcelona board
message on the same date and leave all four tasks pending. The board
task's numeric `NewsItemId` is 582 in this checkpoint. The native reading
pane and its task's `UIRecordID` both identify NewsItem 5.

The Arsenal transition regression confirms the same action after a Portal
to Squad navigation, a single arrival at the Inbox and an unchanged clock.
The stress regression accepts one shortcut request for twelve held
keydowns and eight extra taps while the request is pending. Twelve focused
ribbon keydowns also send one request. Old requests are ignored and the
native quit confirmation blocks the ribbon.

The original Companion document in Chromium against the live Steam game
passed six axe scans. All 1,658 C# cases, 107 Companion unit cases and
Release compilation passed. Spoken NVDA and other stores remain unqualified.

## Unread message ribbon — 2026-12-14

In the Steam 27154886 Barcelona UI checkpoint, the native Unread filter
showed two records. Next Message selected NewsItem 3 in the actual reading
pane, and the native count dropped to one. The Companion stayed on the list
and never delivered that already-open message. A separate initial Inbox entry
also showed the game's own automatic selection of the oldest message.

The live regression `node tests/companion/live-unread-message-count.cjs`
starts in the full Inbox of a fresh disposable copy of that checkpoint named
`FM27 Unread Count QA`. It confirms the 2 → 1 → 0 count, native NewsItem
identities, a single command for click and Alt+Enter, body focus, and return
to the same ribbon control through Escape and Close. Ordinary unread rows
still return focus to the next subject. All retains both now-read records and
restores the exact subject on each close. The final empty Unread view contains
no table. The Portal's Unread filter showed all eleven native records and
opening its oldest row focused that exact message. Escape returned focus to
the first remaining unread subject in the full Inbox, with the count at ten.

The existing live search regression also passed on the same module. It
verified field and caret retention, exact search-result return with Close and
Escape, and preservation of a newer Tab choice while a native body response
was held. All eight axe audits, 1,658 C# tests, 107 Companion unit tests and
Release compilation passed. Spoken NVDA remains open.

## One-to-one player conversation order — 2026-12-14

In a disposable Arsenal career on Steam 27154886, David Raya's opening and
follow-up choices already followed his dialogue. The final action came after
the secondary player details in both praise and criticism. Reloading on the
same concluded criticism preserved the native tree exactly and moved only
the finishing button in the Companion accessibility tree. The placement-only
build could still miss the late arrival of that button while the page was open.

From a fresh copy of the 17 August 2026 Arsenal meeting checkpoint, the live
driver `node tests/companion/live-single-player-meeting.cjs` completed both
conversations in Portuguese. It checked three opening choices in each path,
four follow-up choices in the criticism, and both conclusions. Native replies
received focus. From each final reply, Tab reached `Terminar conversa` and
Enter returned to David Raya's report. All five axe scans passed. The client
received each turn without a page reload and reported no script or request
failures. Release compilation, 1,658 C# tests and 107 Companion unit tests
passed. Spoken NVDA and other one-to-one meeting variants remain open.

## Published 0.7.0 installer qualification — 2026-12-12

The trusted main build and all eight public downloads passed the distribution
verifier. All 1,658 C# tests, 107 Companion tests, 64 installer tests, eight
distribution checks and browser checks for all twenty guide editions passed.

Official installer engine 1.0.4 listed 0.7.0 first in the public stable catalog,
matched its manifest, retrieved the existing guide and verified the ZIP download.
It ran a clean Steam installation and a 0.6.1 upgrade from the selected hosted
package and repeated both from the public download. Each verified 259 receipt
files. The upgrades preserved save, bookmark and settings markers and passed
interop freshness. The production guard read the actual Steam installation
and accepted its native API.

The walkthroughs below cover the accessibility corrections on Steam 27154886.
Cold startup of the published payload, spoken NVDA and fresh Xbox PC and Epic
runtime checks remain open.

## Match controls and squad reading position — 2026-12-12

Compared the published 0.6.1 client script, the Inbox correction and the
new client in the same Steam 27154886 match, Arsenal–Coventry. The published
client sent one command on a single Play or Pause click, then recreated the
button and fired a blur and a focus event. Held Enter sent six commands.
Three neutral body reads also detached the text at the lower squad reading
position. The Inbox correction kept the ordinary playback button stable.
It still restored the old Play focus and scrolled to the top when Play was
invoked with the DOM focus on the body. A real streamed update from 96% to
95% for Eze detached the card's original text node.

The final WebView2 regression passed eight cases. Mouse, held Enter, Space
and virtual button activation each changed the actual playback state once.
The clock advanced and then stopped. The lower squad range stayed attached
through real updates to Rice's condition and Saka's rating. Five Ctrl+Down
presses during fresh native reads of the in-match Tactics table left the
reader's range on the lower condition cell. Two axe audits, 107 Companion
tests, 1,658 C# tests and Release compilation passed.

In the paused match, closing a lower player's detail panel with Escape and
closing Match Settings returned to the exact respective opener. Alt+P
resumed and paused through its existing command while focus stayed on the
lower player card.

The browser tests use the actual native document, DOM focus, keyboard events
and a reading range as the observable equivalent of browse position. The
Windows helper returned `failed to activate captured window` twice when
attempting the separate spoken NVDA check. Evidence is under
`artifacts/match-focus-stability`.

## Inbox action stability — 2026-12-12

Reproduced both symptoms in the actual Companion WebView2 on Steam 27154886,
using a disposable Barcelona copy. One click on Tasks or Mark all as read
sent one successful activation and caused focus to leave and re-enter the
same control. The client log showed that a text-node callback threw during the
body morph, triggering full DOM replacement. Six Enter keydown events from
one held key sent six activations. Three pointer click events during a held
native reply sent three activations.

The corrected client passed six live command cases. A single click, repeated
pointer and programmatic clicks during the held native reply, held Enter
before and after the body settled, and a fresh Space press each sent one
command and retained the same focused DOM node. Mark all as read reached zero
unread, retained focus on the unavailable control, blocked later Enter and
Space, and let Tab proceed to Message actions. During a held body reply,
Shift+Tab chose Search messages, and the result kept that focus. Four separate
native filter checks matched the game's selected index and style.

The English Portal's Tasks and Mark All Read each sent a single command with
no blur/refocus. The Portal, the full Inbox and all eleven message views
available in this copy were inspected for the reported Follow control. That
specific control remains unidentified. Search disclosure, typing, caret
retention and both ways of closing a search result passed. All six axe audits,
1,658 C# tests, 105 Companion tests and Release compilation passed. The Windows
Computer Use helper returned `failed to activate captured window` twice, so
the spoken NVDA check remains open. Evidence is in
`artifacts/inbox-action-stability` and the existing live search report.

## Published 0.6.1 installer qualification — 2026-12-10

The trusted main build and all eight public downloads passed the distribution
verifier. All 1,658 C# tests, 103 Companion tests, 64 installer tests, eight
distribution checks and browser checks for all twenty guide editions passed.

Official installer engine 1.0.4 listed 0.6.1 first in the public stable catalog,
matched its manifest, retrieved the updated guide and verified the ZIP download.
It ran a clean Steam installation and a 0.6.0 upgrade from the selected hosted
package and repeated both from the public download. Each verified 259 receipt
files. The upgrades preserved save, bookmark and settings markers and passed
interop freshness. The production guard read the actual Steam installation
and accepted its native API.

The walkthroughs below cover the accessibility corrections on Steam 27154886.
Cold startup of the published payload, spoken NVDA and fresh Xbox PC and Epic
runtime checks remain open.

## External news reading — 2026-12-10

The Portuguese `À Volta do Mundo` screen on Steam 27154886 opened two actual
articles in the disposable Conversation Order QA career. The transfer and
match articles originally exposed seven inline buttons apiece in their text.
The Companion now exposes the complete body of each article and its reactions
as ordinary paragraphs. The article bodies match the live story tile text,
and the standalone entity and footer buttons remain available.

Run `node tests/companion/live-news-reading.cjs` with that news list or one of
the articles open in the local Debug runtime. The regression checks both
actual stories, a linked social reaction and two axe audits. The 1,658 C# and
103 Companion tests and the Release build passed. Spoken NVDA is outside the
automated check. Evidence is in `artifacts/news-reading`.

## Media response order — 2026-12-10

On Steam 27154886, Arsenal beat Coventry 1–0 in a disposable career. The
post-match interview originally placed the journalist roster and report
cards before five answers. The post-match press conference placed all
14 journalists and both report cards before the manager's answers. Reloading
the respective fixes in those same views preserved the accessible text and
all 19 control IDs in each question snapshot. The linked press question and
the native keyboard response still advanced to the next question.

After the native 2–1 Instant Result against Aston Villa, the corrected press
conference showed Start before the press officer's introduction. The
keyboard started the session, reached all three native questions and focused
each new question, then reached Finish before the press officer's closing
remarks. Each turn kept the questions and responses ahead of all 14 attendees.
The earlier Coventry press Finish returned to the Inbox. The pre-match
interview and the pre-match, half-time and full-time team talks also exposed
the prompt or response group before their related roster where present.

Run `scripts/test-web.ps1 -ConversationOrder` with the native media view open
for the read-only order check. The live script's `--answer` flag also submits
keyboard answers in a disposable career. Scoped axe scans, 1,658 C# tests,
103 Companion tests and the Release build passed. Evidence is in
`artifacts/conversation-order`. Spoken NVDA remains outside this check.

## Continue shortcut and speech stress — 2026-12-10

On Steam 27154886, holding Alt+Enter produced twelve requests on the previous
build. The native quit confirmation stayed visible while the shortcut
advanced the career command behind it. Alt+I on the screen-search field
sent the missing-handle diagnostic to Prism.

Run `scripts/test-web.ps1 -ContinueStress` at the Portuguese Arsenal Portal
on 17 August 2026 at 09:00 with a disposable save named `FM27 Continue Stress
QA`. The actual Companion WebView2 sent one request for twelve Alt+Enter
keydowns and eight extra taps while that request was pending. The focused
ribbon sent one request for twelve Enter keydowns. Each accepted press
reached its next native action. A delayed copy from two actions earlier
completed silently. Five deliberate Alt+Enter presses in the quit dialog
produced one availability utterance and preserved the original clock and
command after cancellation. The missing-handle response stayed in diagnostics.

The Barcelona copy completed 24 fresh pointer or keyboard presses through
the inbox and advanced twice, from 00:00 to 19:00 and then 20:00. The Prism
trace recorded both elapsed times. The pre-match title bar kept the native
`Ir para o Jogo` caption and command. The native lineup warning blocked
the keyboard shortcut while the dialog was active. Evidence is in
`artifacts/continue-stress`. The Release build, 1,658 C# tests and 103
Companion unit tests passed.

## Continue across report transitions — 2026-12-10

On Steam 27154886, the Portuguese Arsenal QA career reproduced the spoken
stale-screen warning when a pending title-bar press reached the game after
the Portal switched to Squad. The ribbon kept the same native action.
`scripts/test-web.ps1 -ContinueTransition` repeats the race with the real
Companion document. Start at the Arsenal Portal on 17 August 2026 at 09:00
from a disposable save named `FM27 Continue Transition QA`.

In the sole Companion WebView2, the same Enter press advanced to the native
Messages command. A delayed Space press from the same observation completed
silently. A fresh click opened Messages. A separate held press was refused
while the native quit dialog covered the ribbon. Cancelling that dialog
returned to Portal at the original game time.

A disposable Barcelona copy reached 14 July at midnight through the native
one-day holiday. Nine fresh keyboard and pointer presses handled the pending
Messages flow, then the next Continue press advanced the game to 08:00.
No false screen-change warning was requested during those presses.
The 1,658 C# tests, 102 Companion unit tests and Release build passed.
Evidence is in `artifacts/continue-transition`. Spoken NVDA and match-flow
variants remain outside these live checks.

## Published 0.6.0 installer qualification — 2026-12-10

The trusted main build and all eight public files passed the distribution
verifier. The 1,658 C# tests, 100 Companion unit tests, 64 installer tests,
eight distribution checks and the browser checks of all twenty guide
editions passed.

The engine assemblies from the official installer 1.0.4 listed 0.6.0 first
in the public catalog, matched its manifest, retrieved the canonical guide
and verified the mod ZIP download. The same assemblies installed the local
hosted package and the public package in isolated Steam 27154886 fixtures.
Both clean installation and upgrade from 0.5.1 verified 259 receipt files.
The upgrades preserved the existing save, bookmarks and configuration
markers and verified the existing Steam interop. The native API guard
passed against the real Steam installation in a read-only preflight.

The walkthroughs below cover the gameplay fixes in 0.6.0. The exact public
package still needs a cold game launch. Spoken NVDA and fresh Xbox PC and
Epic runtime checks remain open.

## Tactics player-swap navigation — 2026-12-10

On Steam 27154886, the native shortcut handler reproduced the reported
focus jump in Arsenal's Panorâmico lineup. `Ctrl+Alt+Down` from David Raya's
selector stayed in the Name column but entered Ben White's profile action.
With the corrected Plugin, the same handler stayed on the swap selectors
through Raya, White and Ezri Konsa in both directions. Simulated Enter on
the destination opened its ten native choices through the live handler
stack, and Escape returned to White's selector.

The sole Companion WebView2 kept all 27 rows, column contents and control
IDs. The 20 enabled swap selectors moved ahead of the profiles in their
cells. Seven disabled selectors kept their existing order and state.
Tab and Shift+Tab moved between both actions. Enter opened White's native
menu, and Escape returned to the exact selector. Selecting Cristhian
Mosquera swapped the starter and bench player. Native Undo restored the
lineup. The profile button opened Benjamin White's report, and Back returned
to that exact button.

The 1,658 C# tests, 100 Companion unit tests, one axe audit and Release build
passed. Evidence is in `artifacts/squad-row-focus`. Spoken NVDA and other
stores remain unverified.

## Live squad cards and substitutions — 2026-12-09

Used a disposable Arsenal career for the Premier League match against
Coventry on Steam 27154886. Declan Rice scored in the 16th minute with an
assist from Bukayo Saka. Both live row bindings recorded the incidents. The
original cards omitted them while reading names, ratings, body language and
condition. The quick Substitute field omitted the allowance from its name
and selected the first eligible player past the disabled counter row.

Reloaded the Plugin in the same paused match. Rice's card announced one goal
and Saka's announced one assist. The quick Substitute field showed the
original 5/5 allowance and retained it as its accessible name after opening
the player list. Keyboard cancellation returned to the same player card.
Selected Cristhian Mosquera for Benjamin White and resumed play. At the next
stoppage Mosquera entered, and the native counter and reopened field both
read 4/5. The Tactics table showed 4/5, a 1–0 goal/assist tally for Rice and
0–1 for Saka.

The 1,658 C# tests, 100 Companion unit tests, six axe audits and Release
compilation passed. Spoken NVDA remains open.

## Team meeting response order — 2026-12-09

On Steam build 27154886, Arsenal's introductory team meeting opened from
the Meet the Players inbox message in a disposable offline career. With
25 players present, the original Companion put the opening response after
the last player. Reloaded the updated Plugin in the same meeting and compared
the rendered text, control names and availability. All 146 captured entries
were preserved, and the response moved above the first player.

The keyboard submitted the opening response and one of the next two answers.
Both native turns updated without a page reload. In all three captures the
dialogue preceded the choices, the choices preceded the roster, and Tab or
Shift+Tab followed the new order. All three axe audits, 1,658 C# tests and
100 Companion unit tests passed. Release compilation passed. The broad live
menu runner stopped at its close check when started from the active career.
Spoken NVDA and other meeting variants remain open.

## Published 0.5.1 installer qualification — 2026-12-09

The hosted Release and all eight public downloads passed the distribution
verifier. Installer 1.0.4 discovered 0.5.1 as the latest stable version,
validated its manifest and downloaded the official package. It retrieved
the complete twenty-language guide and confirmed that its engine was current.

The exact hosted and public bytes each passed a clean Steam 27154886
installation and an upgrade from the official 0.5.0 package. All 259 receipt
files verified in each installation. The upgrade kept the isolated save,
bookmarks and configuration fixtures. The production API guard passed on the
actual Steam game. The hosted workflow and local checks passed, including
1,658 C# tests, 64 installer tests, 100 Companion tests and eight distribution
checks.

## Companion screen transitions — 2026-12-09

On Steam 27154886, the previous local build returned a streamed Portal body
after the game announced the Player Database. Holding the database's next
body read during a return to Messages also reproduced the spoken instruction
to refresh. The old Edit Search button was still in the Companion, while its
native owner had already left.

The updated Release read and closed a native Inbox message, kept focus on its
original row and opened Player Database without returning to Portal. Applying
the goalkeeper position filter changed the live count from 16,215 to 1,756
and rendered the first 50 rows. In the delayed-read test, the stale command
was rejected once, the screen updated to Messages without F5 and the
Companion reported that the action could not run. A separate test held a
real database response in transit until the Inbox event. Only the Inbox
body updated the document, and the game received one navigation command.

On the disposable Barcelona career, the game advanced to 18 July. The
Inbox returned focus to the training review after Escape. Once the Inbox
was read, Continue moved the clock from midnight to the evening fixture
and exposed the native Confirm Team command at 20:00. Instant Result against
Tenerife accepted the staff's designated captain and ran the simulation from
the native confirmation. The Companion reached the results screen with focus
on its content heading at 21:45, with the next fixture now against Sabadell.
The fixture schedule exposed Tenerife's 0–2 result and passed its axe audit.
The simulation recorded no request failures or refresh instructions.

The 1,658 C# tests and 100 Companion tests passed, including the regression
for a response overtaken by a native screen event. The browser run records
keyboard input, the live DOM and speech requests. Spoken NVDA and the remote
player's installation remain outside this check.

## Published 0.5.0 installer qualification — 2026-12-09

The hosted Release and all eight public downloads passed the distribution
verifier. Installer 1.0.4 discovered 0.5.0 as the latest stable version,
validated its manifest and downloaded the official package. Its engine
update check returned no newer installer. The complete online guide
matched the bundled twenty-language HTML byte for byte.

The installer installed a clean Steam 27154886 fixture and upgraded an
official 0.4.0 installation after the fixture's game files advanced from
Steam build 26797085 to 27154886. Both operations verified all 259 installed
files against their receipts. The upgrade passed with the current Steam
interop in place and preserved the save, bookmarks and configuration
fixtures. The same production API contract passed against the actual local
Steam game. The real game and Companion remain closed. The original saves
and the 32 files in the local source deployment match their prior hashes.

## Steam 27.2.0 coverage follow-up — 2026-12-09

The July 13 Barcelona career exposed 141 enabled navigator destination and
context pairs. The initial Release pass reached 63 destinations and stopped on
eleven unnamed controls in Opposition Instructions. The follow-up replaced
each native pair with the existing named selector and inspected the remaining
destinations. The real scouting scope card closed with Escape, allowing the
sweep to continue. The two feedback shortcuts opened Performance Feedback
with the native Tactics and Recruitment tabs selected respectively. All 141
destination audits returned zero axe violations, with unique IDs and readable
controls on the qualified routes.

- The eleven opponent rows exposed the position/player selector. Escaping
  after browsing kept the original value. Enter changed the first row's scope
  and an inverse command restored it, with focus on the same row.
- Player Instructions opened the vacant right back's exact context. The
  localized position picker presented all eleven choices and switched between
  right back and goalkeeper. The tackle editor accepted a harder tackle and
  restored the default. Editor Back kept the out-of-possession tab and Close
  returned focus to the originating row button.
- In the tactics table, a vacant Form cell now uses its native column caption.
  The same button still opens the native Form report.
- The medical season summary compared two injury series with separate date
  ranges. The actual two-point current and twelve-point prior lines both
  rendered with their own dates and the native legend captions.
- Income and expenditure both plot every category when all checkboxes are
  clear. Individual Annual Tickets and Player Wages selections each showed
  the dated native values. The inverse restored the original selection.
- The Draft final's bracket row displayed Morten Argyle, 0–2 and Tottingnum
  Dons. Enter on Morten Argyle opened its club page with the correct club
  selected. Enter on the score opened the native full-time match report.
- The disposable career advanced in memory to 15 August. Both Last Two Weeks
  and Last Month became selectable. The monthly view displayed eight visible
  comparison arrows beside their corresponding numbers. The Companion read
  the section's decrease and each of the seven factor arrows. Turning the
  comparison off removed the trend text, and repeating it restored the same
  eight readings while leaving the current scores intact.

All 1,658 C# tests and 99 Companion unit tests passed. The pinned compiler
input and the live Steam interop both compiled Release. The cold Release
passed its four menu audits and a read-only run of Opposition Instructions,
the medical summary and the income chart. Both original saves and all 32
installed receipt files verified after returning to MainMenu.

## Steam 27.2.0 — 2026-12-09

Steam 27154886 reported game version 27.2.0.2531741. The previous 0.4.0
managed contract refused the newly generated interop. The adapted source
compiled with the new declarations and opened the updated game. The two
original Barcelona saves were hashed before the work and after qualification.

- The detailed Display preferences checkbox for numeric staff attributes
  changed from unchecked to checked and back through Space. The staff search
  exposed the restored filters. The staff overview exposed the four
  department and all-staff tabs.
- The player search table aligned 14 native column IDs, header panes and cell
  positions. The native full hint on `Inf` reached the button description.
  Squad Registration aligned the `Sel.` and `Reg` controls with each player.
  Activating `Reg` produced the native descending registration sort.
- Player Search Conditions read the bound names of individual attributes.
  Choosing both highlights for a goalkeeper exposed the native key and
  preferred captions and checked state. Cancel returned to the unmodified
  database query. In Player Comparison, Pedri and Hamza Abdelkarim retained
  their own numeric columns. The Deep-Lying Forward role marked the same
  rows as the game, including Finishing and Dribbling. Pedri's Career Stats
  tile and full season table opened through the original link.
- The fixture competition filter unchecked and restored Primera División.
  The Tactics column menu displayed insert, replace, autosize and insert
  divider. Escape returned focus to the exact column button. The preseason
  message exposed a projected Tactical Understanding range, and the training
  review and Tenerife report opened from the native Inbox.
- A Barcelona test session progressed in memory to the Tenerife friendly.
  The main tactic and the six set-piece steps completed with native controls.
  Quick Pick with the senior filter produced ten available starters. Adding
  the U19 filter and repeating Quick Pick let the game offer its actual
  confirmation. Space submitted the affirmative team choice. The match
  reached kickoff and paused at 2:09 with the score 0–0.
- The paused match exposes the eleven player cards again. Fermín's own
  keyboard menu displayed six individual adjustments. Selecting `Joga
  simples` changed the native row to `A dar instruções`. Escape closed the
  submenu and the player card with focus on Fermín. The clock remained 2:09.
- The tactical effectiveness report associated the localized overall caption,
  exact 0–100 score and description. The four comparison periods were
  disabled by the game on 13 and 18 July. The live trend graphics require a
  career with earlier comparison data.
- The cold Release installation opened MainMenu, What's New, Preferences
  and the load dialog. Each screen passed axe. The tested native return
  commands restored the exact originating buttons. Developer endpoints
  returned 404. The load dialog named all three rows, including the temporary
  Draft QA copy, and the native preview displayed its seventh matchday.
- The copied eight-club Draft opened on the tournament summary. Choosing
  `Estatísticas de Equipas` from the tile menu displayed the native team
  statistics. Its report opened with all clubs' possession figures. Space
  selected the headers won metric and updated the leaderboard. The knockout
  report showed two unresolved team names in one score row of the copied save.
  The match tiles in that report displayed their team names.

All 1,658 C# tests, 99 Companion unit tests and the loader, deployment and
packaging checks in `scripts/test.ps1` passed. The Release build compiled
against the exact pinned compiler archive and the local Steam interop. The
95 captured axe audits reported zero violations.

## Online career match attempts — F238, 2026-12-08

On Steam 26797085, the public guest joined two careers with real players.
In the English room the guest created a tactic as Arsenal before the native
disconnect. Rejoining restored the manager. While the guest was absent,
the game had already played the scheduled Aston Villa fixture. The next
guest attempt in that room also disconnected. In the Belgian room the guest
managed Antwerp in the same division as the two connected managers. A
disconnect occurred before the next fixture. After reconnecting, the calendar
showed a future match against the host's club, SK Beveren. The next native
notification said the guest had been banned from that game. No attempt was
made to rejoin a banned room.

Hosted a separate public test career using Advanced Setup and the native
Premier League season start. Reached the 21 August 2026 Arsenal–Coventry
fixture with Confirm Team available. The host completed the native
introduction and tactics, including all six set-piece steps. The room
remained connected, but no guest joined during observation. The Coventry
fixture was left unplayed.

The native save browser previously exposed every radio as Select. The
updated Companion used the same row's name for both recent saves, the
isolated test file and all 35 folders in the verified listing. Space opened
the named test folder and the native Cancel returned to the live career.
In the introductory team meeting, the original Companion stranded the
previous two choices when the native game offered one new answer. The
updated module observed the meeting throughout its turns. The following
two transitions displayed the next answer and the native conversation-end
control without a manual refresh between turns. The exact early turn that
failed was not replayed.

All 13 axe audits, 1,658 C# tests, 99 Companion unit tests and Release
compilation passed. NVDA was running, but the locked desktop prevented
verification of spoken NVDA output. No human-versus-human fixture finished.

## Public online career reconnect and progression — F237, 2026-12-08

On Steam 26797085, joined a public career with a Steam host and two Xbox
guests. Verified the manager and game-details tabs, friend chooser and return
focus, club and nation tabs, profile selection, three club welcome tabs,
Portal, manager password cancellation and return focus, and required messages.
The game disconnected after about three and a half minutes. The room
reappeared in the unfiltered career list. Joining it again restored the
existing manager automatically. A second disconnect followed after about
50 seconds, during tactic creation. The native dialog reported that the
client had been disconnected, with no cause identified.

Joined another public career with two Steam players already connected.
The selected Woking row, club preview and welcome screen agreed, and the
occupied club's selector was disabled. The first room had opened Arsenal's
welcome screen after an attempt to select Brentford, and the difference
could not be reproduced in the second room. One exact-name search returned
zero while the unfiltered list still showed the second room.

Accepted the board's vision as the Woking manager and sent Continue.
The native button changed to Waiting, the pending-manager count dropped,
and the game advanced to the following day after the other managers
continued. Visited the native squad report and calendar. This guest session
stayed connected for four minutes and 44 seconds until a deliberate return
to the main menu. A second join of that room restored the same Woking
manager and the next observed career date, 27 May 2028. The client also
disconnected from the second host during a later tactic setup. The game then
reported that online play required an Internet connection. Windows still
reported Internet connectivity, and the Steam client logged failed server
connections and a remote Service Unavailable response. These observations
do not identify the cause of the earlier disconnects.

The updated Companion gives the real in-progress join dialog the native
Portuguese description through its accessible description. The heading
retained focus and the wait exposed zero buttons. The ordinary main-menu
quit confirmation retained No and Yes, exposed its own description and
returned exact focus to Quit after choosing No. The later disconnection
and connectivity notifications exposed their own native descriptions and
kept focus on their headings. All 21 axe audits, 1,658 C#
tests, 99 Companion unit tests and Release compilation passed. Both existing
local career saves retained their hashes. No complete online fixture or
spoken NVDA check was performed.

## Multiplayer guest — F236, 2026-12-08

Joined an open public career from Steam 26797085. The fullscreen Game Status
showed two Xbox accounts, including the host, and the local Steam guest.
The corrected table identifies the platform and names each radio and admin
checkbox from its own account. The guest selected Brentford, used the
existing profile, reached the Portal and opened Game Status with the native
pending-manager shortcut. The game later displayed a native disconnection
dialog. OK returned to MainMenu, and an exact-name search returned zero
servers. No successful reconnect was observed.

Draft Quick Join connected to a live public lobby. Used the existing profile
and test club. The lobby displayed the native ready counts as the host and
another player joined. All three human managers took part in 16 rounds.
Twelve keyboard-confirmed picks match their rounds in the final roster.
Four slots used the game's timed picks. Earlier rounds could show the previous
surface after the native player choices were ready. A neutral refresh recovered
rounds 9 through 13. After the readiness fix, rounds 15 and 16 accepted
keyboard picks without a manual refresh; the event trace records the scoped
Draft readiness update. The draft introduction's animation was captured
before its title and profile changes.

The draft advanced to a live fixture against the host. Created a tactic,
used Quick Pick, confirmed the eleven and delivered the assistant's suggested
team talk. A selected formation had previously left the Companion's next
action disabled despite a ready native button. After the fix the final
formation enabled Confirm on the same page, with a scoped readiness update.
The pre-match counter described one manager still to continue and retained its
native disabled state. Confirmed readiness, waited for the other manager
and reached kickoff. The live score and clock, rating and condition shortcuts
returned real match values. The local highlight-speed control read x1, changed
to x1.25 and returned to x1. Closing its preferences restored the exact
Settings button focus. Match synchronization exposed the localized title.
The 1–1 half-time report exposed both goals, bookings, live standings and
the opponent's formation. The native team talk and second-half command
returned to play. Julián Álvarez replaced the booked Fermín at the next
stoppage, and the substitution allowance changed from three to two.
The named dugout advice popup exposed its native Ignore Always option.
Escape closed it and restored focus to its exact opener.

At 66:47 the native synchronization panel stopped the clock with the test
club leading 3–1. Its native hierarchy contains a message and spinner with
no dismissal action. The Companion now shows the score, the localized
heading and the wait instructions. The final round of live checks verified
that it does not add a synthetic Back action. The game did not reach full
time during observation.

Axe passed on guest Game Status, Portal, the disconnection dialog, the Draft
manager requirement, club setup, Game Status, the final roster, half time,
the dugout popup, the live match and the stalled synchronization screen. Release
compilation, all 1,658 C# tests and all 99 Companion unit tests passed. Both
existing local career saves and all 35 active receipt files verify. See Known
Issues for the reconnect and spoken NVDA boundaries.

## Online career — F235, 2026-12-08

On Steam 26797085, opened Online from MainMenu in the Portuguese Companion.
The native mode filter returned 50 career servers. The lock label and
selector name agreed with each server's own row. An unmatched name returned
zero on the same live region, cleared the old rows and kept keyboard focus
on Search. The final populated check showed no body refresh during three
seconds of idle browsing. The existing Draft browser test passed with ten
results and confirmed native selection by keyboard.

Opened a locked career's join card. Read the rules and league table,
confirming the displayed match speed was information. Continued to the
game's password prompt. The private test text stayed in the POST body and
was absent from the URL, rendered response and linear reading view. Escape
cancelled the password prompt and then the join card, restoring the exact
Confirm and Join controls. A listing that expired during a separate attempt
produced a readable native error and returned to the browser on OK.

Created a private Arsenal test career with Quick Start and the existing
manager profile. Saved the required initial checkpoint under
`artifacts/multiplayer`. The native Game Status showed the Steam host,
checked administrator state and account-specific password and control
buttons. Opened and cancelled the password and friend dialogs and verified
return focus on both origin buttons. Selected an available club, reached
the profile step and cancelled the add-manager flow. Checked all three team
tabs and the named selection controls. The five-second force-continue
option ran through the native host dropdown and reached the game's Messages
gate. The session closed back to MainMenu.

Independently tested setup without starting a second career. Keyboard speed
changes read x0.75 to x1 and x2 to x4, then returned to the prior values.
The setup password's native set flag appeared and cleared. Automatic
advancement enabled its dependent dropdowns and disabled them again after
the inverse change. Opened Advanced Setup and its preferences, then cancelled.

The offline Barcelona QA copy retained 13 July 2026. The senior squad had 32
rows, the initial tactics editor accepted a style selection and the offline
Game Status retained its own six-column table. Exited without saving. Both
existing career files and all 35 files in the active installation receipt
passed SHA-256 checks. MainMenu, Preferences, Load, Portal, squad, tactics,
Game Status and the online screens exercised by axe returned no violations.
Release compilation, all 1,658 C# tests and all 99 Companion unit tests passed.
The new `live-online-career.cjs` covers the previously stale empty result.
The second-player and spoken NVDA limits are recorded in Known Issues.

## Online Draft browser and private hosting — F234, 2026-12-08

Opened the real Portuguese online Draft browser on Steam 26797085. Search
returned twelve Draft servers. The password-free filter reduced the visible
results to five. The native row selector enabled Join. The original browser
had blank password cells for actual closed padlocks and identical selection
names. The corrected rows use each native lock state and server and host.

Used the native Private setting, an ephemeral password and the test club.
The host's lobby exposed the Steam platform, account selector, administrator
state and player-specific password action. The manager password modal used
two protected fields. Mismatched values kept confirmation disabled. Matching
values enabled it. Cancel restored focus to the exact row button without
applying a manager password. The invitation dialog identified both visible
friends by name and returned focus to the originating lobby button. No
invitation was sent. Axe passed in the browser, lobby, and both dialogs.

The setup password was tested for setting, clearing, same-field refresh and
fresh navigation. The protected value traveled in the POST body and was
absent from the URL, response markup and action feedback. A fresh document
read only the native set state.

Started the private league with one AI opponent. Confirmed all 14 picks
without a page reload and matched them to the final roster. The ordinary
tactics controls, Quick Pick and Instant Result worked in the hosted game.
The fixture finished 4–2 for the test club and the final Best XI and awards
passed axe.

Quick Join's native explanation was available through Alt+I on the Draft
home. The live browser regression checked ten current rows and selected a
different server by keyboard. The first driver run targeted an already
selected radio, which generated no command. The corrected run used an
unselected row and confirmed the native Join button. The regular main-menu
smoke test passed after the hosted game,
including the load dialog, preferences, shortcuts and three clean axe
checks. The final source built in Release with no warnings. All 1,658 core
tests and 99 Companion unit tests passed.

## Shuffle Draft league and re-draft — F233, 2026-12-08

Used Steam 26797085 and the Portuguese Companion. Opened the AI manager
popup four times. The native count recovered automatically, and selecting
one AI updated the lobby to two of two ready. Before the fix, the detached
dropdown stayed disabled after the game had enabled it.

Created an offline women's league with two fixtures, 14 picks per club and
one re-draft. Captured a round change stuck on the animated pitch while a
fresh native read already offered the next pool. After the fix, completed
rounds 3–14 through the Companion without refreshing. The 14-player summary
matched the confirmed choices.

Set both tactical formations and used Quick Pick and Instant Result. After
the 1–2 first fixture, opened the re-draft. Reset the return and removal
counts to zero, checked the disabled confirmation, and marked Tara Bourne for
return and Ana Tejada for removal through their named actions. The real
lists showed both names before confirming. Selected Jordyn Bugg and picked
Tara Bourne again from the available pool. Verified 14 roster rows, including
all 12 unmarked players, and confirmed the removed player was absent. The
second fixture ended 4–1 and the final screen showed Best XI and player
awards. Exited through the native completion dialog. Axe found no violations
on the first draft summary, the re-draft selections or the final screen.

Loaded the existing Barcelona QA copy via the normal load dialog. The Portal,
32-row senior squad and Tactics passed axe. FM Menu cancellation restored
focus to the exact dropdown. The date remained 13 July 2026 and the career
was closed without saving. Both original career files retained their exact
hashes. The regular main-menu smoke test passed the load dialog, preferences,
native shortcuts and three more axe checks. Release compilation, 1,658 core
tests and 97 Companion unit tests passed.

The men's group-and-knockout setup used eight clubs and one meeting per pair.
The live `live-shuffle-draft-readiness.cjs` lobby and round cases passed. The
eight-club lobby recognized seven AI managers and all 14 picks matched the
club's roster. The match centre paired each group name with its own table and
four rows. Axe passed on the named standings. Played all three group-stage
fixtures through Instant Result. The test club exited in the group stage, and
the game offered the semifinal lineups and spectator controls. Opened the
actual lineups, kicked off the matches and observed the live clock, score and
two-team statistics. Used Finalizar Encontro to complete the remaining legs,
including both legs of the final. The final Best XI and awards passed axe.
The completion dialog's Back command restored focus to the exact button.
Saved the completed competition in an isolated workspace folder through the
native Save As browser. Browsed to that file in Load Game and confirmed the
restored summary, comparing the formation and award entries to the original.
The two career saves and the isolated Draft save retained their exact hashes.

## Shuffle Draft — F232, 2026-12-08

Used the actual Portuguese Draft on Steam 26797085. Opened it from the main
menu and created an offline men's knockout with the existing manager profile,
one CPU opponent and a temporary club. Captured the settings, preset and custom
pool cards. The club creation screen originally failed to render while reading
a native button asset. The fixed screen accepted the required fields and opened
the colour palette through its own button.

The native draft started with 20 candidates. Confirmed each of 14 picks and
compared the final 14-row summary to the confirmed players. The list and tile
views exposed the same candidate and commands. Favourite add/remove followed
the native button switch. Opened the player report and game status and returned
to the same round. Cancelled and reopened a player's confirmation with exact
button focus. The last eight confirmations and round transitions completed
without a page refresh. The earlier confirmation race required a refresh and
is retained in the local evidence.

The tournament used the shared tactical wizard, pitch and squad table. Selected
a playing style and both formations, ran Quick Pick and confirmed the side.
The game accepted the team talk and reached live play. Pause and resume kept
the score and clock stable while paused. Both interval statistics tabs exposed
the two clubs and their figures. Close restored the exact statistics button.
The first leg finished 3–1. The native full-time report populated formations
and charts after the first render. Match speeds were restored and checked at
their original values before the end. The second leg's native Instant Result
produced 1–5, and the tournament summary showed the 4–6 aggregate, team of the
tournament and individual prizes. The squad-view change and the native return
to the main menu worked.

The online browser opened with the native Shuffle Draft filter. Its real Search
returned 15 servers and Close went back to the main menu. This exercised server
discovery. Joining and playing with human opponents remain unqualified.

On re-entry, the setup status occupied the wait for the game's format labels.
The format radios then loaded by themselves. The first re-draft pair became
available for one re-draft and the second pair stayed disabled. The edit was
cancelled. Checked all ten presets, the custom-pool nationality popup and exact
Escape focus, the two required club fields, and the home-shirt style 1→2→1.
Changing blue from 160 to 128 updated the picker and the exact shirt swatch.
Restoring 160 returned the native hex to `#0000A0FF`. The hue slider reads its
own 240-degree value. Opening the palette afresh and closing it restores the
same swatch's focus. The lobby's AI removal and replacement changed the native
ready count. Its logo returned from Game Status to the lobby.

`node tests/companion/live-shuffle-draft-round.cjs` passed against a fresh
offline first round. It covers the player portrait, favourite toggle and two
consecutive pick cancellations with exact focus. Changed the live sort from
position to draft rating and restored it. The local Quick Start took the reused
profile and club creator into a ready lobby with three AI opponents. The final
normal Companion displays this lobby. Release compilation, 1,658 core tests,
97 Companion unit tests and the existing live main-menu smoke test passed.

## Published 0.4.0 package and upgrade — F231, 2026-12-08

Local and trusted main checks pass 1,658 core, 64 installer, 97 Companion and
eight distribution tests, with browser and axe checks for all twenty guide
editions. The exact original hosted package passes the production verifier
and the native API guard against the installed Steam 26797085 files. All
eight public downloads match the hosted assets.

Installer 1.0.4 discovers stable 0.4.0 through its public catalog, verifies
the manifest, downloads the expected ZIP and retrieves the matching guide.
Offline and online official 0.3.0-to-0.4.0 upgrades exercise the normal
installer transaction in separate isolated Steam fixtures. Each verifies
259 receipt files, the Steam proxy and representative save, settings and
bookmark files. The actual game and Companion stayed closed. The 35 files
in the existing local Debug deployment still match its receipt.

## Focus after native actions — F230, 2026-12-07

Reproduced on the owned Barcelona QA career. Mark all as read left 0 unread
items and sent focus to Message actions. Sugerir Promessas removed its button
and sent focus to Tempo de Jogo. Sugerir Termos removed its button and sent
focus to Comissão de agente in this draft. The original report saw the
salary field. The same fallback chose whichever unrelated field was available.

On the corrected client, clicking Mark all as read leaves focus on that
button with its unavailable state. Neutral and hard body refreshes retain it.
Enter sends no command, and Tab continues in order. Shift+Tab during a held
real body response leaves focus on Search messages. Clicking the promises
button and pressing Enter on the terms button each focus the new native
reply from Oskar Gaarde directly, without a focus event on any combobox.
The draft was cancelled before finalizing an agreement.

In the 50-row player database, a real reply for page 2 was held while Tab
moved the focus. The original client jumped back to the pager. The corrected
client kept the chosen focus and displayed the new rows. The ordinary
return to page 1 restored the original rows and focused the enabled Next page.
Staff duties retain the assignee and group action handoffs, including
Undo, Redo and Reset. The Inbox search regression covers the exact opener,
caret, result row, and cancellation of a late focus handoff.
The Actions submenu returned to its exact parent and opener. A real Quick
Chat reply focused the new dialogue, and closing returned to Actions.

Release compilation, 1,658 core tests, 97 Companion tests and eleven axe
audits pass. Local evidence is in `artifacts/action-focus` and the existing
message-search report. The normal Companion opened on the live Inbox.
Windows Computer Use reported `failed to activate captured window` after
one retry, so the NVDA speech check was not completed.

## Conversation reading order — F229, 2026-12-07

Compared the FM26 SpeakTo renderer and tunnel interview order with live FM27
staff advice, board vision negotiation, squad introduction and two agent Quick
Chats. Staff advice keeps its adviser caption with the advice. The board and
the introduction keep the name attached to the speaker's dialogue.

Quick Chats for contract renewal and market interest previously walked four
and three answers respectively before the NPC's question. In both, the same
conversation text and controls now put the attributed dialogue before the
answer choices, with sidebar participant details before the report cards.
Alt+I reads the native question and Tab reaches the first answer. Close returns
keyboard focus to the exact Actions opener. One market-interest answer submitted
from the keyboard produced the agent's native reply and focused it. Both axe
audits pass, as do Release compilation, 1,658 core tests and 92 Companion tests.

The senior-squad Hold Team Meeting command stayed natively disabled. The
shared roster branch and manual NVDA were outside the live verification.

## Published 0.3.0 package and upgrade — F228, 2026-12-06

The trusted main build passes 1,658 core, 64 installer, 92 Companion and eight
distribution tests, plus browser and axe checks for all twenty guide editions.
The exact published package passes source, checksum, production and native
Steam preflight checks. All eight public assets match the corresponding
build assets.

Installer 1.0.4 discovers 0.3.0 through its real GitHub catalog service,
verifies the manifest and downloads the ZIP with its expected SHA-256. The
official 0.2.0-to-0.3.0 upgrade writes and verifies a 259-file receipt in a
temporary Steam fixture. It preserves representative save, settings and
bookmark files. The test exercises the real install transaction with the
installer's process-check test seam limited to that isolated destination.
The running game and Companion were preserved. The manual NVDA, full-career,
cold production startup and other-store limits remain explicit.

## Match preparation message — F227, 2026-12-06

The native Sabadell preparation message (2384) shows seven days and 21 slots.
The Companion table matches all native session names, including rest and the
Tenerife match, and identifies the current day. Opponent form exposes the
bound win abbreviation after its native caption. The message text and six
existing buttons compare equal, with the related cards in visual order.
Keyboard navigation opens the opponent report, Training, Set Pieces, Sabadell
and Spain and returns to the exact origin in the same message. Spain's context
menu also closes to its exact origin. One axe audit, Release compilation,
1,658 core tests and 92 Companion tests pass. No schedule, tactic, set-piece
routine, save or calendar progression was submitted. Manual NVDA was outside
this check.

## Message attachments reading order — F226, 2026-12-06

On the actual Testes Físicos message (2312), the native grid puts Informação
relacionada above Tácticas and Antevisão do próximo jogo. The Companion now
follows that order. Comparing the message before and after reopening shows
equal content and commands apart from the heading and regenerated HTML IDs.
Both buttons remain enabled and Tab and Shift+Tab move between them. Close
stays directly below the subject. One axe audit, Release compilation and
1,658 core tests pass. The existing message remains open. Manual NVDA was
outside this check.

## News highlight descriptions — F225, 2026-12-06

On Barcelona's native news page, the score and fee previously led the Alt+I
descriptions for two square highlights. Repeated keyboard requests now read
the articles first and preserve each score or fee and its footer. The hero
article and two compact headline rows compare equal to their earlier labels
and descriptions. All five maintain DOM and focus through `/describe` and
`/speak`. Release compilation, 1,658 core tests and 92 Companion tests pass.
The check records speech requests rather than NVDA audio.

## Quiet context menu confirmation — F224, 2026-12-06

On Chapela's native overview, Actions previously generated both opening
messages in the speech journal. After the fix, Actions, Shift+F10 on Tenerife
and reopening Actions reach a focused, populated menu with no speech request
or journal entry. Escape returns to the exact trigger. A controlled failure
still reaches the speech pipeline. Release compilation, 1,658 core tests and
92 Companion tests pass. The check observes Prism and focus rather than NVDA
audio output.

## Rapid submenu return — F223, 2026-12-06

On the real Chapela contract, seven Left events before the first response
previously sent seven requests to the same Back handle. Focus events showed
the document as the interim target and the title was rewritten. On the fixed
runtime, a seven-event burst from `Actions > Transfer > Trial` sends two
requests from their respective levels. From `Actions > Transfer`, it sends
one. The root sends none. Each transition focuses the exact parent option
directly, with a stable title and no document focus event. Pointer Back,
Escape and exact origin focus pass. One axe audit, Release compilation,
1,658 core tests and 91 Companion tests pass. NVDA speech was not recorded.

## Person profile menus — F222, 2026-12-06

Compared the full native contract menu trees behind both Actions buttons for
Iván Chapela, Pedri and Toni Tapalović. The remaining summary button opens the
same menu in each contract. Chapela's existing name entry still opens his
native profile and Back returns to the original contract. Contract figures and
inline agent and offer commands were observed in place.

Checked all enabled root folders and a nested folder where available on both
player contracts, Pedri's overview, and the staff overview and contract.
Click, Enter, Right, Left, Back and Escape check folder names and exact focus
return. The external Transfer category's four native submenus keep their
options and return to the same selection. Also checked the Reports, Career,
Personal Details and staff Contract category lists. Four axe audits, Release
compilation, 1,658 core tests and 89 Companion tests pass. Business commands
were inspected without submission. Manual NVDA and other languages were
outside this run. The ignored local evidence is in `artifacts/report-actions-parity`.

## Shared report Actions placement — F221, 2026-12-06

Checked the real Chapela contract, Toni Tapalović staff overview and staff
contract. Outside the five repositioned or retained native Actions controls,
the content, table data and selectors compare equal with the previous
snapshots. All five menus open by keyboard and return to their own control on
Escape. The player contract's ordinary readouts and transfer tile description
match its native screenshot, including the displayed scouting limit for bonuses.
Three axe audits and the 1,658 core tests pass. No business action or manual
NVDA check was performed.

## Player report Actions placement — F220, 2026-12-06

On Iván Chapela's Steam overview, Actions follows the summary table in the
actual Companion DOM. All 14 data rows, eight other tables and 11 selectors
compare equal with the prior snapshot. The same button opens the original
menu and Transfer submenu by keyboard. Escape closes them and restores its
exact focus. The overview passes an axe audit, Release compilation and 1,658
core tests. No native business action or manual NVDA check was performed.

## Player report position selection — F219, 2026-12-06

Audited Iván Chapela's real Portuguese Steam report against the native screen
and bindings. The Companion's nine existing tables compare equal before and
after; 36 outfield and set-piece attributes match their native names and exact
values or scouting ranges. All 14 bound position labels and familiarity scores
match. Keyboard selection from right attacking midfield to striker and back
updates the native selection. The Compare checkbox and all five top category
menus pass their return checks. The player name is a navigable heading and the
Companion passes a WCAG-tagged axe audit in the restored overview.

Career data, Contract and Personal Details > Overview open their separate
native pages and return to the same player report.
The Transfer dropdown and the Actions menu expose overlapping action captions;
Actions and its Transfer submenu open and dismiss with exact origin focus.
No transfer, agent, scouting or roster command was submitted. Release compiles;
1,658 core and 89 Companion tests pass. Raw evidence is in the ignored
`artifacts/player-profile-live` directory. Manual NVDA and other profile variants
were outside this live check.

## Inbox reading-pane delivery — F218, 2026-12-06

On the existing Steam inbox, the old runtime accepted a first press on
NewsItem 2382 and selected it in the game, then returned the Companion to the
list. The game log recorded an unavailable reading pane during body delivery.
Rapid presses on two rows sent two native requests and produced one false
failure. The updated runtime opened all 23 realised Portuguese messages with
one Enter each and returned focus to the exact row. Eight additional attempts
covered refreshing the list and reopening the selected row. Three overlapping
press checks each dispatched once. The browser reported no script or transport
failures for this cohort. Median native response was 287 ms for idle presses;
the complete reading view can take longer when a message embeds a game table.

The forwarded match report opens its native player profile, and Back restores
the same message and exact inner link. A native search for `Testes Físicos`
opens its result, and Escape restores both the query and the origin row. Clear
and Close return to the actual search opener. The empty Unread filter returns
to All. Inbox, report and search-result views pass three WCAG-tagged axe audits.

Two additional messages in each of English, Arabic and Portuguese open on the
first press, match their native record IDs and return focus to their rows.
The message view passes an axe audit in each language. Portuguese is restored
before returning the inbox to the maintainer.

Release compiles and the 1,658 core and 89 Companion unit tests pass. Raw
before/after evidence is in the ignored `artifacts/inbox-live-recovery`
directory. No simulation, save or message business action was submitted.

## Continue in the Messages state — F217, 2026-12-06

In the Portuguese career, `continue-button` had the native `Messages` state,
displayed `Mensagens` and owned one `ContinueGameEventContext`. The same
control ID now reads `Continuar, Mensagens` in the normal Companion. The
read-only Continue shortcut path returns that label with the same date and
time. The game still displays `Mensagens` and retains its command. No Continue
press or simulation was submitted. Manual NVDA and other languages were
outside this live check.

## Competition fixture list — F216, 2026-12-06

Compared the live Portuguese `Jogos` page with its prior flat output and FM26's
fixture table. On Steam build 26797085, the men's friendly results retained the
same teams, scores and incident names/minutes across the sampled native window.
The table exposes column and row headers, two independent incident lists,
grouped goal minutes, penalties, dismissals and the television indicator.
Keyboard opens the native France, En Avant Guingamp and player report pages and
restores the exact originating control on Back. The two first-row flags opened
the same nation before consolidation. Afterward the remaining flag opens that
page and the away team's country remains readable.

Keyboard paging and its inverse, the Basic/Detailed round trip, and the
Upcoming/Results round trip preserve their native state. After paging, the
current screen rejects the retired first-row nation control. The upcoming table
shows the match times and names the attendance checkbox. The three native
dropdown choices open and cancel with exact focus return. No match choice was
submitted. The three views pass WCAG-tagged axe audits and the core and
Companion unit suites pass 1,658 and 89 cases. Release compiles against the
installed Steam references. Manual NVDA and other competitions were outside
this run. Raw evidence is in the ignored `artifacts/fixtures-screen` directory.

## Inbox, transfer actions and match feedback — F215, 2026-12-06

On Steam build 26797085 (27.1.1.2511875), the prior code reproduced first-press
failures in English. The game selected the correct record in a newly visible
`UISection` while the outgoing hidden page's empty title still came first in
the tree. On the corrected runtime, nine first-press opens across English,
Arabic and Portuguese match native NewsItem IDs and titles. Escape restores
the exact inbox row and the three language audits are clean.

Pedri's original Transfer dropdown had one report and three duplicate actions.
The replacement button opens the native Transfer Status report and history
returns to the same control. Actions > Transfer still opens the same native
agent conversation, intermediary confirmation and TransferRoom offer form.
Each close returns to Actions. No conversation answer, hire or offer was
submitted. The Transfer Status report passes its axe audit.

The actual Tenerife–Barcelona friendly was played briefly on an isolated QA
copy. All eleven squad cards expose percentages. The two sampled expanded
player menus match native condition for Szczęsny and Javi Castro, retain their
native conditions and commands and return focus on Escape. Play and Pause
use the same control ID directly below the clock with the live commentary
above it. The clock advanced and text arrived in the commentary live region.
Opening and closing Stats preserves the header. All eleven fitness cells in
in-match Tactics match their respective native bindings. The other table
cells and control IDs compare equal, and Cancel returns with the match still
paused. Three match-related WCAG-tagged axe audits pass.

Release compilation against the installed Steam references passes. The core,
Companion and installer suites pass 1,658, 89 and 64 cases respectively.
No manual NVDA, injury fixture, other store or full-career run was performed.
Raw evidence is in the ignored `artifacts/player-fixes` directory.

## Published 0.2.0 exact-package verification — F214, 2026-11-20

Trusted main build44666154043 succeeds at596ee67006dbd95b966dd9085d76ae76a7a7963b
with private pin03eba84. Download/verify its original eight assets, including
source provenance, all package hashes, clean Release/tools=false policy and the
byte-identical previously published installer1.0.4. Owned source Debug removal
and the normal installer transaction install the exact hosted package; all259
receipt files match. Cold Steam game15220 runs Plugin322d720f/version0.2.0/tools=false.

The production-document startup driver passes native MainMenu, What's New,
Preferences and load-dialog cancellation/exact focus with4clean WCAG audits.
The Quick Start driver repeats20club choices, actual selection/inverse and a
different-column choice, unemployment inverse, country popup/cancel/focus,
all3tabs and unchanged Preferences with4more clean audits. Both have zero
client/transport failures; developer routes return404. Native Back restores
MainMenu and the sole visible Companion34728/watch15220 is reopened. No save is
loaded or created; the existing Barcelona save remains byte-identical, with its
hash retained in the ignored qualification evidence.

Normal required-reviewer approval promotes the exact selection in44667582535.
All eight unauthenticated public downloads equal the original selected bytes and
pass verify-distribution. Prior0.1.0/0.1.1 IDs/digests remain unchanged. The actual
installer's unchanged online service selects0.2.0, validates260manifest files,
accepts minimum engine1.0.4, finds no newer engine and fetches the unchanged
complete20-language canonical guide. No new clean-machine, Xbox/Epic, full-career
or manual NVDA claim. Detailed ignored evidence is artifacts/release-0.2.0 and
the consolidated current-verification record.

## 0.2.0 local release preparation — F214, 2026-11-20

Full1658C# cases,64installer cases,89Companion JS cases and eight distribution/
documentation contracts pass. The existing loader/deployment/production/profile,
player-package, retention and cleanup fixtures pass. All20manual browser editions
pass keyboard/link/reflow/contrast/print/no-JS/axe checks. The normal Release build
now accepts the actual Steam26620374 inputs against the refreshed private pin
03eba84ebe1db8fe2a1d2f7358ae77b6a3e479f6. Central version is0.2.0, shipped tools
remain disabled, and installer1.0.4 is unchanged. Exact hosted package, native
production runtime and public installer discovery are qualified separately and
recorded when completed; existing Xbox/Epic/manual-NVDA limits remain.

## Pre-career club profile structure — F213, 2026-11-19

On the user's current Barcelona GameCreationLoadingScreen, the original-document
driver live-career-start-structure.cjs compares every native text fragment/order
(allowing label/value punctuation) and all control IDs/names/actions/availability
to the pre-edit capture. All remain equal. Six semantic lists contain3kits,
6board goals,6supporter goals,6facts,3cup entries and2rivals. Five native section
headings contain no buttons; competition/rival descriptions stay with their own
item, and the inline Spain culture reference remains natively readonly.

Real keyboard tab roundtrips through Notícias de Última Hora and Melhor11 restore
the complete profile and exact tab focus. Three WCAG-tagged axe audits pass with
zero client/transport failures. The development /read endpoint retains native
goals, facts and rival details.78profile/inline-spacing cases plus Debug/Release
compilation pass; full suites and manual NVDA are not rerun. An initial driver
incorrectly tried DOM focus on a static heading; the final check uses the actual
native tab focus contract, without changing heading behavior. No Iniciar Carreira
activation, game restart or player-setting change. Raw ignored evidence is in
artifacts/career-start-structure; final runtime/handoff is in session progress.

## Biography additional-club button — F212, 2026-11-19

The user requests only the Plus icon button correction and no complete test rerun.
Actual ManagerPersonaDetailsScreenContainer/FavouriteClubStep has the button in
add-favourite-club beside SIText "Seleccionar clube adicional". The scoped adapter
uses that live caption ahead of the generic icon fallback, retaining the native
command and all other page content. Initial DOM element/text/control comparison
proves only the button label changes. The user's follow-up omits the repeated
sibling caption through a scoped profile rule, retaining its text in the button.
Real keyboard activation adds the second empty
favourite-club row; its native Delete removes it and preserves the original club.
No Next or other profile setting is activated. Debug compilation and this focused
live check pass with zero client/request failures; full suites/axe/NVDA are not
rerun. Ignored evidence: artifacts/biography-plus/verified.json and before/after
documents. Same game28440, visible Companion8172/watch28440; the final profile
reload and exact module are recorded in session progress.

## Native setup summary and league editor — F211, 2026-11-19

The current Steam27.1 Configuração do Jogo capture has Barcelona men,13July2026,
40190players, Medium database and ESP/FRA/ENG/ITA league rows. Preserve this
unsaved configuration. One required restart replaces the nonreloadable Release
runtime with explicit Debug/tools=true through owned receipt removal/install;
the restored summary equals the complete original native text before UI edits.
Subsequent Plugin/profile edits reload on the same game28440, final module
5896f5ae-c1a0-4e50-8010-f6715ce12464. No repeated game restart or Release install.

live-game-summary-native.cjs verifies native five-column tables/four full rows,
all13league selectors plus database, all4remove buttons/native disabled state,
and division counts. Every one of14selected options equals the pre-edit native
capture, with exact cancellation focus. France men's Jogável → Apenas Ver
updates the editor and actual summary; the inverse restores the entire summary.
Date cancellation preserves its value/focus. Transfer/progression cards are
compared against the complete captured text/controls/settings and cancelled.
Six WCAG-tagged axe audits pass with zero client/transport errors, recorded in
artifacts/current-screen-refinement/live-summary.json. No Next/career creation,
save write or manual NVDA qualification; untested variants remain documented.

1658C# cases (including69profile cases),89JS cases and direct Release solution
compilation against actual local game references pass. The packaging build
wrapper still refuses the historical private reference pin, as in the preceding
source-only adaptation; no private reference refresh/publication is authorized
or attempted. Initial driver failures counted13table selectors as12 and compared
an unserialized undefined property to JSON; corrected tests retain those failed
observations and do not attribute them to physical user input.

## Quick Start native refinement — F210, 2026-11-19

Actual Steam27.1 GameCreationQuickStart: the scoped image hide removes
LeagueBackground. Removing the old English checkbox rename first exposed an
incorrect enclosing-title fallback. Debug native hierarchy and a read-only
constant-binding check confirm the own SIText Sem emprego while Toggle.label
is empty. The corrected caption appears once. Native grid inspection also
identifies club cards as list selections rather than ordinary SIButton commands.
Debug191e047c independently confirms canonical grid index0→1→0 when choosing
Arsenal/Aston Villa/Arsenal. No native value is written by the probes.

The production-document driver live-quick-start-native.cjs covers20club choices,
native selection/inverse, Sem emprego toggle/inverse, country dropdown open/
cancel/exact focus, all3tabs and Preferences cancellation. The4Preferences
checkbox labels/values/availability remain equal to their pre-fix capture.
Four WCAG-tagged axe audits pass in that Debug cohort. Release build and
1658C# cases (including69profile cases) plus89JS cases pass. Final cold production
8e7941fe/game34572 repeats the same driver, including a different-column Man City
selection/inverse, with4more clean audits and no client/transport errors. Debug
routes return404; the259-file receipt passes and no developer compiler remains.
Before/after comparison preserves all17original controls/values/headings/content,
with the intended caption/image changes and20restored club buttons. Normal visible
Companion21560/watch34572 is restored on Quick Start with the original selection.
No Next, career creation, save write or manual NVDA claim.

## Unreleased Steam 27.1 compatibility — F209, 2026-11-19

Actual Steam26620374/game27.1.0.2505117 uses179fresh local interop assemblies,
Unity6000.3.18f1 and metadata39. Published0.1.1 reproduces36type rejections;
unchanged production UI source compiles against the update. The revised required
API capture retains458types/5179members.21managed-API cases cover unused member/
overload removal, required signature refusal, generic member/field references,
literal reflection, Harmony attribute-only targets, interfaces/enums and the
existing malformed/layout/version cases.1658totalC#,64installer and89JS tests
pass without skips; loader/deployment/player/production/retention/cleanup fixtures
pass. The JSON contract and managed validation remain backward compatible.

Final local Release is installed through the real receipt/transaction service:
259exact files, preflight accepted, version0.1.1/tools=false. Cold game20904/
Plugin95882f24-6c4e-44f5-af55-a09f43bb48ae passes native MainMenu, What's New,
Preferences and load-dialog actions, exact focus and4clean axe audits. An earlier
cold start also qualifies the native automatic update-notice acknowledgement;
the startup driver now handles that first foreground explicitly.

The dedicated FC Porto men's6July09:00 QA career loads normally.32Squad rows,
three checkbox selections/native Actions readiness/inverse, database50-row page
selection/replacement, all10000/clear, and Tactics33rows/four phase views pass
through the production document and actual native commands, adding3clean audits.
No client/transport failures occur. A capitalization assumption in the old driver
and its expectation of a save prompt on a clean career are corrected against
actual native behavior, with failed observations retained. Native return lands
on MainMenu; the named QA save is byte-identical, with no simulation progression.
Normal sole Companion4152/watch20904 is restored. See session progress for the
automatic compound-command refusal and successful separate normal launch.

This is source-only/local qualification. Public0.1.1 downloads and private compiler
references are unchanged; Xbox/Epic, arbitrary future engine/API changes, a full
career and manual NVDA are not newly qualified. Detailed evidence is retained in
ignored artifacts/update-compatibility and consolidated current-verification.json.

## Published 0.1.1 / installer1.0.4 final verification

Selected hosted43772243508/source22dfbddd6f1c54433c8e513a709fae2c33c8fbf1 passes
1,649 C# cases,64 installer,89 JS,eight distribution/manual cases and all20 full
guide browser editions. The added version test compares Host/health's generated
constant with the compiled assembly's independent informational metadata.
All eight public assets from approved publication43773043909 match the selected
hosted files; v0.1.0 assets/tag remain unchanged. Exact engine1.0.4 embeds the
canonical complete959866-byte manual and receipt-installs259 verified files.

Final Steam cold startup/native MainMenu/What's New/Preferences/load-dialog
cancellation and exact origin focus pass with four clean axe audits. Actual
men's QA Squad rapid checkbox/body concurrency, database50-row page selection,
page replacement, global10000/clear and Tactics pass; two more axe audits are
clean and no client/transport failures occur. Version0.1.1/tools=false/
Plugin5e0a19d8-380c-4e44-afdb-8424c1b4d3ea is retained at MainMenu with the normal
sole Companion. The QA save remains byte-identical. The final hosted contract
passes both real reference sets; final Xbox source compiles with the existing
BallThird warning, but no fresh live Xbox launch is claimed. Actual public
1.0.3 Core discovers1.0.4/mod0.1.1;1.0.4 finds no newer engine. Both retrieve the
same full canonical manual. No new helper GUI-update or manual NVDA claim.

## 0.1.1 / installer1.0.4 cross-store release preparation

The old installed contract reproduces the supplied Xbox0.9.2435.0 error exactly
using the preserved real reference archive at private0b7686c. The revised actual-
member Application contract passes both real Xbox/Steam inputs. Production
source compiles against each with zero errors/warnings.1,648 C# cases,64 installer
cases,89 JavaScript cases, eight distribution/manual cases and all20 full-guide
browser/axe editions pass. New cases retain actual used-signature refusal and
verify one canonical ZIP's per-store proxy, exact ownership, bidirectional owned
migration, rollback and minimum-engine/policy refusal. Existing shared/modified
file and conflicting-proxy guards remain covered by the common transaction tests.

The manual's same correction paragraph is translated in all20 editions, preserving
14 sections/257 units/eight reference targets. Private compiler ZIP/pin is updated
explicitly to88df2f483130877ca7efc0d8c5e2c5edee945aad, identity1650B2B6....
Hosted artifact/Steam installation/publication checks follow on the exact built
source. Xbox is not installed here: no fresh Xbox live-launch claim. The earlier
measured table trial below remains scoped evidence, not a universal speed claim.

## Local FM26 0.2.17 table trial

Final Release9573a8ad-92b7-42df-89ff-86877126c1b2, developerTools=false, passes the
new men's FC Porto checkpoint comparison and scoped native-command regression.
Seven completed response samples per screen compare with cold-restored original
12107ea9: Squad1018.572→925.239ms, Tactics1052.373→895.849ms and name-sorted
Player Database1684.644→1481.451ms (medians). Headers, counts, order and row text
are identical in all three final comparisons. These are repeated body loads,
with observed frame variance, not startup/save-load/full-career measurements.

Rapid checkbox selection with a concurrent body read, selection inverse,
page-only50/replacement, existing all10,000/clear0, actual player-profile/Back,
exact focus, four pitch modes, native role-menu open/cancel, three clean axe
audits and production developer-route404 refusal pass. A delayed actual old
body cannot undo a confirmed checkbox; a controlled503 releases the guard,
restores the native value and is not replayed. Independent explicit-Debug native
probes corroborate actual record identities/Many mode/selected counts. The first
rapid test's refused row was corrected through the shared reader gate before
final production qualification.1,644 C# and89 JS cases pass; Release build has
zero warnings/errors. Scope, sample values, diagnostic mismatches and Steam/tool
observations are consolidated in session progress and ignored current verification.
No manual NVDA, match or all-table-variant qualification is claimed. Original
installed files/receipt are restored, and no source commit/release is made.
Ownership-aware cleanup/retention fixtures pass. The existing cleanup routines
remove30 generated outputs/about4.75GiB; automatic review blocks the broader
custom deletion, so two private reference copies/about266MiB remain preserved.

## Complete manual translations and installer 1.0.3

The maintainer corrected the earlier partial-language scope: all twenty editions
must contain the same full manual. Each now has14 sections and257 source content
units, including every heading, paragraph, list item, table cell and reference.
The existing complete Portuguese texts were retained; seventeen shorter editions
were expanded with translation assistance, protected names/keys/paths and targeted
terminology/markup corrections. Native-speaker certification is not claimed.

The canonical source and all translated texts have pinned revision hashes. The
generator refuses stale source revisions, missing content, altered links and
changed shortcut identities. Eight distribution/guide cases cover the complete
catalog and deliberate omission/stale-source failures. All20 browser editions
pass keyboard, reflow, theme/print, no-JS and axe checks;59 installer cases pass.
Installer1.0.3 bundles the complete offline HTML; no game/mod code changes.
Hosted43753402566 and documentation43753402513 succeed at fda06fb4. The exact
complete HTML bytes are found in the original hosted installer bundle and its
compiled resource matches the source hash. All eight public assets were fetched
without authentication and fully verified against original mod and independent
engine provenance. Exact original1.0.1 Core discovers public1.0.3 and retrieves
the new canonical manual; current1.0.3 reports no newer engine and retrieves the
same manual. No new game action, mod installation or original-user GUI update.

## Installer 1.0.2 and beginner manual

The local production installer builds successfully and 59 installer cases pass.
New cases cover old/new engine metadata, actual newer/current version selection,
official executable URL/size/hash mismatch refusal and readable release notes.
Five distribution contracts pass. The existing full public 0.1.0 bundle still
passes verification with its original mod source/run identity.

Windows UI Automation on the local 1.0.2 app identifies the actual installed
Steam 0.1.0 receipt, exactly one Repair button, the engine version in the title,
and release text without Markdown. Its screenshot unexpectedly showed another
window and is excluded from visual evidence. A later Computer Use call reported
an Escape interruption; app input stopped. This is a tool observation, not an
assertion about physical user input. No mod repair, uninstall, game action or
manual NVDA test was performed in this installer-only session.

The guide keeps twenty core language editions, with expanded beginner chapters
in English and both Portuguese variants. Publisher links document FM27 features
without expanding mod coverage claims. The browser checks cover all editions,
headings/tables/unique anchors, keyboard skip and contents focus, HTTPS links,
320px reflow, dark/high-contrast/print states, no-JavaScript reading and axe.
The new narrow-layout case found and fixed overflow of the Dutch title.
Publication, public downloads and end-to-end updater evidence are recorded
in distribution/session progress. Hosted43751083467 succeeds with the full
portable and distribution checks; documentation43751083600 succeeds separately.
The eight public downloads pass checksums/full verification with original mod
identity and independent engine provenance. The exact public1.0.1 Core in an
isolated host discovers/downloads1.0.2 and completes the real helper replacement,
backup, receipt, restart and cleanup. This is not automation of the user's original
GUI; their old EXE remains unchanged. The new public engine finds no newer update,
loads the unchanged0.1.0 manifest and retrieves the exact online manual.

## Steam startup and same-version repair — F206

Actual Steam build26577676, Unity6000.3.18f1, metadata39, pinned BepInEx793:
original Release412b1c64 fails at its logo splash through winhttp.dll, including
a no-CoreCLR/Doorstop-disabled comparison. A fully proxy-free launch reaches
MainMenu; byte-identical supported version.dll then starts the same production
module. Corrected package repair uses the actual InstallationService transaction
engine against the original installed receipt; all259 file hashes/native guard
pass and original diagnostics are restored. Candidatef5e6cb73 cold-starts and
repeats live-steam-startup.cjs: MainMenu, What's New, Preferences and load dialog,
exact focus return, four clean axe audits, complete FM26 labels and production404
developer-route refusal. No career, save, setting commit or manual NVDA test.

1,644 pure cases,48 installer cases,83 JavaScript cases,five distribution
contracts,20 guide locale/browser/axe checks and existing script fixtures pass.
New migration cases cover exact-version repair, rollback restoring old bytes/
receipt, shared/modified/different proxy refusal and two/missing-proxy rejection.
Source staging preserves pinned proxy bytes and refuses coexistence. The first
live driver expected Cancelar rather than the native Close; its failed report is
retained separately. The first candidate archive exposed an outdated verifier
proxy-name allowlist; corrected verification passes all eight candidate assets.
These local source/packaging checks do not establish a hosted/public replacement
or external clean-machine installation. Current publication status is in session
progress; raw evidence is ignored under artifacts/steam-investigation.

## Native setup arrival speech — F205

853533d4/game2676: three actual AddNationsModal reopen/cancel cycles are silent
on entry, retain the native HTML heading and announce the real advanced-setup
title on return. All59 country choices across five filters and original selected
continent/countries are preserved; advanced values remain unchanged. The native
custom-database editor retains Definição Personalizável and ordinary selection
feedback without an internal panel announcement; Cancel preserves every captured
table/form/select value. Both maintained live title tests,1633 existing C# tests
and runtime/source audit pass. DatabaseSelectionCard has before-fix speech
evidence and shared-code coverage, not a new file-picker live replay. No world/
database load, setup commit, manual NVDA or every title variant is claimed.
Session progress distinguishes optional harness state/option-label mismatches.

## Shared confirmation first-entry buttons — F204

25ec1f2a/game2676: actual broken normal-client DOM plus native command/adapter
probe and game screenshot establish the late-callback race. The maintained
live-generic-dialog-readiness.cjs runs six real open/cancel cycles across the
return-to-start and game-quit prompts: zero-button initial bodies automatically
heal to all three native buttons through SSE in0.35–0.74s, without F5/explicit
refresh. Native title focus, Tab/Shift+Tab containment, hidden background,
Escape/Enter/Space cancellation and exact FM Menu origin return pass. Both axe
audits have zero violations; all compared save files remain unchanged. Normal
Companion DOM/UIA show three enabled buttons in the original reopened prompt.
1633 existing C# tests, script syntax and runtime/source audit pass; Release
compiled/package policy passes. No Yes/No/save/exit confirmation, manual NVDA,
every dialog variant or Release cold qualification is claimed. See session
progress for the excluded mcs import failure and exact evidence paths.

## Interval title and match audio investigation — F203

6dba703f/game2676: actual ContinuePanel/HalfTimeTeamReport native inventory,
game screenshot and normal Companion DOM at45:00 confirm the synthetic
Navigation heading is gone while all20 controls and score/report headings remain.
1633 existing C# tests and runtime/source reuse audit pass. All25 WAV files equal
FM26; all23 active sounds decode with a running Web Audio context in the sole
original headless client. Offline air signal is nonzero at actual observed low
ramp positions. The later combined test's stale half-time-screen assertion fails
after observing Your Squad45:08; retain that failure separately from passed audio
checks and earlier actual half-time regression. No audio preferences or native
match commands are changed. No manual NVDA, actual WebView/device audio-output,
every-live-event or full-time-screen qualification. See session progress for
screen-change and screenshot tool observations.

## Native match preferences — F202

f45ba0f4/game2676:20 actual native/DOM snapshots cover all35 logical controls,
official labels, checked/disabled state, selected values and range bounds/steps/
native value text. Six section/subsection headings replace missing legacy-path
matches; five redundant highlight glyph announcements disappear. Fullscreen
selection uses actual native active styling. Graphics list open/cancel, dynamic/
highlight, replay mode/toggles, both speed ranges, adaptive-layout and camera
inverse checks pass; close/reopen matches every original control value.
Paused9:46 is unchanged; no match resume, Instant Result, fullscreen/windowed or
text-scale mutation. Final native preferences card is left open. Native screenshot
and original FM26 profile/renderer/adapter review corroborate the scope.
1633 C# tests and runtime/source reuse audit pass. No manual NVDA or all graphics/
display-mode commit qualification. Ignored match-settings-live-check.json records
the20 groups; session progress records excluded diagnostic compiler/metadata reads.

## Paused native statistics comparison and landmark — F201

1a69e696/game2676: both native Ver estatísticas openers show the original
AFS/FC Porto comparison in MatchStatsCard while paused. Key/advanced/key tabs
retain native team columns. Neutral overlay div removes the extra main landmark,
retaining native heading focus and hidden background. Close/Escape return exact
opener focus; Play remains paused and score/time3:06 unchanged.37 C# match-stats/
profile cases and83 client unit tests pass. Two comparison source files match
FM26 exactly apart from project naming, and runtime/source reuse audit passes.
No manual NVDA or replay of the earlier before-pitch moment. The maintained
customization test's overlay selector is tag-neutral; that card is not newly
live-qualified. Reports: match-pause-landmark-check.json and session progress.

## Pre-match reactions table and selection — F200

22db21c9/game2676: actual ready inline row formerly throws while resolving an
unregistered context key through the unrelated taker-schema reader. Corrected
reference extraction loads all25 rows. Seven snapshots compare actual native
count/name/reaction/checked state and25 unique full player/team identities;
current record matches and another actual player's identity is rejected.
Four native group-selection actions plus Select all/Clear selection update the
table without F5. Empty checkbox selection and delivered speech are retained;
Individual remains selected, native-disabled Plantel is preserved, and no new
talk or pitch entry is submitted. Original FM26 helper source is reviewed.

1633 C# tests, Debug build and runtime/source reuse audit pass. Actual native
screenshot/ancestry and ignored teamtalk-live-check.json corroborate the scoped
results. Initial disabled-button and ignored-script/mcs failures are documented
as tool observations. No new set-piece, half-time/post-match or manual NVDA claim.

## Single pre-match section title — F199

29b88b93/game2676: exactly one Escolher equipa text remains, as the actual content
h2. Focus to that heading, native FM Menu options/open/cancel/origin focus,
unchanged table, substitutes omission and untouched match-entry button pass in
the sole original production client.29 shipped-profile checks and runtime/source
reuse audit pass; normal Companion restored. Native screenshot/ancestry confirm
SIText/MainTabText is readonly chrome. No match entry or manual NVDA evidence.
Ignored prematch-title-check.json and current-verification.json retain receipts.

## Pre-match substitutes and latency — F198

Debug/tools=true1877bcc0/game2676: four pitch modes hide the redundant native
strip/title/count, retain15 reserve table rows and unchanged11-starter/14-reserve
selection. S1/S14 Name menus open/cancel; the actual table PlayerSelectionCard
opens/closes without confirmation. Both keeps two pitches; Panoramic keeps the
original placeholder.29 existing shipped-profile checks and runtime/source reuse
audit pass. No match-entry activation or manual NVDA evidence.

Three sole original-client refreshes deliver in1598/1838/1966ms, then are observed
idle41/40/45ms later; no idle /body request over12s, JS/request/CDP failure or stuck
refresh. Existing logs place most cost in native table harvesting. This is headless
production-client evidence, not direct WebView2 profiling or all-page coverage.
Automatic review rejected a temporary debug-port launch (`blocked by policy`);
no bypass. Normal Companion is restored. Ignored prematch-subs-check.json and
prematch-latency.json contain the reports and scope.

## Pre-match FM menu name — F197

Explicit Debug/tools=true3f792462/game2676:29 shipped-profile tests pass. The
sole original client confirms FM Menu on the actual TeamSelectionTitleBar
dropdown,15 native options open/cancel, exact source focus, unchanged lineup
and a separate untouched Ir para o Jogo button. No JS/request/CDP failures or
manual NVDA; no menu leaf/game entry executed. Native ancestry and saved DOM
identify the actual menu component; runtime/installed FM26 source contracts match.
Evidence: ignored fm-menu-label-check.json. See session progress for excluded
first-panel harness assumption and Release inspection limits.

## ClubSite native captions and news Alt+I — F196

Unchangedb63f6f3a/game2676: native SIText ancestry and a successful game screenshot
corroborate PENÁLTIS over player names in both transfer-history tables (DOM15/16
rows). No sort or transfer command executed. An ignored current-screen original-
client script presses Alt+I twice on the news headline, checks identical525-char
/describe responses, actual /speak success, stable body/focus and the short-row
No additional information path. No JS/request/CDP failures or native game command;
normal Companion is restored. No manual NVDA or all-news-variant qualification.
See club-news-alt-i-check.json and F196 session progress; no implementation change.

## FM26 substitutes-strip follow-up — F195

live-tactics-substitutes.cjs uses the actual current11-starter/14-reserve men's
lineup onb63f6f3a/game2676, without choosing or confirming a player. It verifies
hidden duplicate strip/header/count in all four modes, all15 table slots, native
occupied substitute candidate menus and the real table-to-player-picker/cancel
path. Current selection signatures are compared before/after. The original
production client is the sole client, then the normal Companion is restored.
The earlier F194 empty-lineup/strip cohort is historical, not current behavior.
See session progress and artifacts/tests/web/tactics-substitutes.json for results.
Final3 groups pass onb63f6f3a with no JS/request/CDP failures and unchanged current
lineup/tactic. Normal Companion is restored visibly on original Panoramic. Pure
1633C#/83JS and all deployment/profile/player/retention/cleanup fixtures pass.

## Tactics selection and Both pitches — F194

live-tactics-audit.cjs and live-tactics-extra.cjs pass9+5 production-client/native
groups on0e1287a6/game2676 men's FC Porto, including57 rows over50+7 pages and
three zero-violation axe audits. No JS/request/CDP failures or submitted business
choices. Final heading-order/availability checks pass3 groups on51ff64d7;
live-tactics-final.cjs records the later 4f318bff captioned-artwork follow-up
separately. The final4f318bff report passes all4 focused groups with no JS/request/
CDP failure. Each run closes the owned normal Companion, uses production app.js
as the sole client, then restores the normal window. See the
[tactics audit](FM27_TACTICS_AUDIT.md) for actual actions and unqualified boundaries.
Pure1633C#/83JS, deployment/profile/player/retention/cleanup fixtures and actual
runtime/source-reuse checks pass. No manual NVDA or match-only qualification.

## Global Search close/history regression — F193

live-global-search-close.cjs passes three actual production-client/native groups
on794af61b/game2676 men's FC Porto: four search open/close cycles (Back button,
Escape, Alt+[ and repeat), a Portal-origin close, and real senior-squad page
navigation/Back. Search preserves history index and exact opener focus, returns
empty success and sends no failed-history speech. Timed close replies:917/982/
503/1033ms; no JS/request/CDP failures. Direct reproduction before fix returned
the false timeout after5056ms; fixed direct route returns empty in488ms. The test
uses the sole production client; normal Companion7532 is restored afterward.
No manual NVDA or all-overlay claim. Report: artifacts/tests/web/global-search-close.json.
Pure1633C#/83JS and runtime/source-reuse checks pass; see session progress for
package/fixture status and existing Release cold/conditional-state limits.

## Main overview content regression — F192

On final7eae2261/game2676 men's FC Porto, six actual Companion/native-census
captures pass verify-overview-content.cjs (argument artifacts/overview-audit-final).
Checks cover separate readonly native headers/ordinary commands, all32 senior
rows, retained Dynamics Alt+I, actual fixture opponents in five calendar dates,
named Agenda links or explicit native paging, month dropdown's native name, no
duplicate IDs/interactive headings/technical calendar icon labels and a completed
calendar receipt. This parses actual captured DOM offline, not a second live UI.
Native repeated-entry/command observations are separate in
artifacts/overview-live-verification.json. No new keyboard/manual NVDA evidence.
Pure1633C#/83JS and deployment/package/production/retention/cleanup fixtures pass;
compiled Release215956 passes no-diagnostics inspection but is not cold-qualified.
See session progress for actual omissions, partial capture exclusions and limits.

## Youth Setup actions audit — F191

Unchanged d28a5d60/game2676 men's FC Porto: saved actual Companion report captures
pass assertions for10/14/43/25 rows across overview/Sub-23/Sub-19/B; no unresolved
control labels. Four enabled native advice actions remain ordinary buttons in
their respective cells (Obasi, Valencia, Niang, Granaas). Overview's10 native
advice flags are false/hidden. Actual João Afonso → Plantel menu exposes all7
native entries, including enabled senior FC Porto. Closed without a business
leaf. Evidence: artifacts/youth-actions-verification.json and associated HTML/
native captures. The readonly native probe requires SquadYouthSetupReport.
Team-tab probes cover realized windows only. Promotion/advice effects, new
keyboard-focus/manual NVDA and final origin restoration remain unqualified;
later foreground was Plantel after an acknowledged overview return. No runtime
source change or new build was required. F115 remains deferred.

## Current message prose/link contract — F190

Actual sole-Companion responsibilities DOM on d28a5d60/game2676 passes6automated
capture checks: readonly whole prose/native spacing, no subject-club extra action,
three Important People links/menus/ordinary command IDs and descriptions, preserved
headings, no duplicate IDs and6total buttons. Capture/report:
artifacts/message-text-contract-after.html and message-text-contract-dom.json.
These are DOM checks, not a new link-destination or manual NVDA pass.

Updated live-message-content-groups.cjs requires the responsibilities message7
open. It preserves person-profile checks, adds real18row table/Benfica checks,
asserts readonly prose and restores the original message/filter. Its current run
stopped before commands because the actual initial screen was already a staff
tutorial rather than message7; the later observed screen was Squad. Do not force
navigation during active use or report the older11message cohort as a new pass.
Pure1633C#/83JS plus deployment fixtures and compiled Release checks pass.

Squad Actions is a separate native prerequisite check: with0players selected,
enabledInHierarchy=false and disabled HTML agree. Native checkbox selection
gives1/enabled; inverse restores0/disabled. Evidence:
artifacts/squad-actions-verification.json. No menu business action was applied.

## Current popup transition regression — F189

live-popup-transition-focus.cjs uses the actual production client and native
men's squad tutorial. Attach an existing sole Companion through
FM27_COMPANION_CDP when available, or first close the normal Companion and set
FM27_SOLE_AUXILIARY_CLIENT=1 for a sole headless original-client session. Never
overlap live game documents. It records actual focus calls and /body responses,
asserts popup-only transitions, tests neutral focus and real closure, cancels the
ordinary native holiday dialog and verifies its exact navigator origin, then
reopens the retained tutorial. Steps1–6 are reversible; summary7has no Previous
and is never entered automatically from an earlier checkpoint. An already-open
summary is observed/closed/reopened without activating Finalize.

Initial expanded a4ee driver observed all7steps/10transitions with zero background
body/focus, then stopped on its incorrect Previous assumption at7. Final252d
passes4groups/15bodies for summary/neutral/Close/holiday Cancel/exact return and
reopen. Reports: artifacts/tutorial-all-seven-observed.json and
artifacts/popup-transition-focus/report.json. The normal Companion is reopened
after the sole auxiliary client exits. Pure1633C#/83JS plus deployment fixtures
pass. No manual NVDA or real-WebView keyboard evidence is inferred from Edge.

## Current message grouping regression — F188

Run node tests/companion/live-message-content-groups.cjs against the sole real
Companion with the recorded men's FC Porto squad introduction (NewsItem8) open.
It sends original native commands and reads /rendered and /gui; a separate
offline browser parses captured HTML only, never a second live game UI. Five
groups pass on Debug3e097334/game2676: original leaf text/IDs/actions/menus in
order (when the pre-fix capture is present), actual heading/list boundaries,
all three player profile/Back round trips, all11message open/close/metadata and
restoration of the original Tasks filter/squad introduction. Three introduction
schemas are covered. Evidence: artifacts/message-content-groups/report.json and
per-message DOM/native captures. Pure1633C#/83JS and existing deployment fixtures
pass. This run adds no keyboard, axe or manual NVDA claim; Computer Use refused
key injection and later returned inconsistent capture surfaces. No native Save,
simulation, gameplay response, language change or second live client is used.

## Current message parity regression — F187

Debug ef524091/game2676, men's FC Porto: live-message-fm26-parity.cjs passes
7groups/11real messages/3clean axe audits. Native all-unread/read cycle, body and
next-row/final-filter focus, both close paths, metadata preservation, all filters,
fresh document and empty Portal inbox pass. Original all-read state is restored.
Existing inbox regression adds6checks/3clean axe audits. Pure1633C#/83JS and
packaging/compiled-production checks pass. See [message parity](FM26_MESSAGE_PARITY.md).
No manual NVDA, Save, simulation or gameplay message action is claimed.

## Current presentation regression — F186

The actual men's FC Porto career passes thirteen entity-presentation checks and
six clean Companion axe audits on Debugfb2b5c60/game2676. Native destinations,
exact origin return and neutral-refresh focus are verified; all47clause rows
retain distinct club/player actions. Late-bound report captions, Data Hub and
Finance are checked. Ghana country and men's national-team links deliberately
remain separate. No Save, simulation, business edit or manual NVDA is claimed.
See [the presentation audit](FM27_ENTITY_PRESENTATION_AUDIT.md) for the final
146-destination sweep, methods and explicit conditional-state limits.

The following cohorts retain their original runtime/context boundaries.

## Current male regression — tactical labels, transport and loan state

Additional actual native-screen control, after the user confirmed readiness:
companion remains CLOSED and all actions use the returned native Football Manager
window263014 through sky mouse clicks, never HTTP command dispatch. Actual FC Porto
men/Trofim profile: editor unavailable → Cancel → native menu available → one native
confirmation → Emp badge → reopened editor still unavailable → fresh native menu
checked available → inverse unavailable/confirmation → badge removed/menu tick
unavailable → dismiss menu. F115 reproduces without companion interaction. No
Save/simulation, all55saves unchanged. Mod remains loaded; no mod-disabled causality
claim. Reports: artifacts/male-native-screen-loan-comparison.json and
male-native-screen-save-preservation.json. Screenshot evidence was observed in
the UI tool; the report retains observation IDs, not an exported screenshot set.
The same native-only sequence also FAILS value consistency for Bernardo Lima,
whose editor had not been opened in the recorded tests. That first open occurs
after companion closure, eliminating dependence on Trofim's pre-existing editor.
Native inverse, badge removal and checked unavailable menu are observed for both
players. All55files remain unchanged after both sequences. Current native screen
is Bernardo's profile, with no menu/modal; companion remains closed. Additional
report: artifacts/male-native-screen-fresh-player-loan.json. The mod remains loaded.

All actual game work in this continuation used FC Porto men, July 6, 2026. The
normal native-owned companion PID 20984 remained the sole game document client.

- Final Debug 64feaca1/game 24408: live-male-preview-labels.cjs passes 3 groups /
  7 native/production-DOM observations / 7 single native commands. Both phase
  labels equal their own visible native SIText; IP and OOP change/inverse retain
  value IDs; Cancel preserves the existing active tactic. No Confirm, Save or
  simulation occurs in this suite. This is direct-native/DOM evidence, not keyboard,
  axe or NVDA evidence.
- Preceding 3dab module, unchanged transport implementation: live-transport-probe.cjs
  passes 2,000 fresh mitigated connections, 2,000 fresh unmitigated diagnostic
  connections and 12,000 persistent requests (47 connections, 11,954 reused).
  Zero unexpected JS/request/CDP failures. The last two workloads ran concurrently.
  Only /health is navigated; HEAD obtains authentication and /rendered verifies the
  recorded male club. No second game document or native action is submitted.
- F115 FAILS: one actual external loan command/confirmation for Trofim Melnichenko
  changes the fresh menu to available, while the native editor remains unavailable.
  Actual Save As into FM27Access QA Male Working 20261114 and native Load of that
  unique file retain the disagreement. Its running-state native inverse is checked.
  All 54 preceding saves remain byte/time/length exact; one working file was added.
  The original men's initial checkpoint is preserved. No advice action exists in
  the initial July youth report; do not inherit the older women's advice result.

Final pure suite passes 1,628 cases and deployment/loader/player/retention fixtures;
JavaScript passes 79 cases, no failures/skips. Runtime reuse checks pass 7 exact
FM26 central sources and 4 reviewed adapters. Current evidence:
artifacts/male-preview-labels-regression.json, male-final-pure-tests.log,
male-preview-js-tests.log, male-final-runtime-reuse.log, male-transport-*.json,
male-f115-reproduced.json, male-f115-save-reload.json and
male-loan-working-save-preservation.json. Diagnostic evaluator variable-scope
failures stopped before Save; a single scoped C# block corrected the probe.
The first final-wizard preflight expected no leading label space; it stopped
before style selection, then the corrected native-text preflight succeeded.

The following cohorts are historical.

## Previous targeted regression — F179–F181

Current source passes1,628 pure C# cases (zero failures/skips), loader/deployment/
player/retention fixtures and79 JavaScript cases (zero failures/skips). The exact
active module/hash audit passes7 unchanged central FM26 sources, now including
DisplayText, plus4 explicit native adapters. Dispatcher and dropdown normalization
was corrected to include the already-reviewed F169 atomic stop and F175 native
availability/one-scroll adaptations; the remaining source comparison stays exact.

Maintained live-heading-descriptions.cjs passes3 groups/2 clean axe audits on805: six
independent native primary/description observations, original recent-save data
and help hint,12 real commands, no heading controls, section descriptions, native
dropdown read/cancel and Create/Back. That auxiliary run overlapped the native
companion because the first ownership check missed its WindowsApps alias; it is
not sole-client qualification. The final source still requires its new cold suite.

On current e8ae, the sole actual companion20984/game24408 reports male FC Porto
Portal/message/club/32-player roster/tactics. Its welcome title is readonly, its
FC Porto link is an ordinary button, actual activation opens the club and Back
returns message2 with the same link. Native tactic creation, actual Cláudio Ramos
selection (shirt14 and native grid/row), native removal and Panorâmico restoration
pass. All 53 preceding save files preserve exact metadata/hashes; only the explicit
new male QA file was added. Direct native POST commands are not keyboard evidence.

A direct synthetic-pager request acknowledged page2, but bypassed the companion's
normal refresh callback; its document remained page1. The later real phase change
reset page state. This is NOT a successful50+8pagination test or an established
product failure. Repeat through the actual original frontend callback. CUA AX
was unavailable and input failed to activate the existing window; no manual
NVDA, successful native keyboard injection or physical user interruption is claimed.

F181: the selected native preview uses11 Texture entities without Position/player
identity, unlike FMPitchIndicator. Preserve both phase/name choices and investigate
the additional drawing; never infer football roles from artwork coordinates.
Current evidence lives in artifacts/male-* and production-final-*; previous
private artifact evidence is unavailable after an unexplained directory loss.

Historical results below retain their own module/context and do not qualify this
source automatically.

## Current source: F176, F177 and F178 native corrections

Debug Plugin 1912a71e-8cf3-4d38-bf2c-480f8372f541 / game PID 29712 is the current
qualification runtime. The sole shared native regression is running; consult
FM27_SESSION_PROGRESS.md and exact report identities before inheriting results.
F176 final guard passed all 26 actual roster selector values, six corrected names
and eleven recovered positions on preceding 226c3a88 (3 groups / 1 clean audit).
F177 restores the actual World dropdown origin after native entity navigation
and Back. F178 reuses the existing bound SiteHeaderDynamicItem title contract
for native Site panels, rejecting nested/foreign panel ancestors. Six native
World entity families pass 12 clean audits on current 1912a71e, with exact Back
focus. Portugal's 10,006 content characters / 361 controls are otherwise identical.
Evidence: career-world-site-title-passed.json,
career-world-portugal-title-comparison.json,
career-squad-position-label-final-selectors-passed.json and
career-squad-position-label-final-availability-passed.json.

Current pure checks pass 1,628 cases, zero failures/skips, plus loader/profile/
player fixtures; JavaScript passes 79 cases. F047 pre-HTTP Windows 10060 cause,
F115 native loan-status disagreement and broader career/production qualification
remain open. Candidate 090515 predates these changes and is superseded. No stable,
whole-career, Steam or manual NVDA assertion. Older entries retain historical scope.

## Current F175 native result

Cold Debugfe50e602-762b-4ad6-a4be-92e3adce44a0/game29712 passes3functional groups/1clean WCAG audit on the exact protected September original. All four native labels/enable flags match HTML; disabled row2 stays readable. Explicit disabled expand/select requests refuse with native selection/root unchanged and no native command dispatch log; both permitted folders open/cancel with exact parent/root focus. Evidence career-native-option-fixed-passed.json. Full1,628 pure cases plus loader/profile/player checks and74JS cases pass0skips. Broader fresh124-destination ordinary-menu coverage is running; source qualification is incomplete. Historical evidence below retains its own module and date scope.
## Ordinary native dropdown availability — F175, corrected source awaiting live checks

The career menu sweep reached30destinations/234completed controls before finding a genuine mapping defect in Arsenal U21 Set All. Native row2 is disabled (both enable flags false, opacity0.50), but ordinary HTML offered it enabled. Raw native tree/state and screenshot evidence are retained in career-native-option-u21-fresh-* and career-native-option-u21-menu-layout.png. This is legitimate game unavailability, not a reason to enable or remove the option.

The shared FM26 select/options contract now accepts native disabled state. Availability is harvested with the same absolute row index as its label across virtualized windows and continuations. The backend reads the realized native state again immediately before expand/select; offscreen preparation scrolls once and observes bounded binding. Current Debugfe50e602-762b-4ad6-a4be-92e3adce44a0/game29712 was cold installed with receiptmod488f42863fe640a6ab9c0a234fbfe45f after a native quit and observed exit.1,628 pure cases plus loader/profile/player fixtures pass0skips; build0errors/230warnings. Live corrected-state/focus/refusal qualification is pending. Broader dropdown/career coverage, F04710060 cause and F115 loan mismatch remain open. No stable/Steam/manual-NVDA claim.
## Current production load-browser regression — F174

Current qualification helpers additionally pass 71 JavaScript unit cases with
no skips. Three new cases protect framework defaults when adding the loopback
mitigation. The actual blank-browser launch test confirms one merged feature
switch preserves all 16 installed Playwright defaults; it never connects to the
game. Evidence artifacts/browser-launch-profile.json. Existing current Release
shared checks and the already-running route client retain their earlier
qualification-browser scope; the player runtime is unchanged.

On cold-started Release78c27acf-9605-4d0d-8b4f-a1808faa122e, live-save-browser-paging.cjs passes3functional groups and4clean WCAG audits against53actual saves: page sizes50/3, complete independently recorded file union, no provisional footer, zero body requests in the final3seconds of a9second observation, preserved selected file and Next/Previous focus, native Close and exact opener return. No Load/Save/Delete or simulation is submitted. Retained preceding f883 cold failure and raw DOM samples demonstrate continuous recomposition with a permanently pending optional footer. Current source1620pure tests/loader/player/API fixtures pass0skips. Evidence artifacts/tests/web/save-browser-paging.json and career-load-footer-readiness-pure.log. Full cold-career/public/shared regression on78c remains pending; no inherited all-career or NVDA qualification.

## Compact youth progress charts — F172, historical Debug b3bf7776

A real native screenshot and tree expose an empty companion Progress cell despite a visible line. The immutable post-advice January checkpoint has six drawn points; both axes and axis lines are hidden, point labels/DataRefs are absent and the native integer coordinates have no displayed unit. CompactLineChartAdapter reuses FM26's readonly text/table-cell contract on both native cursor and HTML. It follows the actual native displayed-point mapping, retaining only left-to-right segment directions. It does not publish coordinates as ability, invent dates/months/percentages or query hidden person attributes. Noncontiguous/ambiguous mappings remain explicit failures.

The first correction passes 3 functional groups / 3 clean WCAG audits on Debug8da: an independent native point/schema oracle, native readonly cell versus DOM agreement, every other original table/control/value/order preserved, real Katie profile destination and exact Back focus. The final integration adds native IsBound/plotted-window readiness to the existing across-frame row harvest, and keeps chart data out of name/position selection labels. Current Debugb3bf7776 independently confirms a second real September case with only 2 displayed points, one level segment, native ready=true, row pending=0 and selection label Katie Reid, D(C). Its six-point full preservation regression is still pending; do not inherit the earlier result as final-module qualification. One undefined-ready diagnostic used a cached old Node helper; after reloading that helper, the actual new native fields pass. The earlier index probe used fields rather than the actual x/y properties and stopped with a managed reflection error; corrected property reads prove indices0/0 through0/5. Neither observation was a game crash or user input.

The final pure formatter suite passes 1612 tests with zero skips, together with loader/deployment/player/API fixtures. Compilation passes. Current native shared regression is running on exact b3bf7776; incident/profile, menus and training have passed. Current player candidate is 063205, Release dd435038-6ce1-4da4-bf8e-527447bf1fc9, ZIP SHA25652785DFAF50278F21924B59E5BBC16955D04CA63357C4B4CB7071F3911A11EC3, API455types/24588members. It is built but not installed/cold-qualified. Candidates051433 and061403 are superseded. No changed-data SSE, all-chart, full career, Steam or manual NVDA claim.

The maintained advertisement command/save/reload workflows also pass on preceding Debug727: 6functional groups/12 clean WCAG audits, one publication and one selective removal on separate freshly reloaded branches, independent saved outcomes on owned29 Coverage20261114054455832 and30 Coverage20261114054846810. Immediate native SIText and companion both show0/43 after publication, while the saved/reloaded state is1/44; this observed native counter lag is retained without guessing its cause or inventing an early count. Native and companion read-only saved26/27 outcomes remain separate exact-checkpoint evidence. Thirty owned copies and all23originals are preserved.

Evidence: career-youth-progress-before.json, native-chartprobe.txt, native-chart-schema.txt, native-plotted-indices-corrected.txt, final-debug-passed.json (8da), september-native-readiness.json (b3), readiness-identity-pure.log; career-staff-maintained-advert-*-debug-passed.json. New live-route-dropdowns.cjs is syntax checked only and has NOT run; do not present its prepared all-destination open/cancel sweep as coverage. F047 and F115 remain unresolved.

## F115: saved outcome comparison on current Debug 727

The original default regression was repeated from the pristine owned January checkpoint on Plugin 7275079f-ccb3-421a-96a3-3a03b1d52983. Exactly one actual development-advice command changed the recommendation row to the native listed-for-loan acknowledgement, but the native form still read Sem estatuto definido (5 clean semantic audits, no unexpected JavaScript/request/network failure). This is a functional failure, not a successful action inferred from an acknowledgement.

A unique isolated post-command checkpoint, Coverage 20261114052208924 (owned copy 28), was saved once and natively reloaded. The read-only observe-f115-saved-loan.cjs diagnostic again finds Sem estatuto definido in both the companion and independently visible native SIText. The recalculated youth row now describes potential instead of the loan advice. Thus save/reload did not demonstrate the expected availability change. This narrows the investigation beyond an immediate DOM-only stale value; it does not establish the native engine cause or attribute fault to the original game. Evidence: career-staff-current-f115-default-result.json, career-f115-after-editor-working-created.json, career-f115-after-editor-working-reloaded.json and career-f115-saved-loan-observation.json. No advice was resent in the changed branch.

A separate fresh-pristine comparison is testing a single native ClickEvent for untouched Cancel, without SimulateButtonClick or a supplementary event. This is a Debug diagnostic only; production button activation is unchanged. A failure to close stops before advice. Earlier Submit/focus/pointer comparisons remain retained with their original results.

## Current staff career coverage — November 14, 2026

On Debug Plugin 7275079f-ccb3-421a-96a3-3a03b1d52983, the native advertisement lifecycle has both saved outcomes verified: one Arsenal scout advertisement (1 own / 44 total) on published checkpoint 26, and its selective removal (0 / 43) on withdrawn checkpoint 27. The maintained read-only outcome driver passes 2 functional groups and 3 clean WCAG audits for each checkpoint, compares the exact save SHA256 and all 43 other vacancy records, and verifies the actual card destination and exact return focus. Evidence: career-staff-published-advert-persistence-debug-passed.json and career-staff-withdrawn-advert-persistence-debug-passed.json. Immediate post-publication refresh remains unqualified; saved persistence alone does not explain its timing.

The updated native workload-legend regression now also passes on this exact module: 2 functional groups / 3 clean audits, independent visible native count/category pairs, exact immutable checkpoint/hash, original content/control preservation and actual coach-task destination/Back focus. Action-menu cursor/count metadata is excluded from historical comparisons only after independently verifying the native adapter kind. Evidence: career-staff-current-legend-debug-passed.json. This does not establish changes to live counts, all job types or whole-career coverage.

Candidate 20261114-051433 contains the current source (Release MVID a09e2189-5407-4827-8daa-2d2daa6d059b; ZIP SHA256 5684EAE5FF265F940191682466F1FB182193F07651DACB1032DDEE45E4BD18E5). Compilation and packaged production-profile checks pass; it is not installed or cold/public-qualified yet. Its API manifest contains 454 types / 24,521 members. Earlier candidates are superseded. The 23 original saves and all installed receipt files remain unchanged; 27 explicitly owned additional career copies are retained. F047 and F115 remain unresolved. No stable release, full career, Steam or manual NVDA claim.

## Staff control audit correction and separate recovery policy — F170

The earlier six-missing-controls interpretation was incorrect. Retained career-staff-workload-overview-before.json already contains3BoardRequest selectors,3PlaceAdvert selectors and2customization selectors. A button-role query and innerText missed their accessible names because these real native SIDropdowns are rendered as comboboxes. No restoration of those already-present controls is claimed. Exact correction evidence is career-staff-control-role-interpretation-correction.json.

Independently, the actual SSE suppression policy allowed a known partial body to suppress recovery merely because its final native shape matched. The existing immutable ComposedShape receipt was extracted into a pure file and now requires completeness before suppression; both existing callers reuse it, with no retry-cap/window extension or automatic budget rearming. Red policy tests2fail/4pass become6pass; full1602pure/loader/player/API checks pass0skips. Actual727 native receipt partial=true/suppresses=false is observed. Six menus and all5nested paths pass2functional groups/12 cleanWCAG, exact native widget/department mapping and parent/root focus,0businessleaf selections. No deterministic lost-control reproduction or whole-career/production stability inference.

## Retired-core cleanup and stop-related timeout — F168 / F169

A managed-only probe of actual game15136 shows retired Plugin assemblies retained native adapters: handles/LiveValues/cachecontexts54/166/1,63/180/1 and28/58/2. CoreEntry.Unmount now closes the popup it owns through the existing dropdown lifecycle before stopping the pump, then clears only its managed classification/command/value registries after server stop. It does not reset native providers, edit values or reopen native channels. Actual same-source Debug98c reload leaves corrected retired registries0/0/0 and0popup levels, while the replacement remains populated. Already-retired legacy assemblies retain their historical state until a cold process restart.

Separately, a regression against the actual linked MainThreadDispatcher reproduces a queued caller waiting after Stopped=true with no next Unity frame. The corrected stopped setter and enqueue share a managed gate; rejection callbacks signal pending callers and drop closures without executing any queued native action. Both single-caller and16producer tests pass with0callback executions/empty queue. Full1596pure/loader/player/API checks pass0skips;68unchanged JavaScript checks also pass. This does not establish the root of F047preHTTPWindows10060.

Maintained live-reload-registry-cleanup.cjs passes2functional groups/1cleanWCAG: an actual open FMMenu is closed on one native reload, a fresh sole client receives identical choices, native Preferências e Acessibilidade opens/closes toPortal, gamePID and Host session cookie remain unchanged. Health.instance is intentionally per-core and changes. Two earlier test assumptions (Host versus core instance, shortened native preference title) stopped the test and are retained as test observations, not product failures or physical input. No token is logged. Current Debug98c still needs normal-action/shared qualification and new cold/public production qualification. Candidate032608 predates these corrections and must not be installed as current.

Exact evidence: artifacts/career-reload-retained-core-registries-before.txt, career-dispatch-stop-queued-red.log, career-dispatch-stop-cleanup-pure.log and career-dispatch-stop-cleanup-native-passed.json.

## Actual staff recruitment acceptance and persistence — F167

On owned staffRecruitmentWorking22 (July7,2027), the production staff database opens actual free scout Kelly Adams. The real Actions/Approach command supplies native requested terms: full-time scout,700EUR/week, immediate start and3yearsJuly2027-Jun2030. Five actual duration choices open/cancel with unchanged value and exact focus. ONE FinalizeAgreement reaches native pending final decision; this alone is not hiring proof. Maintained live-staff-contract.cjs --propose independently repeats the pristine22 proposal branch and passes2groups/5clean WCAG checks without Save or simulation.

PendingStaffWorking23 is uniquely saved. Real native delegated calendar progression1+3days returnsJuly11; each progression passes5groups/7clean WCAG. News156852 and156899 confirm actual appointmentJuly9; recruitment increases10→11, scouts3/13→4/13 and vacancies26→25. Actual profile showsArsenal/Olheira/700EURweek/endJune30,2030. HiredStaffWorking24 Coverage20261114032818622 is uniquely saved and reloaded; real department row/profile retain those exact values and Back restores the same employee link. Appointment/profile audits are clean. This is real accepted business and saved persistence, not a mock or dispatch acknowledgment. Maintained outcome regression and new production qualification remain pending. No other job-type or all-career inference.

Evidence: artifacts/career-staff-kelly-signed-news.json, appointment-news.json, employed-profile.json, reopened-persistence.json, career-staff-maintained-proposal-passed.json and owned save/reload proofs.23originals preserved;24 explicit owned career copies now exist, autosaveFALSE. No manual NVDA or Steam claim.

## Native staff workload legend — F166

On Debug8ec75084/game15136, the native CoachAssignmentsTile_4x2 category legend contained count, fixed radial category artwork and localized severity. The previous output misleadingly combined count with the artwork value (for example6x:25of0to100). RadialGaugeAdapter recognizes only the demonstrated asset/visible leaf schema and ScreenWalker reuses the original LabelValueItem: Muito Forte:0x, Forte:0x, Mediana:0x, Leve:6x. Other meters/help/content remain intact. No invented count unit, percentage, business rule or game mutation.

Maintained live-staff-workload-legend.cjs passes2functional groups/3clean WCAG checks: independent visible native count/category tree, identical original content controls and tables, existing readonly LiveValues snapshot, actual card destination with six light training-area rows, Back/exact origin and reopening of all four pairs. No changing-count SSE event is claimed. The visible coach matrix0stars are independently corroborated actual0/0 widget values; no speculative star-helper change. Build passes0errors (one inherited Navigation warning) and1594pure/loader/player/API checks pass0skips. Exact artifacts/career-staff-workload-legend-debug-passed.json and native evidence; current production/shared qualification remains pending.

## Actual accepted renewal and persistence — F161

## Current lineup, transport and unknown-state evidence

Current Debugab704/game15136 passed priority lineup6groups/1clean axe:20actualfull-harvestopen/cancelcycles, realMisaassignment/nativegoalkeepershirt16,50→49rows,reopen/cancel, actualRemovePosition49→50andoriginalphase. ControlledHTTP503/stalledrealreplyrecover,0unexpectedJS/request/CDPfailures. ActualownedbrowserprocessflagTcpPortRandomizationWinmitigationconfirmed. Subsequent12000readonlyhealthqueries passed17579.7ms,47connections/11958reuse,0errors and0nativecommands; matchingactualtransportbrowserflagrecorded. F047kernel10060rootremainsunproved. NativeunscoutedTrinityflowpasses2groups/3axe: actualunknown/no-scoutingrow→profile with0visibleheaderstarwidgets/noannouncedstars→Backexactorigin/unchangedknowledge, nohiddenattributequery/scoutingrequest. Staticstarhelperconcernnotreproducedinthisactualstate; no speculativepatch.


## Current shared verification of banner fixes

The current Debug module ab704e81-df19-4602-9c97-9fcbef933d5a/game15136 completed all five relevant shared suites: incidents7groups/10clean axe, menus7/4, training6/8, finance5/13 and club history5/7 — total30groups/42checks, zero unexpected JavaScript/request/CDP failures. Exact Poppy and Daphne banner semantics, all native fixture/rating records, actual profile/menu destinations, Back focus and selected-fixture context pass. The Daphne snapshot differs only by the missing Squad Number label, retaining native value1 and every other row/control/order.1594pure/loader/player/API tests pass0skips.


## Current goalkeeper banner correction (F164)

Actual Debug game15136 now runs Plugin ab704e81-df19-4602-9c97-9fcbef933d5a under updatedreceipt mod-8999b3daed8c422caf1db466cd1b9005.json. F163 self-labelled action rows passed on125684:3 groups/4axe, all15Maddy rows/values/controls/order preserved, native menu/report destinations and exact returnfocus. Its shared125684 menus and training suites passed; the extended fixture driver then passed Poppy banner/profile but correctly STOPPED on Daphne's previously unnamed scalar1. This distinct F164 is actual SIText under native SIStyleSetter GKKit; existing code recognized GoalkeeperKit/OutfieldKit but omitted GKKit. One alias added to the existing Squad Number mapping; no kit-graphics change or number mutation. Direct ab704e81 live check confirms Squad Number:1 and ALL other Daphne rows/values/controls/order unchanged, clean axe. Full shared regression now running; no new-source production qualification inherited.


## Current F163 native verification

F163 now passes on actual Debug module125684f3-487e-48f6-ad69-59cfedf85091/game15136: three functional groups/four clean WCAG checks. All15original profile rows,13data labels/values and every control/order match the real pre-correction snapshot; two self-labelled actions occupy full-width cells in the same inherited table, without empty headers. Native Maddy-specific menu/Escape and actual coach-report/Back preserve exact focus. Independent native registration inventory confirms ContextMenuButtonAdapter and StarRatingAbilityAdapter. FirstDebug0d38 retained one empty rating row; the native probe showed HasCaptionedRatings=true with CoachSection ancestry. The corrected code preserves coach/scout knowledge context before classifying that section's compound report action.1594pure tests and loader/player/API fixtures pass with zero skips.

The sole sequential shared regression is now running (menus,training,fixture incidents/ratings,finance,club history). Its results cannot be inherited from prior40b/13ae modules. Current original September QA is loaded read-only;21owned copies/23original saves remain protected, autosaveFALSE. InstalledDebug receipt mod-8999b3daed8c422caf1db466cd1b9005.json includes the current Plugin-only reload; ordinarycompanion29864 was verified and closed. New player/source qualification remains pending. F047/F115 remain unresolved; no stable/full-career/Steam/NVDA claim.


## Active source correction: profile action rows (F163)

A confirmed new defect F163 was found after the completed production route walk: Maddy's real Actions menu and compound ability/potential report button occupy two unnamed scalar-field rows. Both native actions and exact Back/focus work; axe alone did not flag the bad table association. Source now preserves all field order and original controls but uses full-width action cells in the same inherited table for known native menu/own-captioned compound rating actions. Known data anchors win; unknown scalar fields remain diagnostic. Build passes0errors and1594pure tests/loader/player/API fixtures pass0skips. First compile caught a placement error in RenderPitchSummary; fixed before deployment, stopped log retained separately. New live-profile-banner-actions.cjs is now intentionally checking the OLD installed13ae for the expected two-empty-header failure, before corrected cold Debug qualification.

Installed candidate004635 and sourcebundle010441 predate F163; neither is a stable/latest-source release. Their completed13ae scope remains real:29groups/44axe,124destinations/8912controls/124axe and maintained signed-contract fractional-caption regression passed. Current nativegame10704/accepted21, autosaveFALSE, normalcompanionclosed.23originals/32 playerfiles/exact21ownedextras preserved.


## Current qualification — November 14, 2026

The installed player candidate is 20261114-004635, SHA256 87FC9EEC32AAB7043625C7AD2BF3ED80989CC8767B0659F169B411517AFD0B0B. Actual Xbox game PID 10704 runs Release module 13ae9803-5d6a-4129-9a9a-233b65268bb1 with developerTools=false. Its receipt and logging receipt are player-20261114-004635-live.json and .logging.json. The normal game-owned companion was verified and closed for the sole qualification client. Cold startup and native QA load passed five functional groups/two clean WCAG checks. Public competition has also passed; the remaining sequential public suites and full 124-destination walk are running. Results from older modules are not inherited.

F162 is corrected in source: a progress bar with its own native percentage caption preserves that official value and its actual field name. The signed renewal now reads 0,7%, rather than truncating a drawn-width ratio to 0%. Direct native SIText and DOM agree. Final Debug regression passed finance 5 groups/13 clean checks, training 6/8, club history 5/7, real changing loading progress 1/1 and read-only preferences 1/1; the maintained contract-caption regression adds one clean check. There were no unexpected JavaScript/request/CDP failures in those passing cohorts. All 1,594 pure and 68 JavaScript tests passed, with zero skips. Production verification of the exact signed-contract checkpoint is still pending.

The accepted Maddy Earl renewal is independently confirmed by native news/profile and save/reload: 800 EUR per week through June 30, 2028, on owned acceptedContractWorking21. The 23 original saves remain protected; 21 explicitly owned copies are retained. F047 (the historical pre-HTTP timeout's kernel cause) and F115 (native loan advice/editor disagreement) remain unresolved. Whole-career action coverage, clean-machine qualification, Steam gameplay and manual NVDA are not claimed.

See [session progress](FM27_SESSION_PROGRESS.md), [testing](TESTING.md) and the [matrix](FM27_IMPLEMENTATION_MATRIX.md) for the active process, exact evidence and continuation. The following snapshots describe earlier stages and retain their original scope.

## Earlier qualification snapshots


Final Debug40b2eedd shared native regression completed: finance5groups/13clean WCAG checks, training6/8, club history5/7 and real same-save loading1/1. Actual SSE loading0/3/25/95% matches visible text, name and aria-valuetext. Independent direct native SIText contract probe and maintained live-contract-progress.cjs pass on accepted21, confirming official0,7% and its field caption without using production formatting as the oracle. Preferences read-only native geometry80.0625/99.75 agrees with inherited80% indicator; no graphical setting was changed. Pure1594 and JavaScript68 pass with zero failures/skips. Current native/save/receipt preservation passes23originals/33Debugfiles/exact21ownedextras.

Candidate004635 (SHA25687FC9EEC32AAB7043625C7AD2BF3ED80989CC8767B0659F169B411517AFD0B0B, Release13ae9803-5d6a-4129-9a9a-233b65268bb1) is built, not yet installed/qualified. Normal guarded Debug quit is in progress. Cold deployment and exact new-source public/full-route qualification remain required. F047/F115 remain unresolved; no stable, complete-career, Steam or manual-NVDA claim.


Current Debug game3244/Plugin40b2eedd-b0be-4aab-b3e5-309b3d318d77 now contains the final fractional-progress correction. Native signed-contract154686 shows field caption plus official0,7% consistently in visible text/aria-valuetext, with one colon and clean axe (career-fractional-final-native-contract-passed.json). Actual handler value0.7336319 and misleading drawn-width ratio establish why the official own percentage caption must be reused instead of deriving decimal precision from geometry. Common FieldLabelReader and strict sibling schema preserve FM26 presentation; budget amounts remain separate from native fill. Shared native loading test on predecessor570a observed real SSE0/3/25/95% with exact DOM synchronization; final-module finance/training/history/loading qualification is running sequentially. Pure1594/JS68 rerun in progress/completing; Release package build does not deploy. Previous player221619 is uninstalled and contains F162. F047/F115 still unresolved; no stable/full-career/Steam/NVDA claim.


On owned July2 contractWorking19 Coverage20261113232046827, native recent-departure refusal for released Katie Reid was readable and Exit worked. Real Maddy Earl renewal proceeds through the original confirmation (Dont-show preference untouched), actual10playing-time options/open/cancel/exact focus, preliminary promises, agent financial demand and one Finalize Agreement. A retained completed-phase command is refused with the same screen token and unchanged state. Requested terms are800EUR/week, native loyalty3,3mEUR, agent800EUR and12monthsJuly2027–June2028 plus3native bonuses. The agent initially states final player decision is pending; Change/Withdraw Offer actions corroborate actual proposal creation.

PendingContractWorking20 Coverage20261113233949812 is saved once. Real native holiday processing2→3→4→7July (one,one,three days) passes5groups/7clean WCAG checks per explicit progression, never replaying a command. This is delegated progression, not manual matches. News154686 confirms Earl signed6July through30June2028 at800EUR/week; actual profile changes from900EUR/week/N.D. to800EUR/week/30June2028. AcceptedContractWorking21 Coverage20261113235458286 is saved once, natively reloaded and exact wage/enddate persist. News/profile semantic audits clean. Exact career-contract-maddy-signed-news.json, signed-profile.json, reopened-persistence.json and owned save proofs.21owned copies;23originals preserved.

A new defect F162 is exposed by the signed details: official caption0,7% but aria-valuetext0% and visible0,7%:0%, still after reload. Inherited ProgressBarAdapter truncates width percentage to int. Metadata-only native API confirms no public value getter; m_progressHandler and binding configuration exist and must be inspected on the Unity thread. Fix is pending; semantic axe success did not catch this value contradiction. Current221619 remains a candidate, not stable/full-career qualified.

## F115 current Release comparison: original versus quiet cancellation

Both fresh owned JanuaryArrival3 cases run on the SAME current Release5ff2bc9c/game19436. The ordinary ButtonAdapter case still reads Sem estatuto definido before and after ONE development advice command, with5clean WCAG checks and0JS/request/CDP failures. The quiet case explicitly closes its SSE connection, waits for the actual server worker-end log BEFORE each untouched-form Cancel, then reloads the real native player profile to restore normal handlers. Both closures are independently observed; one advice is sent, and the reopened field still reads Sem estatuto definido.5clean WCAG checks,0unexpected request/CDP failures; two intentional EventSource aborts are retained in each observer and classified by exact endpoint/error/time window, not discarded.

Artifacts career-f115-current-release-default-result.json and career-f115-quiet-current-release-result.json. The first quiet preflight failed before Cancel/advice because retained logs reused a connection ordinal across core lifetimes; the lifetime check now starts at the latest connect. That stopped diagnostic is separately retained at career-f115-quiet-stream-counter-preflight.json. Stopping SSE around cancellation plus a fresh profile document is therefore NOT a sufficient correction. No native provider reset, hidden property write, activation workaround, business-value override or command replay was introduced. F115 remains unresolved; neither failed business result is counted as success.

## Completed current player cold/public/destination cohort

Candidate221619 / Release5ff2bc9c on actual19436 passes cold5groups/2axe, public competition4/8, outcomes3/4, incidents+ratings7/10, finance5/13 and club history5/7, plus ALL124native destinations/8912control instances/124clean WCAG checks;0JavaScript/request/CDP failures in the passing cohorts. Actual native datasets retained from Debug4c9272e5 for the exact immutable September QA are used only as explicit Release conformance references; private inspection endpoints are absent in Release. The seven-fixture driver retains20scorer records/101rating rows/60actual player events, both exact profile Back paths and7actual body/action overlaps.

The first outcomes test stopped on its old global-toolbar comparison (Continuar versus contextual Próxima mensagem after Inbox). That failed observation is retained at career-ratings-release-outcomes-global-chrome-observation.json. The test now compares all content controls after the real page heading, exactly as the established competition preservation test does; it does not exempt captions or change product behavior. Competition passed in the initial suite and outcomes onward pass in the explicit resumed suite. Exact suite reports and per-driver passed evidence under career-ratings-release-*.json. Matrix defaults now point to this completed current native route cohort. These measurements do not establish every leaf business action or full career completion.

## Completed native match-summary regression

Current Debug13512/Plugin4c9272e5-eefa-4a85-9212-fd2e802428e8 passes7functional groups/10clean WCAG checks across7played fixtures:20scorer records,101native player/rating rows and60numeric player events. Independently observed player glyphs are sub off_small_3x, sub on_small_3x and yellow card_small_3x. Every visible rating matches the real numeric value rounded to its official displayed precision; native PersonReference identities and original row/event order are retained. Both Poppy scorer and Daphne rating-player links open real profiles and native Back restores exact focus/fixture. Seven actual read/action overlaps, the goalless case, penalty and grouped scorer minutes also pass. No Save, simulation or native business command. Full1579pure tests/loader/deployment/player/API fixtures pass,0skips. Exact artifacts/career-fixture-ratings-debug-passed.json; the earlier scoped-test failure remains separately retained.

The prior f285b01b shared36groups/53axe cohort is complete; the current4c9272e5 shared cohort is running. Candidate221619 SHA2567B0A33AFC25948C0485A1810222F7005CEA782E100809F10347929C2A1AE12A7 / Release5ff2bc9c-aee7-4735-aedf-1d20d19cfb58 is built but not installed/cold-qualified.220014 is superseded. No previous full-route or cold results are inherited. F047/F115 and complete career/Steam/manual NVDA qualification remain open.

## Native match-rating events — F160 qualification in progress

Actual native PlayerRatings binds each streamed row to Player, Rating and PlayerEvents. Its unnamed image glyphs have their own numeric Event binding and represent substitution/card information, not decoration. Current FM27FormTable reuses the existing live-cell pattern for Player/Event/Rating and retains complete player/context controls, official localized rating text and each original event list. ElementBridge/SpriteHelper only make these images informative inside the demonstrated PlayerEvents/PlayerRatings scope with a real numeric Event; shared MatchIncidentLabel supplies the existing labels. Portraits and unrelated unnamed icons remain unchanged.

First actual Leicester comparison confirms14PersonReference rows, native numeric ratings/official text and6event codes6/7/substitution assets; both scorer and rated-player real profile/Back paths pass exact selected-fixture/focus checks. The following Sheffield case exposes actual Steph Catley Event4/yellow-card information previously omitted. The first test stopped because its old global card assertion counted that rating event as a scorer incident; the failure is retained at career-fixture-ratings-test-scope-observation.json. Counts are now scoped to their respective tables and the complete run is in progress. No success is claimed for the stopped run.1579current pure tests pass with0skips. Candidate220014 is superseded by this new source, never installed.

## Selected fixture event semantics — current source qualification

Debug13512/Pluginf285b01b-727a-4e3b-af3a-33c8bd5a8528 reuses the FM26 MatchReportTiles Min/Team/Event/Player contract through existing FM27FormTable live cells. Actual KeyEvents has separate home/away lists; composition-owned native score headers supply team labels. Complete realized list counts, actual Event record schema and exact Name/Number fields gate consolidation; other shapes retain the original walker/paging. Player controls remain real native links, including exact profile Back focus. No event/model write, invented team, score inference or grouped-minute expansion is used in presentation.

Maintained live-fixture-incidents.cjs passes5functional groups/9clean WCAG checks for all7played fixtures,20actual scorer records, seven genuine concurrent body/selection overlaps, goalless case, penalty glyph, grouped scorer times, full36fixture data and selection/tab restoration. Independent native-fixture-incidents-probe.cjs records side/team/player/time/asset against the actual selected FixtureReference, without calling the production table/incident formatter. Evidence artifacts/career-fixture-event-table-debug-passed.json and career-fixture-event-table-native-first.json.1579pure tests pass,0failed/0skipped; loader/deployment/API/player fixtures pass. Unit compilation also reports one existing unused test-field warning; Plugin build has one inherited Navigation constant-branch warning,0errors.

Current shared history/league/competition/finance/club-history/squad cohort is running. New candidate220014 SHA2565A1CE9A87ACBC0310B2950EBADD7AC21843B86398C14C15EC2935AAA15BB4AA2 is built, not installed or cold-qualified. Candidate213647 is superseded, never installed. Earlier39/a29 results remain historical; full-career, Steam and manual NVDA are not inferred. F047/F115 remain unresolved.

# Testing

## Canonical fixture selection, history and incident qualification — F153–F157

Actual Debug13512/Plugin981edb7d completed live-fixture-incidents.cjs:4functional groups/9clean WCAG checks,7actual played fixtures,20native scorer/event records, grouped official minute strings and a real goalless case. All7consecutive/restoration selections deliberately overlap genuine native /body harvesting and explicitly return Selected; independent native selectedfixture references, player/time/assets and DOM agree. No command replay, match playback, Save or career simulation. Actual scorer profile opens correctly and Back restores the same selected past fixture and exact scorer focus. Original complete36-fixture table values remain intact; final selection restores the run's original Brighton fixture. Exact artifacts/career-fixture-incidents-history-overlap-981-passed.json.

Native controller-only UpdateSelection formerly acknowledged a temporary checkbox while the next body retained the previous fixture. The public VirtualisedList.SetSelection entry (already used by the original GridSelector adapter) updates the bound fixture. The command now observes canonical selectedfixturelistelement.Fixture/Index and its separate selectedfixture owner, not only a checkbox; native reference validation remains before dispatch and throughout observation. The existing fixture loader read lease is shared with cross-frame actions, so concurrent harvests cannot scroll their row away. The earlier FCF failure was an explicit BEFORE-command availability refusal, not a second false success; exact recovered replies/timing remain retained.

The native widget declares PersistSelection=False and history only opens Team/calendartab. FixtureHistorySelection extends the existing exact history-key snapshot with observed selection path/index/reference, restores through one native list operation under the same bounded press/read lease, and refuses changed references. It does not change history arguments, native persistence flags, providers or business values. A final scope guard admits only actual ExactlyOne lists with the native fixture-owner/record schema, preserving unrelated readonly lists and tab behavior. That defensive guard is now loaded as39befd67; its shared native-history regression is running and is not inherited from the981cohort.

The actual generic penalty glyph is misspelled penelities_small_3x. MatchIncidentLabel now reads it as Penalty kick without inventing scored/missed/shootout. Separate penalties→shootout mapping remains. The current actual FCF record is EventType2 Georgia Stanway at official pen90, independently corroborating that goal summary. A test initially assumed one scorer record meant one goal; Brighton instead groups Frida66,83 in one official string. That test assumption was corrected, no product row was missing or added.

1579pure tests and loader/deployment/player/native API fixtures pass, zero skips. Actual native table cursor Home/T/CtrlAlt arrows/inverse also passes on981 with no native business action. Preservation independently matches23original saves,33receipt files and exactly18owned extras. New source/player packaging, cold/current public/shared/full-route qualification and final normal companion restoration remain pending. Candidate201431 predates F153–F157 and is superseded, never installed. F047/F115 remain open; no whole-career/Steam/NVDA/stable claim.

## Standings direction and fixture outcomes — F151/F152

F151 reuses the original informative-image/table stop for the actual ArrowStateIcon/BindingExpect/SIStyleSetter. Native LeagueTableArrowState and actual chevron/line assets independently match every32senior/14full-stage/14youth position cell; no positions gained/lost are invented. Maintained competition regression on67fd passes4groups/8clean WCAG checks, retaining all original values, controls and exact heading-link Back focus.

F152 actual native schedule renamed its result style setter to IconStyleSetter and exposes m_addedClasses rather than the inherited single m_addedClass. All seven old score cells omitted native win/draw/defeat indicators. StyleSetterClasses reads legacy/current metadata through one adapter; FixtureScheduleContext keeps both native template names and reuses TeamFormReader official localized abbreviations. No home/away-score or colour inference. Baseline seven native identities/assets/classes are retained; corrected Debug13512/Plugin3dca94da driver passes3 groups/4clean WCAG checks, independently verifying all seven outcomes, exact original scores/buttons, full36fixture season/header/other-cell/control preservation, actual opposition club destination/Back focus and monthly/schedule inverse. No Save, simulation, match playback or fixture selection was submitted by this outcome driver.

Actual Add/Remove Leagues already names the current selection Jogável and exposes all three official native options. Thus its static legacy-property reference was NOT a reproduced user-facing missing-value defect. Its inherited specialized reader now shares the metadata adapter. Only popup open/cancel was used; no league change.

Evidence: artifacts/career-competition-context-direction-debug-passed.json, career-fixture-outcomes-native-before.json, career-fixture-outcomes-debug-passed.json and maintained native probes/drivers linked in matrix F151/F152.1578pure/loader/deployment/player/native API fixtures pass with no skipped tests. Plugin reloads have0errors/one inherited unreachable-constant Navigation warning. Shared native cursor/fixture/league/table checks and a new cold player package remain pending. No full-career/Steam/NVDA qualification is inferred.

## F115 fair native activation comparison — still unresolved

On fresh owned JanuaryArrival3, --native-cancel-pointer uses the original pre-activation lifecycle and sends one existing SyntheticPointer.LeftClick to the exact validated native Cancel. Both unedited forms actually close. Native OnlyAcceptsClickEvents=False, OnlyAcceptsSubmitEvents=False, CanSubmit=True. ONE advice then changes the native development row to loan-listed/removes its action, but the reopened form still reads Sem estatuto definido.5clean WCAG checks/no JS-request-CDP errors; failed business result is retained, not counted as success. artifacts/career-f115-fair-native-pointer-result.json. This excludes simple SimulateButtonClick-versus-pointer cancellation as a sufficient correction.

After a fresh explicit owned checkpoint reload, --native-cancel-event includes the same normal lifecycle and sends one exact-target pooled NavigationSubmitEvent. It does not close the untouched form; the driver stops BEFORE advice. An ordinary production ButtonAdapter Cancel subsequently closes that draft. artifacts/career-f115-fair-native-submit-result.json. No production event change, native focus bypass, provider reset, synthetic business value or uncertain command replay was introduced. F115 remains open; earlier advice-before-editor success remains a separately qualified context.

## Competition groups and native result series — F149/F150

The original FM26 profile/HeadingRule/rich-link renderer is reused to identify each actual CompName group and nest the StageSetter player-leader subsection. A fresh current native GUI and Unity framebuffer confirm the hierarchy. TeamFormReader preserves its original named-wrapper path, chronological ReadList and official translated result formatter. The FM27 adapter discovers the now-unnamed StreamedObjectList by its bound teamform schema, without caption/column-index/pip-colour guesses or game-model writes.

Debug13512/Plugin8d9d45ab maintained live-competition-context-form.cjs passes4groups/8clean WCAG checks. All four senior/youth heading links reach actual competition profiles and Back restores the exact opener. Every original control name and non-form cell/header/order is retained. An independent native-team-form-probe.cjs reads raw native item indices/values and team names, without calling the production reader/formatter:32senior rows(23populated/9bound empty),14full BWSL stage rows and14youth rows match;14rows per cohort independently agree with native J/V/E/D totals. The league overview mini-table has no Forma column and remains unchanged. No Save/simulation/business operation or manual NVDA. Evidence: artifacts/career-competition-context-form-debug-passed.json and its retained native datasets; before captures and fresh native tree/framebuffer are linked in matrix F149/F150.

Full1570pure/loader/deployment/player/native API tests and68JavaScript units pass, zero skips. New Release/shared-table qualification remains pending. Candidate182636/a29 completed its cold5/2, menus4/3, contract decisions4/3, strengthened alias5/6 and124 route/8907control/124axe qualification BEFORE these changes; its evidence is separate.

## Release action qualification: menu and expired-contract decisions

Current a29d8ed4/27468 passes public standalone Actions4groups/3clean WCAG checks, including empty expired-loan native unavailability, populated selected-Irene submenu/keyboard/focus, stale command refusal and exact selection inverse. Exact career-alias-arrival-release-standalone-actions-passed.json.

The maintained expired-contract decision driver also passes4groups/3clean checks on a freshly reloaded owned July1 copy16: recommendation popup cancel, one Kim no-offer decision, one Katie release decision, one Maddy delegated renewal, readonly consumed controls, player/exact Back, message-record return and retained decisions after reopening. No Save/simulation/accepted contract is claimed by this driver. Actual later free-agent/delegation-refusal outcomes remain separately evidenced by F146 July2 processing on Debug. Exact career-expired-contract-decisions-release-corrected-result.json.

Its first attempt failed a TEST assumption: native action buttons can remain enabled after row checks reset and become disabled on native report reentry. A fresh production page and the original enabledInHierarchy extraction preserve that native state. The test now records it rather than inventing a disabled transition. Both earlier known decisions were discarded by explicit owned checkpoint reload before a fresh test; no uncertain operation was replayed. Evidence career-expired-contract-native-availability-reentry.json and the retained initial failure.


## Native alias arrival and native folded-stop identity

F147 now resolves the navigation proxy's declared OpenPanelEventContext target and uses the existing native parameter binding/tab adapter. The original same-panel-only correction was insufficient on first entry; its failed fresh-checkpoint F115 preflight remains retained. The completed5866 regression passes five functional groups/six clean WCAG axe checks, including Board Support→Squad Feedback, three local cycles, alternate/already-selected tabs, unrelated screen entry, inverse Global, exact tree origin/history and zero pending subscriptions. The subsequent stronger F115 run explicitly waited on both actual containing-panel UIDs and the actual selected Plantel tab, then reached the Cancel experiment. Thus the original guarded navigation preflight now passes. A further maintained alias fixture now explicitly waits on the first containing-panel UID too; that strengthened helper has not yet been rerun.

F148 reproduces SuppressStopFor retaining an already-folded stop across two managed wrappers over the SAME real native Pointer. The correction compares Pointer. Native before/after retain1→0; exact wrapper still0, distinct native element stays1 and outside-four-item-tail stays5. Only local managed lists over actual native elements were exercised, not synthetic native UI. Full1570 pure and loader/deployment/player/native API fixtures pass, zero skipped. Actual full competition-stage rendering remains a separate shared regression.

The exact-target pooled native Submit diagnostic (--native-cancel-event) now reaches the real unedited Cancel button and emits NATIVE_CANCEL_EVENT_SENT, but the form remains open. It stops BEFORE advice; ordinary original ButtonAdapter cancellation then closes it normally. This does not resolve F115 and does not justify changing production SIButton activation or forcing native focus. Evidence: artifacts/career-f115-arrival-fixed-exact-event-result.json. The earlier focus-based variant also stopped before Submit because CurrentFocus did not identify Cancel. No native advice/availability command was replayed.

Evidence: artifacts/career-feedback-alias-first-entry-5866-result.json, career-native-folded-stop-baseline.json, career-native-folded-stop-fixed.json and career-alias-arrival-folded-stop-pure.log. Current source includes original FM26 HTML; only the native target/parameter orchestration and duplicate-stop identity changed. New player packaging is running; candidate175506 predates both corrections and is superseded. Cold Release, shared calendar/history/menu and full-route qualification remain pending.


## July contract expiry: observed business outcomes

Debug game15500/Plugin a187d284 processed actual expired-contract news148239. Its sixteen rows retain all seven native columns and four genuine recommendation choices. The native DecisionMadeSwitch legitimately replaces each consumed selector with readonly text. One no-offer decision, one selected Katie Reid release decision and one selected Maddy Earl delegated-renewal request were submitted; no remaining recommendations were batch-applied. Reopening retained all three outcomes. Katie profile Back restored the exact player opener.

A new owned decision checkpoint17 (Coverage20261113175616068) was saved once. Exactly one native holiday confirmation advanced July1 to July2: five functional groups/seven clean WCAG axe checks, actual processing and exact return date. The new uncertainty/progress-report persistence was exercised by this run. Native departure news150763 says Katie was released at no cost; an independent linked profile now reads Club Livre, Contract -, Transfer Value0€. Native news150740 says Holly attempted Maddy renewal talks and rejected the demands/cancelled negotiations. This is a real release and a real delegation/refusal, not an accepted renewal. Two additional clean WCAG checks cover the decision and delegated-result messages. New outcome checkpoint18 Coverage20261113175940593 preserves the state without overwriting any original/prior copy.

Evidence: artifacts/career-july-expiry-decisions-and-outcomes.json, career-july-expiry-processing-result.json, career-july2-reid-departure-news.json, career-july2-reid-free-agent-profile.json, career-july2-earl-delegated-renewal-news.json. Maintained public-route driver tests/companion/live-expired-contract-decisions.cjs is added/syntax-checked; its fresh-checkpoint Release execution remains pending. Early interactive observers incorrectly expected /dropdown rather than /dropdown/open, then expected an editable selector after a one-shot decision; these are retained tooling preflights, not native transport failures.


## Standalone Actions confirmation — F144

The expired native LoanReportCard Actions binding supplies the actual person
reference and uses the four-action LoanReportActions group. It produces no native
popup in this state; the ordinary profile has a different, working action group.
The companion formerly replied Activated despite no menu. Standalone menu
handles now use the same bounded open/observe/confirm machinery as existing
context menus, retaining their original native activation and state. A populated
native menu must be observed before Opened menu is returned. Otherwise the
companion reports current unavailability and preserves the control's focus.

Actual Debuga187 public-route regression passes four groups/three clean WCAG axe
checks: expired-loan unavailability/no empty popup/exact focus, stale old-screen
command refusal, an available Irene Paredes selection menu with real team submenu
and arrow/Escape behavior, then exact selection/disabled-group inverse. No menu
business leaf, Save, simulation, fabricated action or artificial disabled state.
Driver: tests/companion/live-standalone-actions.cjs. Evidence:
artifacts/career-july1-standalone-actions-result.json. Full 1,570 pure tests and
loader/deployment/player/native API fixtures pass, zero skipped tests.

The native expired report itself displays the conditional zero values; the
companion has not replaced them with figures from earlier news prose. A native
window capture returned desktop content, so it is not game-layout evidence.
The first shortcut probe constructed the EventBase parameter type; a later
probe used the correct pooled NavigationSubmitEvent before comparing results.

## Native cache identity — F143

The additional real cursor/table driver uses the original Home, T and
Ctrl+Alt+arrow NavigationManager operations, reads native TableContext row/column
coordinates, and verifies inverses: Daphne van Domselaar row0/column0 → column1
→ original column, then Emily Fox row1/column0 → original Daphne row0/column0.
No native control is activated, selected or edited. Actual303ab9c2 evidence:
`artifacts/career-native-cache-cursor-table-corrected-result.json`; maintained
driver: `tests/companion/live-native-cursor-table.cjs`. The first setup treated
an MCS unreachable-code warning from constant diagnostic branches as a compiler
failure; it executed Home only. Variable-based dispatch corrected that tooling
preflight without a product change or business-command replay.

The actual Debug613047cd baseline loses classification/direct-context lookup
through a fresh wrapper over the same eligible native parent, stores two cache
entries, and fails to remove the original context/classification through that
alias. Corrected303ab9c2 returns the same classification/context, stores one
entry, preserves separation from a different native child, and removes both
entries correctly. Nearest-ancestor lookup happened to work in the baseline via
the wrapper pool; it was not incorrectly reported as a baseline failure.

The corrected probe also executes the real Host Home cursor operation, then
verifies the actual active panel's registered context through another wrapper
and the real cursor's containment within its native context. This is live native
navigation/Prism-path evidence, not manual NVDA. Evidence:
`artifacts/career-native-cache-identity-eligible-baseline.json` and
`artifacts/career-native-cache-real-cursor-result.json`.

The first partial probe used a native button with empty own TextElement text,
which is deliberately not cached until content binds. That classification
precondition was invalid; the report is retained separately. The corrected
probe requires an eligible parent and preserves the inherited provisional-text
rule. Complete Debug solution builds with zero errors; all 1,570 pure tests and
loader/deployment/player/native API fixtures pass, with no skipped tests.

## Native wrapper identity — F141 and F142

Extended real-native conformance reproduced two further failures: tab subtree
membership was False on a074, and fixture option collection duplicated a covered
native button on889a. Plugin37f99ae5 passes both; an uncovered control still has
count1 and the same covered control now has count0. Evidence:
`artifacts/career-native-calendar-fixture-identity-passed.json`. No synthetic UI
or game business operation is used. Pointer identity also corrects the calendar
container boundary, tactic-preview caption pairing, headerless tile first-child
recognition, pitch subtree exclusion and the diagnostic native cursor marker.

Staff regression passed15states/15clean WCAG axe on889a. Calendar header native
values/availability/neutral-refresh focus passed on37f9. Current templates use
SIStyleSetter for decorative MiddleLayer, where earlier templates used SIImage;
the test now checks those two observed native types. Its old type-preflight
failure is retained. The youth-advice test now checks the actual Performance
Feedback containing panel and selected Plantel tab for Squad Feedback: its
navigation-entry UID is not a distinct containing-panel UID.

F115 still reproduces after that preflight correction on37f9: one advice command
changes the native report row and removes its action, but native loan form and
independently reopened public menu both remain undefined. See
`artifacts/career-native-identity-advice-operation-failure.json` and
`artifacts/career-native-identity-advice-independent-menu.json`. No request or
JavaScript failure occurred. Actual Cancel events are ClosePanel followed by
EventFmxRevert; their native order and provider state have not been rewritten.

F141 corrects deferred cursor restoration to reuse the existing pointer-aware PanelTracker identity helper. Its new three-case regression first reproduced a valid same-native-panel restore being canceled, while true replacement and failed native identity remained safely refused. Full1570pure tests pass/no skips. Cold Debug27944 loads Navigation236709c6 and the real Host comparison accepts a distinct managed wrapper over its actual active native panel. This is native seam evidence plus pure state-machine coverage, not manual NVDA.

F142 is independently reproduced against actual existing game UI, without a synthetic tree: distinct managed child/parent wrappers have equal native pointers, and native VisualElement.IndexOf returns0, yet original TreeWalker reported ancestryFalse and threw both index/direct-child errors. Pointer comparisons now preserve strict containment, occurrence/boundary checks and TableContext row/column ownership. Corrected Plugina0748b75 returns ancestryTrue/index0/directChild0/selfFalse, with actual Host comparisonTrue. Before/after: artifacts/career-native-tree-wrapper-actual-baseline-failure.json and career-native-tree-wrapper-a074-passed.json. Full1570C#/loader/deployment/player/native API contracts pass after the fix. Live selected-squad row/focus/stale-command regression is running.

Native conformance setup first had an ambiguous reflected overload and an MCS LINQ/ImageConversion compilation failure; these were tool preflights before conformance execution, not native crashes. The first row test also refused the empty-Squads Misa-first fixture before any row command; its stronger scenario requires the selected-position/Daphne-first checkpoint. Failed setup evidence is retained.

Previous Releasef747 candidate135538 passed124destinations/8908controls/124WCAG axe, cold5groups/2axe, offer5/9, earlier-slot history8/6, message-return8/3, search7/5, controlled response-loss2/2, completed-loan5/6, club3cycles/3axe, registration4/4, staff3/15 and empty-lineup6groups. Original23saves/32Release files/14owned extras match. These are pre-F141/F142 scopes. Candidate143419 includes F141 but predates F142 and is superseded for final qualification.

F115 remains unresolved in a fresh cold Release: one advice changes the native report to Colocado na lista de empréstimos and removes its action, while both form and public profile menu remain Sem estatuto definido. Exact reports: artifacts/career-current-tabs-release-f747-f115-cold-failure.json / f115-independent-menu.json. Do not infer a canonical value from dispatch or conflate this with the separate earlier direct-menu-after-form mismatch. No provider reset, debug/licensing event or native command replay has been introduced. Full-career, Steam and manual NVDA qualification remain unclaimed.


## November13 continuation — opponent formation and shared native selections

F140 extends the same native ancestry validation to consolidated tab bars. Actual first Recruitment-advice visit briefly included two outgoing technical tabs beside the current pair; no guessed names were introduced. Fresh-checkpoint Debug77f6 full staff driver passes3 groups/15clean WCAG axe across all five categories/ten modes/four repeated visits and exact Misa profile/Back focus. The combined opponent driver passes3 groups/8axe on the same module. Current source pure1567 and68JS pass/no skips. New player candidate135538 (SHA25622705A71C50DA8356ADA2A44E5AA4A905BFEB90E9140514BEC2A80CED0A09E2C) includes all four corrections; cold installation/qualification is now running. Preceding133552 candidate lacks F140 and is superseded.

Separate b351 broad native regression passes16groups/21axe, all nine responsibility categories9groups/9axe, and25native medical tab transitions. These retain their original module scope rather than being relabelled current Release. Preservation verifies23original saves/33Debug files/14owned extras. Current July6 FM27 staff advice uses direct named action buttons, not the older disclosure-radio layout; no such controls are fabricated for coverage.


F137 restores meaningful anonymous expected-formation diagrams using the original FM26 PitchGrid/PitchFormation/keyboard overview. A visible native any-player or goal-keeper marker must own a one-field Position record; unused indicators stay empty. Position-only entries do not fabricate player names, numbers or actions. Named/editable formation contracts remain intact.

F138 fixes selection-disclosure radios that previously shared a page-wide HTML name. Independent IP/OOP native tables could both be selected correctly while the browser silently unchecked the first one on every render. The renderer now reuses the existing per-table radio naming and explicit RadioGroup override. Native selection commands remain unchanged.

F139 was reproduced twice by the expanded regression: a tab changed during multi-frame table composition, leaving captured outgoing radios whose labels now read blank. The renderer revalidates group/radio native ancestry before rendering and requests the existing bounded provisional rewalk when obsolete. No timer, invented label, native replay or TabContext redesign was introduced.

Cold Debug4fc9d9e6 plus Pluginb351b9bb/game4312 passes the full opponent driver:3functional groups/8clean WCAG axe, both eleven-position native diagrams and all six native summaries at every sampled used/faced/row-selection state, independent checked properties/phase changes, isolated arrow focus and exact inverse/reopen. Evidence: artifacts/career-opponent-formation-b351-expanded-passed.json. Two earlier semantic failures and the independent-radio failure remain archived.1567C# and68JS pass/no skips. Shared native regression is running. New Release/cold qualification and source bundle are pending; candidate120356 predates these corrections.

The old whole-tab-empty description was inaccurate: the archived Release body already contained the two native tables/nested controls; current native summary values arrive asynchronously. This finding did not justify rewriting tab extraction. All manual NVDA and actual Steam execution claims remain excluded. F047/F115 and complete-career action coverage remain unresolved.


## June career / F135 full form-history graph

Actual115day February6→June1 and3day June1→June4 transitions each pass5functional groups/7clean axe, with native processing news and exact message return. Eligible Masaka application129118 is submitted once, acknowledged/processed and removed on reopening; actual refusal130442/120day wait is preserved, never relabelled approval. Owned June4 checkpoint Coverage20261113115113371 is new copy14; originals remain unchanged.

FM27 LoanReportCard uses StreamedObjectList_Large bar indicators bound to the same playerform/MatchRating100 data as the original FM26 pip reader. Source indices/axis labels alone omitted all ratings. FormRatingsReader.ReadOrderedSeries reuses its model/realised-root paths; the original roster formatter still reverses recent-first. FormHistoryChart consolidates only a complete verified native list/1..N sequence with its exact two native axis captions and no interactive stops. Existing SyntheticTableItem/AppendStringGrid renders it. No heights/pixels, guessed dates, new chart framework or ARIA grid. Current20point tables preserve raw zeroes and original0.0 formatting.

Debug962 independently verifies4players/80cells against each native NodeProbe binding, all report actions and exact Back/query/source-focus returns:3 groups/10axe, no client/request/CDP failures (career-loan-form-history-962-four-player-passed.json). Release must use this retained native cohort at the same immutable owned checkpoint/date and explicitly acknowledges absent Debug inspection.1565C# and68JS pass. Cold Release/shared124-route qualification and a source bundle including this change remain pending.


## November13 — native loan profile associations and full-Inbox search history

Debug aa5f089b/game2844 completes actual news81482 → Selina Cerci profile → native Back → Escape with correctly associated parent/loan club rows, native AgreedPlayingTime label, original Cerci query and exact message focus:4functional groups/4clean axe, no client/request/CDP failures. Evidence artifacts/career-loan-profile-search-return-aa5f-passed.json. Existing FieldLabelReader caption ownership and AppendJoinedTextParts extend the inherited banner table; native captions stay live. Full-Inbox native history rebuilds the search collapsed, so a verified explicit history continuation reuses the actual SearchButton/TextFieldAdapter once. Another nonempty query or changed native visit refuses restoration. Original history-message focus records retain matching-NewsItem return context through intermediate Inbox bodies.64JS units pass; new cold Release/shared qualification is pending. This is actual Xbox/native evidence, not NVDA/Steam/full-career validation. Happiness content is present in the current native/companion inspection; no unproven card patch was applied.


## Latest November13 career and focus evidence

- Current Releasef18ea741/game4840 shared flows COMPLETE: offer controls5groups/
  9clean axe; actual earlier-slot history8/6; shared message return8/3 with450native
  row-owner descriptions over20All/unread cycles; expanded fresh-search/profile
  return7/5; controlled response-loss recovery2/2. Recovery has exactly two
  intentional aborts, zero unexpected failures and no native action replay.
  Evidence: career-release-f18-offer-controls-passed.json,
  career-release-f18-reused-history-passed.json,
  career-release-f18-message-return-passed.json,
  career-release-f18-expanded-search-passed.json and
  career-release-f18-message-recovery-passed.json. All use the explicitly loaded
  pristine ownedFebruary1 checkpoint; no offer response, Save or simulation.
- Cold Releasef18ea741/game4840 FULL navigator cohort passes124destinations/
  124clean axe/8909actual control instances, zero JS/request/CDP failures and no
  unreadable/chart-only content notes. Actual September19 protected QA,12minutes
  continuous native menu navigation; not business-action execution or whole-screen
  completion. The55generic-word Clube hits include34repeated native navigation
  category captions, column labels/actions, the club-page heading and field/data
  text. No actual generic media names, image-role announcements or technical
  asset-name candidates were observed. Word matches alone were never hidden as
  decorative images. Review: career-release-f18-media-name-review.json. Evidence:
  career-current-release-f18-full-routes-passed.json and matching navigator tree.
  Matrix now consumes this completed raw report with its exact module and boundary.
  An incomplete progress report is refused before writes; native registrations
  remain explicitly unavailable in Release. Previous9310control cohort belonged
  to a different career/date/module and is retained separately.
- Cold candidate084525, Releasef18ea741/game4840, passes5groups/2 clean axe through
  the actual main menu and protected QA load. Developer/unknown endpoints return
  404 without dispatch; support log remains; SaveAs cancels; Alt+1 has one title.
  Actual owned companion parent/path/watch-pid was checked and it exited before
  the sole QA client. Launch tool's targetable-window timeout did not prevent
  actual native startup and was never interpreted as a failed launch/replayed.
  Evidence: career-current-release-f18-cold-passed.json,
  career-current-release-cold-client-ownership.json and
  career-current-release-f18-preservation.json (23originals/32 player files/7extras).
- Latest combined bdfd2d77: pending native offer extended edits5groups/9clean axe
  and actual earlier-slot history reuse8groups/6clean axe pass. Exact originating
  message/action/Inbox row, native/virtual Back/Forward, explicit dismissal/new
  selection branches, real draft/Undo and held-reply/newer input are exercised.
  Zero JS/request/CDP, no offer response/Save/simulation. Evidence:
  career-current-shared-offer-controls-bdfd-passed.json and
  career-current-shared-reused-history-bdfd-passed.json.
- bdfd2d77: dedicated protected empty-lineup checkpoint passes6groups,20native
  selector open/cancel cycles and clean axe. Real Misa assignment is observed in
  row/pitch/name/number, then native removal restores50→49→50rows. Controlled503
  and stalled native-open reply release the gate and recover without a hidden
  selection retry. Zero unexpected JS/request/CDP failures; original phase/test
  selection restored, no Save/simulation. Evidence:
  career-current-empty-lineup-bdfd-passed.json. Repeated refresh timings average
  2805ms/max5654ms in this run; these are full harvests, not individual action waits.
- bdfd2d77: actual BWSL open-window registration interactive4groups/3axe and
  isolated repeated driver4groups/4axe pass. Native row Space25→24, rule counts,
  Anular, confirmation Cancel/exact origin, actual24-player submission/reopen and
  exact25-player inverse/reopen are observed. All original row values/availability
  restored; zero JS/request/CDP failures. Evidence:
  career-registration-open-window-live.json and
  career-registration-repeated-bdfd-passed.json. Native green-check pending caption
  remains unchanged and was never treated as result proof.
- Current pure qualification:1565C# tests and61JavaScript tests pass/no skips,
  plus loader/deployment/player contracts. Logs:
  career-current-qualification-pure-tests.log and
  career-current-qualification-all-js-tests.log. The standard test:unit script now
  includes command-method and startup-recovery cases instead of omitting them.
- bdfd2d77: live-club-history-origin --cycles=5 passes both functional groups and
  three clean axe captures. Actual named header opens Arsenal; real MCI opens
  Manchester City/Joie Stadium; native Back and Alt+[ restore exact originating
  action in all five cycles. No Save or simulation. Evidence:
  career-club-native-origin-bdfd-passed.json.61JavaScript tests pass/no skips.
- d356: expanded search7groups/5axe passes with fresh already-open search, oldest
  body-match77699, linked player profile/native Back, exact query/result/Close/
  Escape/opener and newer-input cancellation. Evidence:
  career-search-native-opener-profile-d356-passed.json.
- d356: real holiday1day and2days each pass5groups/7axe. The second run confirms
  actual numeric2day writes; the first default1day correctly emits no unchanged
  setter. Actual completed loan news81409 and independent Cerci profile confirm
  London City loan. Evidence: career-post-counteroffer-contract-two-days-d356-
  passed.json, career-cerci-actual-loan-completed-news.json and
  career-cerci-completed-loan-profile.json. One new SaveAs/checkpoint is verified
  in career-loan-completed-working-save.json.
- Preservation: career-six-copy-preservation.json verifies23protected originals,
  33installed Debug files and exactly six owned extra saves.

The later seventh owned copy preserves February4 00:00 for open registration;
career-seven-copy-preservation.json verifies23originals/33installed files/seven
extras. The one-day transition reached February4, but strict processing-news
coverage failed because no native rows were sampled. That failure remains in
career-registration-window-day-failure.json and was not rerun/reported as a pass.
An explicit calendar-only harness mode now reports absent message coverage as
unexercised, while default strict mode still requires a complete actual sample.

These scoped passes do not transfer automatically to a later module or Release.
F115's actual native editor baseline disagreement remains open. No NVDA tested.

## November13 — replaced-message history and native offer controls

F125 actual earlier-slot history regression passed8groups/6clean axe on Debug
cd6f79e8 AND26921096/game5204. Exact original action and Inbox-row focus, native
and virtual directions, dismissal, new branches, real draft/Undo and held-reply
input cancellation pass. Current26921096 shared message return passed8groups/
3clean axe with450actual filter-row ownership descriptions across20cycles,
using production DOM readiness and no private probes. Evidence:
career-history-reselection-provenance-26921096-passed.json and
career-history-shared-message-return-26921096-passed.json. Full1565C# and54JS
passed, no skips. Subsequent search refinement F126 is a new module/fresh gate;
it does not inherit those current-module results automatically.

F124 corrected043615/Releasee97752c9/game2992 passes the EXPANDED actual role
regression:5groups/9 clean axe, zero JS/request/CDP failures and no unreadable
markers in retained snapshots. Both possession phases change position and role;
one Undo restores the prior role on the same page while leaving position pending,
actual role popup selects None; the next Undo restores position/dependent disabled
state and a clean draft. Native composed value revisions advance in both phases.
Evidence: career-contract-value-release-extended-controls-passed.json. Original
69c failure remains career-release-dependent-role-undo-failure.json. Shared
contract/finalized-offer variants are separate qualification, not inferred.

New source full1544 C# and52 JS passed/0 skipped, plus loader/deployment/player
contracts. Logs: career-contract-value-live-pure-tests.log, career-contract-value-
live-js-unit.log and career-contract-value-live-js-startup.log. New package cold
5groups/2axe passes at career-contract-value-release-cold-passed.json.

Cold installed candidate041359, Release69c780df/game5256, passed production-package
5groups/2 clean axe and replaced-message history8groups/6 clean axe with zero
JavaScript/request/CDP failures. Exact artifacts: career-history-offer-release-
cold-package-passed.json and career-history-offer-release-history-passed.json.
Release checks public native command results/DOM; Debug-only independent raw
history probes are intentionally absent. A preceding harness run overlapped the
still-finishing native loader and failed No dropdown is open before history
actions; it is retained as career-release-history-client-overlap-failure.json,
not a successful test or attributed native game defect. The isolated rerun passed.

Advice-before-editor is now independently exercised from a restored January
checkpoint: Debugd1589e3b/game27512 passes3 groups/5 clean axe. Actual menu baseline
is undefined without creating an edit session; one native advice activation then
produces available in the actual form and retains it after reopening. Evidence:
artifacts/career-advice-before-editor-d158-passed.json. The default earlier test
still captures editor-before-advice/F115 staleness and remains a failed regression;
the new explicit mode does not mask or replace it.

Further native career evidence on Debugd1589e3b: one actual counteroffer changes
Cerci News80448 to Tratado/Arsenal decidiu negociar and8.25m usage fee. Two real
days pass5 holiday groups/7 clean axe; the club's actual reply News80844 retains
that fee and changes the future fee to625000. One acceptance produces Tratado/
Arsenal aceitou. Evidence: career-cerci-counteroffer-native-result.json,
career-cerci-counteroffer-native-reply.json and career-cerci-revised-loan-accepted.json.
This does not establish completed loan registration. New driver
live-career-counteroffer.cjs has syntax validation only until its first run.

Actual permit refusal80542 reports120days; February3 native permit screen shows
118days remaining. Its enabled/CanSubmit=true staff interaction acknowledges a
request while preserving that restriction; it is not an EventToPluginContext
application event or proof of approval. Evidence: career-february-work-permit-
denial.json and career-february-permit-staff-action.json. No business rules forced.

F115 was narrowed further: Katie's native form selection+Confirm persists on
reopen. A later actual menu change to unavailable is correctly checked in the
fresh native menu, while the editor still retains its previously committed
available baseline. Evidence: career-february-loan-form-apply-reopened.json and
career-february-loan-menu-after-form-commit-selected.json. The stale edit baseline
is real; the menu's selected item has role menuitemcheckbox, not menuitem. Do not
mistake its omission from a menuitem-only query for a different native result.

Debug8c2065a4/game27512 passed the complete replaced-message history regression:
8 functional groups, 6 clean axe captures and zero JavaScript/request/CDP failures.
Evidence: artifacts/career-message-replacement-8c2065-full-passed.json. Exact
NewsItem80448, both history directions, native branch truncation3→2, Escape,
actual draft amount/Undo and a held completed reply followed by newer keyboard
input are covered. Native history entries/index remain read-only; commands are
not replayed.

Debugd1589e3b/game27512 passed native offer controls:5 groups/7 clean axe captures,
zero JavaScript/request/CDP failures. Evidence:
artifacts/career-offer-edit-controls-d158-raw-cache-passed.json. Passive whole-offer
state reads preserve an open deadline popup and produce zero new empty-row
warnings. Native deadline changes and Undo are checked. Both possession phases
select a real position, expose dependent roles and Undo; independent native probes
observe stale raw index3/canonical0 before explicit reopen and raw0/canonical0
afterward. Reopened actual popup selection and a clean native draft are verified.
This cache repair writes only a handler-free, unaliased local UI binding, with
UpdateHandler omitted. It does not submit a transfer or fix F115 loan status.

Full pure suite:1544 C# passed/0 failed/0 skipped; loader/deployment/player
contracts passed. Companion core/message/report42 plus startup/method10 passed.
New Release packaging and cold qualification remain pending. Prior Release route
coverage is retained separately and is not inherited by these Debug binaries.

## November12 — both directions of message/body coordination,59dced20

Candidate221927, Release59dced20, additionally queues a body requested AFTER a
message command has been sent. Native handler origin capture and activation now
share one Unity dispatch. The original failure trace records /body starting11ms
after /message/open; waiting for an older body alone did not close this window.
Dispatched opens count until their actual replies finish; the last reply flushes
one coalesced read, preserving hard refresh intent and never replaying commands.

Pure1513C#/39JS and loader/deployment/player checks pass. Cold Release package
5groups/2 clean axe, expanded message8groups/3clean axe/20filter cycles/518owner
checks and search4groups/2axe pass, no unexpected JS/request/CDP failures. The
additional native case holds the genuine message request before dispatch, asks
for a body, observes opening1/pendingtrue/refreshingfalse and zero late body
dispatch, then releases the single request and verifies exact native pane/focus.
No synthetic native result or body is supplied. Evidence: career-inflight-release-
{package,message-return,search}-passed.json. Further January route/lineup checks
and final handoff remain separate. Earlier fd06 scoped evidence below is retained.

## November12 — actual95day career and January arrival,fd06ec9f

The explicit owned working copy advancedOctober2→January5 through one native
95day holiday confirmation.5groups/7clean axe pass, including150complete
informative processing rows,178category-label observations and real returning
message open/Escape/record focus; zero JS/request/CDP failures. This is genuine
year-rollover progression, not manual management of the assistant-played matches.
Evidence: career-quarter-release-passed.json.

January integration passes3business groups/6clean axe. Actual signing news66026
links to a current Arsenal player record/career row, shirt33 and1.1k weekly
throughJune2028; Back restores its exact link. Requesting Batlle's welcome opens
the native quick chat, the real friendly answer receives agreement and readonly
response focus, End returns to message66026 and reopened news is Treated without
a duplicate welcome action. Native NIn opens closed UEFA registration:25/25,
Confirm disabled and a complete player-row permit restriction with reapplication
30/1/2027. No eligibility or checkbox state was forced. Profile /describe(NIn)
returns its abbreviation; no unobserved tooltip expansion is claimed.

Evidence: career-quarter-arrival-integration.json and linked captures in matrix
F109–112. A third explicit native Save As preserves January in Career Arrival
20261112221057414; loading completion and reopened filename were verified.
All23originals/32installed files match and only the3manifest-owned QA extras
exist (career-quarter-after-arrival-preservation.json). Startup environment
homeDir absence and the old helper's Coverage-only prefix rejection were driver/
guard observations, not native failures. The verifier requires exact Arrival
ownership and its completed-loading/native-filename proof. No full-career claim.

## November12 — unread ownership and confirmed-body message opening

The old message-return driver always used /eval and /nodeprobe, which Release
correctly omits. The driver now records that boundary: Release uses the actual
native-derived data-fm-message-view-id, reading-pane title and observed focus;
Debug can additionally inspect native ownership. --production-readiness disables
that private readiness wait even in Debug. A diagnostic-only timeout is retained
separately from later genuine no-longer-on-screen/unknown-handle refusals.

career-unread-native-owner-failure.json proves a retired registered handle behind
the old DOM during filter/body replacement. The fix retains FM26's message HTML
and defers only an undispatched intent through the existing confirmed-body wait,
re-resolving its actual NewsItem ID once. Native owner/identity guards remain;
new user input, another owner, a missing/ambiguous/disabled record or expiry stops
the intent. A native refusal triggers a read, never another message command.

Debug1a7a39e3: live-message-return-focus --production-readiness --filter-cycles=20
passed7groups/3clean axe,518read-only owner checks and no JS/request/CDP failures.
The test holds one complete genuine /body response without altering it or native
state: Enter sends zero message commands before commit, then exactly one command
opens the actual matching pane; Tab instead cancels and preserves the newer
focus. Native All/unread, exact message return, modal closure and stash release
also pass. Evidence: artifacts/career-unread-fix-native-passed.json. Earlier
intermittent passes and failures remain retained, not silently replaced.

Cold Releasefd06ec9f repeats7groups/3clean axe/20filter cycles/518owner checks
without private probes. The same exact module passes search4groups/2axe and
cold production-package5groups/2axe, with no unexpected JS/request/CDP failures.
Reports: artifacts/career-unread-release-message-return-passed.json,
career-unread-release-search-passed.json and career-unread-release-package-passed.json.

Pure tests:1513C#/0fail/0skip plus loader, deployment and player-package suites;
36JS/0fail/0skip (26message/history/report and10startup/method). The new JS cases
are coordination tests, not mock native-game evidence. Candidate214140 compiles
without warnings/errors and excludes developer tools; cold Release qualification
is tracked separately in SESSION_PROGRESS. No manual NVDA or full-career claim.

Earlier Release7cddd: two registered7day native simulations passed5groups/7clean
axe each,31complete informative processing rows in the first and58actual set-piece
category observations in the second. Real returning inbox messages opened with
exact-record Escape focus. Evidence: career-release-holiday-passed.json and
career-release-category-passed.json. Those runs do not qualify a later binary.

## November12 — actual incoming transfer and holiday boundaries

Release3cfa09f9 was exercised in a separate native Save As career, before any
business commits/time advancement. All23 original saves retain exact hashes,
sizes and nanosecond mtimes. Two newly created working checkpoints are explicitly
recorded in artifacts/career-coverage-working-save.json; they do not replace the
protected baseline. Native autosave was disabled for extended simulation and
confirmed restored through Preferences/reopen before the diagnostic restart.

Actual Aisha Masaka flow: native Brighton counterproposal,150k base/240k potential,
additional fees and30% future-profit clause; accept demands submits the offer.
Independent transfer activity and accepted news agree. Actual incoming promises
and contract Finalizar Acordo reach the pending client response at1.1k/week.
Application/appeal messages expose the actual work-permit refusal and120day limit.
Final native news confirms an agreed January4 transfer/medical clearance/185k
budget deduction. Existing native staff responsibilities finalize the decision;
holiday-managed and subsequent explicit-Continue paths were distinguished. The
player has not yet joined in January and no manual approval button was invented.
Opening the news player's real link and Back restores the exact originating link.

At the pending-permit checkpoint, actual row selection enables Withdraw while
Cancel Proposal remains legitimately disabled. Withdraw really removes the
offer and180k potential budget impact. Native Load without Save restores the
exact saved offer, permit state, cost and date. See career-transfer-in-progress,
career-transfer-withdrawal-inverse-load and career-pending-checkpoint-preservation
artifacts. Driver endpoint/ambiguous-link/modal-precondition observations were
retained; uncertain native commands were not replayed.

New registered production-document test: tests/companion/live-career-holiday.cjs.
An exact isolated --checkpoint is mandatory; default mode only edits/cancels.
Actual cancel/reopen2groups/3clean axe passed. Explicit --commit --days=7 verifies
autosave is already disabled, submits the native form once and observes the exact
October2→October9 return:3 groups/4clean axe, zero JS/request/CDP failures. Three
earlier native3day holidays also returned on selected dates. Original FM26 holiday
profile/shortcut/radios/number field are reused. Delegated matches are not manual
match coverage. Initial date-comparison driver failure was corrected and retained.

Multi-day simulation exposed repeated unreadable ProcessingCard message-preview
subjects/provisional reads. That native template is under active investigation;
successful holiday completion does not establish preview mapping or resolve the
warning. Temporary Debug inspection is separate from Release qualification.

## November 12 — bounded persistent transport and virtualized open

Current Release core3cfa09f9-4b16-4132-a707-9aa7089772d2, candidate20261112-162037.
1,513 pure C#/29 JavaScript tests pass without skips. New transport tests exercise
fragmented/pipelined UTF8 boundaries, malformed second requests, connection policy,
text/binary/HEAD framing and POST/one-request/no-replay behavior. Actual protocol
tests use the game listener, not a fixture server; no native command executes.

Measured production health sequence: original600queries used600connections/2310ms;
first persistent600 used3/853ms. Current12,000 used47/13.73s,11958reused, no
unexpected JS/request/CDP failure. Actual raw protocol7groups pass: complete
GET/HEAD404/GET ordering; per-request authorization; HEAD/events405; incomplete
POST400 before dispatch; multibyte body/next request;256request cap;15s idle close.
No system networking/security changes and no uncertain native command replay.

The new transport regression independently found a real6208native selector refusal
after3full50row harvests. It was not a TCP failure. Table dropdown preparation
re-scrolled on each retry, while ordinary CellHandle actions already scroll once.
Current3cfa scopes the scroll to one explicit opening, revalidates original native
row/context and observes readiness within CellHandle's1000ms budget. Twenty
full-harvest/open/cancel cycles passed, each retaining50rows and exact origin;
real Misa selection/reopen/removal restored50→49→50. One clean axe; no fake enable.

Current exact module:124destinations/8907control instances/124clean axe plus
15scoped suites/60groups/39clean axe. Suites: startup, lineup,40native database
paging steps, search,6controlled one-POST command failures, sustained health,
raw protocol, Actions/medical menus, card swap/inverse,12finance areas/budget
cancellation, club history, overwrite/medical confirmations, native progress,
sound setting inverses and historical replay. Actual selected passage/Alt+I,
resume to goal/scorer/assist, five-goal fulltime and same-day Portal return passed.
All audio levels/switches returned exactly to baseline. Zero unexpected JS/request/
CDP failures.23protected saves hash/size/mtime and32receipt hashes match/no extras.

Evidence: virtual-open-final-regression-summary.json and *-passed.json in artifacts.
Individual loading-progress report has no module field; uninterrupted production
pipeline/native process identity is recorded separately. Developer native eval/trace
remains outside Release; actual CDP/DOM/native outcomes are used without implying
internal registration inspection or manual NVDA. Retained setup boundaries include
incorrect raw Host without8787, an expected-Portal helper starting in Messages/
Tactics, and initial Live pump/root before native MainMenu. Corrected helpers
observe actual destinations/readiness; no game command was issued on those setup
failures. The real6208lineup failure remains separately archived.

Historical Windows SYN cause, real Steam, external clean machine and exhaustive
career/business coverage remain unproved. These scoped passes do not establish
every screen/state or all future versions. Do not erase older failed evidence.

## November12 compatible builds and cold startup recovery

Current pure suite:1499C# and26JavaScript tests pass with zero failures/skips.
The20new compatibility cases use actual emitted managed PE APIs and synthetic
Xbox/Steam installation fixtures. Additive APIs, differing assembly versions and
store/build labels pass; changed methods/constants/layout, malformed contracts,
invalid DOS headers, stale interop and incompatible loader/family conditions fail.
These tests do not establish actual Steam gameplay. The offline contract builder
now refuses a stale BepInEx cache before capturing deployment requirements.

Three C# waiting-document checks and seven JS execution tests cover escaping,
Live-only reload, non-Live/HTTP/connection/JSON failure recovery and a bounded
nonoverlapping health request. Static root routing was corrected to return this
full document on temporary unavailability, rather than raw error text. No native
command is retried. The first early-root test's15second timeout is retained in
artifacts/api-production-initial-loading-timeout.log; its exact HTTP health state
was not captured. Cold-boot test setup now observes #fmroot for up to120seconds,
while ordinary action timeouts remain unchanged.

Normal Xbox cold startup of core6ea0a731 began at Loading, recovered through the
actual production document, loaded only a protected QA checkpoint and passed
Save As/Cancel, Alt+1/Messages, denied developer routes and two clean axe scans.
Its lineup regression passed six groups/one axe:50native rows, real Misa assignment,
reopen/cancel, exact removal inverse and bounded controlled transport-failure
recovery. Search passed four groups/two axe including direct native field focus,
real filtering, caret preservation, clear/close and held focus cancellation.
No unexpected JS/request failures. Its124destination walk is still running.

Final package20261112-124439 cold-started normally as coref774165c (game2396).
Its fresh startup passed2 clean axe, lineup6groups/1axe and search4groups/2axe.
The full124destination/8895control-instance walk passed124clean axe with zero
unexpected JS/request/CDP failures. Production menu actions passed6groups/4axe,
including coach/player Actions, nested menus, country Back/focus, localized gauge
and all five medical severity views. Card swap/reopen/cancel/default inverse passed
1clean axe. Finance passed5groups/13axe (all12destinations, budget cancellation
and original amounts); history5groups/7axe; confirmations3 groups/3axe;
loading1group/1axe with actual0%,3%,25%,95% updates and synchronized DOM values.
Historical replay passed5groups/4axe: keyboard native passage selection/Alt+I,
resume to official goal/scorer/assist, native fulltime five-goal report, one score
h1 and same-day Portal return. No career simulation, Save or preferences edit.
Ten scoped suites total41groups/38clean axe in addition to124destination scans;
zero unexpected JS/request/CDP failures. All23protected save hashes/sizes/mtime
and32installation hashes match after replay, no extra saves.

Retain the two Release test-driver boundaries: direct /subtree and indirect /gui
calls were correctly refused404, without native failures. The driver now records
developer-only type/subtree correlation outside the Release scope and checks the
actual localized zero-count medical result in the production DOM. These exclusions
are explicit in the report; developer introspection is not presented as tested.

Source guard hardening passed all1499pure cases. Existing route/action evidence below stays
scoped to its native module. Release-capable menu/card tests explicitly record
developer-only native introspection outside the run; they never call absent probes
or present the excluded developer guard as tested. Manual NVDA remains waived.

## Production candidate, local clean interop and cold guards — November12

Current pure suite1476passed/0skipped,19JS passed/0skipped. New meaningful checks
cover bounded concurrent UTF-8 logging/rotation/I/O failure, compiled Release
compiler/probe exclusion, native identity/pair/update/mixed-pair/payload guards,
MVID/timestamp-independent interop contracts with API mutation refusal, SDK-free
player entrypoints, missing config, exact config restoration/changed-file refusal
and bounded local credential-field-redacted diagnostics. Inherited nullable/test
warnings remain visible in fresh builds (227latest), not silently suppressed.

Official BepInEx793/Cpp2IL regenerated178interop assemblies from metadata39; every
byte hash changed, every declaration/signature/layout/attribute contract matched.
Source game/loader hashes matched, native startup passed, and full fallback check
took50.5seconds. The Unity base-library ZIP was reused. This establishes local
regeneration, not external clean-machine/Steam qualification. Original interop is
backed up locally; proprietary generated binaries are excluded from release assets.

Native first and repeated cold installations exercised player installer/removal
and restored exact original BepInEx configuration. Early internal installer defects
(empty byte-array becoming null; key regex losing CRs) were fixed and covered by
entrypoint/native-cold evidence. The first receipt was repaired only after exact
equality with the corrected original-derived profile; original receipt was retained.
Later logging receipts survived cold startup unchanged. No game/save/profile data
was installed or modified by the deployment scripts.

NativeBuildGuard accepted the real qualified files and refused an older payload
binding without Unity initialization. Cold Host logs verification before core mount;
unknown builds do not reach the separate non-inlined injection/hooks method. The
compiled .NET10 companion exited0 for an already-missing watched PID. Actual
unsupported-game dialog presentation was not claimed as a live game test.

Release a5e21040 passed124destinations/8909control instances/124clean axe. Bound
fd85ee7b then independently passed124destinations/8908instances/124clean axe plus
6lineup groups/1axe and4message-search groups/2axe, with no unexpected transport/
JavaScript failures. Native registration introspection is deliberately absent in
these Release cohorts; prior Debug registrations/business actions are not inherited.
Reports: production-a5-route-audit.json, production-fd85-complete-route-audit.json,
production-fd85-lineup.json and production-fd85-message-search-focus.json.

Later core5a5bd383 extends the FM26 panel observer with native semantic/interactivity
eligibility. Actual boot and protected QA reloads log GameVersion, Watermark,
IntroPanelBackground and GameWorldBackground as noninteractive presentations without
cursor/history changes. No empty-background warning or observer exception appeared.
The completed5a5rerun passed124destinations/8892control instances/124clean axe,
6lineup groups/1axe,4message-search groups/2axe plus startup smoke/2axe. No duplicate
IDs, multipleh1, content fallback, generic decorative-media leads or unexpected
JS/request/CDP failures. Evidence: production-final-regression-summary.json and
linked raw reports. Original protected QA was reloaded, Save As/Cancel verified,
then quit normally.23saves remain hash/size/mtime exact, no extras;31receipt hashes
match. Final normal Host-owned startup passed separately: native MainMenu/game21492,
core5a5bd383 Live, one companion4612/compiled root+client,9227closed, no inherited
debug arguments, native pair/config receipt exact, no unexpected startup errors.
See production-final-normal-handoff.json and production-final-normal-disk-preservation.json.

The initial production smoke mistakenly counted its explicit POST refusal probe as
an automatic DOM mirror. Original partial evidence remains; corrected GET refusal
plus zero automatic POST assertions pass. Final cold smoke includes MainMenu native
protected QA load, Save As/Cancel, Alt+1 single Messages title, developer/unknown404,
support log and2 clean axe. Automatic tool review blocked requested WebView2 debug
port launches without a specific reason. Normal owned WebView2 startup and fresh
sole headless Edge production UI are distinct evidence. No manual NVDA, simulation,
save submission, Steam, whole-career or complete business-operation claim follows.

## Latest verified normal handoff — November12, ad65c959

The native game remains Live in PID3208 with productionad65c959 and one normal
owned companionPID22176. The diagnostic UI was replaced after exact owner/path
checks;9227 is closed and no UI automation/socket watcher remains. Fresh normal
Portal DOM(4tables) was observed after clearing only the dev inspection cache.
Original protected Dialog Regression career was reloaded natively without Save,
verified through Save As/Cancel.23protected saves remain byte/size/mtime exact,
no extra saves;32receipt hashes and original native assembly/metadata pair match.

Current build0warnings/errors;1451C#pure and17JS tests pass with0skips. Current
native qualification:13functional suites99groups/73clean axe, plus124destination
views and2explicit same-module registration follow-ups. All124final records are
coherent,8906control instances/7contexts; no duplicate IDs, multipleh1, unreadable
chart/table fallback, false-enabled-native leads, image-role noise or unexpected
JS/request/CDP failures. Previous1924/e6 results remain separately scoped.

The full card cycle executes25alternatives plusdefault=26actual content types,
27clean axe, native title/text/current-selection/reopen/exact-focus checks and
EXACT original Data Hub native snapshot inverse. Current empty-lineup6groups/1axe
again proves50rows, actual Misa16 assignment50→49→50 and bounded controlled
transport-failure recovery. Original native Quick/mod-sound settings and nine
established viewing preferences were verified without writes. One initial
supplementary assertion conflated MatchShowNames with MatchShowAllPlayerNames;
that failed diagnostic is retained, actual extra field recorded without claiming
an unavailable historical baseline. No setting was changed to satisfy a test.

Evidence: current-ad65-native-card-options-cycle-passed.json,
current-ad65-empty-lineup-passed.json, current-ad65-normal-owned-companion-restored.json,
current-ad65-post-normal-handoff-preservation.json and current-ad65-v10-complete-
route-review.json. Matrix102targetedflows still has0fully validated whole screens
and no complete business-action count. Full conditional-state/career and Steam
qualification remain unestablished; the mitigated Windows10060 root cause remains
unknown. No integral completion, zero-known-issue or manual NVDA claim. Graphical
appearance/clothing was excluded. The standing master audit request remains valid.

## Captioned native training arrows corrected —ad65c959

This is the current production qualification boundary. The1924 v10 destination
walk found two literal Arrow, image paragraphs in SquadScreen's training tile.
The agent cooperatively stopped after71captures/70coherent to investigate/fix
immediately. This was neither a physical user Escape nor a completed route.

The viewed native screenshot and tree show green up1 and red down2 beside the
complete localized improvement/regression captions. Extend the existing
ElementBridge captioned-image classification for this exact IndividualTraining
component only, while its own Title/Value are visible/bound and tooltip empty.
Other arrows, meaningful tooltips, missing captions and unknown values are kept.
No new HTML renderer, graphical edit or value/control removal was introduced.

Current ad65 build has0warnings/errors,1451pure passed/0skipped and the loader,
receipt and mixed-profile guards pass. Receipt-aware Plugin reload and runtime
reuse6exact/4adapted pass. New registered TrainingArtwork passes2groups/1clean axe:
actual game arrows remain painted, native1/2 and both official captions remain,
and a detached real-before comparison proves all other text and every control
name/order unchanged. No JS/request/CDP errors, Save or simulation. Evidence:
current-captioned-training-artwork-native-passed.json and live-training-artwork.cjs.
The first supplementary ancestry diagnostic hit an mcs metadata import error;
its corrected readonly query passed. That boundary is retained, not a game failure.

A related ten-case native/browser qualification and fresh full124destination
inventory-v10 walk are now running on ad65. The preceding1924 completed25cases/
126groups/98clean axe plus25medical transitions/110valid guards remain separately
scoped historical evidence; its interrupted route is not inherited. Original
native QA no-save restoration, final preferences/protected-save/receipt checks
and normal sole owned companion handoff remain due. No whole-screen, complete
career, Steam or manual NVDA qualification is claimed.

## Native pre-career corrections and current qualification —19242e9a

This is the latest qualification boundary; older dated sections below retain
their historical module/results and may contain superseded pending wording.
Production19242e9a builds with zero warnings/errors;1451 pure tests, zero skips,
and runtime reuse6exact/4adapted pass. Frontend source is unchanged since the
35f17-JavaScript-test pass. No permanent assembly or native package was changed.

Actual pre-career inspection found that the inherited Start Journey profile's
Database options rename erased the selected native Football Manager27 caption.
Remove that rename and retain the original native button, label and action.
DatabaseSelectionCard also adopted hidden FMPedia chrome as its page title.
ServerText now checks ancestor visibility and reuses its existing visibility-
pruned text traversal. The observed ApplicationProgressPanel uses the existing
mod-authored Loading title mapping, preserving native progress/caption content.

Advanced setup has the additional real structural gauge pair
[help icon, field caption, styled radial, own status]. Extend the existing
RadialGaugeAdapter pairing for that exact layout: retain the separate official
processing heading once and present its own Veloz:88of0to100 without detached
status or duplicate punctuation. No native value is hidden or invented.

Registered PrecareerSetup passes4groups/4clean axe on1924, zero JS/request/CDP:
native database caption/action/Close; correct Base de Dados title; actual3nation
rows; all5native continent radios and named country checkbox states; South Africa
selection/inverse; Cancel restores original rows and Start Journey. No database
load/Confirm, world/career creation or excluded appearance edit. The registered
initial advanced title was already ready; do not claim a separately sampled
transient loading title. Evidence: current-precareer-setup-registered-passed.json,
current-title-hidden-fmpedia-before.json and current-precareer* native captures.

Both reachable current GameplayCard and AdvancedSetupCard nation rows use
reference-bound generic CellHandle/RuleGroupReference, not legacy bespoke ordinal
LeagueRowHandle. Native hidden-old-table refusal and legitimate controlled-league
disabled reason were verified earlier. No demonstrated legacy retarget defect,
dead-code deletion or invented native choices resulted from that investigation.

Current1924 dedicated empty-lineup regression passes6groups/1clean axe: all50
native rows, controlled failed/stalled transports, actual Misa assignment with
native shirt16, reopen/cancel and native remove inverse back to50rows. No JS,
uncontrolled request or CDP failures. The complete log emits the report after
final assertions; unlike most suites, lineup.json has no success property.
Evidence: current-1924-empty-lineup.log and current-1924-empty-lineup-passed.json.
The original protected Dialog Regression checkpoint was then loaded natively,
declining one Save prompt, verified via Save As/Cancel, with no Save/simulation:
current-1924-empty-lineup-original-restored.json.

The preceding35f13-case targeted qualification completed63 groups/39clean axe
as an explicit Attribute prefix plus ConditionDate-and-later suffix. Its initial
date final-reopen assertion sampled provisional native binding; the corrected
driver waits for actual row readiness. Both failed diagnostic boundaries remain
retained. Separate DropdownFinalRefresh3/2 passes and the original uncontrolled
Attribute case now passes6/3. The ordinary date suite deliberately tests one lost
response; do not label that controlled failure an uncontrolled native error.

Current1924 functional qualification completed25suites126groups/98clean axe,
plus25medical native transitions/110valid guards(max5159ms), as an explicit12case
retained prefix and13case completed suffix. See current-visible-title-functional25-
before-v10-route.json. The obsolete club-gauge expectation failed and was corrected
from actual native Global evidence; that boundary remains retained. The initial
v9route was agent-stopped after24coherent captures to include native image-role
paragraphs; no user Escape or native failure is inferred. A fresh full inventory-v10
walk is running separately. Do not inherit35f/e6 results onto1924. Final original
native reload/preferences,23protected
save checks,32receipt hashes and sole normal owned companion handoff remain due.
No whole-screen, complete career, Steam or manual NVDA validation is claimed.

## Prior-commit focus race corrected —35f5a6ad

The current5a relevant cohort found an uncontrolled AttributeCondition failure
after native preset20: the next genuine options response arrived, but the select
never became ready. No JS/request/CDP failure occurred; the original query was
canceled/restored. It remains retained as a failed run, not qualification.

A separate exact native reproduction retained one genuine open response across
the naturally firing2s table-commit follow-up. That preceding callback blurred
the newly focused select while FM.dropdown.pending was true. The normal response
ownership gate then discarded valid options because focus had moved to BODY.
This is distinct from the older Windows10060 pre-HTTP transport observation.

The surgical35f fix keeps the inherited final refresh but prevents its blur when
a new pending/browsed dropdown owns focus. Registered DropdownFinalRefresh passed
3 groups/2 clean axe with genuine delayed-reply and already-loaded variants: focus
and owner survive, real options are adopted, no native command replay. Exact
native15 inverse and original query restoration pass; zero JS/request/CDP.
See current-dropdown-final-refresh-registered-passed.json and
current-dropdown-final-refresh-focus-native-reproduced.json. An earlier attempt
observed a different prior timer and did not reproduce; it is retained separately.

35f build0warnings/errors,1451pure0skip,17JS and runtime6exact/4adapted pass.
The13-case relevant native cohort is now running, starting with the uncontrolled
attribute case that failed, then date, identities, menus, fixtures, proposal/date/
contract workflows and gauge contexts. Do not inherit5a partial or e6 full-route
results onto this module. Native legacy pre-career league investigation, current
empty-lineup, original QA no-save reload/preferences and final protected-file/
receipt verification remain due. No NVDA, Steam or whole-screen completion claim.


## Native condition date and styled gauge corrections —5a1f6916

Actual native contract-date selection was missing from the specialized condition
HTML: the visible DateSelectorWidget was reduced to readonly19/9/2026. Reuse the
existing DateField disclosure/calendar/native commit session through a realized,
reference/context-bound ConditionRowHandle. Both date endpoints retain the original
DOM state capability; captured native condition guards protect intermediate steps
and a separate adjusted-value guard permits/validates the observed own commit.
Ordinary date fields retain their shared renderer/session.

Registered ConditionDate passed5groups/2 clean axe, zero JS/request/CDP: actual
menu Data de Final de Contrato produces row Contrato Expira;19→20→19September2026
is independently confirmed in native dateSelectedText and DOM, exact focus returns,
calendar reopen/Escape and logical E→Ou→E work. Old-value capabilities and retained
old date DOM after native reorder refuse both calendar and set operations. Original
sole Empréstimo/Listado query restored by native Cancel/reopen, no Apply/Save.
See current-condition-date-registered-passed.json and live-condition-date.cjs.

Native league processing also revealed a missed common gauge pair:
[SIStyleSetter[SIRadialGauge], SIText Veloz]. RadialGaugeAdapter now pairs the own
status and numeric value, retaining the separate official field caption once.
Registered ca LeagueGameplay passed5groups/2 clean axe, native pair/value100/0–100,
real choices/cancel, gender switch/old hidden command refusal and original rows.
England Delete is legitimately disabled with its official controlled-team reason.
Current GameplayCard uses reference-bound CellHandle, not legacy LeagueRowHandle;
the latter pre-career path remains separate. An immediate provisional empty-body
read and a persistent-Node assertion realm mismatch are retained as diagnostic
boundaries, not game failures. Actual readiness/native follow-ups passed.

5a build0warnings/errors,1451pure0skip,17JS and runtime6exact/4adapted pass.
Current12-case relevant shared regression is running independently from preceding
e6 full25functional126groups/98axe and124coherent schema8 route captures. Matrix
base remains scoped e6,124destinations/8896control instances/7contexts; these are
not complete business-action or whole-screen validation. Original native QA no-save
restoration/preferences/final protected files and current empty-lineup remain due.
No manual NVDA or Steam claim.


## Current native rule and attribute checks — November12 00:36UTC

Production e6a5be64-6504-44f4-9684-8ead93bbd876: registered AttributeCondition
passed6groups/3clean axe, zero JS/request/CDP failures. It uses the game's owned
WebView2 and native draft only: real Cantos picker; repeated preset popup cancel/
reopen; native10/inverse15; exact native15→16→15 with independent native value read
and DOM/focus confirmation; native button availability at real endpoint presets;
remove/Cancel/reopen original Empréstimo/Listado. No Apply, Save or simulation.
Run scripts/test-web.ps1 -AttributeCondition with FM27_COMPANION_CDP set to the
sole owned diagnostic client. See current-attribute-condition-registered-passed.json.

Preceding486 registered ConditionIdentity5groups/3clean axe and DuplicateCondition
5/2 passed with native rule reorder, same-reference distinct predicate content,
old DOM after genuine server composition refusal, semantic moved-row focus and
original query restoration. Current e6 wider regression is in progress and is
recorded independently in current-rule-context-shared-cohort-summary.json.
1451pure0fail0skip and loader/receipt/profile guards pass on e6; runtime6exact/
4adapted sources and built/installed/running identity match. Source inspection or
a clean render is not a native action result. NVDA waived; no manual NVDA claim.

## Earlier fixture/header checkpoint —857f73ae

Earlier registered result (November11 22:18UTC):857f73ae FixtureIdentity PASSED
4groups/3clean axe, four native keyboard selection/inverse pairs, exact focus and
one checked radio, all36fixtures, actual Leicester club destination/Back and
hidden-list stale-command refusal. Zero JS/request/CDP failures.32receipt hashes
match;6exact/4adapted central sources match. Evidence current-fixture-identity-
checked-registered-passed.json.26-suite shared cohort is now running on the same
module; do not inherit old module coverage or interpret partial native tests as
full screen validation.

## Current diagnostic isolation and card availability —279274ed

An actual diagnostic request reproduced a destructive inherited side effect:
/read reset40live command registrations and41value sources to zero, cleared the
native dropdown owner and closed its popup while the companion DOM remained.
ReadingView no longer calls the document-replacement BeginBody operation.
Registered actual repeat passed4groups/2 clean axe:40/41 entries, native popup/
owner/depth/focus and every preference retained; Tactics independently preserved
198commands/67values, pitch count1/editabletrue, and native commands still work.
The failure and successful cleanup are retained separately. This is not a claim
that it caused every prior user timeout. Evidence current-read-isolation-before-
failure.json and current-read-isolation-live-passed.json/live-read-isolation.cjs.

The inherited tile-title renderer also unconditionally registered fixed native
SIButton wrappers. Actual Recruitment Contracts was disabled by its native
parent template while authoritative HTML exposed an enabled action. It now uses
the existing native SIText/TextAdapter heading; all real values remain in order.
Carousel headings reuse the same tile path and Open respects native availability.
Available Clauses still opens actual RecruitmentClausesCard and inherited Back
restores exact origin. Current279 registered TileAvailability5groups/4clean axe
passed, separately from earlier b503 manual2axe/registered5/4. Native screenshot
was visually inspected; native fields/actions remain the primary evidence.

1451pure tests pass0fail0skip, current build/reload0warnings/errors, named runtime
reuse6exact4adapted and32receipt hashes match279. Current native route audit
completed124destinations/205tables/9056form-control instances, all clean axe/pt,
no content-fallback notes.122registration captures were quiescent;2overlapped
SSE and still need named read-only rechecks before a qualified total.3557coherent
native availability comparisons showed no mismatch. These are instance counts,
not unique executed actions or whole-screen/business coverage. Broader exact-
module tests continue in current-diagnostic-read-shared-cohort-summary.json.
Earlier incomplete cohorts and driver caption-revision/report-schema boundaries
remain separate; do not inherit them as passes. No NVDA/Steam/full-career claim.

A working-tree-only extraction makes the existing initial static error document
independently testable. Its behavior is unchanged and not yet deployed/tested.
The planned component check serves one actual production-builder error document,
then requires real backend/SSE recovery; it injects no native exception/method
patch and adds no alternative server. This is separate from native crash cause.
## Current selected-language correction —2d802caf

The companion now declares the actual selected game language in its initial
HTML and each committed body update. Native resource names are converted to
standard tags through the shared DocumentLanguage helper. All21 installed
native preference records were inspected; actual US English and Latin American
Spanish aliases retain en-US/es-419. Unknown custom resources remain und.
Native defaultCulture stayed pt-BR during English selection, so Windows/culture
is deliberately not used. English mod-only loading/error pages remain English.
The inherited FM26 shell, refresh, controls and one SSE connection are preserved.

Manual evidence includes fresh en-US and actual Confirm to pt/en/es-419,3clean
axe, original Portuguese/allQuick preferences restored and all23 save hashes/
sizes/mtimeNs unchanged/no extras. First a7e01f0a registered repeat passed5groups/
4axe. Final2d802caf repeat also passed5/4; MessageReturnFocus repeated4/3.
The current exact-module shared/124destination route cohort is still running,
not inherited from earlier modules.1451 C#pure and17JS units pass0fail0skip;
final solution/reload0warnings/errors, runtime6exact4adapted/32receipt hashes pass.
An earlier build's227 inherited TEST warnings remain in its raw log.

Evidence: current-document-language-live-passed.json, current-document-language-
registered-first-passed.json, current-document-language-final-cohort-summary.json,
current-document-language-final-receipt.json, native-choice-fields.json and
DocumentLanguageTests/live-document-language.cjs. This is four exercised native
language variants and full installed identifier mapping, not all language/game
business branches, NVDA, Steam or whole-screen/career qualification.
## November 11 — current message-return correction and signed-contract evidence

Production Plugin da8731e4-b38f-4ff3-96d3-3f1cec5b35a6 corrects the reproduced
Portal-to-Messages focus loss using the existing native NewsItem identity in the
original FM26 message module. Original HTML ids/parents can change while the
record survives. Unique record matching, Unread next-row/empty-filter fallback,
new-input protection and stale HTML stash release retain the inherited UI.
Actual manual validation passed5groups/2 clean axe; registered MessageReturnFocus
passed4groups/3clean axe.17 production JavaScript units and1420 C# pure tests
passed, zero failures/skips; build/runtime and all32receipt hashes passed.
Evidence: current-message-native-return-live-passed.json,
current-message-native-return-registered-passed.json and production unit source.
The first registered readiness failure and intermediate-destination/startup test
boundaries remain retained. Shared current-module regression is still running;
previous a7 full destination/two-match cohorts are not inherited by this module.

Actual player decision completed independently: Lotte's September23 signed news
and reopened native profile agree on2,9m € p/s through June2029, replacing the
original2,2m/June2028. Pending offer had reopened before the final decision; the
withdrawal option disappeared after signing. Evidence current-contract-player-
decision-passed.json explicitly separates a7 signing from da873 message follow-up.
Original protected career/date/profile/autosave preferences are restored and all23
save hashes/sizes/mtimeNs unchanged/no extras. No save submitted, no pending inverse.
This validates one actual renewal decision, not all contract/transfer branches.

The document-language defect recorded below was subsequently fixed in2d802caf.
See the current selected-language section and evidence; this earlier da873
snapshot is not a pending-language statement or current-module coverage claim.
No NVDA, Steam or complete-career/whole-screen/zero-bug claim is made.

## Latest final-module regression evidence (November11)

The installed a7a20378 source/build/runtime and all32 receipt files agree.
Build: zero warnings/errors. Pure tests:1420 pass/zero fail/zero skip. Actual
production FM.core JavaScript units:7 pass/zero fail/zero skip; the deadline
microtask case first failed before its guard. These units do not simulate game
integration. Current-history-deadline-final-native-passed.json records7groups/
7clean axe including actual held-body shortcut/native-button Forward; separate
pending-input cancellation records1/1 and zero dispatched Forward requests.
Current-history-deadline-cohort-summary.json records12shared suites62groups/
46clean axe. Additional current-final contract6/4, loan6/3, advice12/6,
expanded preset identity6/5 and empty lineup6/1 reports passed actual native
state changes and explicit inverses or original checkpoint restoration.

The full route source and read-only incoherence recheck together establish124
coherent native destinations/7contexts/9051HTML form-control instances/205tables,
8523 actual registrations and20 native event-context types. First96 retained
captures plus28 named quiescent rechecks are an explicit two-phase cohort, not
one continuous run. Enabled literal act handles require a registration; mod
helpers and legitimately native-disabled controls may lack one. No leaf action
result is inferred from an event registration. The matrix retains74conditional
flows and zero wholly validated screens; business-action total is unknown.

Current-final-empty-lineup-passed.json is the actual fresh raw report:6checks,
one clean axe, no unexpected JS/request/CDP errors, strict owned checkpoint and
MVID. Its schema has no success flag. The wrapper's wrong output filename after
suite completion is explained separately in its validation report, not rewritten
into native failure or a fabricated raw field. Native Misa selection then removal
restored all50 original rows. The exact original Dialog Regression career was
reloaded without Save; current-final-original-save-preservation.json verifies
all23 original SHA256/size/mtimeNs and no additional save at16:09UTC. Subsequent
final-module two-match qualification PASSED and restored the original career,
every recorded changed preference and all23 files again. See the named evidence
below; no original save or permanent simulation was submitted.

### Two complete fixtures on the final module

Current-final-two-matches-one-sse-passed.json records actual protected Continuous
SSE checkpoint playback on a7a20378: BLU1-3ARS90+4 and CHE3-3ARS90+3. Both
kickoffs, four halves, fulltimes, pre/post interviews, reports and native career
gates ran on the SAME existing EventSource. Distinct actual native match Pointers
and a new goal at event197 below previous1846 prove reset without reopening the
client. All6second-match goals have actual matching goalfor/goalagainst delivery;
10native goals across both matches include penalty, red card, stoppage minute
and assists. The first initial sound payload preceded instrumentation and is
not claimed. Actual halftime Smith->Holmberg persisted in both native phases
after reopen and entered the engine as substitution917. Injured Misa was refused
by the game, removed through its real menu, then submission was permitted with
the appropriate competition-specific8/12 and8/9 warnings. No rule was bypassed.

13clean axe observations include one repeated first preselection scan; no rule
was excluded. Zero JS/request/CDP failures, source errors or reconnect opens
since observation. Temporary provisional numbered formations/incident labels
resolved through existing native names/SSE; no speculative production patch.
Early Enter-on-radio, expanded-menu locator changes, mcs import error and REPL
cross-realm assertion are retained driver boundaries. Static-body settling timed
out AFTER successful kickoff while the match advanced; kickoff was never
replayed and its exact timestamp is bounded rather than invented.

Actual autosave was disabled and reopened before simulation. The exact original
Dialog Regression checkpoint was loaded afterward with native No-save choice;
filename verified/Cancel, original September19 19:45 restored. Actual Summary,
dynamic highlights, live speed2/x1, replaystrue, autosavetrue/weekly and all other
recorded quick/live values were Confirmed and independently reopened. Current-
final-two-matches-original-save-preservation.json verifies all23 SHA256/size/
mtimeNs and no additional save. No NVDA/Steam/full-career/zero-failure guarantee.

## Native observed tab history and rapid focus regression (November11)

The final a7 native suite passed seven groups/seven clean axe scans,
including BOTH inherited shortcut and actual native Forward while a genuine
Portal response was held. That response really lacked a history header; a later
confirmed body supplied readiness. Current-history-deadline-final-native-passed.json.
Exact native options, original rows, required single-command counts and exact
origin focus agreed, zero JS/request/CDP. Twelve shared suites subsequently
passed62groups/46clean axe on this exact module, with separate actual pending-
input cancellation1/1. Final source also fixes a deadline microtask race; the
earlier e483cohort was completed before deploying it. The actual FM.core Node VM
unit first reproduced expired dispatch (5pass/1fail), then passed seven cases
with the guard. Run npm --prefix tests/companion run test:unit. These controlled
clock/availability tests are unit coverage, not real-game evidence; the named
final a7 live regression above was completed afterward.


The original failure was real: eight passive samples over five seconds retained
native group0/General after returning from an editor opened from Training1.
Later investigation proved that opening arguments can stay2 after actual local
General0/Training1 selection, and PanelHistoryNode is a native value type whose
getters box distinct copies. The original6a5 raw-argument/Pointer attempt is
superseded. Its two persistence passes and13-suite68groups/47clean-axe cohort
remain named evidence, but counter0 did not exercise corrective restoration.

Current production captures actual native option values before validated actions
and matches official history slot/PanelID/Identifier on return. Actual4675 checks:
General0 -> future preview -> Back issued one native command; Training1 ->
unsaved editor -> Back issued one; Fixtures2 -> Blu-neri club -> Back issued none;
latest General after Training/Fixtures issued one. Opening2 remained unchanged,
actual native selections and complete original rows agreed, and exact native
fixture/week/club origin focus returned. No template creation or game Save.
current-history-value-identity-{general,training,fixtures-and-general}-passed.json
and current-history-value-copy-native-findings.json preserve these observations.
The training artifact records focusAtFileWrite after a later intentional tab
change; its separate tool observation, not that field, proves weekly return focus.

Forward initially bypassed restoration and returned native2 instead of observed0.
8029 uses the same bounded landed-selection path for both directions, preserving
the distinct virtual message Forward behavior. The new actual native test proved
General Back again and Forward option0/unchanged argument/one command, then found
a rapid Forward focus loss. Passive reproduction with a fully arrived parent body
restored exact focus; the failure had begun Forward from the stale outgoing DOM
index while the native Portal title had already arrived.8d1c sends the requested
history command once after that existing body and retains cursor memory across
its intermediate index. No fixed delay or command replay. Final build0warnings/
errors,1420pure0fail0skip, loader/receipt/profile guards and runtime/hash audit pass.
Fresh native rapid-history and broader regression are in progress; F071 is not
fully qualified. NativeHistoryTabs is registered in scripts/test-web.ps1.

The6a5 NativeDestination first run also saw date-only rows while native selected
Training1 was correct. Actual passive delivery populated all35 original days in
about1.5seconds without manual refresh or another command. Its driver now waits
for complete native content. This distinct readiness boundary remains recorded.

## Native input dialog and custom-plan persistence (November11)

The actual NameTrainingScheduleDialog showed its internal identifier and lacked
dialog semantics because the shared form template has no dialog-description.
ServerText now reads its noninteractive native header and reuses the existing
title/modal/focus path. After9e303 the native Portuguese title appears once,
arrival focuses it, Tab/Shift+Tab stay in the dialog, the named edit retains its
draft/focus across neutral refresh and empty native input disables Confirm.
One clean axe; actual Cancel returns the creation origin. The unique native
Confirm creates a real custom template. Build0warnings/errors,1420pure/0fail/
0skip and receipt/profile guards passed; runtime module/installed hash audit
also passed. A wrapper checked an unrelated stale LASTEXITCODE and incorrectly
reported failure despite the successful audit; retain the actual report.

The owned template's initial MondayS1 Recovery survives Back/reopen. A real
TuesdayS2 edit plus native Save survives another fresh library selection, all
other19 sessions stay Rest. Local Export writes a real652-byte .fmf; native
Load/import retains exactly those sessions and the saved description/title.
No existing plan or calendar was modified; original complete month snapshots
agree after editor exits. No career save or simulation. Cloud was only listed
and changed to Local; no cloud save/publish. Two add-on browser axe scans clean.

Actual save browser exposed no-image-fallback and selected import detail exposed
no-preview-image. Native tree/screenshot prove these are empty-preview artwork.
ElementBridge omits only the matching native switch/visibility schemas; real
preview chooser, informative images, file metadata and actions remain. First
42382f78 fix passes the actual export placeholder check; final43990e5e passes
selected import and deletion confirmation axe checks. Native Apagar removed the
owned exported file, Delete/Sim removed both owned templates with reminder left
unchecked, and reopening shows no QA names/custom category. The original complete
monthly calendar and all23 saves remain exact/no extras. Native newly created
empty schedules/config.xml remains; no original folder/files existed. No pending
owned item inverse. Manual7groups/5clean axe across explicitly named modules,
zero JS/request/CDP, report current-custom-plan-persistence-passed.json and save-
preservation.json. This is not one uninterrupted final-module persistence repeat.

Extended `-CustomPlanDayIdentity` now exercises the real name form without
creating another template: title/modal semantics, heading focus, Tab/Shift+Tab,
clear/filled native Confirm state, typed draft/focus through neutral refresh,
Cancel to exact creation origin, and original calendar restoration. Final43990
PASSED5groups/4clean axe, zero JS/request/CDP, diagnostic retained reference cleared.
Current-native-input-dialog-live-passed.json; final build0warnings/errors,
1420pure/0fail/0skip plus loader/receipt/profile guards and runtime/hash audit pass.
Seven shared suites are running separately. Matrix F069/F070 remains partially
tested; cloud writes, actual-week template application and process-restart
persistence are not inferred. Driver submenu/Close/category wait assumptions
were corrected against actual native state, without command replay.

## Undated training day commands retain their actual reference (November11)

After fixing the miniweek headings, actual slot selection still refused with
calendar-date:pending. The native seven DynamicReference values derive Record:
Date/DayOfTheMonth are explicitly null, while DayOfTheWeek is a real localized
string. This was not a loading dated calendar. All seven reference IDs reported1,
so that shared ID cannot identify individual days. Actual record Pointers and
binding keys are distinct and must be retained/revalidated.

CalendarCommandIdentity.ReadWithReference now recognizes only the observed native
one-row/no-prefix/seven-reference schema with resolved Header/DayOfTheWeek and no
date/day number. The command key retains grid owner, actual reference and bound
scope; StopHandle strongly retains that actual reference and validates it before
dispatch. Dated GameDate keys and their refusal behavior remain unchanged. The
original single-argument Read API is preserved for existing diagnostics.

Final5418f597-8c8c-4e5c-9f8b-f5a5ab160c5f `-CustomPlanDayIdentity` PASSED4groups/
3clean axe. Native Tuesday S2 and Wednesday S3 become Recovery, all other20 slots
remain Rest, and native Clear restores all21. Independent native GUI data agrees
with the DOM. With a genuine replacement body held, an ACTUAL retained production
handle itself validates False after native Back; the current-token route returns
the weekday-context refusal without retargeting the calendar. A fresh editor key
then permits Monday S3 normally, followed by exact original calendar restoration.
The diagnostic reference was explicitly cleared and verified. No plan creation,
save/export, career save or simulation. Zero JS/request/CDP.

Shared same-module TrainingCalendar6/10, PopupOwner3/4, DateIdentity4/3,
NativeDestination6/6 and FixtureHeader3/1 also passed:22groups/24clean axe, plus the
owner suite gives26groups/27clean axe. Build0warnings/errors,1420pure/0fail/0skip,
loader/receipt/profile guards and current installed hash/module/reuse audit pass.
Evidence: current-weekday-owner-final-passed.json, current-weekday-owner-*.json /
regression.log and current-custom-plan-session-refusal-{before,detail}.txt.

Two driver assertions expected Activated text from the inherited Back operation
(success is empty) and assumed a foreground exists during the native return frame.
Both are retained as harness failures, not UI/native failures. Initial selected-
radio Space emitted no change/request; selecting the intended slot first is the
native workflow. A readonly cleanup call emitted an unused-variable compiler
warning; final test explicitly verifies cleanup without that warning. These do
not replace the original reproduced pending-date refusal or the final live proof.
Matrix F068; full custom-plan create/save/export remains separate actionable work.

## Custom training miniweek native weekday captions (November 11)

Actual CreateTrainingScheduleTool rendered Monday–Sunday column headings while
its own native DateGrid cells already displayed Portuguese weekday captions.
The existing monthly DayNames reader had no header to find in this one-week
editor and used inherited English column keys as the fallback. CalendarTree now
reads the exact Header text of seven bound DynamicReference day cells in a
single-row/no-prefix grid, placing them by actual DayCell.Index. Ordinary dated
records/month headers retain their existing path. CalendarScheduleHtml's optional
native-label contract is reused; no new HTML or translation list was introduced.

Plugin bfaf8f72-1659-48f7-bc66-d743a658e420 built0warnings/errors and passed1420
pure/0fail/0skip plus loader/receipt/profile guards. Actual TrainingCalendar now
passes6groups/10clean axe: independently parsed native headers equal all seven
HTML columns, one seven-day row and21 actual session controls remain, first
picker/editor focus and all35 original monthly days are preserved after Back.
Shared popup-owner3/4, date-command identity4/3, native-destination6/6 and fixture
header3/1 also passed onbfaf, total22groups/24clean axe, zero JS/request/CDP.
Current installed module/hash and six exact/four adapted source audit passed.

Evidence: current-training-custom-plan-weekday-before.json, native-before.txt,
current-custom-weekday-training-calendar.json and current-custom-weekday-*.json/
regression.log. Diagnostic MCS type ambiguity and a non-enum metadata query were
readonly tool observations, not native crashes; corrected inspection confirmed
one row/seven DynamicReference values. No plan/session/schedule write, career
save or simulation was used. Full custom-plan creation/save/export remains the
next actual workflow, not implied by this correction. Matrix F067.

## Current native destination/semantic discovery (November 11)

The new `-RouteAudit` production driver discovers actual current native menu
entries, opens them through original keyboard navigation, records native panel
tree identity plus actual headings/controls/tables/focus and runs axe. It does
not submit business actions, save or advance simulation. Current enumeration
contains152 menu aliases and124 distinct UID/context destinations. These are a
new current-build inspection cohort, not124 additional screens over the older
build's inventory, and not full business/action validation.

After81 clean captures the agent stopped only the Node audit worker to inspect
an apparent feedback-selection mismatch. It was NOT a confirmed navigation bug:
native screenshot/tree and DOM show the correctly selected main category tab
Plantel/Tácticas/Recrutamento alongside the separate board/supporter audience
buttons. A generic FeedbackCard legitimately has a different native PanelID from
the logical menu destination. The original snapshot lacked explicit control-role
fields; new captures now retain role/selected and tabs to avoid that ambiguity.
Evidence: current-feedback-native-tabs-confirmation.json, native screenshot/tree
and current-native-route-audit-feedback-investigation-*.json. No production code
change was made for this correct behavior. A cross-VM array equality assertion
was a readonly diagnostic harness error, corrected with JSON value comparison.

The resumed audit COMPLETED all124 destinations/124clean axe,9041 visible control
instances and205 realized table instances, zero JS/request/CDP. The same exact
module/checkpoint/native-key-order guards accepted81 retained clean records plus
43 new captures. The report explicitly retains this investigation boundary; it
is not a continuous-run or full business/action parity claim. Cooperative stop
files allow orderly cancellation at a completed navigation boundary. Current
matrix rows now use this named0.9.2435 cohort; the older0.9.2409 cohort remains
retained and is not added as another124 unique destinations. Fully validated
screens remain0. Report current-native-route-audit-passed.json; source-normalized
cohort current-native-destination-cohort.json and current native menu are ignored
local evidence for scripts/build-coverage-matrix.cjs. Matrix flow F065.

## Native primary navigation landing preferences (November 11)

Actual Preferences → Detailed → Gameplay contains the native Page initial group.
All six native fields opened their actual39 total options and closed to the exact
origin. This is already supported by the original typed form/dropdown/tab and
native confirmation components; no redesign or invented menu was needed.

Actual native selected indices0→1 were confirmed for Portal→Messages,
Squad→First Team, Tactics→Set Pieces, Recruitment→Player Database,
Training→Tactical Effectiveness and Club→Club Profile. After Confirm/reopening,
all six chosen values persisted and original native root-menu operations opened
the corresponding observed destination UIDs. The six originals were explicitly
restored0, Confirmed/reopened, all observed gameplay select labels/values agreed
with the baseline, and actual root navigation again opened the six default areas.
One restored-preferences axe scan clean, zero JS/request/CDP. No career save, proposal,
simulation, tutorial reset, graphical preference or privacy setting was submitted.

Native Close retained its current selection on reopening; it is not a Cancel
operation and no cancellation behavior was invented. A diagnostic initially read
the first option text instead of selectedOptions while the closed select retained
all options; native index and current DOM selected option agreed. Another driver
wait assumed Page initial was a heading, while native extraction emits it as a
readonly paragraph. Both were harness observations corrected before validation,
not source/UI failures. Persistence across a process restart and all39 possible
choices/language variants remain separate coverage. Evidence current-native-
navigation-landing-passed.json, options/progress JSON; matrix F066. Original six
defaults are restored, no pending preference inverse.

## Native favorites and inherited Ctrl editor (November 11)

The new `scripts/test-web.ps1 -NativeBookmarks` uses the sole owned production
WebView2, real GET command routes and readonly main-thread observations. On
8560151c it passed seven native groups: five selected/27 unselected records,
all32 identities across two actual native windows, pin/reorder and exact inverses,
retained-command refusal with CURRENT tokens while genuine replacement bodies
were held, all four category filters/full-list restoration, native labels off/on
with reopening, and actual Competições destination UID/popup closure. Three axe
scans were clean; zero JavaScript/request/CDP failures. Exact original five/order
and labels-on were restored before the test reached the separate Ctrl editor.

The final Ctrl assertion FAILED because the harness required table headers with
zero configured mod shortcuts. Production correctly showed the original FM26
`Current bookmarks (0/12)` and explanatory empty state. This is retained as
`current-native-bookmarks-final-empty-editor-harness-failure.json`, including
pending=null, restorationRequired=false and native module equal to baseline.
No native reset/save/simulation or mod-shortcut edit was submitted. The test now
accepts the actual zero/nonzero inherited contracts and audits that editor too.
Final repeat on `f77eb7ad-69ac-4aab-9e38-e3cd3d016c89` PASSED all eight groups
and four clean axe scans, zero JavaScript/request/CDP failures. The inherited
empty Ctrl editor and Alt+1 passed without adding a shortcut; all native records,
order and original labels-on were restored, no pending inverse. Report:
`current-native-bookmarks-passed.json`. Current runtime module/installed hash and
six exact/four adapted central-source checks passed too.

All nine shared popup/form/menu suites subsequently PASSED on the same f77eb7ad:

| Actual suite | Check groups | Clean axe scans |
| --- | ---: | ---: |
| Training calendar | 5 | 10 |
| Calendar popup owner | 3 | 4 |
| Native dialogs | 3 | 3 |
| Career shell, preferences, messages and shortcuts | 12 | 5 |
| Functional menus | 7 | 4 |
| Finance | 5 | 13 |
| Loan draft | 6 | 3 |
| Transfer offer draft | 6 | 3 |
| News titles | 2 | 2 |

Total49groups/47clean axe, zero JS/request/CDP failures; exact individual reports
are `current-native-bookmarks-regression-*.json` and summary/wave log. Native
dialogs generated one unsaved real medical report, all overwrite prompts were
cancelled, and both proposals remained unsent with original values/list focus
restored. All23 save hashes/sizes/mtimeNs were checked unchanged; all32 mod-owned
and228 loader-owned installed files match their active receipts. The expanded
native-favorites repeat subsequently PASSED8groups/8clean axe, zero JS/request/
CDP: every original selected destination's actual native UID, popup closure and
reopened bar agree; ArrowRight/Home/End only move tab focus until Enter changes
the native selection. Exact original five/order/labels-on remain restored.
Report: `current-native-bookmarks-five-destinations.json`. New current-native
route discovery is underway and is not predeclared passed.

The earlier manual/native before evidence remains in
`current-native-bookmarks-7fa-observations.json` and
`current-native-bookmarks-navigation-close-passed.json`. Native navigation formerly
left its floating menu over TeamSquadReport; following-frame same-widget/session
closure exposed the real Competições destination on01b and8560. Build0warnings/
errors,1420pure/0fail/0skip, loader/receipt/exact-pair guards and current installed
hash/module plus six exact/four adapted central-source audit passed on8560.
No NVDA, Steam, all capacity/custom states or whole-screen parity is inferred.

## Native news title reuse (November 11)

Plugin `aef952d8-7d10-4fba-817c-449c757c2d13` reuses a first readonly native
text that matches the page title in the existing section heading. Before this,
Around the World and For You read the synthetic heading immediately followed
by an identical native paragraph. FM26's RenderSection/TextAdapter/LiveValues
remain the component contract; the existing native dialog-title renderer now
also represents this ordinary first native title. Later same-name story groups
are retained, with no caption/field/screen exceptions or blanket text hiding.

The new `-NewsTitle` production test first FAILED on installed08d as expected
(no native live source inside the section heading). After deployment, both actual
destinations PASSED with two clean axe scans and zero JS/request/CDP failures.
Native classification and rendered content both contain the two meaningful native
title sources; the first is in the section heading, the later group remains.
All actual tables and native text IDs survive a neutral refresh, and focus stays
on the section heading. Owned SaveAs inspection was cancelled; no save/simulation.

An initial after-test counted the hidden navigator's same-named entry too.
That HARNESS failure is retained separately; the corrected assertion excludes
the navigator and checks actual content against native classification. Evidence:
current-news-title-before-failure.json, current-news-title-passed.json and
current-news-title-hidden-navigation-harness-failure.json. Build0warnings/errors,
1420pure/0fail/0skip and loader/receipt/exact native-pair guards passed. Shared
aef regression PASSED: NativeDialogs3 groups/3axe, MessageSearchFocus4/2,
ClubHistory5/7, Finance5/13 and TrainingEffectiveness6/8, zero JS/request/CDP.
Exact reports are current-news-title-regression-*.json; runtime identity/hash
and six exact/four adapted central-source checks passed too.

## Current native-pair complete-match qualification (November 11)

Plugin `08d511e0-6d97-4b18-b945-633382bc6787`, Xbox PC `0.9.2435.0`, game3208
and its owned production WebView2 companion16288 completed two actual matches on
the same page and EventSource. Both kickoffs, all four halves and two fulltimes,
team talks, nine actual interview answers, calendar gates and both career returns
were observed. Results were Blu-neri1-2Arsenal and Chelsea0-1Arsenal; these are
current native results, not copied from the older package's run.

The native match pointers differ, with an independently read MATCH_NONE between
and after fixtures. The second log began at events0/slice0/time0; its goal619
below the previous log's1868-event frontier still produced the correct goal cue.
Four counted native goals agree with four received goalfor/goalagainst cues.
Actual Smith→Holmberg halftime selection, Confirm/reopen/clean Cancel, both
eleven-player phase maps and engine substitution event943 were checked. Seven
actual paused/halftime/fulltime/preselection axe scans had zero violations.

Strict result PASSED: EventSource constructed1/opened1/errors0, zero JavaScript,
request or CDP network failures. The production companion's local TCP mitigation
was enabled; no OS policy or command retry was introduced. This qualifies this
observed execution, not the unidentified Windows packet/drop cause or every
career/match variant. The older package's complete two-match transport assertion
FAILED and remains retained as failed evidence.

Restoration completed: original Responsibilities Restored checkpoint loaded
without saving, exact native filename read through SaveAs then Cancel, original
September19/19:45 date, autosaveON/weekly/three continuous files and original
live/pastx1/betweenx30/dynamicON/Resumo/replaysON confirmed after reopening.
Actual live viewer remained Estatísticas do Jogo/native index0. All23 saves have
identical sizes/mtimeNs/SHA256, with no extra files. No simulation was saved.

Evidence: `current-new-build-two-matches-one-sse-passed.json`,
`current-new-build-two-matches-one-source-events.json` and
`current-new-build-two-matches-restored-save-preservation.json` in artifacts.
Native UI safety refused one stale Pause during a foreground transition; no
command ran. Later current-screen Pause worked. Driver-only waits for an
intermediate confirmation, a still-playing match and Enter on an HTML radio
were corrected by observing the real state; no native timeout was inferred.
NVDA and Steam were not tested. Full-screen/business coverage remains separate.

## Current native pager owner qualification (November11)

Plugin08d511e0-6d97-4b18-b945-633382bc6787 fixes an actual successful no-op.
A real Show older messages handle was retained while native Alt+6 left Messages;
replacement /body was withheld BEFORE rendering, so its original handle remained.
Native owner was detached/invisible, but PageAdapter.IsVisible and StopHandle
validation both returnedtrue. Actual /activate with the CURRENT native token
returned Activated Show older messages although no native scroll could occur.
No native UI command was executed from eval; it only read the retained handle.
Before evidence current-stale-native-pager-{before-state.txt,false-success-before.json}.

PageAdapter now reads its actual native panel and ancestor visibility. StopHandle
validates this same typed generic paging scope before dispatch; direct adapter
activation also throws contextual refusal for an unavailable owner. Existing
HTML, key, keyboard, native paging and legitimate boundary feedback remain.
No caption/screen allowlist or second component was introduced.

Actual live-native-pager-owner.cjs PASSED3 groups/3clean axe: retained owner becomes
unavailable before any replacement body render; BOTH old- and current-token stale
requests refuse with no false Activated or destination change; fresh native
older/newer paging works and restores the original first message. Zero JS/request/
CDP failures. MessageWindowIdentity4/3 and TrainingCalendar5/10 also passed08d.
Build0warnings/0errors;1420pure/0fail/0skip plus all loader/receipt/profile guards.
Current-pager-scope-native-pager-owner.json and current-pager-owner-final-pure.log.

The next card suite stopped because its inherited test assumed Portal while the
preceding training suite correctly ended in Training. No card action was attempted,
and native SaveAs was cancelled. Retain that HARNESS precondition failure as
current-pager-scope-card-customization-failure.json. The test now navigates Portal
through the actual keyboard menu first; current08d card repeat PASSED26real options/
1clean axe with native swap/inverse/origin focus. Shared table/dialog/pitch/draft/
responsibilities/mentoring regression also PASSED in current-pager-regression-*:
table9groups/2axe, dialogs3/3, pitch4/1 (one deliberate lost reply, no replay),
loan6/3, offer6/3, responsibilities9/9 and mentoring3/4, zero unexpected failures.


## Current message window and direct-history corrections (November11)

Plugin3e21dec4-4942-4372-bd48-6efc8bb6f0d0 is now receipt-reloaded in game3208.
The98b category boundary was too broad and FAILED the native duplicate-message/
club history branch. Restrict the boundary to an already open SAME panel UID
crossing BOTH entity and owning category. Ordinary direct destinations/Alt+1
retain the FM26 history contract. That failure remains retained as failed.

The next actual run exposed a separate first-message Unknown element refusal,
before native activation and without a network failure. Native list read showed
view1-22/scroll555.9026. Actual newer paging restored the SAME NewsItem25560 at
view0-16/scroll0: the record had moved out of the realized window, not been deleted.
NewsItem25559 also changed button ID from e44a3234a to e74514241 when its physical
row shifted. Evidence current-message-{native-anchor-before-newer,unknown-handle-
native-map}.txt and current-message-evicted-first-record-newer-restoration.json.

NativeMessageIdentity.ListOwner scopes each actual NewsItem ID to its native
VirtualisedList, rather than its recycled physical row path. Native current
record/screen guards remain. Existing ListWindowSurface newer paging stays
available while native scrollOffset>=1 even when overscan already includes item0.
The helper recognizes reaching real start with an unchanged row window, instead
of incorrectly requiring different message IDs. Original table, filters, native
paging controller and per-window model remain; no fake messages, lookup by title,
extra component, record-index identity or command replay.

New live-message-window-identity.cjs PASSED4groups/3clean axe: actual native scroll
0 to799.96875 to0,11overlapping records keep IDs, captured/current native references
agree, an evicted old command refuses without changing the native reading pane,
and16records/original first message retain IDs on return. Full message-identity
PASSED5groups/1clean axe, including both native message/club history branches,
stale owner/filter guards and exactly ONE deliberately lost /message/open reply,
observed once with no replay. No unexpected JS/request/CDP failure.
Reports current-window-history-{message-window-identity,message-identity}.json.

Production build0warnings/0errors and1420pure/0fail/0skip plus loader/receipt/exact-
pair guards passed. Broader current3e native-destination (also repeated Alt+6),
search, recruitment, finance, history, contracts and menus regression is underway.
No save, simulation, NVDA/Steam/full-screen or universal network guarantee claim.


## Current installed qualification and native navigation (November11)

Normal registered startup on Xbox0.9.2435.0/27.0.1 succeeded after the requested
minimum120second wait: game3208, one Host/Live, automatic owned companion6088.
Cold installed Plugin85dd4e19 and32receipt-owned hashes were verified. Normal
WebView2 uses the source-local TcpPortRandomizationWin mitigation with no diagnostic
environment, CDP or netlog. Diagnostic replacement16288/browser25280 watches the
same game; its scoped CDP/default-redaction netlog environment was restored.
No Windows networking, security, licensing or native command-retry change.

Installed85dd real passes, zero unexpected JS/request/CDP: native wrapper helper2;
cold first SaveBrowserReadiness3 groups/1axe; TrainingCalendar5/10;
CalendarCommandIdentity4/3; CalendarPopupOwner3/4; TrainingEdits4/6;
NativeDialogs3/3; Cards26real choices/1axe; Responsibilities9/9; Mentoring3/4;
PitchMove4/1 (one deliberate lost reply, no replay, exact11occupants restored);
TrainingEffectiveness6/8; LoanDraft6/3 and OfferDraft6/3 with native inverses and
no submitted deal. Evidence current-installed-{production,actions}-*.json.
The two actual unchanged945 B/B2 native comparison cohorts passed, while default
A1 and restored A2 retained10060/-118 failures. Installed source mitigation is
qualified for these workloads, not proof of the packet/drop cause or a universal
network guarantee. Old failed whole-suite reports remain failed.

New current Plugin98b4e595-3681-45e8-8b67-7271d9e1d5d4 fixes actual same-destination
local-tab routing. Native OpenSubtab short-circuits its current UID/entity; the
entry's real opening argument is resolved through the native binding callback,
then the existing FM26 TabContext/TabItemAdapter activates its actual selectable
ButtonGroup option. No caption/index allowlist, binding write, synthetic tab or
forced reopening. The HTTP caller waits for the value while Unity keeps running;
no callback executes a delayed UI command. Generation, foreground panel/entity,
selection and Pointer guards run immediately before activation. Subscriptions
are unbound on return and Plugin shutdown. Timeout/cancellation guards are code-
reviewed; their unavailable native timing variants are not marked live-validated.

Native navigation also ignores OpenSubtabEvent.MainTabPanelID. Cross-category
senior/youth return retained the previous team's actual sessions, reproduced by
full calendar comparison. The integration enters the actual owning ribbon category once ONLY when an
already open panel UID crosses both entity and category, observes native current-
main-tab selection, re-resolves the target and sends its existing subtab event.
An initially broader category condition broke native message/club history; that
FAILED report is retained. Current1a561f60 restricts the boundary so ordinary direct
destinations/Alt+1 retain FM26 history; live repeat is underway. No automatic category replay. Bound native
code inspection was read-only and is ignored local evidence, not shipped offsets.
Same-UID local tab commands reuse the existing bounded action-shape settle gate:
without it, the native sessions arrived after a date-only body and stayed absent
in DOM even though a fresh body already contained them. No new polling subsystem
or arbitrary focus delay was introduced.

Actual live-native-destination-tab.cjs PASSED five groups/five clean axe: local
General/Fixtures to the same Training destination, already-selected no-change,
Training to the same General destination, separate youth sessions/fixtures and
exact senior five-week/thirty-five-day return. Native selected indices and DOM
aria-selected agree; original FM26 tree focus and native history remain; pending
binding count is zero. Current report current-native-destination-tab-live.json;
stronger repeat current-native-navigation-native-destination-tab.json. Prior
canonical-event, cross-category and missing-settle failures are retained separately.
Shared navigation/calendar/medical/messages/recruitment/finance/history/contracts
regression is underway on98b, not inherited automatically from85dd.

Solution build0warnings/0errors;1420pure passed/0failed/0skipped; loader-only,
receipts/two exact native pairs/10mixed-pair refusal checks passed again. All23
protected saves have now been fully rehashed (size/mtime/SHA256 unchanged, no extra
FM save), current-native-navigation-protected-saves.json. No save, simulation,
manual NVDA, Steam or complete season/screen parity claim.


## Current transport comparison and readonly action inventory (November11)

Default WebView2 on Plugin945f129f produced three additional retained10060/-118
failures: NativeDialogs /body (all3 groups/3axe/save preservation completed),
Cards /dropdown/select (selection remained uncertain; no replay; actual Escape
closed it), and Responsibilities /body (all9 groups/9axe/native inverses/Portal
completed). Whole suites remain FAILED. Sanitized correlations are current-captured-
{native-dialog,card-selection,responsibility-body}-timeout-chain.json. Browser and
Windows state establish pre-HTTP failure, not a packet/drop cause. The first new
trace's prior TimeWait disappeared just before SynSent; unlike the others, do not
claim simultaneous overlap there. Card and recruitment clean repeats remain
separate results and do not erase these failures.

Disposable installed Edge health-only diagnosis ran1500 requests per policy,
with/without TcpPortRandomizationWin disable, both clean. Actual disabled-feature
lists were checked equal except that one option. It requests no companion root,
body, events or native actions: tools/probe-browser-loopback.cjs and browser-health-
policy-1794376188886-report.json. Initial command-inspection/policy assumptions
failed before the comparison and remain retained as harness observations. These
passes neither reproduce nor repair actual WebView210060. The published Playwright
[issue43545](https://github.com/microsoft/playwright/issues/43545) concerns a different
10055 error; no production flag workaround was inferred from it.

A scoped actual-WebView2 comparison then launched only the verified Host-owned
companion with a temporary ordinary-port override, leaving game23440/Plugin945 and
all installed binaries unchanged and restoring Host environment immediately.
Phase B PASSED Dialogs3/3, Cards26options/1axe, Responsibilities9/9 and Mentoring3/4,
zero JS/request/CDP, with original native states restored. Evidence current-port-
policy-b-*.json and current-webview-port-policy-comparison-launch.json. That client
closed normally. The sole new21656 companion/browser23880 is back to default
policy (override absent by process inspection); restored-default A2 comparison is
underway. No Windows network/security setting changed. Do not ship or claim a
transport repair from one clean comparison phase. Every raw log has its own clock.

New readonly tools/capture-current-action-inventory.cjs attaches the existing
production document, captures computed AX names/states, inline handlers and native
handle metadata, without navigation/body/SSE or game commands. The actual current
Responsibilities snapshot had346 DOM controls/196 in AX,192 registered handles,
zero unnamed AX controls/zero missing expected handles, same document before/after.
Hidden collapsed navigator children and legitimately disabled controls are kept
separate. Report current-action-inventory-responsibilities.json. Presence is
explicitly NOT functional validation; complete endpoint/native-effect coverage is
not established. All23 protected saves were rehashed identical/no extras:
current-calendar-popup-protected-saves.json.

A separate actual wrapper proof found managed == false despite identical native
Pointers. TableContext.FindInnerIndex returned0 instead of expected1 for a real
second stop represented by a fresh wrapper; no game command executed. The source
now compares Pointers in both inner-stop lookup and tab fallback. These changes
are NOT yet built/deployed during the stable945 network comparison; native
qualification must follow. Before files current-native-table-wrapper-index-before.txt
and current-native-tab-wrapper-identity-proof.txt. No manual NVDA evidence.


## Equal-title weekly popup command ownership (November11)

Plugin14d28b5b retained distinct calendar week handles, but September21 and28
popups with the same preset still shared identical tokens/category IDs. A genuine
old first-week category command selected Preparação do Jogo in the second week.
Before/native evidence current-calendar-popup-owner-probe.json and
current-calendar-popup-owner-native.txt was retained before cleanup. Actual
Compreensão category/Close restored the complete unchanged calendar.

Plugin945f129f-898a-4d13-9341-eb6331fbeba6 build passed0warnings/0errors,
1420pure/0fail/0skip and all loader/receipt/exact-pair guards; receipt-aware Plugin
reload confirmed. Floating options now inherit the actual native trigger's bound
week; popup signature includes that trigger key during loading and populated state.

Actual live-calendar-popup-owner.cjs PASSED3 groups/4clean axe with zero JS/request/
CDP: identical choices but distinct IDs/tokens, old request refused with both old
and current screen tokens, current category changes/inverts and Close returns
exact second-week focus. All5weeks/35days remain unchanged. Report
current-calendar-popup-owner-live.json. This uses only category navigation/cancel,
not plan selection, clipboard, save or simulation. Earlier14d shared calendar,
training edits, headers, dialogs and cards all passed. Current945 shared native
consumers are being exercised independently; native same-destination routing and
pre-HTTP Windows10060 remain open observations, not implied repairs.


## Native calendar old-month command refusal (November11)

Current14d28b5b-77c0-4786-823e-b750d0fb382b build passed0warnings/0errors,
1420pure/0fail/0skip plus loader/receipt/exact-pair guards; receipt-aware Plugin
reload confirmed on game23440. Before fix, captured September21 week command
opened October19 Balanced instead: current-calendar-stale-month-command-probe.json.
No training write/save occurred. An initial diagnostic route pattern omitted body
query strings and did not intercept; it was recorded as a harness observation,
not a missing native refresh. Native bound date types/packed values were inspected.

Durable live-calendar-command-identity.cjs PASSED4groups/3clean axe, zero JS/
request/CDP. It holds the genuine replacement body BEFORE server render, verifies
native October records while original September DOM remains, and sends old week/
session commands: both contextual refusals. After actual October body delivery,
both IDs are unknown. New October week opens/cancels with exact focus; native Prev
restores all5weeks/35days and original date-scoped IDs. September21 session opens/
Cancel returns exact session focus. Report current-calendar-command-identity-live.json.
A first driver selected-tab precondition failed before any month action; retained
current-calendar-command-identity-tab-precondition-observation.json and corrected
to establish the real Training tab, consistent with the separately open native
same-destination observation. Cleanup was not misrepresented as original failure.

Current14d shared TrainingCalendar5groups/10clean axe, TrainingEdits4/6 and
CalendarHeader3/1 already passed; native dialogs/cards regression continues.
TrainingEdits confirms native weekly preset/session writes, complete original
inverse and native Limpar removal of Modificado; no save/progression/clipboard.
Evidence current-date-identity-regression-*.json. No broader screen, Steam or NVDA
qualification is inferred from this targeted ownership protection.


## Cold calendar and shared arrival regression (November11)

Current Xbox0.9.2435 native game23440 launched normally at04:21:45UTC after a
receipt-aware cold mod upgrade and native Quit/No-save. More than two minutes
elapsed before controls were used; actual MainMenu/one Host/Live and installed
hashes matched. Original protected September19 QA was loaded without saving.
Sole Host-owned diagnostic companion20860 watches23440. No system or production
browser feature setting changed. Current Plugin051da34e-79b6-4680-b3a4-cf3dccbbe71f.

Build passed/0errors and1420pure passed/0fail/0skip, plus loader/receipts/exact-pair
guards. Five new pure cases cover localized/escaped weekday captions, preserved
column keys, partial fallback and refused count misalignment. Fresh full build
has228 pre-existing linked-test/nullability warnings; subsequent incremental builds
had0warnings. Navigation changes were cold installed, not Plugin-only reloaded.

Fresh actual TrainingCalendar PASSED5groups/10clean axe: native visible DayNames
match all seven HTML headers, five week rows retain seven cells each, first
unremembered floating picker focuses title, neutral reread and Tab preserve the
contract, one real Close/no duplicate Back/background, all five real categories,
Escape exact week/all35days, first unsent full-screen custom editor content focus,
and native Back without creating/saving a plan. Zero JS/request/CDP failures.
Report current-forward-focus-regression-training-calendar.json. Retained earlier
first-open BODY and first cold header-reader failures are not replaced by cleanup.

Same051 shared regressions passed: NativeDialogs3 groups/3clean axe,
ContractReturn5/3, MessageSearch4/2, MessageIdentity5/1 (one intentional lost-response
abort), TrainingEffectiveness6/8, Cards26actual options/1axe and LoanDraft6/3 with
both unchanged real-body delay guards/inverses. Reports current-forward-focus-
regression-*.json; retain each suite's actual diagnostics schema and controlled
failures separately. No manual NVDA or Steam testing is implied.

Manual week Balanced/original preset and session Estilo de passe/Construção/inverse
proofs were retained from native/DOM state. The native session inverse correctly
retains Modificado until actual Limpar clears the override; only the latter
restores every header/day value and disables Clear. All23 protected saves remain
size/mtime/hash-identical with no additional .fm: current-training-save-
preservation.json. Durable write/inverse regression is in progress. Custom plan
creation/export/save and stale-month handles are not qualified by the read-only
editor/picker checks. A native same-destination Training view remains investigated.


## Bounded socket-policy isolation (November11)

Readonly disposable /health sockets made2000 alternating connections with and
without SDK SO_RANDOMIZE_PORT, both using loopback no-SYN-retransmission policy.
The initial BeginConnect version passed1000 per mode, but .NET's ConnectEx path
adds wildcard binding/SO_REUSE_UNICASTPORT and does not mirror Chromium's connect
path. That limit was identified from the official runtime source; its report
current-loopback-randomization-2000.json remains retained, not mislabelled proof.
The corrected nonblocking connect()/select version also passed1000 per mode,
including successful source-port reuse. Evidence: current-loopback-connect-
randomization-2000.json. Smoke16connections per version also passed. No production
browser flags, system/socket-global settings, business commands or retries changed.
Neither diagnostic reproduced Windows10060 or establishes its cause as repaired.
The current official Playwright issue43545/merged43605 concern Windows10055 and
randomized ports, a DIFFERENT error from the retained10060 traces here; do not
ship that flag workaround as a verified FM27 remedy. References:
https://github.com/microsoft/playwright/issues/43545
https://github.com/microsoft/playwright/pull/43605
https://raw.githubusercontent.com/dotnet/runtime/main/src/libraries/System.Net.Sockets/src/System/Net/Sockets/Socket.Windows.cs
https://raw.githubusercontent.com/microsoft/win32metadata/main/generation/WinSDK/RecompiledIdlHeaders/shared/ws2def.h

## Real loan Undo and older body arrival (November11)

On035ac860, current-loan-undo-observation-failure.json preserves the state
BEFORE native cleanup: DOM Não Negociável, native index0/Negociável, matching
SSE correctly applied at1794368142896, then stale body morph at1794368142919.
No JavaScript/request failure occurred. The catch then used actual Reverter;
post-cleanup state is not substituted for failure evidence.

Plugin d2348cc0-0f80-4fd7-86d1-f9958cb56634 stamps native state reads and extends
the inherited checked-input revision guard to closed native state-tracked
selects. Build0warnings/errors;1415pure passed/0failed/0skipped and all loader/
receipt/exact-pair guards passed. Fresh sole actual WebView2 LoanDraft PASSED
6groups/3clean axe, zero JS/request/CDP; current-dropdown-revision-loan-result.json.
The separate current-dropdown-revision-first-pass-trace.json records successful
natural Undo updates. Its two differing body options were the EDITS, not late
post-Undo responses; an initial interpretation was corrected. This run alone
does not prove the guard intercepted an out-of-order body. A controlled delay
of unchanged actual native body responses will test that separately. Undo observation times2303ms/2467ms include
actual stream/structure settlement, without F5 or command replay. Both fees
increased/inverted,13 native locks agree and12 menus cancel with exact focus.
Native Reverter restored original transfer mode/150k, clean Undo and exact
20-result database/Portal return. No proposal/save/simulation; no NVDA. Shared
regression is recorded separately rather than inferred from this pass.

The strengthened actual-response test then PASSED6groups/3clean axe, zero
JS/request/CDP: current-dropdown-delayed-loan-draft.json. It holds ONE unchanged
real pre-Undo body while native Undo/SSE completes, then releases it. For morph,
body revision15577823234 arrived after native15578240000; for hard replacement,
15582495745 arrived after15582879744. Both held edited options were corrected to
the newer native Negociável BEFORE any subsequent body refresh. Every native
clause and the complete draft/list/Portal restoration still passed. No native
command replay, mock game data, proposal/save/simulation or NVDA.
Initial controlled attempt incorrectly called response.json on actual HTML and
stopped its harness before cleanup. Retained current-dropdown-delayed-loan-html-
parser-harness-failure.log; explicit native Reverter/150m €/clean Undo and Back
restored the original draft/database before repeating. Driver now reads unchanged
text and catches asynchronous route errors; do not classify this as a game crash.

Shared d2348cc0 ContractReturn PASSED5groups/3clean axe, zero JS/request/CDP;
ResponsibilityCategories PASSED9groups/9clean axe, zero JS/request/CDP;
TrainingEffectiveness PASSED6groups/8clean axe, zero JS/request/CDP errors (CDP failures are in the
nested network.failures field); AdviceCustomization
PASSED12groups/6clean axe, zero JS/request/CDP, including both older actual body
checkbox-order checks, all Undo/Redo/Reset levels, native confirmation/reopening
and complete inverse restoration. Reports: current-dropdown-shared-*-result.json.
A fresh full-file proof current-dropdown-shared-save-preservation.json confirms
all23 protected hashes/sizes/nanosecond mtimes exact and no extra saves.

## Historical pending position is not the played clock (November11)

Actual0.9.2435 Arsenal–Man Utd replay opened from the September19 result2–3.
The first run failed its pre-resume clock assertion with zero JS/request errors:
native slider/model moved6795.5→7038.2 while native scorebug/DOM remained28:10.
The actual SISlider.UpdateValue operation moved again to7280.9 without changing
that paused clock. This rules out fixing the problem by sending an extra engine
seek. It also exposes a real accessibility error: the old aria-valuetext named
the played clock as though it described the new selected position. Earlier
diagnostic compile/reflection errors are retained; they are not native crashes.

Plugin035ac860-0900-40f7-9e57-71b9ce1e716e now separates actual selected percentage
and native played time. Build clean,1415pure passed/zero failed/skipped plus all
receipt/loader/exact-pair guards. Fresh actual HistoricalReplay PASSED5groups/
4clean axe, zero JS/request/CDP:30.8%→31.8% selected while played28:10 remains
accurate, exact focus/Alt+I without DOM help insertion, Home/native0–0 lead-in,
played0–1 goal with official5-minute/scorer/assist record, End selecting the last
valid native step99.6%, cold fulltime recovery of all five goal/assist rows,
single score h1 and same-day Portal return. No save/career simulation or preference
edit; no manual NVDA. Reports current-timeline-position-historical-replay-passed.json,
current-2435-historical-replay-failure.json, current-2435-timeline-model-value.txt,
current-2435-native-slider-update-proof.json and matching build/test/reload logs.
The earlier model probe read the correct value but then tried an unrelated Get
overload, producing a managed reflection exception; do not call it a native fault.

## Calendar fixture header corrections (November11)

Native0.9.2435 game10496 exposed MiddleLayer,image in its full fixture calendar,
despite the earlier tile/message background exclusions. The native tree and
current-calendar-middle-layer-native-before.png identify licensed competition
backdrop artwork between BottomLayer/TopLayer painters. Plugin458d47ca fixed the
actual structural variant. Its fresh companion text matched the entire previous
calendar exactly after removing that one decorative announcement:36 fixture rows
and every other caption/link/value remained present.

The header audit then found Season displaying only1 of1. Independent native
inspection showed the real caption Época2026/27 (official text with a space after
Época), selected index orientation1/1 and native enabledInHierarchy=False. The
first diagnostic reflection omitted nonpublic flags; its managed diagnostic
NullReference is not a native widget failure. The corrected flags established
the actual availability. DropdownAdapter now uses the existing FM26 ComboboxAdapter
profile-named-value contract; specialized positional/menu behavior is retained.

Final build/reload confirmed4f92bc63-3cb0-4774-8911-cc6eefff607a; zero warnings/
errors,1415pure passed/zero failed/skipped plus loader/receipt/exact-pair guards.
Live-calendar-header PASSED3 groups/1clean axe in the sole Host-owned WebView2:
native StringValue-to-selected-option agreement, independent native availability,
backdrop retained in the game but omitted from reading, all36 rows/text retained
through a neutral reread and exact fixture-link focus. Zero JS/request/CDP;
no save/simulation/season activation. After both fixes, the entire original text
still matches except the removed decoration and restored official season value.
Evidence: current-calendar-header-passed.json, current-calendar-season-after.html,
current-calendar-season-native-before-fixed.txt and matching build/test/reload logs.
Broader dropdown/card/report regression on this new module remains separate.

## Native conditional medical text regression (November11 UTC)

Actual0.9.2435 process10496 reproduced a stale hidden-source paragraph after
nineteen severity transitions on46e5dbd2. Lifetime shape observation alone was
insufficient: Normal and Low conditional branches had identical names/counts/
readiness, but different native SIText Pointers. The correct native Low result
was visible while LiveValues still owned Normal. Retained failure:
current-medical-async-native-text-failure.json. The test reads the actual native
empty text; it does not translate severity names into invented result wording.

The shared non-streamed-text identity correction builds cleanly and receipt
reload confirmed da411fef-148a-4ed5-9df1-1f2e16ca1a36. All1415pure tests passed,
zero failed/skipped, plus loader/receipt/exact-profile guards. In the sole actual
Host-owned WebView2, live-medical-tab-refresh PASSED25/25 empty-state transitions:
five full rounds through all five severity tabs, native GUI-to-DOM text agreement,
original selection and Portal return. Each result took1470–1813ms; zero JS/
request/CDP failures, no manual refresh, report request, save or simulation.
Evidence: current-medical-identity-medical-tab-refresh-passed.json and the matching
build/pure-tests/reload logs. Populated medical views and broader shared regression
are separate checks; this is not complete medical-area or NVDA validation.

Shared FunctionalMenus on the same module PASSED seven groups/four clean axe,
zero JS/request/CDP: own-coach and player Actions/submenu/return, club gauge/
country navigation and all five empty medical views. Squads traversed all its
functional checks and printed21 audit checkpoints, but FAILED the final strict
transport assertion: GET /body failed154ms after joining an already pending
connection. The Windows sampler recorded127.0.0.1:49670 → 127.0.0.1:8787 in SynSent
from02:05:22.486 to02:05:23.498UTC. Netlog socket13344 ended at02:05:23.482UTC with
Windows10060. The same tuple had server-side TimeWait from02:05:12.531UTC and no
sampled expiry before the failed connect. This correlation does not by itself
prove why the SYN was unanswered. Current browser is Edge157.0.4341.42.
Evidence: current-medical-identity-squads-failure.json,
current-captured-squads-timeout-chain.json and the readonly socket observation
whose path is in current-active-loopback-watch.json. The older failure writer did
not retain the axe arrays; their cleanliness is not established by checkpoint
names. The harness now retains checks/audits/CDP/HTTP traces on failure. Never
mark this suite passed.

Chromium's [Windows TCP socket implementation](https://chromium.googlesource.com/chromium/src/+/refs/heads/main/net/socket/tcp_socket_win.cc)
disables SYN retransmission on loopback when its fast-fail feature is enabled;
the [feature definition](https://chromium.googlesource.com/chromium/src/+/refs/heads/main/net/base/features.cc)
currently enables it by default. This is a source-based explanation consistent
with the observed one-second socket lifetime, not proof of the deployed binary's
effective feature state or the initial missing reply. No system/network settings
or production browser flags were changed. Microsoft warns that diagnostic
[WebView2 browser flags](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/webview-features-flags)
are not a supported production remedy; do not silently ship an experimental flag.

scripts/probe-loopback-reuse.ps1 sends only public production /health requests
through disposable diagnostic sockets. It alternates native defaults with the
documented socket-local [TCP_INITIAL_RTO_PARAMETERS](https://learn.microsoft.com/en-us/windows/win32/api/mstcpip/ns-mstcpip-tcp_initial_rto_parameters)
policy and explicitly reuses each just-closed source port. The
[Microsoft SDK definitions](https://github.com/microsoft/win32metadata/blob/main/generation/WinSDK/RecompiledIdlHeaders/shared/mstcpip.h)
provide the IOCTL/structure constants. First20 pairs had zero errors in both
ten-pair groups; this did NOT reproduce or fix the rare browser failure. No
native business command, listener, packet payload or system setting is involved.

The original September19 checkpoint was subsequently reloaded without saving;
all23 protected save hashes/sizes/mtimes remained exact/no extras. Populated
MedicalTabRefresh then PASSED25/25 additional severity transitions: actual9/4/9
row views, two native empty states, Actions option opening/cancellation and exact
origin focus. Combined with the empty25, this is50 passing transitions on da411fef.
TrainingEffectiveness subsequently PASSED six groups/eight clean axe, zero
JS/request/CDP: five actual gauges,17 factors,55 team/player pairs, keyboard
inverse, individual native values and Back/focus behavior. Reports:
current-populated-native-medical-tab-refresh-passed.json and
current-populated-native-training-effectiveness-passed.json. Earlier failed TCP
qualification remains retained rather than replaced by this successful repeat.

Shared actual Lineup also PASSED six groups/one clean axe on da411fef: all26 empty
slots/24 available players, native Misa/16 assignment/reopen/removal,50→49→50 rows,
HTTP/stalled-body failure recovery and phase restoration. Zero spontaneous
JS/request/CDP failures. Report current-medical-identity-lineup-passed.json.

Further da411fef/current0.9.2435 repeats PASSED AdviceReports5groups/2 clean axe,
Finance5groups/12destinations/13clean axe and ClubHistory5groups/6destinations/
7clean axe. Advice restores its complete native draft/history baseline; Finance
cancels native budget drafts and preserves applied values; History preserves
manager/role identities and exact native link return. Zero JS/request failures;
Advice/History additionally retain zero CDP failures. Finance did not enable CDP
network diagnostics, so its request failures are the recorded transport boundary.
Reports current-populated-native-advice-reports-passed.json,
current-populated-native-finance-passed.json and
current-populated-native-club-history-passed.json. No save or simulation.

The matrix generator had a second defaults pass that still replaced explicit
per-flow runtime metadata with old PID19480. Both defaults passes now preserve
each actual flow's profile/process/module. Regeneration checked the updated
F051/F038/F027/F010/F007 metadata against the current0.9.2435/PID10496/da411fef
evidence. This fixes traceability, not native game behavior or whole-screen scope.

## Readable speech-channel failure (November11 UTC)

Plugin53f37cdc-8aec-4f5f-af73-f184a18d78f6 builds cleanly and was receipt-reloaded
in native0.9.2435 process10496. A fresh sole Host-owned companion22064 loaded its
new JavaScript. All1415pure tests passed, zero failed/skipped, plus loader/receipt/
exact-profile guards. Actual live-speech-failure.cjs PASSED3 groups/2 clean axe:
real bookmark Alt+I/describe, controlled503 and connection failure, one generic
alert without focus/root/description changes, actual SpeechPipeline/history
acknowledgement and cleanup. An older real native acknowledgement cannot clear
a newer failure; a late old-screen error after actual Alt+1 cannot add a stale
notice. Exactly one deliberately aborted speech request is retained; zero
unexpected request/JS/CDP failures. No speech replay, game command/save/simulation
or manual NVDA. Evidence: current-speech-failure-feedback-passed.json, build.log,
pure-tests.log and reload.log with the same current-speech-failure-feedback prefix.
Shared messages/dialogs/cards regression on this module is being recorded next.

The separate AdviceReports run on30f09b09 completed5groups/3clean axe/native
Reset and return but FAILED one spontaneous GET /speak connect timeout618ms.
The socket trace captured TCP_CONNECT_ATTEMPT to literal127.0.0.1:8787 ending
with Windows10060; its socket existed1009ms,391ms before this URL request joined
the pool. No HTTP transaction/response started. Derived sanitized evidence is
current-captured-connect-timeout-chain.json; the original failed workflow is
current-qualified-advice-reports-failure.json. This identifies the failure's
transport phase, not its OS cause. The readable-notice correction does NOT repair
that connection failure. Current TCP template was CUBIC/initial RTO1000ms and the
sample had81connections/16384ephemeral ports; settings were read, not changed.

scripts/watch-loopback-connections.ps1 records only timestamped loopback socket
state transitions for the chosen local port, through readonly OS APIs. Output/
stop paths stay within artifacts and CreateNew preserves existing captures.
No packet payloads, new server, native injection or network-setting changes.
Two-second smoke run completed25samples. Long observation is tracked by
artifacts/current-active-loopback-watch.json; it is state sampling, not a packet
capture. Correlate future genuine failures with its timestamps/local ports before
inferring collisions or changing transport. Raw browser socket logs remain local;
the derived chain omits nested headers/cookies and URL queries.

## Current0.9.2435 shared workflow qualification (November11 UTC)

Host-owned WebView2 in game10496/Plugin30f09b09 now has these retained results:
MessageSearchFocus4groups/2 clean axe; NativeDialogs3 groups/3clean axe; LoanDraft
6groups/3clean axe; card customization26actual options/change/inverse/exact focus/
clean axe. All had zero JS/unexpected request/CDP failures. Current reports are
current-real-webview-message-search-passed.json, current-qualified-native-dialogs-
passed.json, current-qualified-loan-passed.json and current-real-webview-card-
customization-passed.json. No saving/simulation. NativeDialogs did request the
actual medical report and verify its native attachment, not a fixture message.

Strict Maintenance PASSED8groups/1clean axe with zero JS/unexpected failures.
Its two deliberately aborted activation requests (one before dispatch, one after
a single native fetch) remain in the report and are identified by exact observed
request IDs, separately from zero unexpected failures. CDP also records exactly
those two deliberate timedout events. Scoped health/body fault injection consumes
the real response before stalling its test-facing body; deadlines are observed
only during the actual target setup. Report current-real-webview-maintenance-
strict-passed.json. Earlier strict runs which incorrectly required deliberate
faults to disappear are retained, not described as spontaneous transport defects.

Actual duplicate-message regression subsequently PASSED5groups/1clean axe on
the same native build: six identical-title/sender/time reports have distinct
native IDs; independent pane references agree; two history branches restore
their own report; stale owner and recycled-row commands are refused. One lost
/message/open reply is deliberate and executes exactly once. No JS/route errors
or unexpected request/CDP failures. Report current-qualified-message-identity-
passed.json. The native list window remained older when Tudo was selected;
original Show newer messages controls reached the real records, including after
returning through another native history branch (12window moves total). The
driver now uses that existing paging contract. It does not invent reports,
flatten/harvest the whole native list or change its production scroll behavior.
Earlier prerequisite/second-window driver failures are retained separately.

For attached-client qualification, original-client.cjs first ends the preceding
document at about:blank, then installs observers before the fresh game document.
Intentional cancellation of a preceding test's in-flight body cannot pollute the
next run. New game-document transport errors stay strict. A newly launched WebView
may expose CDP before its original Navigate(target); the driver waits on that URL
and closes its connection on initialization failure. The earlier initialization
assertion leaked one diagnostic node process, specifically stopped; no native
game action had occurred. This is test orchestration, not a product transport fix.

## Updated-native actual lineup regression (November11 UTC)

Native0.9.2435 process10496/Plugin30f09b09/Host-owned WebView2 completed the
dedicated existing Squads QA lineup regression: six groups/one clean axe, zero
JS/request/CDP failures. Three original empty50-row refreshes took2395/2236/4799ms;
all26empty slots plus24players remained present. Real Misa selection reached the
goalkeeper row and native shirt16, persisted after reopen/cancel, then native
Retirar da Posição restored exactly50rows/no compact occupants. Selected refresh
1922ms; removal2386ms. No save/simulation or tactical reset. Native phase restored.
Evidence: current-real-webview-lineup-passed.json/current-real-webview-lineup-repeat.log.

Controlled503 and a real-open/fake-stalled-response-body both released their
owner/pending gate without committing or replaying selection. The first driver's
controlled-stall run timed out before assignment (current-real-webview-lineup-
regression.log). Its global timer observer could capture a concurrent body timer;
it now scopes deadline capture to the actual dropdown request's synchronous setup,
including deferred re-entry. Repeat required headers/abort/deadlineCaptured and
actual native recovery. Failure snapshots now retain stall/pending/transport
before cleanup; cleanup aborts only the injected target. No production timeout
was shortened and this harness result does not repair earlier spontaneous TCP.

Afterwards native load requested the original Responsibilities Restored checkpoint;
the actual unsaved-career prompt was answered No, never Save. Restoration and
protected-save hashes are recorded in session progress when loading completes.

## Cold startup readiness and asynchronous save browser (November11 UTC)

Installed30f09b09 cold-started as native0.9.2435 process25016 through registered
activation. Live was first observed84seconds after the request; observation
continued beyond two minutes before any test navigation. Actual native screenshot
current-cold-native-main-menu.png shows the localized27.0.1 main menu. Clean
startup discovers one Host. current-cold-readiness-initial-log.txt contains all
five actual developer probes passing,64native keyboard actions, and UI type/text
checks after the foreground was ready; the obsolete OnNavigationMove probe is
gone. This is not a claim of NVDA or full key interception coverage.

Its FIRST save-browser body contained the actual source selector, with zero
initial radios; the next automatic body858ms later contained all23records.
No manual refresh was sent. The first driver nevertheless FAILED because it
mistook the inherited collapsed option's ordinal (1 of2) for the selected caption,
which FM26 places in the control's accessible name. That harness failure remains
in current-cold-save-browser-harness-failure.json; production HTML was preserved.
After correcting that assumption, the complete WARM run passed three groups/one
clean axe, actual Cloud/Local SelectedIndex/quota/empty state,23local records and
restored original source/MainMenu, no JS/request/CDP failures. Evidence:
current-warm-save-browser-readiness-passed.json. A fresh cold repeat with the full
driver and exact original-opener focus check is still pending; do not promote the
warm result to that cold regression. No save/load/delete or simulation was used.

The complete corrected COLD repeat subsequently PASSED on native10496/
30f09b09 after a normal registered launch and more than two minutes' observation.
All five startup probes again passed; live first observed112seconds after the
request. First save-browser body had source/zero records; the next automatic body
863ms later had all23records. Three groups/one clean axe, actual Cloud index1/
4.00GB/empty result and Local index0/23records, exact original Close/opener focus,
zero JS/request/CDP failures, no manual refresh/save/load/delete/simulation.
Evidence: current-final-cold-save-browser-passed.json and
current-final-cold-readiness-log.txt/current-final-cold-native-startup.log.
This supersedes the pending cold-repeat sentence above; the earlier driver failure
is retained. A too-soon intervening normal activation produced an actual native
already-running0x800705b4 dialog. Its identified failed helper/UI were closed and
the next registered activation succeeded after waiting; no security/license or
native platform patch/bypass was used. Native startup success is not full parity.

## Actual production WebView2 comparison (November11 UTC)

After reboot, the clean native0.9.2435 process8532 reached MainMenu/Live137seconds
after normal activation and restored the original owned checkpoint. A temporary
loopback-only CDP endpoint was applied only to the game-owned companion launch;
the game process environment was restored immediately. The actual companion's
parent is8532 and its arguments retain --watch-pid8532. No alternate HTML server,
prototype UI or second consumer was used. original-client.cjs can optionally
attach to that existing page through FM27_COMPANION_CDP; ordinary runs keep the
original isolated Edge behavior. test-web.ps1 preserves that target while attached.

One thousand readonly health requests through actual WebView2 had zero failures
(current-native-webview-transport-probe.json). First full actual-WebView run
completed six contract groups/four clean axe and exact original restoration;
its overall failure was an unattached old SSE cancellation during initial reload,
with zero Playwright request failures. That initial observer boundary is retained
in current-real-webview-contract-regression-failure.json. The harness now retains
only canceled ERR_ABORTED events without an observed request in a separate
preAttachmentCancellations list when attaching; observed requests and all other
errors remain strict. Network listeners are registered before Network.enable.

The repeat on installed Plugin30f09b09-4676-4a2e-b32c-326a61dc6d8f PASSED six
groups/four clean axe with zero JS/request/CDP failures, actual six money inverses,
promise/term submission/finalization and exact parent focus. Original checkpoint,
wage and expiry were restored without saving or simulation. Evidence:
current-real-webview-contract-passed.json/current-real-webview-contract-repeat.log.
The agent still awaited the player's final decision; this is not a signed contract.
Earlier pre-HTTP TCP failures in isolated Edge and two-match runs remain unresolved;
one passing WebView2 flow neither establishes their cause nor repairs transport.

Shared loan regression first failed an assertion immediately after Undo because
structure stability preceded the next genuine SSE value update. Direct native/
DOM reproduction retained in current-loan-undo-live-timing.json observed both
semi/non-negotiable values restore to native0/Negociável. The suite now observes
that original caption, then requires all13 native original values; no refresh or
Undo replay. Repeat completed six groups/three clean axe and exact unsent-draft/
Portal restoration, but overall FAILED a genuine GET /body pre-HTTP timeout551ms
in actual WebView2 (current-real-webview-loan-repeat-failure.json). Undo value
observations were2315/2772ms; no JS errors. This rules out an isolated-test-browser-
only explanation, without identifying the root cause. All23 saves still have exact
hash/size/mtime and no new .fm files (current-reboot-shared-save-preservation.json).

The next actual-WebView offer draft PASSED six groups/three clean axe with zero
JS/request/CDP failures, real native value edits/inverses/Reverter and exact native
result/Portal return; no proposal, save or simulation. Evidence is retained in
current-real-webview-offer-passed.json/current-real-webview-offer-socket-trace.log.
Default-redaction Chromium socket logging covered that passing run and2000readonly
health requests at concurrency4 (zero failures); the bounded summary has no-118
connect-timeout event. Background DNS/reset/refused/aborted errors are retained
as diagnostic facts, not falsely attributed to a failed native game command.
The earlier loan timeout occurred before this socket log was enabled.

## Post-reboot startup and loader payload isolation (November 10)

The user rebooted Windows and requested restoration followed by a full two-minute
startup wait. Registered Xbox0.9.2435 remained installed. Doorstop4.6/BepInEx793
and production Host/Plugin were restored with new receipts. The helper-only launch
left no fm process after137seconds; a separate normal registered-app activation
started23252. Its native main menu and production companion subsequently became
Live with module0e466ed8. An actual sole-client main-menu inspection and native
Sair/Sim clean exit succeeded; no career/save/simulation. Tool failure to find an
initial window was not treated as proof of launch failure. All23 protected saves
retained exact hashes/sizes/mtimes, no extras (current-reboot-save-preservation.json).

This restoration revealed a real packaging defect: the development loader source
also contained FM27Access.Smoke.dll, and install-loader copied it into the game.
Actual BepInEx discovery loaded two plugins, including the retired smoke example.
The example reported no patches/UI/speech/companion behavior; it is not established
as the cause of previous startup waits. Its presence still violates the one-Host
architecture and had to be corrected rather than ignored.

Copy-LoaderRuntimePayload now stages loader files without either plugin/patcher
subtree, leaving source files and separately owned game mods untouched. The
receipt-aware install/removal tests exercise that boundary, exact bytes and
source preservation, recursive/collision refusal and an independent installed
mod surviving loader install/removal. Full1415 pure tests passed, zero failed/
skipped, with receipt/profile guards. The expanded loader-only checks also pass.
Logs current-loader-runtime-isolation-{tests,full-tests}.log. Actual new staging
excluded one bundled plugin; new receipt contains228 loader files and zero embedded
mods, Smoke is absent and the production Host remains (current-reboot-clean-loader-
state.json). Fresh clean-game8532 reached MainMenu/Live137 seconds after normal
registered activation. Original checkpoint loading and six contract functional
groups/four clean axe scans completed, including real finalization and original
checkpoint restoration. Overall contract suite FAILED a POST /rendered/report
pre-HTTP TCP timeout (current-reboot-contract-negotiation-failure.json). No signed
contract, full native-build compatibility or transport repair is inferred.

## Xbox0.9.2435 native update and qualification deployment (November 10)

The registered Xbox package changed from0.9.2409 to0.9.2435 during the controlled
restart. Launches during package transition returned0x87e50035; the registered
package subsequently became0.9.2435 and its normal launcher opened fm. Do not
infer a licensing/authentication cause from that code. Actual inspection is in
current-2435-inspection.json: Unity6000.3.18f1, metadata39,178 regenerated interop
assemblies, native hash3B393291208F1C06135100EA644911FD8CE9CCDDC93B9248A7F4C7A560B1F3BE,
metadata118705D69DD8C981DDEEC4ED815AAB212E676A07AFC6F819D48511E833078BD1.

New generated-interop compilation caught the actual changed m_channels API:
InteropDataHandler now returns InteropChannels, whose m_open dictionary owns key
membership while Route carries native reply-generation behavior. The source
reads the demonstrated old/new collection shape reflectively and leaves native
OpenChannel/CloseChannel/routing untouched. Missing/unsupported shapes produce a
contextual logged failure rather than silent successful refresh. No raw offsets.

Final build zero warnings/errors and1415 pure tests passed, zero failed/skipped,
plus receipt-preservation checks. Added deployment guard checks match two exact
version/assembly/metadata tuples and refuse ten wrong/mixed/store/runtime variants.
The new profile explicitly states live qualification pending. Native DLL/window/
registration evidence alone does not confer previous-build live coverage.

The first new-package process21552 mounted Plugin17223e40 but stayed Loading;
no checkpoint was loaded. Native/launcher UI captures were black with no accessible
text and window activation failed; no authentication/privacy or keyboard action.
Rebuilt Host hash differed after regenerated references, requiring a closed-game
installation. The exact QA startup process/PID/path/Loading state was verified
before stopping it; initial installation guard caught a short termination race
before writing. Later closed installation replaced only32 unchanged receipt-owned
files, preserving generated/game files and installing a new removal receipt.
Current Plugin0e466ed8-9265-4b80-be34-21fd8d978d3a, process26284. Current cold-start
and actual edit-history/live regression results remain to collect. Logs current-
2435-{channel-adapter-final-build,channel-adapter-final-pure,qualification-install}.

## Promise choice records and finalized contract values (November 10)

The willing Lotte Wubben-Moy agent exposed another native choice representation:
each promise option is a ReferenceTypedValue/DynamicReference containing only
RowData. The actual two choices carry enum0 and enum2, not enum0/enum1. The
existing collection-text schema now unwraps only that demonstrated one-field
envelope. Ordinary field-labelled icon dropdowns reuse this resolver when their
realized value text is empty; action menus keep their original no-selection
contract. Specialized negotiability keeps its FM26 caption/ordinal contract.
Native schema evidence: current-promise-negotiability-record-probe.txt.

Actual promises, editable contract terms, six monetary increases/inverses,
Sugerir Termos and Finalizar Acordo were exercised in the owned unsaved checkpoint.
The real agent accepted the terms and requested time for the player's final
decision; this is NOT a signed/completed contract. Native finalization clears
seven lock choice lists and sets their indices to -1 while retaining each actual
bound SelectedValue=0. The companion previously lost those captions. The shared
resolver now reads that actual retained enum only for disabled empty selectors,
using the same native asset/collection/TranslationID schema. Active index-1
menus still have no invented selection. Evidence includes current-contract-
finalized-lock-probe.txt, current-lotte-contract-finalized-native.png and
current-contract-finalized-lock-captions-after.json (all seven native paths,
values, disabled state and actual localized DOM captions).

Production17223e40-0165-4cca-8aea-4056afe8844f built with zero warnings/errors;
1415 pure tests passed, zero failed/skipped, plus receipt checks. Receipt-aware
reload and installed runtime hash/MVID6exact/4adapted audit passed. The first
repeatable -ContractNegotiation run confirmed two groups/two clean axe and
three complete monetary inverses, but FAILED a real readonly /eval TCP connection
timeout after the fourth increase. Its report is current-contract-negotiation-
readonly-tcp-failure.json; it is not a passing full-flow regression. Automatic
failure cleanup loaded the original owned checkpoint WITHOUT saving. All23 save
hashes/sizes/mtimes remained exact, with no extras (current-contract-negotiation-
failed-restored-save-preservation.json). Earlier manual submissions were also
discarded through native loading, with real progress/Portal checks passing in
current-negotiation-original-checkpoint-restored.json. No simulation advancement.

The native game was then exited through its real menu and confirmation to
investigate process-lifetime effects on the unresolved pre-HTTP TCP failure.
No socket/security/firewall/ACL change or automatic command retry was introduced.
The pending cold-start experiment and full repeatable willing-agent regression
must be recorded by their actual outcomes, not inferred from the manual flow.

## Native contract Exit and exact parent focus (November 10)

Steph Catley's native contract tool refused renewal because the club's age/
duration policy could not extend her current June2028 deal. The reason is fully
readable and its terms legitimately disabled; no policy was bypassed. However
native Sair popped the tool's history entry and returned to the actual report
with BODY focused (current-contract-native-exit-focus-failure.json). Wage/expiry
were unchanged. The explicit companion Back handoff had never been started.

app.js now reuses its existing exact-parent history handoff when a still-current
button action returns the native index to an already observed parent. It handles
provisional bodies and cancels on subsequent keyboard/pointer input, forward
navigation, loading or expiry. No new native hook, navigation action, history
write, retry, caption allowlist or separate focus system.

Production65fbf93c-6e03-4969-b0a2-35dd8c5be7e6 -ContractReturn PASSED five
groups/three clean axe, zero JS/request/CDP. Actual report totals6/310/16 and the
separate native season row, warning No/exact origin/unchanged preference, real
policy refusal, native Sair/exact Contract focus and original wage/expiry were
verified. Holding the actual return body then pressing Tab preserves the new
user choice on later delivery; squad/Catley row/Portal return also passed.
Report current-contract-native-return-passed.json. The first driver incorrectly
required H1 instead of the actual single H2 warning title; only that assumption
was corrected, with its failure retained (current-contract-warning-heading-
harness-failure.json). No contract/offer/promise/save/simulation submitted.
Build zero warnings/errors,1415 pure tests and receipt checks/reload passed;
shared TableRowIdentity9groups/2axe, NativeDialogs3/3 and MessageSearchFocus4/2
subsequently PASSED on65fbf93c, zero JS/request errors (and zero CDP where
collected), reports current-native-exit-{rows,dialogs,search}-passed.json.
Willing-agent checks are separate above; signed-contract coverage is not established.

## Loan draft negotiability and localized collection bindings (November 10)

Initial native loan locks exposed only1of3/1of4 until their popup rows realized
(current-loan-draft-before.html and current-loan-negotiability-before.json).
The original NegotiabilityDropdownAdapter was already correctly selected; its
synchronous Show/Read/Hide could not read FM27's following-frame rows. The actual
row uses the existing collection-text function GUID but seven inputs rather
than eight: BindingBag/SIText/null, collection reference, column, empty formatting
arguments and the actual row BindingPath. Typed native asset inspection is in
current-loan-negotiability-asset-probe5.txt. Earlier reflection probe errors are
diagnostics, not product test results.

Extend only that demonstrated seven/eight-input schema in StaticButtonCaption.
Retain the native row path, empty formatting arguments, TranslationID result and
the eight-input explicit translation flag. Negotiability reads that actual
localized value before popup fallback and never opens a disabled popup. No
caption/enum translation table or changes to separate gender-format functions.

Production fadbbd40-1ed3-49f1-aa91-c300b754e9b7 -LoanDraft PASSED six groups/
three clean axe, zero JS/request/CDP (current-loan-negotiability-passed.json).
All13 initial captions agree with native indices/hierarchy and closed popups,
including the disabled lock. All12 enabled menus supply actual localized choices
and cancel with exact focus. Semi-/non-negotiable changes reach the actual native
index/caption, and native Undo restores all13 states. This native tool offers
no Redo button; no Redo coverage is claimed. Both monthly fees0→1€→0 have matching
actual native values/DOM/replies. Reverter restores the original transfer mode/
150k€/clean Undo, then exact Aisha/database/20results/Portal return was verified.
No proposal, contract, save or simulation submitted. Build zero warnings/errors,
1415 pure passed/zero failed/skipped, receipts/reload/runtime6exact4adapted passed.
Shared prior-eight-input consumer checks subsequently PASSED CareerShell12checks/
5clean axe, zero JS/request errors (no CDP collector there), and expanded
OfferDraft6groups/3axe and FunctionalMenus7groups/4axe, zero JS/request/CDP,
on fadbbd40. Reports current-negotiability-{career,offer,menus}-passed.json;
these clean checks do not resolve the intermittent pre-HTTP TCP cause.

## Three-budget shared summary row grouping (November 10)

The actual TransferOfferTool RecruitmentBudgets tile emitted nine detached
paragraphs: three type/availability/amount triples. Native screenshot/tree/HTML
before evidence is current-transfer-draft-before.png/.html and current-transfer-
draft-native-before.txt. Each actual row has two native branches, caption/status
on its left and one amount on its right, with an extra binding wrapper for scouting.

Extend BudgetTileReadout/JoinCaptionedTotals and the original FM26 JoinedTextItem
instead of adding a new card/table. Match the actual shared RecruitmentBudgets
component and native Pointer/visible branch boundaries, not localized captions,
currency parsing or invented columns. Keep all nine live source IDs/spans and
native order/units. Headed native budget button, customization and work-permit
warning remain unchanged. The compact-total loop also bounds its indices after
earlier joins shrink the list, including a final row without trailing controls.

Production320f1ebe-8a24-4674-a9dd-9ad65e6e37ff expanded -OfferDraft PASSED six
groups/three clean axe, zero JS/request/CDP. All three complete paragraphs were
compared to the nine actual native-tree values, all nine distinct live IDs kept,
and neutral refresh retained the actual amount's focus/value. The entire previous
step/maximum/Reverter/native Back flow passed again; original20 results/Portal
restored, no proposal/save/simulation. Report current-budget-summary-offer-passed.
json. Build zero warnings/errors,1415 pure passed/zero failed/skipped, receipts,
reload and installed runtime6exact/4adapted passed. All23 protected saves exact,
no new saves (current-budget-summary-save-preservation.json). Shared -Finance
subsequently PASSED five groups/13 clean axe, zero JS/request errors (no CDP
collector there), covering all12 native destinations, actual budget draft/cancel
and card/menu semantics (current-budget-summary-finance-passed.json). Do not
infer complete financial business-action coverage from this targeted run.

## Native transfer draft and observed step values (November 10)

Actual Aisha Masaka offer0→1€ exposed a stale acknowledgment: /step returned0€
while the native widget and DOM already became1€ (current-transfer-increment-
before.json). At the actual highest349M€ preset, native positive SIEnabled/
SIButton hierarchy was disabled while the companion still exposed an operable
increase arrow (current-transfer-max-native-before.txt). These are observed
widget states, not mod-authored financial limits.

Reuse original FM26 ComboboxHandler availability checks and the existing money
select/arrow HTML. The native button now uses ButtonAdapter; /step validates
direction, sends once and observes the updated native caption on subsequent
main-thread calls before replying. Native-enabled unchanged values explicitly
report unconfirmed, without replay. HTML and dispatch honor actual per-direction
hierarchy, including retained-handle maximum requests. No currency/business math.

Production8519865d-d6db-4807-9758-71ea3bd4aa4a -OfferDraft PASSED five groups/
three clean axe, zero JS/request/CDP. Exact independent native value/DOM/reply
agreement, preset cancellation, increase/inverse, unchanged native zero clamp,
disabled maximum/refused retained request, invalid direction, Reverter/clean
Undo and exact Back to the unchanged20-result database/Portal were verified.
Report current-offer-draft-passed.json, plus current-transfer-increment-after.
json and current-transfer-max-step-after.json. Build zero warnings/errors,
1415 pure passed/zero failed/skipped, receipts/reload and runtime reuse6exact/
4adapted passed. No proposal submission, contract negotiation, save or simulation;
this does not establish a complete transfer lifecycle. Budget-summary grouping
and Finance regression are being run separately after the next shared adaptation.

## Complete request required before dispatch (November 10)

An actual loopback probe declared eight more payload bytes than it sent, then
half-closed its connection. The old production /eval executed the valid received
Console.WriteLine prefix and returned200 (current-http-incomplete-request-before.
txt). This was diagnostic output only: no game edit, save or simulation.

HttpRequestReader now requires the complete header terminator and exact declared
body bytes before route authorization/dispatch. It rejects conflicting lengths,
invalid UTF-8 and unsupported transfer framing explicitly, with bounded headers/
payloads. It retains the original single-request Connection: close architecture;
no persistent sockets, automatic native command replay or OS/security changes.
This fixes incomplete-request execution; it does NOT establish the cause or
elimination of the separate intermittent pre-HTTP TCP timeout.

Production a1546552-bbc4-42e7-af32-0c0e139837a3 PASSED the real protocol suite:
three groups/seven raw connections, six rejected before any route handling and
one complete multibyte diagnostic producing its exact original output once.
Actual accepted peer-port traces verify rejection before dispatch. There were
zero JS/request/CDP failures. Report current-http-framing-live-passed.json;
repeat via scripts/test-web.ps1 -HttpRequestFraming. No axe/NVDA claim for protocol
tests. Thirty additional production-source pure cases passed (1415 total,
zero failed/skipped), receipt checks passed; production build zero warnings/
errors, receipt-aware reload and installed hash/MVID reuse audit6exact/4adapted
passed. Shared native regression is in progress; collect session60719 before
opening another UI consumer.

The expanded TableRowIdentity regression subsequently PASSED all nine groups/
two clean axe on a1546552, zero JS/request/CDP (current-http-framing-rows-passed.
json), including the deterministic outgoing-body origin test, native sort and
stale-handle rejection. AdviceReports also PASSED five groups/two clean axe,
zero JS/request/CDP (current-http-framing-advice-reports-passed.json), including
all eligible menus, actual draft changes, Reset and ordered multi-step Undo/Redo.
AdviceCustomization remains in progress. Earlier failed transport runs are
retained and their intermittent cause remains unresolved.

## Outgoing provisional history origin (November 10)

The cbd86e9f shared RowIdentity run caught a real functional failure after its
first group/one clean axe, with zero JS/request errors. While Misa's native
profile opened, an intermediate outgoing body retained the Squad token/history
slot but omitted her row. Automatic fallback selected global Edit bookmarks;
the next refresh committed that unrelated control over her history origin.
current-native-disabled-rows-failure.json retains the actual focus/history/native
trace. Native selected-position ordering was restored before the correction.

Production edc0a270-0f9e-4bba-9e90-a2c06e540356 now scopes fallback to the
original native section and preserves its actual action origin separately from
provisional automatic focus. Keyboard/pointer input and actual body owner changes
cancel this state. The existing eight-group/two-axe native RowIdentity regression
PASSED with zero JS/request/CDP failures (current-provisional-action-origin-first-
passed.json). The expanded deterministic run completed all nine groups/two clean
axe, including two retained real outgoing bodies and the exact native Back
origin, but FAILED its overall request assertion on one real /body pre-HTTP TCP
timeout (current-provisional-origin-expanded-transport-failure.json). Its initial
route-lifecycle harness error is retained in current-provisional-action-origin-
harness-route-failure.log and is not a product pass.

Build zero warnings/errors, all1385 pure tests passed without failed/skipped,
receipt checks/reload passed. All23 protected saves remain exact in
current-provisional-origin-save-preservation.json. Shared regression and the
unresolved intermittent pre-HTTP TCP cause remain separate requirements.

Shared native regressions on edc0a270 subsequently PASSED: NativeDialogs3 groups/
3axe, MessageSearchFocus4groups/2axe and TrainingEffectiveness6groups/8axe,
all with zero JS/request errors (CDP also clean where collected). Reports
current-provisional-origin-{dialogs,search,training}-passed.json. They retain
actual native state/inverses and do not submit a save or advance the career.

## Native table permissions and projected scouting values (November 10)

On cbd86e9f-1912-4c93-8fb7-3d79a386bae5, -CoachAvailability PASSED three
functional groups/three clean axe, zero JS/request/CDP failures. All135 assignment
checkboxes across15 native coaches/nine categories were compared with actual
enabledInHierarchy and checked values across both realized windows. All72 native
role-blocked assignments remain disabled, without action handles/handlers; all
current values/names remain. A diagnostic retained handle to one REAL blocked
cell was refused through ordinary /activate/dispatcher before any native change.
No widget or permission was invented. One actual permitted keyboard assignment
changed its native state; the expanded run also left the page and reopened the
changed native assignment before its confirmed exact inverse. Final reopening
restored every assignment/permission. No save/simulation. Latest report
current-coach-reopen-native-passed.json; initial settled pass remains in
current-coach-availability-settled-passed.json. Native build zero warnings/errors,1385 pure passed/zero
failed/skipped plus receipt tests, receipt-aware Plugin reload passed.

The initial a6d2a4fd guard attempt passed native/DOM comparison and rejection,
then refused the permitted manager cell while its recycled widget still carried
the previous occupant's disabled flag. No native change occurred; restoration
had zero errors. This genuine regression was fixed by checking ordinary cell
availability after the same native geometry/binding settlement already required
before activation. Index-addressed disclosure checks wait for pending cells and
stable attempts. Archive current-coach-availability-early-permission-failure.json;
it is not a successful full run.

On previous1cf8074a-9b5f-447f-ac5a-22ca7231a0f5,
-RecruitmentEffectiveness PASSED three groups/three clean axe, zero JS/request/CDP.
Twenty actual filtered players include seven native projected ranges and thirteen
unscouted markers. Raw SIStepper Range/current=-1/min/max fields agreed with every
displayed interval; SelectedOnly/current0/ranges-1 is a no-data marker, confirmed
by the actual scouting-required tooltip, not measured0. The native Unknown
caption is localized through game TranslationID1900. Other columns/unknown
attributes remained exact through neutral refresh, correct Aisha report/native
caption, Back/exact origin and restored result list. No scouting/transfer/save or
simulation submitted. Report current-recruitment-effectiveness-passed.json;
The newer cbd86e9f shared-availability regression also PASSED the same three
groups/three clean axe, zero JS/request/CDP (current-native-disabled-recruitment-
passed.json). On that module Training completed six groups/eight clean axe but
FAILED its overall request assertion on a real report POST TCP timeout, retained
in current-native-disabled-training-failure.json. Do not call that run a pass.

Native table inspection also reproduced a row-ownership difference: the player
database's virtualized-item already owns its14 cells. Descending into its first
SelectionCell yielded zero columns and an unavailable gauge caption. The shared
row resolver now preserves that actual cell owner; native captions/column mapping
are recovered. The projected gauge's navigation is natively disabled, so ranges
remain informational rather than fake buttons. Native screenshots, raw values,
header mapping and shown/hidden tooltip evidence are retained in current-
recruitment-* artifacts. No hidden player attributes were read; no NVDA/Steam claim.

## Tactical effectiveness native values and navigation (November 10)

Expanded production run on daf8246f-4c1e-450c-896a-c0f7510a3c4c PASSED six
functional groups/eight clean axe, zero JS/request/CDP failures. Archive
current-history-heading-training-passed.json. In addition to the checks below,
all actual Tactics player metrics retain the native Eficácia column caption;
first and last occupied rows open their correct individual values/17 factors,
then exact Back origins. Three native empty bench slots retain empty metric cells.
Team-view player report/Back observes the native display reset and focuses the
actual parent heading while retaining a possible late exact-target handoff;
Tab cancels that handoff and a neutral refresh preserves the user's new focus.
Keyboard display inverse, original factors and Portal restored, no save/simulation.
Build zero warnings/errors,1385 pure passed/zero failed/skipped plus receipts,
and installed hash/MVID/runtime6exact/4adapted audit passed. The expanded earlier
797b10ef run completed five functional groups/seven clean axe but FAILED one
native /body OS10060 connection; current-gauge-column-functional-tcp-failure.json
and current-gauge-column-tcp-stages.json retain it. The clean later run does not
establish elimination of that intermittent transport cause.

The first accepted -TrainingEffectiveness run on d1199b99-b10b-4f68-86ce-
ec9755d08d3f passed four functional groups/four clean axe, zero JS/request/CDP
failures. All five summary commands opened the actual full card and Back restored
each exact opener. Five read-only detail values matched actual native GetState
field readers; all17 factors retained their labels/scales. Keyboard player view
produced five semantic tables of11 players, with all55 name/value pairs matching
native gauges. Inverse restored the native unchecked factor view and original
rows; Portal restored without save/simulation. Report current-training-
effectiveness-production-passed.json. Build zero warnings/errors, pure1385 passed,
zero failed/skipped plus receipt checks; receipt-aware Plugin reload passed.

The first attempt failed a driver count that included15 header/pager buttons in
addition to55 real name actions. It ALSO retained a genuine report POST TCP
failure. Its archive is current-training-effectiveness-first-driver-failure.json;
the later clean run does not erase that transport defect.

Shared Tactics inspection then found a missing gauge caption in player rows.
TableContext.ReadColumnLabel now uses the existing actual row/cell/header mapping
as the final Stepper caption source, rather than inventing a label or borrowing a
neighboring player's text. Native first-player activation opened Daphne van
Domselaar's actual61/71/79/30/49 detail values and17 factors; Back restored the
exact gauge. An expanded repeatable regression on797b10ef is running; do not
promote that manual observation to a full expanded pass yet. Native build and
1385 pure tests passed again; permanent assemblies unchanged. No NVDA/Steam claim.

## Readable sound-save failure and exact new speech (November 10)

On497c46ac-7424-4db8-92c2-999ae4f847c0, the repeatable -SoundPersistenceFailure
production test PASSED five groups/two clean axe, zero JS/request/CDP failures.
Before the fix it failed the actual readable-notice assertion; helper released,
original mix/disk restored. The old page's unconditional Saved-for-next-time
claim was removed. A conditional plain paragraph now retains the real session-only
warning through native body refresh and close/reopen, and disappears only after
successful persistence. No empty status region, extra heading/focus target or
second live announcement. The original FM26 note/paragraph and sound controls
remain; NoteItem only gained an optional escaped id for this local update.

The driver captures /speech and /log cursors BEFORE the real write. Exactly one
NEW warning followed cursor9044; the NEW native log records an actual
UnauthorizedAccessException. This avoids accepting a previous run's warning.
It verifies actual keyboard/store/audio, original disk SHA256, current readable
error, refresh, reopening, helper release, exact inverse, cleanup, restored
reopening and same paused historical match. Helpers are readonly, Hidden and
bounded120s; no ACL/security changes or fabricated exceptions. Archive current-
sound-readable-error-cursor-passed.json and current-sound-readable-error-before-
failure.json. Native build0warnings/errors, pure1385passed0failed/skipped plus
receipts, runtime6exact/4adapted MVID/hash check passed. Normal sound controls
regression also PASSED four groups/one clean axe on497c46ac, zero JS/request/CDP
failures; current-sound-readable-error-normal-passed.json. No manual NVDA/Steam
coverage inferred.


## Actual sound preferences filesystem refusal (November 10)

On ca310153, the actual Portal2-3 score opened native Arsenal/ManUtd report and
Play highlights. After native warmup (initial20s driver deadline was too short;
no command replay), actual playback was paused and native Settings→Sound cues
settings opened. All original six levels100 and both switchesFalse were captured.

A separate Hidden PS7 helper held ONLY the actual mod soundsettings.json for
readonly FileShare.Read, bounded120s. No ACL/security changes. The real keyboard
master100→95 write hit native UnauthorizedAccessException during atomic replace,
returned the explicit session-only warning, changed actual server session and
running WebAudio gain to0.9025, preserved focus and left disk SHA256 unchanged.
SpeechPipeline logged the exact warning through actual /speak. The first immediate
/speech read preceded that asynchronous request; the subsequent actual log proves
delivery. No NVDA hearing is claimed.

The helper was released/disposed before inverse95→100. The actual API then
returnedok, audio gain1, every original server setting and reopened control
restored, exact disk bytes restored, zero temporary siblings and one clean axe.
No JS/request failures or save/career simulation. Lock state activeFalse/released
True, original/restored SHA2561043990A08624C7B2B321AC7D8501C7AA4AF159D3584716A277387B57DA86B5B.
Reports current-sound-write-failure-{passed,session-evidence,disk-restored}.json,
-native-log.txt and current-sound-read-lock-state.json. Historical exit uses the
observed MatchExitEventContext, not a guessed live-match simulation command.


## Native checked-value ordering regression (November 10)

On ca310153-a654-4aca-b7f4-29bd64c93011, expanded native AdviceCustomization
PASSED12functional groups/six clean axe, zero JS/request/CDP failures. All five
tabs, three distinct opener/title/origin paths, four topic lists with three edits
and every Undo/Redo level, full Reset, native Toggle.value comparisons, actual
Confirm/reopen/inverse, original TransferRoom menu cancellations and unchanged
Preferences names passed. All original topic values restored; no Save/simulation.
Reports current-native-value-order-customization-passed.json and -customization.log.

The earlier single-client failure proves the race: native values eventTrue at
1794336762093, then older native body morphFalse14ms later. Retain current-native-
history-customization-sole-client-failure.json. A separate duplicate Browser2 was
found/closed after a diagnostic assignment failure; it did not explain this later
isolated reproduction. No result was converted into a pass by hiding a failure.

Native read revisions now protect checked values across asynchronous delivery.
The passing suite explicitly delivers retained ACTUAL earlier native draft markup
after Reset, for BOTH normal morph and full replacement; the FIRST applied DOM
retains all newer values. It then fetches the real current footer before any
subsequent command. This is deliberate readonly transport-order fault injection,
not a real gameplay command or a real network failure. Other widget ordering
contracts are not inferred. Runtime MVID/hash and6exact/4adapted reuse checks pass;
production build0warnings/errors, pure1385passed0failed/skipped plus receipts.

The expanded AdviceReports also PASSED5groups/2 clean axe onca310, zero JS/request/
CDP failures; current-native-value-order-advice-reports-passed.json. Shared
NativeDialogs PASSED three groups/three clean axe, zero JS/request/CDP failures;
CareerShell PASSED twelve checks/five clean axe, zero JS/request failures.
CareerShell does not collect CDP failures or its own MVID; the immediately prior
native-dialog report and post-run health confirm unchanged ca310 without reload.
Reports current-native-value-order-{native-dialogs,career-shell}-passed.json.
No NVDA or Steam claim.

## Native advice edit history (November 10)

On 2824dcdd-c47c-43c5-adc5-b775d393686a, expanded AdviceReports passed five
functional groups/two clean axe, zero JS/request/CDP failures. Actual frequencies
and youth advisor undergo three edits, all three Undo and Redo levels (including
both buttons enabled), native Reset, complete baseline comparison, parent return
and reopening. No save/simulation. Report current-native-history-advice-reports-
passed.json; earlier stale-Person failures retained. This does not establish
customization history or all career forms; those are tested separately.

After the nested-dialog focus fix on 5b, NativeDialogs passed three groups/three
clean axe and CareerShell twelve checks/five clean axe, zero JS/request/CDP
failures. Reports current-nested-focus-native-dialogs-passed.json and current-
nested-focus-career-shell-passed.json. Earlier 8f runs remain historical evidence.


## Two COMPLETE native fixtures on one EventSource (November 10)

On Plugin 5b47208a-bc8c-4ae5-ba40-510867c96798, one production client observed
BLU–Arsenal September 23 (1–3) and Chelsea–Arsenal September 26 (1–0), from before
BOTH actual kickoffs through all four halves, both fulltime reports, postmatch
interviews and return to career. EventSource constructed=1/opened=1/errors=0,
zero JS errors. Native instances were 3082801900160 and 3082410388768, with a real
intervening no-match state. The second match's native goal was index 588/slice
7720, below the previous frontier 1926; its correct goalagainst cue arrived.

The final overall transport assertion FAILED: one real /rendered/report POST
had net::ERR_CONNECTION_TIMED_OUT at second kickoff (about 1,015 ms), also recorded
by CDP. No command was replayed and the source/native match flows continued.
Retain current-full-two-matches-one-sse-transport-failure.json and
current-full-two-matches-final-audit-diagnostic.json. This supersedes earlier
partial-match coverage but is NOT a clean whole integration/network pass.

All five counted goals delivered cues. A sixth cue was the first match's
disallowed second-half ball-in-net: actual commentary announced Arsenal's goal,
then the assistant referee's raised flag, while the score stayed unchanged.
Original ScanGoals intentionally includes EventIllegalGoalScored, and inherited
sound help explains this contract. Do not mislabel it as a sixth counted goal,
duplicate, or accepted-goal miss. Investigation artifact retained separately.

Manual halftime Smith→Holmberg confirmed/reopened with all eleven native pitch
occupants independently read; after second-half start Holmberg appeared in the
actual match and the remaining substitutions changed 5→4. In the second fixture,
native advice queued Smith→Caldentey: the formation changed while the actual map
still retained Smith until the next stoppage; after resume Caldentey actually
entered. The two-stage distinction is preserved. Both preselection phases had
eleven correct named cells, and the second bench replaced injured Kendall with
the native available Caldentey option. All changes were in the exclusive QA copy.
Each halftime report and second preselection passed a clean axe scan. Native
pre-match/postmatch interview responses, one invitation-only Enviar Adjunto,
injury treatment/processed message and inherited Alt+Enter calendar gates worked.

Original live viewer Estatísticas do Jogo was restored in its actual owning
paused live panel, reopened, and remained selected in the second match. Native
Load WITHOUT Save restored Responsibilities Restored September 19, 19:45. All
23 protected files retain exact SHA256/size/mtimeNs, including overwrite backup.
Autosave ON/weekly/continuous three files and live/past speeds=1, between=30,
dynamic=True, Resumo, replays=True were confirmed and checked after reopening.
Evidence: current-full-two-matches-{restored-save-preservation,autosave-restored,
viewing-restored,restoration-load}.json and current-live-matchviewer-original-restored.json.
No simulation progress was saved. Temporary binding/name markers recovered via
the existing update path; transient driver captures are not permanent-failure proof.

## Pre-match opposition edit lifecycle and nested return (November 10)

The actual Team News manual button uses OpenPanelEventContext, while the opened
opposition editor closes with MatchCloseTacticalPanelEventContext. Native clean
Cancel acknowledged activation but did not close; a Sheila pressure draft also
survived unowned cancellation. The match controller had no owner or edit session.
Every original instruction was restored through actual dropdowns before repair.

Reuse the original SIButton/DropdownSession/table HTML. A bounded main-thread
handoff captures the original event asset and observes the actual foreground on
a later frame, checks its typed native close command, then calls the native
OpenTacticalChangesPanel with native panel classification/possession phase.
Resolve the asset through PanelManager.TryGetPanelID: AssetReference.Asset was
null although the manager's actual resource resolved the correct panel. The
first event-only/Asset-property attempts failed and their evidence is retained.
There is no native Layer transport, offset, raw owner write, bare panel closure,
invented asset ID, caption allowlist or successful no-op workaround.

The new -OppositionLifecycle driver passed five groups/two clean axe scans on
2c7013a9-854e-4dfc-9f6a-163f08e244c1, zero JS/request failures: clean Cancel,
draft Cancel/No, Cancel/Yes and all-row restoration, Confirm/reopen, and confirmed
inverse/reopen of all 22 rows. It also reproduced and fixed the nested return:
discarding closes both dialog and editor; dialog fallback must preserve the
destination's already-restored remembered opener instead of moving to its title.
Report current-opposition-lifecycle-production-passed.json; the failing focus
report remains current-opposition-discard-dialog-origin-focus-before.json.
Final defensive handoff exception logging built/reloaded as
5b47208a-bc8c-4ae5-ba40-510867c96798; pure tests 1,385 passed, none failed/skipped,
plus receipt/preservation checks. Shared dialog/career regression passed as recorded above; broader tactical contexts remain unvalidated.

The earlier shared revealed-input change also passed NativeDialogs three groups/
three clean axe and CareerShell twelve checks/five clean axe, zero JS/request
failures on 8fbaef18. These precede the nested-dialog adjustment above.

## Message search focus and fixture artwork regression (November 10)

Plugin 8fbaef18-0a82-4f27-897e-5945baaba894 fixes the reproduced Portal search
arrival: the native field existed but keyboard focus stayed on Search messages.
The existing shared FM26 action-focus bookkeeping now observes one newly revealed
editable field while its same-screen opener survives, with bounded refresh attempts.
User input cancels pending focus; actual Close retains the opener even after a
Tab-cancelled handoff. Native dialogs retain their separate initial-focus behavior.
There are no screen/caption allowlists, extra filters or duplicated search controls.

The new -MessageSearchFocus production driver passed Portal and full Messages,
each four groups/two clean axe, zero JS/request failures. It enters a real native
query, checks actual filtered subjects, clears it, preserves value/caret during a
neutral refresh, closes to the exact opener, and holds a real body response while
Tab cancels autofocus. Alt+1 reached full Mensagens with one content title.
Initial driver checks incorrectly assumed a fixed realised row count/first row;
both failed reports are retained. Native filtering can reset the window from
September 12 to September 26. Corrected checks use committed query and real subjects.
Reports current-revealed-message-search-focus-{portal,full-inbox}.json.

The actual September 22 UEFA invitation passed the MiddleLayer after-fix check:
no decorative image/name, intact message text, eleven journalist rows, fixture
preview, stadium capacity, competition standings and native actions. One clean axe;
body received focus and closing returned to the exact original message row.
The retained native screenshot supplies layout evidence only. Report:
current-uefa-invitation-middlelayer-after.json and current-uefa-invitation-native-after.png.

Native Load WITHOUT Save restored September 19, 19:45. All 22 protected saves
retained exact SHA256/size/mtimeNs, including the global overwrite backup. The new
exclusive Continuous SSE file remains 59,452,574 bytes; simulation was not saved.
Original live/past speeds=1, between=30, dynamic=True, Resumo and replays=True were
confirmed after native UI closing/reopening. Autosave ON/weekly/continuous three
files also confirmed after reopening. See current-continuous-restored-save-preservation.json,
current-continuous-match-viewing-preferences-restored.json and
current-continuous-autosave-restored.json. Neutral historical replay exposes a
separate Stats drawer, not the live MatchViewer selector; do not assert the latter
restored from that screen. Drawer tab/collapse state was restored and replay exited.


## Native sound controls, match boundary and x10 follow-up (November 10)

The new `-SoundSettings` driver passed four functional checks/one clean axe on
8e9c430c, zero JS/request/CDP failures. Six keyboard level edits and two switches
were independently read from the real store, checked on the running audio graph,
reopened, and exactly inverted. A zero-valued diagnostic source activates an
otherwise inactive playback branch for DSP gain inspection; it creates no match
event or audible preview. The initial test incorrectly assumed a paused inactive
AudioParam was already processed; that driver failure is retained. FM26's sound
page deliberately resumes playback on close. The corrected test preserves that
contract and uses actual Alt+P to restore its starting pause; it does not claim
an unchanged playback clock. No career Continue/save was submitted by this driver.
Evidence: current-in-match-sound-settings-automated-passed.json.

One recovered EventSource observed native BLU match 3087142967936 from 43:25,
two distinct final goalfor cues, actual career return with CurrentMatch=null,
then CHE match 3086811507328 and its first goalagainst at a newly reset event
index. constructed=1/opened=1/errors=0; one unexpected readonly body TCP failure
is retained separately. This proves that actual boundary/first goal, NOT two
complete uninterrupted matches. Evidence:
current-two-native-match-boundary-first-goal-one-sse.json.

Native x10 highlights exposed the inherited fixed 16-slices/second skip gate.
The initial speed-only and callback-timestamp fixes still suppressed actual goals;
retain those failed reports. Broad native highlight bounds spanned the whole replay,
and key bounds lagged a clip; both bypass experiments were removed, not accepted.
The current adaptation uses native active speed, Unity's unscaled frame clock,
and the actual minimum between-highlight duration to reject short high-speed batch
false positives. Native ff gating, event baselines and ordinary-speed floor remain.

Plugin 378dc5f0-93b9-419c-9b5f-49f20a0ad6f2 passed TWO actual Chelsea-Arsenal
2-3 goals-only replays at x10: exact sounds goalfor/goalagainst/goalagainst/
goalagainst/goalfor, zero muted goals, five genuine inter-clip jumps suppressed
in EACH run, zero JS/request failures. Neutral replay reference is home/Chelsea,
so these five sounds correctly match the actual 3/20/44/58/64-minute events.
Reports: current-native-minimum-gap-five-goals-x10.json and
current-native-minimum-gap-five-goals-x10-repeat.json. Native minimum-gap proof:
current-native-minimum-gap-source-evidence.txt. Pure tests 1,385 passed,
zero failed/skipped plus receipt checks; Plugin reload zero warnings/errors;
full solution build passed with 227 existing linked-test warnings. Runtime module,
installed hash and six exact/four adapted reuse checks passed. One ordinary-speed five-goal replay also PASSED, retaining the inherited speed
floor: current-native-minimum-gap-five-goals-x1.json. Original preferences and
all protected files were subsequently restored as documented above. Do not infer every match mode,
extra time, penalties, Steam or a full career from these targeted results.

## Current shared regression rerun (November 10)

Plugin faeb4da4-c10f-45de-a8de-edf60deb5d2c passed the protected July Squads
suite (16 functional groups/21 clean axe), AdviceCustomization (7/6), Mentoring
(3/4), 1,359 pure tests with zero failures/skips, receipt checks and runtime
reuse/hash/MVID checks. The September Responsibilities Restored checkpoint was
actually reloaded WITHOUT Save after July; all 22 protected files retained exact
bytes, sizes and timestamps. Stable evidence uses current-wrapper-identity-*.json
and the matching pure-tests/runtime-reuse logs in artifacts.

Earlier current mentoring adaptations also passed FunctionalMenus (7/4), Finance
(5/13), ClubHistory (5/7) and CareerShell (12/5). TableRowIdentity completed eight
functional groups/two clean axe and exact native inverses, but its WHOLE run failed
one report POST TCP timeout (310ms). Do not report that suite as passed. Native
Advice Reset synchronization and intermittent pre-HTTP TCP remain open.


## Completed native mentoring regression (November 10)

On c422650a, the new `-Mentoring` driver passed three workflow groups/four clean
axe, zero JS/request/CDP failures. Its actual native /mentoringprobe comparisons
check all names, personalities, six directed scores and each graph's official
legend, including both assistant-created main-team groups. Their twelve cells
cover all four native grades. Exact native player report/Back, name/member Cancel,
member Confirm/reopen, original empty youth/main baselines and deletion of only
new test groups passed. The test selects the actual navigator UID/object tuples;
UID 624636928 alone is ambiguous between main team and Sub-21. Evidence:
artifacts/current-mentoring-native-full-regression-passed.json.

Two earlier driver failures remain: assuming Freya's name must be a heading in
the correct profile, and awaiting /activate after Space on an already-selected
HTML radio whose inherited onchange correctly sends nothing. Their NEW test
groups were removed through native Delete before rerunning. These were not
product fixes. No No-show checkbox action was sent; a later native assistant
activation ran directly without another prompt. Its cause is not inferred.

Fresh pure suite passed 1,359/zero failed/skipped plus receipt preservation;
runtime/source/hash/MVID audit passed. All twenty-two saved careers were rehashed
unchanged (artifacts/current-mentoring-save-preservation.json). Shared regression
on menus, finance, history, tables and messages is running separately.

## Populated native mentoring and hierarchy badges (November 10)

Creating one NEW group in the initially empty Sub-21 mentoring screen exposed
names incorrectly read as Equilibrada and personalities as unavailable. FM27's
name link is deeper than the original reader's ten-level text walk, while its
personality remains shallow. Reuse the shared native entity-name resolver and
exclude that exact control by Pointer from the remaining text. Keep original
matrix order, all directed scores and native legend words. Reuse SyntheticTable
RowActions/SITextLink for each actual player profile link. Ambiguous singleton
text is not promoted into a person's identity. Production build/reload passed.

On edfc4627 the actual Freya Woods/Kyri Teer-Hutchins/Katie Reid matrix has their
correct personalities and six native influence cells; native Freya report/Back
restored the exact origin. One axe passed. Evidence:
artifacts/current-mentoring-identity-profile-return.json. Native group-name
Confirm/reopen and cancellation of a second name were observed. The original
game's edit field is genuinely blank/placeholder even for a named group; that
is not fabricated as a prefilled value. An early create snapshot omitted that
still-binding field; subsequent actual editor/field classification exposed it.
Do not claim a permanent missing-input defect from that early snapshot.

The fourteen eligible rows also duplicated English hierarchy sprite labels
beside complete official Portuguese captions. On c422650a the shared hierarchy
badge suppresses its decoded glyph only in its own two-child image/text pair
while the caption is visible/nonempty. Icon-only badges retain their informative
path. All fourteen rows now have exactly their official hierarchy caption, with
one clean editor axe. Evidence:
artifacts/current-mentoring-hierarchy-official-caption-passed.json.

Replacing Kyri with Chiemela first cancelled back to all original members, then
confirmed the actual changed matrix; another axe passed. The old Kyri command
was refused instead of opening the replacement. Native Delete removed only this
NEW group and restored the original zero-group screen. No Save or simulation.
Evidence: artifacts/current-mentoring-member-cancel-confirm.json. Broader native
group variants and a complete new automated mentoring suite are still separate.

## Completed advice customization regression (November 10)

On 370ddc5f, AdviceCustomization passed seven workflow groups/six clean axe with
zero JavaScript, request or CDP errors. It checks all three actual opener/title/
origin paths, four actual topic draft/Confirm/reopen/inverse flows and complete
restoration of their 67 checkboxes (63 individual topics/four master controls).
TransferRoom contains eight selectors/nine checkboxes; seven enabled selectors
opened/cancelled with exact origin/value. The disabled League field remains native
disabled, not forced for coverage. Preferences switch names retained their field
names. Separate ArrowRight/Home/End/wrapped Left checks moved focus without
selecting a tab. Evidence: artifacts/current-advice-customization-seven-groups-passed.json
and current-advice-customization-native-tab-keys.json. This does not fix Reset.

Driver corrections are retained separately: lowercase native Toggle.value,
waiting on the actual dirty footer/selected list, allowing the native computed
master state to change with an individual topic, and excluding native-disabled
selectors from activation. One prior open produced no /activate response; its
cause is not established. The driver now uses the locator's single keyboard
press operation and captures input/focus state on failure. No native action retry
or timer was added. Every original topic was independently verified restored.
All twenty-two saved careers were rehashed unchanged. Pure tests passed 1,359,
zero failed/skipped plus receipt checks; runtime source/hash/MVID audit passed.
Later mentoring builds require their own final regression evidence.

## Native customization captions and edit-session evidence (November 10)

Plugin 8d36d80d compiles/reloads with zero warnings/errors. The native master
switch Todos os conselhos da equipa técnica was incorrectly named Recrutamento.
Its live SIText owns the known constant TranslationID function (three arguments)
even when instantiated asset data lacks that serialized binding. Reuse it in
StaticButtonCaption and the existing checkbox wrapper. Inspected Preferences
On/Off uses a different conditional function/eight inputs and retains its field
label. No caption allowlist, parallel translation or redesigned HTML.

Actual advisor Confirm/reopen persisted Lee; inverse Confirm/reopen restored
Honeyman. An individual topic Confirm/reopen persisted unchecked; inverse
restored checked. Evidence: current-advice-confirm-reopen-inverse.json and
current-advice-topic-confirm-inverse-native.json under artifacts. No save or
simulation. These supersede older statements that no confirmation was tested.

Historical before-fix finding, superseded by the native history/ordering
regressions above: Reset remained unresolved; the native row callback also
reproduced it and actual topic switches remained changed after Reset/Undo. Screenshot retained in
artifacts/current-advice-checkbox-native-after-reset.png. Reopening after Reset
restored the original; closing a dirty card alone can retain its parent draft.
Existing-Key RebindIfOpen unbound card data/close binding and was rejected, then
recovered through original Back/opener. Scoped native dirty invalidation also did
not repair it. Neither workaround is installed. The legacy highest-layer method
returned background; the experiment used the actual common-catalog foreground.

The new customization driver's first failure was a diagnostic bug, before an
edit: SICheckBox.Value returned False while actual inherited Toggle.value was
True. It now reads lowercase value. The next stopped before confirmation on a
still-binding footer which later enabled; it now waits on that observable state.
Both failures are retained, not clean product passes. That driver's original
baselines were subsequently restored; the later complete multi-edit history and
Confirm/inverse regressions above verify the current correction.

The preceding shared run finished: NativeDialogs 3 groups/3 axe, FunctionalMenus
7 checks/4 axe, PitchMove 4 groups/1 axe and Responsibilities 6 groups/2 axe passed
with zero JS/request/CDP errors. TableRowIdentity completed eight functional
groups/two clean axe but FAILED its final network assertion on one unexpected
report POST timeout. Assignments/order were restored; it is not a clean full pass.

## Advice/report labels, native overview and remaining Reset investigation (November 10)

On 7f5a5753, all four frequency captions match the original FM27 screenshot/tree:
Objectivos de Jogador, Reuniões da Equipa Técnica, Relatórios de analista and
Frequência de resumo de responsabilidades. The roundup description remains in
Description, not the row title. The existing shared label resolver had already
folded each caption into the dropdown; AdviceRows now recovers that same caption
before the renderer names the value by its column. No caption allowlist or parallel
translation was introduced. Four actual menu/cancel/focus paths, a native frequency
draft/Reset and one clean axe passed with zero JS/request errors. Evidence:
`artifacts/current-advice-four-frequency-native-passed.json`.

The expanded `-AdviceReports` driver also opened all eight native advisor menus,
then FAILED after changing youth-development advisor to James Lee and pressing
Reset: the native widget and companion retained Lee for twenty seconds despite
a clean footer. A fresh body did not fix it. Native leave/reopen restored original
James Honeyman, and Responsibilities Overview retained the original person counts.
Further probes found native SelectedIndex=0, SelectedValue and its binding all
pointing to Lee (choice 0); original Honeyman is choice 1. This remains an OPEN
UI-session/model synchronization investigation, not a clean advisor workflow pass.
The selection was never confirmed or saved. The original advisor and clean edit
state were verified after actual native leave/reopen before continuing. Evidence:
`artifacts/current-advice-advisor-first-failure.json`,
`artifacts/current-advice-native-reset-model-versus-ui.json` and
`artifacts/current-advice-reset-safe-final-restoration.json`. Native selection and
panel-refresh methods were inspected as metadata only; no speculative refresh,
selection replay or cache clear was invoked. Customize Advice dialogs remain separate.

The nine-category regression completed every functional group and nine clean axe
views on e3a888c1, and repeated them on 7f5a5753: 79 native delegation rows, five
Take Control and three alternate-person drafts, native Reset and exact reopening
baselines. Both full suites FAILED their final unexpected-network assertion:
first one body error, repeat body/report errors. Retained reports:
`artifacts/current-responsibility-all-nine-data-and-network-failure.json` and
`artifacts/current-responsibility-repeat-functional-with-two-tcp-failures.json`.
Default-mode netlogs retain OS10060 direct loopback TCP attempts lasting about one
second; a body can adopt such a pending attempt late and fail in ~150–180ms.
These are not clean suite passes or a resolved transport cause. All native drafts
and Portal had already been restored before those assertions.

The global 88 duty count was reconciled through all twelve actual Overview staff
selections: their full tables sum to 88, including manager 45. Multiset comparison
against the 79 delegation rows preserves duplicate titles and identifies nine
additional reports/advice/director assignments. Some are separate Advice/Reports
settings and the manager-contract duty belongs to the director. Evidence:
`artifacts/current-responsibility-79-vs-88-native-overview.json`. Do not pretend
79 delegation rows are all 88 editable business actions.

Latest pure suite again passed 1,359/zero failed/skipped plus receipt checks.
Runtime reuse/hash/MVID audit passed six exact/four adapted sources after adding
the exact reviewed native dropdown adaptations to its comparison. The remainder
of that session still equals FM26 source, with unchanged gates/budgets/hierarchy/
selection/harvest contracts. NativeDialogs and FunctionalMenus passed the newest
shared run; PitchMove/Responsibilities/TableRowIdentity were still running at
this update. No simulation or save was submitted.

## Asynchronously bound native tab statistics (November 10)

The responsibility category regression restored its alternate transfer duty with
Reset, then left/reopened. Native 45/43 counts and all original assignments were
correct, but the served body omitted the whole count line for twenty seconds.
There were no JS/request failures or remaining draft. A fresh native body/client
showed the complete line; screenshot/tree were retained. Evidence:
`artifacts/current-responsibility-delegation-count-stalled.json`.

The original FM26 TabRowStats renderer emitted only when offered the first value
stop. Offering only its actual native caption (representing the numeric stop not
being present in an earlier walk) reproduced an empty render; no data or DOM was
substituted. Evidence:
`artifacts/current-tab-stat-first-value-omission-reproduction.json`. The adaptation
now emits once per native strip Pointer at its first available pair stop and
live-tracks both numbers and captions, retaining the original single-line order.
Its per-pass set resets in the existing BeginBody. Production compile/reload on
e3a888c1 passed zero warnings/errors. All nine functional groups/nine axe then
completed, but the full suite failed on an unexpected TCP error as detailed above.

## Native dropdown versus in-flight body composition (November 10)

The nine-category responsibility test exposed an opening refusal while a body
was still harvesting native groups. The retained server trace/log showed its
400ms realization budget expiring during that sweep. Eight ordinary category
switch/open/cancel probes passed, but a controlled ACTUAL neutral refresh followed
by opening its real staff dropdown reproduced a second result: No dropdown is
open. The body scrolls the anchor and BeginBody closes the newly opened session.
No fixture replaced native data. Evidence:
`artifacts/current-responsibility-dropdown-live-sweep-race.json`.

Core now awaits the actual outstanding body promise before popup-start requests.
Existing pending/dd state already defers later refreshes. There is no fixed wait,
command replay or new UI; native row realization, keyboard/session contracts and
options remain original. Ordinary dropdown opens now also carry and validate
their source screen, rejecting an obsolete origin before resolving the control.
On f334fae6, four actual overlapping sweep/open/cancel probes returned all ten
native options without JS/request errors; an obsolete-owner request was refused.
Evidence: `artifacts/current-dropdown-compose-order-native-passed.json`.
Production build/reload passed zero warnings/errors. Full nine-category and shared
popup regressions remain separate from those four targeted probes.

## Native sort state and provisional history focus (November 10)

A further controlled native-Back case reproduced a real focus branch defect:
after temporarily masking the remembered ID, blurring the transitional control
without new input left BODY focused. The complete neutral body consumed the
handoff without restoring the real player target. Evidence:
`artifacts/current-history-neutral-body-focus-reproduction.json`. Neutral refresh
now completes an existing explicit Back/Forward handoff even when its earlier
body lost focus. An ordinary neutral refresh still initiates none; input cancels
the handoff as before. The production reload passed zero warnings/errors on
bc5647c0. Its expanded eight-group regression then passed with two clean axe
views, zero JS/request/CDP failures and all native assignments/order/medical
tab restored. The neutral BODY case now focuses Misa; subsequent user Tab still
cancels its pending handoff. Evidence:
`artifacts/current-history-neutral-body-eight-groups-passed.json`.

The shared CareerShell repetition exposed a test assumption: its chosen unread
record was older than the initial realised All window. The native unread count
and removal were correct. The inherited Show older messages action reached the
same native record 24837 with its correct subject/sender/date and read status;
no manual refresh or game change was needed. Retained failure/explanation:
`artifacts/current-messages-all-window-return-failure.json` and
`artifacts/current-messages-all-window-paging-explanation.json`. A second attempt
showed why intersecting visible metadata across those windows is also invalid.
The driver now selects/verifies actual native message identity and traverses
native older paging as needed. Duplicate metadata remains intact. This is a test
correction, not a claimed inbox product fix; the expanded run must still pass.

The corrected CareerShell repetition subsequently passed all twelve checks/five
clean axe views, zero JS/request failures. Its native record 25397 left the unread
filter with the correct 49-to-48 count and returned read in All; the separate older
record 24837 paging observation above covers the earlier window-boundary case.
NativeDialogs passed three groups/three clean axe, and MessageIdentity five groups/
one clean axe with zero JS/request/CDP failures on 380c45cf. These regress the shared
history-focus changes using actual native messages, confirmations and origins.
All 22 checkpoint files remained identical in a fresh SHA-256/size/mtime check.

FM27's native surname descending order was announced as ascending by the inherited
sprite mapping. Reopening could hide those sprites while retaining active sorting.
The shared column adapter now matches the actual header button pointer and reads
StreamedTable.TryFindSortedColumn. Its SortedColumn property was independently
shown to remain the configured default, so it is not used as current state.
Initial selected-position order, surname ascending/descending and reopened order
matched the native controller and aria-sort in five groups/two clean axe views,
zero JS/request/CDP failures on 4dc87df1. Evidence:
`artifacts/current-native-sort-and-row-traced-success.json`.

A later native profile-return focus timeout was retained. A controlled omission
of only the remembered DOM ID in an actual Back response reproduced a premature
history handoff: the target was absent and the surviving Back button overwrote
its saved position. Native player data/actions were not substituted. Shared
refresh now retains that destination/handoff until the real target appears,
without altering the existing deadline or input cancellation. Six groups/two
clean axe views passed on 6e4438fa, including the later real body restoring Misa's
focus: `artifacts/current-history-provisional-target-six-groups-passed.json`.
An expanded attempt passed its additional Tab-cancellation check, but FAILED
during final medical-tab restoration on an unexpected ~1-second GET /activate
TCP timeout. It is retained as
`artifacts/current-native-history-restore-activate-tcp-timeout.json`; do not report
that entire attempt as clean. Socket acceptance is now traced before worker
startup to distinguish pre-accept failures from delayed workers. This diagnostic
change does not establish or resolve the TCP cause and never records credentials.

The expanded seven-group run subsequently PASSED on 380c45cf: two clean axe views,
zero JS/request/CDP errors, all original native lineup assignments/order and medical
tab restored, no save or simulation. This includes Tab cancellation followed by
the later complete body preserving the user's new focus. Evidence:
`artifacts/current-accept-stage-seven-groups-passed.json`. Default-mode Chromium
socket diagnostics were retained; there was no spontaneous TCP fault in this run.
The pure suite also passed again: 1,359 tests, zero failed/skipped, plus receipt
preservation checks. Linked-test nullable/unused warnings remain in its build log.

After reference-row protection, shared FunctionalMenus (seven checks/four axe),
ClubHistory (five groups/seven axe/six destinations), Finance (five workflows/
thirteen axe/twelve destinations), Responsibilities (six groups/two axe) and
PitchMove (four groups/one axe) all passed without unexpected JS/request/CDP
errors; native inverses were restored. These precede the latest history fix.

## Native reference-bound row commands (November 10)

Actual squad sorting reused Misa's index-keyed ID for Taylor Hinds. Sending the
old command opened Taylor's native report, confirmed by the independent native
caption and companion content. No player edit occurred; native Escolhida sorting
restored the exact original 26-player order. Finding:
`artifacts/current-table-row-rebound-player-finding.json`.

The original table/renderer/keyboard protocol is retained. TableContext now
captures the actual row binding's InteropReference type/identifier pairs; cell
IDs follow that record, and action/dropdown/segment/context realization verifies
the reference before acting. Native ancestry and deferred screen owner are also
revalidated. Shared reference serialization reuses the responsibility identity
implementation. Non-reference rows retain their inherited protocol and are not
claimed to have native-reference coverage.

`scripts/test-web.ps1 -TableRowIdentity` passed four groups/two clean axe views
on 12bede37, with zero JS/request/CDP failures. Actual surname sorting preserved
Misa's ID, native profile destination and exact Back focus. With replacement
body delivery held before server rendering, native index reuse was independently
observed and both old profile/lineup-dropdown requests were refused. After the
body arrived, the same ID opened Misa at her new index. Her real lineup choices
opened/cancelled without changing value, and the native row checkbox selected/
deselected successfully. All lineup assignments and native order were restored.
An old medical-table command was explicitly refused while its attached ancestor
was hidden, before the replacement zero-player body arrived. No save/simulation.
Report: `artifacts/tests/web/table-row-identity.json`.

An earlier run completed its three then-present functional groups but FAILED
its unexpected-network assertion on one spontaneous GET /body timeout (~1004ms).
Retained: `artifacts/current-native-table-row-functional-with-tcp-timeout.json`.
The underlying TCP cause remains unresolved. An initial driver expected the
informational profile name to be a button; it now checks text/native caption.
That driver failure is separately retained and is not an application fix.

## Responsibility commit and shared focus (November 10)

`scripts/test-web.ps1 -Responsibilities` runs the production/native regression,
not a fixture. On 96973000 it passed six groups and two clean WCAG axe views,
with zero JavaScript, request or CDP failures. The actual baseline was 45 duties
controlled and 43 delegated. Taking the Sub-21 coaching-course duty changed its
person and totals while every other staff-category row stayed identical. Undo,
Redo and Reset restored the expected native data and deterministic focus.
Confirm cleared native dirty/undo state; leaving/reopening retained the person.
Choosing the original eligible person, Confirm and reopening restored the entire
baseline. A controlled HTTP 503 Confirm ran once and retained the real pending
draft; native Undo/reopen restored it. Course-group Control All/Delegate
Recommended changed only the two corresponding duties; Reset/reopen restored
both without confirming a bulk draft. No simulation or save was submitted.

This is native Confirm/leave/reopen persistence, not disk save/load or restart
coverage. Other category business variants remain separate checks. The original
reader, tables and dropdowns are retained.
Actual vanished/disabled controls had dropped focus to BODY; shared action focus
now retains same-row/available-footer context and the last edited row, and stable
slot IDs survive disabled/enabled transitions. Neutral refresh does not move
focus and later user focus is not overridden. Report: `artifacts/tests/web/responsibilities.json`.

Staff/Scouting initially reused one index-based command ID for different native
duties. An old request opened the new duty's choices without committing a person.
Keys now include actual group/individual InteropReference identity pairs, and
realization verifies them again before resolving the control. With new body
requests held before server rendering, old individual/group commands were refused
while native Scouting was already active. After rendering, the duties had distinct
IDs and the old ID remained unknown; no dirty assignment or total change resulted.

The first shared FunctionalMenus repetition timed out waiting for Normal's empty
medical result, without JS/request/CDP failures. Retained:
`artifacts/current-medical-normal-result-timeout.json`. A fresh body showed the
correct native state; twelve subsequent actual transitions, including Actions
open/cancel, delivered the expected results. The targeted recorder then reproduced
the defect and established the cause; see the recovery evidence below. The failed
run remains retained rather than being replaced by a later success.

The subsequent opt-in `scripts/test-web.ps1 -ResponsibilityPersistence` passed
eight groups on 96973000, including those six checks and two actual disk flows.
It saved the changed course duty into a NEW owned Committed checkpoint, applied
the inverse only in memory, then loaded the Committed file WITHOUT saving the
inverse. Native data recovered the committed person and 46/42 totals; every
other staff duty was identical. It then confirmed the original person, saved
a second NEW Restored checkpoint, loaded it and verified the complete original
45/43 baseline. No simulation or process restart. The strengthened category
test held one actual body request and both old handles returned the native
availability refusal before new HTML arrived.

All twenty pre-existing `.fm` files retained identical SHA-256, length and
nanosecond modification metadata. Both new files also remained byte-identical
through loading. The current owned career is the Restored checkpoint, suffix
`20261110104840158`, 59,451,885 bytes; Committed suffix `20261110104730641` is
59,451,928 bytes. Neither overwrote a previous checkpoint. Exact names/hashes
and observations: `artifacts/tests/web/responsibilities-persistence.json`.
This closes the tested responsibility's disk-save/load scenario; every other
category, native state and process-restart persistence remain separate.

## Medical same-panel recovery (November 10)

The targeted `live-medical-tab-refresh.cjs` reproduced the Normal timeout on
96973000: native EmptyText correctly reported zero players; Normal was focused
and selected, and no refresh/dropdown or network/JavaScript failure was pending.
The served body instead retained an outgoing unloaded table and provisional
comments. The native screenshot agreed with the zero-player tree. Server events
showed all three marker retries spent by earlier severity actions in the same
panel; no clean compose refunded them before Normal needed recovery. Evidence:
`artifacts/current-medical-tab-refresh-before-action-budget-fix.json`.

SseStreamer now refunds the existing bounded retry allowance on a new explicit
native action. Retry count/delay and the original shape/value update contract
are unchanged; automatic retries do not refund themselves. On 6c07a716 all
twenty-five actual tab transitions and fifteen native Actions open/cancel cycles
passed, with exact origin return and zero JS/request/CDP failures. Original tab
and Portal were restored, no medical report/save/simulation submitted. Report:
`artifacts/current-medical-action-budget-only-passed.json`.

A second correction applies the existing stop/attribute-list native-ancestry
guard to ordinary tables before rendering. An outgoing hidden/detached table
requests a fresh walk through the original invisible provisional marker; it no
longer announces an unavailable table that the current native view does not have.
Visible unreadable tables still retain contextual failure feedback. On 0b7209c0
the combined targeted run passed all twenty-five transitions/fifteen menu
cancellations with no JS/request/CDP errors. NativeDialogs then passed three
groups/three clean axe, and Finance five workflows/thirteen clean axe/twelve
destinations, with unchanged checkpoint and no unexpected JS/request errors.
Shared CareerShell subsequently passed twelve checks/five clean axe views with
zero JS/request failures; see current-medical-retry-shared-career.log and
the retained career-shell report. Later shared-focus changes require repetition.

## Native dates, covering cards and editable search (November 10)

Latest pure tests: **1,359 passed, zero failed/skipped**, plus receipt/preservation
checks. Nine new pure calendar-navigation cases cover noncontiguous months,
missing/empty years, real alternate months and calendar boundaries. The original
CalendarGrid builder is unchanged. These synthetic constraints are unit evidence,
not an assertion that the installed friendly controller exhibits each gap. Four
filesystem cases verify completed settings replacement, first-write directory
creation and preservation/temporary cleanup on actual write/rename failures.
Ten message verification-key cases cover duplicate subjects, native-ID mismatch,
missing identity, provisional titles, literal separators and legacy opaque keys.

`live-message-identity.cjs` passed five groups/one clean axe on 651c8fde. Actual
medical reports 25557/25556/25555 share title/sender/time but retain separate
native UniqueId values. Independent MessageTitle reference probes and rendered
view IDs agree. Two native Messages/Arsenal history branches restore their own
report after the other report occupied the reading pane. Stale rendered owner is
refused. A successful open with a deliberately lost response runs once and the
authoritative pane identifies the correct report. Holding native filter body
delivery detaches the old row; its old command returns the actual visibility
refusal and does not select another message. The same-element/rebound-ID guard
is structurally present, not that exact observed branch. No save or simulation.
The permanent MessageViewHistory source equals upstream after namespace rename;
its opaque comparison API carries ID/title without changing permanent binaries.

The subsequent c2f83150 NativeDialogs passed three groups/three clean axe/zero
JS/request/CDP errors. CareerShell completed its functional checks/five clean axe
with zero JS errors, BUT one spontaneous /body ERR_CONNECTION_TIMED_OUT at 1015ms.
It failed its transport assertion and is not reported as a clean suite success.
Retained failure: current-native-id-career-shell-regression.log and the copied
failure JSON. This is another observation of the unresolved handshake issue.

`live-pitch-move.cjs` passed four groups/one clean axe: independent native/DOM
snapshots for all eleven occupants, stale-screen refusal, DCL/DCR swap/inverse,
HTTP refusal and a genuinely executed native move whose reply was explicitly
aborted. The move ran once, uncertainty was announced and the explicit inverse
restored all original occupants. Original Panoramico view restored. The separate
vanished-during-observation branch is statically corrected, not live reproduced.

`live-date-field.cjs` passed the actual friendly draft calendar: native Data label,
single h1/main/title focus, neutral grid/selection preservation, Escape/origin,
21/09 -> 28/09 -> 21/09 native dateSelectedText/reopen checks, obsolete-owner
refusal, HTTP 503 calendar read and successful native apply with a lost reply.
No replay; explicit inverse restored the original date. Cancel with the calendar
open returned the exact Agenda opener. Full axe was clean. No opponent was chosen
and no fixture was submitted. The extended run passed eight groups, including
controller-derived next/previous months, Escape while an actual month response
is held, late-response rejection and repeated Enter during a held apply reply.
The current stage-owner build also passed the full native date regression.

`live-search-dropdown.cjs` passed seven groups/one clean axe in the separate QA
biography: real filters, neutral focus, an executed old query held in transport,
new-query index invalidation, Enter before debounce, empty results, Harare native
selection/inverse, failed open/filter and a successful selection with lost reply.
One deliberate aborted response, zero JS/unexpected request errors. Native
FMComboboxSearchInput retains query text after closing its list, independently
of the selected business value. The initial test's assumed rollback was disproved
by the actual native TextField/binding, Blur and EndInput observations; FM26's
query-preserving close contract is retained. The QA profile was never saved and
reopening after Cancel retained its original Porto Alegre value.

NativeDialogs passed again after the covering-card focus stack: three real
overwrite/Cancel cycles, one genuine held SSE delivery, contained Tab/Shift+Tab,
neutral focus and exact nested Save origin, followed by the real medical update
confirmation/report/body/Escape/inbox return. Three clean axe views, zero
JS/request/CDP failures; no overwrite or reminder preference change.

The sound-setting transport API check refused one write with HTTP 503, announced
unconfirmed persistence and left all server settings unchanged; an actual invalid
key was rejected. This exercises production client API/routes, **not** the
in-match slider UI. The filesystem-write-failure response is statically reviewed,
not injected. Current mix remains usable while failed persistence is explicit.

Evidence: `artifacts/tests/web/{pitch-move,date-field,search-dropdown,native-dialogs}.json`,
`current-{pitch-move,date-field,search-dropdown}-regression.log`,
`current-sound-settings-bounded-api-check.json` and the current shared-suite logs.
No NVDA or Steam evidence is claimed.

## Manual tab activation and compact totals (November 10)

The first completed tab-keyboard regression on 847bce4f passed seven checks,
four clean axe views and zero JS/request errors. Original TabBarHtml is retained;
arrows wrap, Home/End move focus, selection remains unchanged until Enter, all
five native severity tabs activate and the initial selection is restored.
Observed September 19 rows: Very High 0, High 9, Considerable 4, Normal 0, Low 9.
Three populated views opened/cancelled their actual medical-update choices with
exact focus return; empty views retained their native zero-player sentence.
The earlier premature result-read failure is retained separately.

Club transfer totals now read as two native caption/season/money/count paragraphs.
The subsequent Finance regression passed five groups/twelve destinations/thirteen
clean axe views, zero JS/request errors, including the joined native wage summary
107,825 / 125,069 EUR per week and 86.212517%, all original budget pairs and fills,
card options, draft cancellation and board-menu arrival. Native strings/units are
preserved verbatim; these are readouts, not mod-computed financial rules.
Evidence: `current-medical-tabs-functional-regression.log`,
`current-captioned-totals-finance-regression.log`, corresponding web reports and
`current-club-overview-{before,after}-transfer-card.html`.

## Transport diagnostics and retained failures (November 10)

The shared Squads regression completed sixteen functional groups and twenty-one
clean axe views, zero JS errors, BUT recorded one spontaneous GET /body
ERR_CONNECTION_TIMED_OUT. Its former harness recorded that error without failing;
normal Squads/CareerShell/card tests now assert request failures. Controlled
timeout suites remain explicitly separate. Evidence:
`current-history-gauge-shared-squads-with-timeout.json` and its regression log.

The existing raw-TCP production server now exposes authenticated /httptrace:
a bounded 512-entry in-memory journal of UTC start, peer port, sanitized route,
stage, duration and exception type. It retains no query, headers, credentials,
bodies or game values. Six pure bounds/concurrency/lifecycle tests bring the
suite to 1,327 passed, zero failed/skipped, plus receipt checks. Original-client
records each failed request's own start/id/elapsed and optional CDP timing.

`live-table-transport.cjs` then exercised forty actual fifty-row Next/Previous
steps, changed native contents and returned to its first page, zero JS/request/
CDP failures (2.464-5.654s per step, 264 trace entries). This does not establish
elimination of the intermittent failure. A later FunctionalMenus run recorded
a POST /rendered/report connection timeout after about 611ms, CDP canceled=false,
no TCP/response timing and no matching accepted/native HTTP trace entry. Nearby
requests completed. This places the observed failure before HTTP handling, but
does not establish its physical connection cause. No mutation is blindly retried.
Retained evidence: `current-functional-menu-empty-risk-and-network-failure.json`.

That run also had an obsolete medical test assumption: September 19's selected
Very High risk view contains zero players and no Actions dropdown, confirmed
in the native tree and screenshot. Other severity views can be populated.
Selection changes before asynchronously bound results arrive, so stable DOM
alone is not a loaded medical result. The harness waits for an actual Actions
control or that severity's exact native zero-state; it must not invent controls.

TouchSampler cost measurement now uses Stopwatch instead of coarse uptime ticks;
real over-5ms warnings retain the maximum and are rate-limited. Native scan and
possession behavior are unchanged. This corrects misleading warning noise, not
the connection failure.

## Club history and contextual gauges (November 10)

`tests/companion/live-club-history.cjs` / `scripts/test-web.ps1 -ClubHistory`
passed FIVE workflows, SIX native history destinations and SEVEN clean axe
views on c6f03519, no JS/request/CDP failures. Four overview-card buttons opened
their actual native pages and Back returned to each exact origin. Actual linked tenure rows are
Teste FM27 Acesso, 6/7/2026 -> Presente; Renée Slegers, 5/9/2023 -> 6/7/2026.
The name/date table reuses FM26 SyntheticTable/RowActions with SITextLink;
ListWindowSurface retains real window paging/auto-expansion. Unexpected controls,
layout, unbound links or extraction failure retain the original complete list.
The linked Renée staff report opened correctly; Back restored the exact row.

That report's inline role gauges exposed a generic Gauge label followed by the
role as a separate orphan. The adapter now resolves only an exact immediate
[radial, plain native SIText] pair, keeping its complete scale and suppressing
only the same caption Pointer in standalone/table reading. Model, inner-cell
navigation and action resolution share the filtered stop list. Actual rows read
Treinador: 100 of 0 to 100, Adjunto: 100 of 0 to 100, and Treinador Adjunto
Principal: 72 of 0 to 100, each caption once. Native radio selection changed to
assistant and back to trainer; no employment action. All six history destinations
and their native empty states were read. Larger paged histories and other
conditional states are not inferred from this two-manager example.
Evidence: `artifacts/tests/web/club-history.json`,
`current-club-history-card-actions-regression.log`, `current-club-manager-history-{before,after}.html`.

## Finance readout, native budget apply and live progress (November 10)

The final `tests/companion/live-finance.cjs` run passed FIVE workflow groups,
TWELVE registered native finance destinations and THIRTEEN clean axe views on
186f9211; no JS/request failures. It retained six monetary label/value pairs,
all four actual indicator fills, card-options menus/options/cancel/origin,
native budget draft/Cancel/applied values/origin and the actual board Actions
menu without submitting a request. Income/expenditure, wages, sponsorship,
projections, debt/loans, three budgets and clauses each reached its native UID.
This is representative data/keyboard/semantic coverage plus those specified
actions, not validation of every finance business action or date/state variant.
Report `artifacts/tests/web/finance.json`, log
`current-finance-menu-arrival-regression.log`.

Its first run found an ordinary native action-menu race: /body could arrive
before the SSE screen event, advancing the token without setting menu focus.
The body transition now reuses FM26 menuStash/wantFirst so the original menu
focus occurs once; neutral refresh keeps the current option. The corrected
test delays delivery of genuine native screen events while leaving /activate
and /body untouched, then requires focus/arrows/neutral refresh/Escape/origin
before releasing them. The failed first report remains in
`current-finance-board-menu-focus-failure.json`. No native request is replayed.

The repeated `-LoadingProgress` test also passed on dc53ef0c with actual states
0/3/25/70%, equality of payload and accessible/visible state, clean final Portal
axe and no JS/request failures (`artifacts/tests/web/loading-progress.json`).

The populated Finance overview exposed an association error invisible to axe:
visual bars borrowed the adjacent monetary SpendingText or wage amount as their
label, suppressing that text from its row. BudgetTileReadout now adapts the
shared native tile structure to the original FM26 LabelValueItem. Available and
spent amounts retain their actual official captions/currencies/weekly units;
all four bars retain their native fill, named from their own card. Before/after
overview axe was clean. Native screenshot and binding requests confirmed the
layout/meaning; the wage tile actually draws 50% while the separate precise
wage ratio is 86.212517%. Neither value is silently replaced with a calculated
ratio. `current-finance-overview-{before,after}.html` retain the actual DOM.

In the owned QA career, native budget slider 8 -> 9 and Entendi changed applied
wages/transfers from 125,069 EUR/week / 703,349 EUR to 124,116 / 752,899; overview
and reopening agreed. Native 9 -> 8 recalculated to 125,724 / 669,244, demonstrating
that index round trips are not exact money restoration. The existing owned
Conversation Complete checkpoint was reloaded WITHOUT saving to restore exact
125,069 / 703,349 and index 8; reopening verified it. Evidence
`current-budget-native-commit.json`, `current-budget-exact-restoration.json`.
No business rule was replicated or protected save overwritten.

A separate shared error left progressbar aria-valuetext behind its visible
live text. The original values stream now patches label/state/text together.
Actual native QA-save loading observed 0 -> 3 -> 25 -> 70%, with production
payload and DOM name/value/text equal on each push, then native Portal. Evidence
`current-native-loading-progress-values.json`; this is native integration,
not a fabricated progress event. The repeatable `-LoadingProgress` suite reloads
only the current explicitly owned QA checkpoint, never saves, and requires
multiple genuine native states. Full production build/reload and all 1,321
pure tests/zero skips plus receipts passed; see current-budget-* logs.

## Historical replay timeline and cold report (November 10)

`scripts/test-web.ps1 -HistoricalReplay` uses the actual paused September 19
Arsenal/Man Utd replay, opened from the owned QA fixture result. Five workflows
and four clean WCAG 2.2 AA tagged axe scans passed on dee8ed6e, with no JavaScript
or request failures. Evidence: `artifacts/tests/web/historical-replay.json` and
`artifacts/current-historical-focused-regression.log`. It observed native range,
step, elapsed selection clock, keyboard/focus, original Alt+I describe/speak,
the actual 0-1 playback score and named 5' goal/assist marker, native final-passage
resume, automatic fulltime report and Continue to Portal on the unchanged day.
The new fulltime report recovered all five Goal/assist rows without F5; score
was the sole h1, Navigation and report h2. This establishes that historical
lifecycle variant, not a new uninterrupted full live match.

The first run used the ordinary 20-second action deadline for the final native
passage's real stoppage-time tail and timed out before the report arrived.
The second incorrectly compared the entire live DOM during Alt+I while a goal
marker/name was binding. Both failures are retained separately; the corrected
test waits for native observable state and checks focus/control identity and
absence of injected description text without freezing unrelated live content.
The final successful report records the actual engine score, not just a marker.

Earlier manual values-only coverage held /body and observed timeline text
58:39 -> 59:36 over the existing SSE values stream. The driver subsequently held
bodies too long while waiting for a top transport caption, causing TWO controlled
body aborts; it released the hold and recovered without command replay. Do not
count that manual fault client as request-failure-free. See
`current-historical-timeline-live-values.json`. A driver kernel reset came from
an unhandled closed-page response wait; another exceeded its tool-call budget.
Neither crashed the game. No production extra SeekTo/queued input was added.

The subsequent warning cleanup removed the unreferenced ResponsibilityRow type
and never-assigned synthetic PopupWidget branch after repository-wide reference
checks; nullable annotations now have their explicit compiler context. The full
production build passed zero warnings/errors (`current-warning-cleanup-build.log`).

## November 10 native conversation context and focus

FM27 reused a physical press response button: question 1's positive answer
became question 2's neutral answer while retaining focus. The original FM26
SpeakTo renderer now scopes these native commands by question and answer text.
Question focus/Alt+I reuse the readonly/JoinedText message paragraph, preserving
rich links without another heading, landmark or page-wide live region. Native
start/finish actions use their actual SpeakToOptionalActionButton controller.
The handoff survives missing/provisional text and repairs a detached delivered
paragraph, cancelling on subsequent user navigation rather than a fixed timer.

Plugin e357d6fd-8c31-4fce-b33c-55731b868278 passed `-Conversation`: six workflow
groups, three clean WCAG-tagged axe scans, zero JavaScript/request failures.
Actual September 19 Arsenal–Man Utd QA postmatch press: start, all three answers,
each next question/final speech focus, unchanged-refresh identity/focus, native
Eva Olid response-link menu/Escape/origin, rich Phallon link, Alt+I without DOM
changes and native finish to Messages. Retained old handles validated before
and refused after each turn: changed conversation on turns 1/2, detached native
element after the final answer. All three old HTTP ids were refused without
advancing the following turn. Evidence: artifacts/tests/web/conversation.json,
current-conversation-rebind-regression.log. Native screenshot/tree confirmed
layout; NVDA was waived. Other conversation variants are not inferred.

Retained failures: the first full run lost initial-question focus; a traced run
passed every question/focus transition but incorrectly required a destroyed
final button to return the same error as a recycled one. That test expectation
was corrected; the handoff was also retained through provisional replacement
rather than consumed on an id change alone. Final full run passed. See
current-conversation-{full,traced,rebind}-regression.log and
current-conversation-focus-trace.json. Manual finish waits twice assumed Portal;
native Messages was the correct parent when entering from its message.
The pure suite passed 1,321, zero failed/skipped, plus receipt tests; runtime
audit matched installed/built/current identity and hashes, seven exact/three
adapted contracts (current-conversation-runtime-reuse.log).

## November 10 populated Portal and Data Hub charts

Production Plugin bb21fde3-9f3d-4e8c-ad31-057a7c6f0958, Xbox PC PID 19480,
owned September 19 postmatch QA career. `scripts/test-web.ps1 -DataHubCharts`
passed four workflow groups and four clean WCAG-tagged axe scans, with no
JavaScript errors or request failures. The production companion showed eight
native Portal radar metrics using StatValue, five populated Data Hub radars,
and simultaneous named scatter summaries. The expanded scatter retained the
same coordinates/ranks, opened the correct native player report and restored
the exact point's focus on Back. Native Close returned to Portal. The native
assessment remained readable without its redundant thumbs glyph. Summary plots
had no invented profile actions; full plots retained their actual CellButtons.
Evidence: artifacts/tests/web/datahub-charts.json and
artifacts/current-datahub-charts-regression.log. These are actual game,
semantic and keyboard checks; NVDA was waived, and whole-screen coverage is
not inferred. The subsequent pure suite passed 1,321 tests, zero failed/skipped,
plus receipt preservation checks. Runtime/source audit matched installed and
built Plugin hashes/MVID with seven exact and three adapted reuse contracts.

A NEW checkpoint, FM27Access QA Postmatch Charts 20261110, preserves this state
before loading the earlier dedicated Squads QA save for shared regression.
The first immediate FM Menu load choice was correctly refused after native
save progress invalidated the dropdown session. Reopening after progress ended
opened the real load browser. No wrong native action or transport timeout was
observed in that attempt.

The original `-Squads` production regression was then repeated after loading
the protected, dedicated FM27Access QA Squads 20261108-mw8cp1b3 checkpoint.
Sixteen workflow groups and all 21 WCAG-tagged axe scans passed, with zero
JavaScript errors and zero request failures, without advancing simulation or
saving over the checkpoint. This rechecks shared rendering across senior/youth
squads, profiles, medical seasons, tactics, set pieces, calendars, individual
training, coach summaries, recruitment paging, Data Hub analysis, competition,
club, supporters and wages. Normal-career SIText Shift+F10, three native submenu
round trips, Escape and exact player-origin focus also passed, independently
of the in-match provider's absence. Evidence: current-datahub-shared-squads-regression.log
and artifacts/tests/web/live-squads.json. Conditional footer values in every
possible table are not established by this broad regression.

The common browser driver's dropdown helper now requires the positive native
selected/checked/unchecked acknowledgement instead of merely excluding a few
error words. An expired-session refusal must fail a test immediately; subsequent
native destination/value checks remain required as well.

The empty-lineup regression then passed all six groups and a clean axe scan,
with no JavaScript errors: native Misa selection, the correct name/16 in the
formation overview, reopening/cancel, removal, and 50→49→50 native rows. Complete
refreshes took 1.58–2.54 seconds. Controlled HTTP and stalled-body faults released
the dropdown gate without replay. Two preceding harness failures are retained:
it first assumed a fixed Nome column after the game's persisted Panoramic view;
then it expected the shirt number in suitability-mode cell text, which actually
shows role/stars while the overview carries 16 Misa. The corrected test resolves
the header, establishes in-possession phase, checks both native representations
and restores the original phase. No production pitch change was required.
Evidence: current-lineup-{final-shared,phase-independent,phase-and-suitability}-regression.log
and artifacts/tests/web/lineup.json. The full solution rebuilt successfully,
nine existing warnings and zero errors. Plugin-only reload
80d5d9fb-9235-4bab-8dad-ded31e62baae adds a lifetime-comment correction; behavior
is unchanged from the tested bb21 build.

## November 10 populated-match regression

Production Plugin ab918a8f-04ad-418a-8e3f-55c9b6d390ba, Xbox PC PID 19480,
owned Man Utd fixture paused at 6:59. `scripts/test-web.ps1 -MatchDugout`
passed seven workflow checks and five clean axe scans, with zero JavaScript
errors and zero request failures. Evidence: artifacts/tests/web/match-dugout.json
and current-match-dugout-regression-extended.log. Real native club/full-table
navigation, both formation ArrowUp paths, current xG totals, 14-row advice league,
22-entity map plus ball, native player dropdown/report and exact return focus
were checked. Keeper and outfield attributes/career variants and their actual
five-column Total footers passed. These are semantic/keyboard/native-state
checks; NVDA was waived. The subsequent pure suite passed 1,321 tests, zero
failed/skipped, plus receipt preservation/path-containment checks.

A subsequent real 52:19 pause on Plugin 2355ea9b-451c-403e-a77e-f15988a9ea58
passed nine assertion groups (one explicitly records the former advice league's
native absence), five clean axe scans, no JavaScript/request failures. Two
preceding runs failed: first a test incorrectly required the earlier conditional
advice card; then a real chart/footer disagreement hid the xG table. Both failures
are retained in current-match-dugout-escape-regression.log and
current-match-dugout-52min-regression.log. The corrected native discrepancy and
root Escape paths passed in current-match-dugout-second-half-final.log; the latest
match-dugout.json supersedes the earlier 6:59 report. Pure tests passed 1,321 again.
Emily Fox → Elisa De Almeida was requested through the actual Substituir submenu;
the native pending banner cleared after resuming, the card became DD/Elisa/6.6,
and native engine entity 28/#5 was on the pitch while Fox entity 12/#11 was
outside its touchline. This distinguishes planned selection from actual entry.

Plugin 80fdc7a1-40a1-47a8-b950-ac806bd33d4d then passed the extended viewer
suite: success=true, ten assertion groups and seven clean axe scans, no JS or
request failures (current-viewer-modes-parity-regression.log; latest
match-dugout.json). All three real viewer modes, localized captions, ten-row
home/away stat tables and two native goal/assist incident tables were checked.
The first mode test had incorrectly expected active DOM focus after a flat
commit; pristine FM26 intentionally focuses then blurs, with the exact anchor
retained in FM.core.pos. The corrected test checks that anchor and focus trace;
no production change was made to that inherited contract. The actual incident
action subsequently sought the 66-minute Russo goal (observed 65:31 lead-in),
then native playback returned to the current 84th minute. A driver wait for a
literal Repetição caption timed out, but native seek/return were observed; do
not classify that caption expectation as a failed native command. Pure tests
passed 1,321 again and installed/built/runtime identities and hashes matched.

## Game-independent checks

Run ./scripts/test.ps1 for the retained FM26 Navigation/Speech and pure Plugin
tests, current session/runtime contracts and installation inspection tests. It also
checks receipt installation/removal, collision protection, modified-file preservation
and path containment. These are not game-screen coverage.

Run ./scripts/build.ps1 -GamePath '<game root>' for the full native solution.
Run node scripts/compare-fm26-source.cjs for an attributed textual reuse report.
Run ./scripts/package-source.ps1 to create an allowlisted source bundle without
game binaries, generated interop, local backups or test dependencies.

## Live companion checks

On 01871c93 the UEFA registration task in the owned Consecutive Matches copy
selected 25 players through the real assistant command, satisfied every native
quota, submitted the confirmation and reopened after Plugin reload as Tratado
with the actual registered names. No quota/business-rule override was used.
The same message then verified the subject-heading fix: exactly one subject,
native Arsenal embedded link navigated to the correct club, Back restored the
message and exact link focus, and WCAG-tagged axe found zero violations.
The title links had previously been flattened by the profile-heading renderer.
Other native rich-text headings now share the original inline-link renderer.
Evidence: ignored current-ucl-registration-* and current-message-heading-regression.*.

The owned September 13 Crystal Palace match finished 3–0 with 90:00 +5,
native halftime Little→Kendall substitution and Kendall's goal at 62. Three
goal sounds matched played native events. One SSE connection survived that full
match, post-game, the real Cerci physiotherapy task and September 18 registration
without open/error events. It was deliberately reset for immediate production
fix deployment; a complete two-match uninterrupted connection is not claimed.

Run scripts/test-web.ps1 -Biography from MainMenu to exercise only the functional
QA biography, without news, colour or appearance work. On b1f2d104 it passed two
workflows and one clean WCAG-tagged axe scan, without JS/request errors: Brazil/P,
all 228 countries, Zimbabwe/H/Harare/Hwange, Left, actual Harare native commit,
Porto Alegre restoration, Escape and exact origin focus. The native profile was
cancelled, never saved. The initial cold saved value is explicitly awaited; stable
HTML alone is not evidence that an input's asynchronously bound value has arrived.
The earlier G/S-for-Zimbabwe failure was a real child-owner bug, not a test pass.

Run scripts/test-web.ps1 -ManagementStyle from MainMenu in the same owned QA
profile. On 204994fe it passed four workflows and three clean axe views, with no
JS/request failures. The native saved masks (5/12288) and selected coaching-index
count were read independently from the current Manager node. Each of Ofensivo,
Formador, Convincente and Inspirador was removed/restored through Space, preserving
native masks, list count and exact focus without adding duplicate indices.
Cancel/reopen retained the saved choices. An ordinary audio checkbox was changed
and restored after the shared adapter change. No graphical editor, profile Save,
authentication or privacy decision was submitted. Report: ignored
artifacts/tests/web/management-style.json. A first test attempt assumed the editor
always reopened on Treino, but the native game remembers Mentais; the test now
selects its prerequisite tab explicitly. No production state was falsified.

After those changes the solution/reload compiled with zero errors and nine
existing nullable/unused-field warnings. The pure/receipt suite again passed
1,309 tests, zero failed/skipped. The runtime reuse audit matched installed/built
hashes and the running module: seven exact sources and three documented adapters,
including exact-row child adoption in the dropdown session. These targeted results
do not supersede the broader native match/store/conditional-screen limits.

Run scripts/test-web.ps1 -FunctionalMenus in the owned Portuguese Arsenal QA
career for native Actions/caption/gauge/medical regressions. On module
0d4079cf-8926-4ddd-afd8-b76411116075 it passed five functional checks and four
clean WCAG-tagged axe views, without JavaScript errors or failed requests.
The isolated real SIMenu guard test never opens the graphical editor. Coach
Actions opened/cancelled three times; Misa's actual training submenu expanded
and collapsed; the native country destination and exact history origin were
checked; all five medical severity tabs changed/restored; the real injury-update
menu opened/cancelled under Acções instead of borrowing Nome. The full gauge
value/range stayed present. No business leaf, simulation or save was submitted.

### November 9 continuation and empty-lineup regression

The user requested companion/native-game validation without further NVDA or
Windows-unlock requests. No manual NVDA result is claimed. Native screenshots
continue to provide layout evidence while actual commands and bound values
provide functional evidence.

The native solution built successfully. scripts/test.ps1 passed 1,309 tests
with no failures/skips, including rejection of work by a stopped dispatcher,
and receipt install/removal/preservation checks. The installed Plugin on the
latest empty-lineup run was 29afdee9-a845-4a72-95cf-39b0ebadfb74.

Run scripts/test-web.ps1 -Lineup at Tactics in the dedicated empty-lineup
FM27Access QA Squads career. It verifies owned-save identity through Save As
and cancels it, reads all 50 native rows repeatedly, checks selector cancel
and origin focus, exercises controlled HTTP/body failures, selects Misa in GR,
observes her row and native-bound shirt, reopens/cancels, then removes only
that test selection. It advances no simulation and writes no save. The run
passed six workflow checks and a clean WCAG 2.2 AA axe scan with no JavaScript
errors. Repeated empty reads took 2.06–2.25s; the selected 49-row list took
1.91s and the restored 50-row list 2.23s. Report: ignored
artifacts/tests/web/lineup.json. Controlled faults are separate from successful
native-action evidence, and this does not establish elimination of all other
intermittent loopback failures.

Earlier in this continuation, -Maintenance passed transport/recovery checks
and the Data Hub/Medical card swap with clean axe results; -CareerShell passed
eleven checks/five clean axe views without JavaScript or request failures.
Those runs predate the latest readonly-description/phase-caption changes and
must not be presented as their verification. The new shared-table change is
was checked through the broader squad suite on the same module: sixteen
workflow checks and twenty-one clean axe views, with no JavaScript errors or
failed requests. This includes senior/youth/player/medical tables, effectiveness,
set pieces, calendar, training summaries, database paging, Data Hub, competition,
instructions, embedded links, staff filters, facilities, supporters and wages.
The target-size exception was removed; all retained axe rules passed.

The latest -Maintenance run on the protected Match Conditions checkpoint passed
eight checks, including all eleven correctly named native shirts, spatial arrows,
bookmark-overflow readonly description, the isolated native password field and
controlled transport/refresh/mirror recovery. The following card regression
again read all 26 native alternatives, swapped Data Hub to Medical, cancelled
and reopened, and restored the default while retaining origin focus. Both axe
scans were clean, with no JavaScript errors. No authentication was performed.

The latest -CareerShell run on the same module then passed twelve workflow
checks and five clean axe views, with no JavaScript errors or failed requests.
Alt+I on the focused readonly message body returned a current description and
spoke through the original pipeline without changing #fmroot. The owned result
message Ruiz saúda exibição de Maanum by Peter Banks at 13:59 changed unread
51→50 and rows 41→40; the all-message filter returned to 41 with correct state
and focus. These are in-memory QA read-state changes, not a save overwrite.

With the game already at the main menu and no career open:

    ./scripts/test-web.ps1

The tests use the production app.js, original HTTP actions and real native game.
They navigate main-menu dropdowns, credits, load-game version tabs, preferences,
Alt+I, table paging (53 shortcut rows as 50 + 3), shortcut capture/cancel, native
news/FMFC cards and colour forms. The news regression checks native title/section
headings and absence of decorative TintGradient images. A separate live regression
holds a real body response in flight while opening a native graphics dropdown,
then verifies its session, choices, cancel value and origin focus survive refresh.
Temporary preference changes are restored.
They do not load user saves, confirm reset dialogs, authenticate or choose privacy
settings. Run one live UI test process at a time; another client shares game state.
The script temporarily closes only the companion owned by the current game PID
and reopens it in a finally block, avoiding competing clients during automation.

Reports under artifacts/tests/web distinguish actual native/DOM results from axe
audits. A clean axe report does not establish keyboard or screen-reader usability.
Run ./scripts/audit-runtime-reuse.ps1 -GamePath '<game root>' to compare the running
module identity and installed hashes with the built production core.

## Verified cleanup baseline (2026-11-08)

The five-project native solution built successfully. All 1,282 retained unit and
contract tests passed, along with receipt safety checks. The direct Host/Plugin
installation, original POST /reload, module/hash audit and both live UI suites
passed on Xbox PC. The three axe audits reported no violations; neither live
suite reported client JavaScript errors. The source bundle contained no retired
projects, generated interop, proprietary binaries or local test dependencies.
The game and companion were returned to the main menu. Manual NVDA remains pending.

## Remaining manual verification

Full NVDA navigation, custom appearance editing, inbox attachments/actions, calendar,
tactics, match execution and Steam installation are not fully verified. Record
actual screen-reader results separately. Never infer full parity from test counts
or compilation. Current limitations are in [KNOWN_ISSUES](KNOWN_ISSUES.md).

## Live career walkthrough (2026-11-08)

The production Host/Plugin and original web client drove these native Xbox PC
flows. This was an agent-driven walkthrough, separate from the automated suites
and from manual NVDA testing. Only uniquely named QA saves were deleted; the
existing test coach was reused and preserved.

- Simple start: Benfica, existing test coach, generated career, 11-row Best XI,
  career portal and local save using the named file field.
- Advanced setup: Brazil Serie A and Portugal Primeira Liga, plus England's
  Women's Super League. Native add-nation continent/country choices, league
  dropdowns and table controls were exercised. The native confirmation showed
  three championships across three nations.
- All eight advanced checkboxes were changed and restored with native read-back.
  Original/Real World/Your World transfer modes and simplified/comprehensive/
  balanced/custom progression choices were exercised and restored. The custom
  progression action opened the native detailed preferences.
- Custom database: medium base, Europe submenu with 55 nations, Portugal,
  eight retain-player rules and the nationality rule enabled. Native player count
  reached 39,640. Removing/re-adding the nation used its bound command and updated
  the dialog without reloading. Confirm returned to advanced setup.
- Advanced team selection: English women's league, 14 club choices, Arsenal women;
  profile selection and its attribute tables; generated career with 11-row Best XI.
  The local save and Save As copy were created through the FM menu, including Alt+P.
  The original advanced save was subsequently loaded back into its career portal.
- Deletion: the sole simple QA save disappeared into the empty state. Later only
  the selected advanced copy disappeared from a two-save table; the original
  remained. Selection cleared and Delete/Load availability updated automatically.
  Each settled in about eight seconds including native I/O/table extraction;
  neither assertion used F5 or page reload.
- Quick selection additionally exercised national men's/women's choices,
  club-and-country progression and the unemployed checkbox, with native read-back.
  No additional full career was generated for those variations.
- The new-coach entry displayed 24 presets, then was cancelled using the native
  confirmation. Full new-coach creation and appearance editing were not verified.

The retained unit suite now has 1,286 passing tests. Four new profile tests use
the production JSON rules and protect instructions, league summaries, country
choices and the nested custom-database player count from duplicate-title hiding.
Local HTML/native-tree snapshots and the career evidence report are under ignored
artifacts/diagnostics and artifacts/tests; they are not redistributed game assets.

The final three live web suites passed without client JavaScript errors; the three
axe audits reported no violations. The in-flight dropdown regression passed with
native value and focus unchanged. A subsequent targeted native check confirmed
the custom-database dialog has one title and retains its numeric player count.
All 1,286 tests and receipt-safety checks passed again after that profile correction.
The installed/running Plugin module and hash matched the production build, and the
nine audited central FM26 source contracts remained unchanged apart from identity
renames. The game and owned companion were returned to the main menu; the advanced
Arsenal women's QA save was retained for review.

## Coach and Portal walkthrough (2026-11-08)

A separate new QA coach was created through the production client. Biography
included first/surname, pronoun, date selection, Porto Alegre birthplace, Brazilian
and Portuguese nationalities, and Portuguese and English languages. An extra
favourite-club field was added/removed. Background role changes exercised native
dependent dropdown availability, followed by a coaching qualification. Style and
personality cards were individually named; native selection limits/reset and the
final attribute/tendency summary were checked. The profile was saved, survived
game restarts, and its biography was reopened and cancelled without overwriting
the pre-existing coach. Appearance uses the inherited preset/skip contract.

Native screenshots and bounded hierarchy/model inspection established the Portal's
multi-widget layout and decorative message-header textures. The walkthrough checked
the three Portal tables, widget/weekday headings, all six Alt+digit destinations,
World and tile-option menus, global search and a real result destination, FMPedia,
history, and in-career preferences. A uniquely named Portal QA copy was saved,
saved again with the ordinary Save command, and confirmed by reopening Save As.
The previous advanced QA save was preserved; no simulation was advanced.

Two navigation crashes were captured before replacing the Layer-bearing panel-load
Harmony interception with the Panel-only native opened event. Cold launch and
repeated round trips through all six destinations subsequently completed. Keep the
dump finding separate from proof of stability across every future screen.

The first Training visit exposed an additional native tutorial timing failure:
the inherited forced CloseCurrentTutorial call ran before floating tutorial setup
completed. The opened event now queues its observations to the following Unity
frame and no longer forces tutorial-manager closure. After cold restart, Training
opened normally. Club's actual first-visit tutorial was read, visually compared,
and acknowledged using its native Entendi button. Its title/text were retained,
its decorative background was omitted, and the underlying shell stayed suppressed.
Shared FMActionButton and entity-caption fixes removed the observed unnamed action
buttons from Training and Club without per-caption action routing.

Run the additional production-client regression only with a QA career at Portal:

    ./scripts/test-web.ps1 -CareerShell

It verifies the native save name starts with `FM27Access QA ` before reading an
unread message. Save As is cancelled; no saves are deleted and preferences are
not submitted. It checks the six-category menu, semantic Portal tables/headings,
dropdown cancellation/focus, native search/results, preferences, unread removal
and next-subject focus without F5, and all six keyboard destinations with return
to Portal. Reports and axe results are under artifacts/tests/web. This is distinct
from the agent-driven coach creation and from actual NVDA use.

Final verification passed on the updated native core: all 1,290 unit/contract
tests and receipt checks, the full solution build, and all four production-client
suites (main core, native widgets, dropdown-refresh race and career shell).
The seven axe views reported no violations and the clients reported no JavaScript
errors. The installed/running Plugin matched the built module/hash; the nine
audited central FM26 sources remained exact apart from identity renames. The QA
copy and saved coach were retained, and the game/owned companion were returned to
Portal. Appearance editing, saved-style editor state and manual NVDA remain open
limits in [KNOWN_ISSUES](KNOWN_ISSUES.md).

## Squad and shared-component walkthrough (2026-11-08)

The [coverage ledger](fm27-screen-coverage.md) distinguishes native destinations
read from individual commands exercised. Work used the dedicated
`FM27Access QA Squads` copy of the Arsenal women's career, with 24 senior and 20
Sub-21 players. Its tactic and set-piece routines were generated with their native
wizards and saved to that copy. Original saves/profiles were preserved and the
simulation was not advanced. Native screenshots, hierarchy/binding inspection and
the production companion were used together; this is not manual NVDA evidence.

Run its production-client regression only in that prepared QA career:

    ./scripts/test-web.ps1 -Squads

It guards the native Save As name, checks actual destination/context before a
settled DOM, and covers senior/youth titles/rows, injury/loan reasons, ability and
potential, keyboard context submenus, entity links, medical date ranges, tactics,
set-piece category rebinding, weekly calendars, training-popup categories/impacts,
origin focus, distinct 50-row database pages, Data Hub goal tables/section headings,
fixture preview links/dream-XI names, and player-instruction context/locked options/
tab return. It does not submit transfers,
training plans or staff responsibility changes, delete saves or advance time.
Nonvisual accessibility checks are distinct from pointer target-size findings,
which are retained in the JSON report but excluded from this task's visual scope.
Reports are written under artifacts/tests/web; local game data is ignored.

The completed expanded squad regression passed all action/value/focus assertions and 12
axe views with no JavaScript errors or nonvisual rule violations. The database
view retained 156 target-size findings, outside the requested visual scope; the
other 11 views had no axe findings. All 1,290 unit/contract tests, receipt
checks and the full solution build also passed on the updated Plugin. The nine
central audited FM26 table/calendar/dropdown/display source contracts remain
unchanged apart from identity renames. These results do not replace the remaining
native walkthroughs or manual NVDA verification.

The coach profile's five native sections and the coach-assignment headings were
also checked on the running Plugin. The profile's tooltip-only template was not
activated. All five production-client suites passed on the final Plugin: main-menu
core, native widgets, in-flight dropdown refresh, career shell and squads. Their
19 combined axe views had no nonvisual findings or JavaScript errors; the sole
visual finding was the database target-size issue recorded above. The message
regression again verified unread removal and next-subject focus without F5, plus
all six shortcuts. The QA copy was saved and reloaded, retaining the original
game date/time; the game and owned GUI companion were returned to Portal.
No visual CSS redesign was performed.

The subsequent QA Gameplay walkthrough advanced a separate copy through the
August 8 Leicester friendly (2–1), leaving the July 6 Squads baseline file
unchanged. It exercised native introductions, board/press/player conversations,
camp selection, conduct fines, team selection, single/double substitutions,
three team talks, halftime/fulltime reports and the victory message. See
[screen coverage](fm27-screen-coverage.md) for exact actions and remaining gaps.
The original highlight mode and Dynamic Mode were restored and the Gameplay
copy was saved after the match.

On the updated production Plugin, the 1,290 pure tests and installation receipt/
preservation checks passed again. The extended career-shell regression also
passed, with four clean axe views and no JavaScript errors. It now exercises an
Alt shortcut from a focused closed dropdown and validates native history positions
after navigation. Message → player report → Back restored the same message in
two separate live checks. The nine audited central FM26 source contracts remain
unchanged apart from identity renames.

The match's halftime report, fulltime report and settled postmatch answered-talk
views had no axe violations. One intermediate halftime answered-talk audit caught
the label of a disappearing native skip checkbox; the settled postmatch audit
was clean. Keep that timing finding distinct from confirmed steady-state gaps
and from manual NVDA testing, which has not been performed. Ignored local evidence
includes gameplay-final-verification.json, gameplay-match-audits.json, native tree
snapshots, gameplay-events-probe.txt and gameplay-messages.json.

The expanded squad regression subsequently passed all assertions and its twelve
axe views without nonvisual violations or JavaScript errors. It now repeats the
context-menu drill/step-out three times and waits for actually bound set-piece/
analysis headings. It caught and led to fixes for a duplicated competition link,
premature submenu focus consumption and compact instruction tiles losing their
combined label/value/locked contract. Five additional consecutive menu cycles
were verified directly. The existing database target-size findings remain visual
and unchanged (156 nodes). All three main-menu suites also passed again, including
native news/FMFC cards, colour tables/palette and in-flight dropdown refresh.

The November 9 continuation added ten cases to the existing LastMatchTables
suite: heat-map orientation/weights, uneven edges, empty intensity, large finite
values, incomplete/ragged textures, invalid intensities and overflow. All 1,300
tests and installation-preservation checks passed. Build/reload receipts identify
each deployed Plugin; no permanent assembly changed.

Additional live checks cover eight populated Data Hub tables, all six player
statistics tabs and home/away selection, native compact training names, calendar
fixture actions, one completed outgoing loan, readonly date text, conditional
nationality naming and real Back restoring a complete message. Generic-dialog
Escape and history Back each canceled/reopened the owned-save overwrite prompt.
Canceling the suggested XI left selection unchanged; confirming changed ten
native starters and marked the message handled. See the coverage ledger.

Ignored local evidence includes gameplay-datahub-accessible-body.txt,
gameplay-datahub-player-stats.json, gameplay-preparation-accessible.txt,
gameplay-loan-detail-accessible.txt, gameplay-loan-final-confirmation.txt,
gameplay-suggested-lineup-verification.json and gameplay-message-country-history.txt.
WCAG-tagged axe checks for populated conclusions, player statistics, loan offers,
loan terms and suggested-team confirmation were clean. An unfiltered axe run
reported inherited page/region-landmark best-practice findings; this does not
claim that every axe rule or manual NVDA end-to-end check passed.

The later November 9 pass completed the second friendly and continued through
club information, facilities, affiliates, supporters, history and financial
submenus. The halftime/fulltime reports, other-results fixture table, national
and in-match club schedules, and financial summary/wages/debts had no WCAG-tagged
axe findings. The second answered halftime/postmatch talks each reproduced the
checkbox-label finding; those are unresolved, distinct from clean report views.
Native screenshots also confirmed an empty milestones screen and the unusual
projection-axis date labels. Budget draft changes were canceled without changing
the applied figures. The Gameplay copy was saved at August 13, 21:45; the July 6
Squads baseline retained its original timestamp and length.

Five Quick/Detailed cycles passed with one UI client and the original FM26
settle timing. An extra headless client had invalidated earlier refresh diagnosis;
its closure allowed removing speculative settle changes. The subsequent strict
in-flight dropdown check exposed a separate HTTP field-value failure once a
native entity name had arrived. Snapshot tokens now round-trip through URL
encoding at the HTTP boundary, retaining their internal unit separator. Four
cases in OriginalRuntimeTests cover multi-panel/name signatures, literal plus/
percent text, Unicode and tab characters, legal field values and lossless decoding.
All 1,304 pure tests and installation-preservation checks passed. The production
in-flight dropdown regression then passed all three assertions without errors.

All five production suites subsequently passed on that same deployed Plugin:
full core, FM27 widgets, in-flight dropdown refresh, career shell and the expanded
squad/club regression. The latter now verifies the facilities country link and
native Back, supporters' written grades/captions and all seven compact wage rows
with column/row headers. Their 22 combined axe views had no nonvisual findings
or JavaScript errors; the existing database target-size finding remains visual
(156 nodes). The career suite also verifies the actual title-bar Back after Alt+1,
unread-message removal/focus without F5 and all six shortcuts. No game simulation
or saving to the baseline took place during these suites.

The subsequent team-talk replay traced the transient unnamed checkbox to a
captured render item whose native ancestor had become hidden during streamed
table loading. Ancestry validation now rejects its activation and renders the
original provisional retry marker. The real hidden element and an individual
feedback transition were checked; broader dialogue timing and NVDA remain open.
Live-overview advice and chart changes also refreshed without F5, distinguishing
played momentum periods from future preallocated data (see the coverage ledger).

A later final core run crashed in ButtonAdapter's supplementary ClickEvent while
opening key capture after an eight-hour development/gameplay session. The dump
identified VisualElement.SendEvent, not a Layer-marshalling frame. SIButton now
receives its native SimulateButtonClick once. After restarting the game, all
three main-menu suites passed, including the same key-capture opening and
cancellation, settings changes/restoration and the 50 + 3 shortcut table.
The current source also passed all 1,304 pure tests and receipt/preservation
checks. This does not establish long-session endurance of the revised adapter.
The fresh-process career-shell suite also passed its four clean axe views,
native Save As cancellation, unread-row removal/focus, title-bar Back, all six
Alt shortcuts and the actual Training/Club category destinations, with no
JavaScript errors and no simulation or save overwrite.
The expanded squad/club suite then passed its twelve checks and fifteen axe
views on the same fresh process: no nonvisual findings or JavaScript errors;
the database's existing visual target-size finding still affects 156 nodes.
All five production suites therefore passed after the single-click change.

The subsequent individual-training walkthrough exposed a different cross-frame
composition race: stars and attributes bound during player-table harvesting, but
the final shape was treated as content already served. Streamed composes now mark
a changed walk/render boundary for the existing bounded provisional retry; star
readiness participates in shape identity. Attribute lists/rows also validate
attachment and visibility before rendering. No alternate HTML or settle delay.
The same pass restored FM26's positional-familiarity presentation through the new
PlayerHeader groups and adapted the shared leading-icon selected-label template
to the original column-named dropdown contract. See the coverage ledger for actual
focus/intensity edits, reopening, restoration and the clean detail/summary audits.

All 1,304 pure tests and receipt/preservation checks passed on that source. The
existing squad suite now adds goalkeeper/outfield training details and summary
fields, separate metric rows, native familiarity, attribute/coach-report switching,
transition monitoring and in-cell dropdown cancellation/focus; it submits no
training changes. The three main-menu suites passed again on this Plugin.
The career-shell suite also passed again, with its four clean axe views, all six
shortcuts, merged title-bar history, unread-row updates/focus and no JavaScript
errors. The preserved baseline file was not overwritten.
The expanded squad/club suite then passed all thirteen checks and eighteen axe
views on that same Plugin, including the three new individual-training views.
There were no nonvisual violations or JavaScript errors; the existing visual
database target-size finding remains at 156 nodes. All five production suites
passed again after the training/compose/dropdown changes. The nine audited central
FM26 HTML/navigation source contracts still differ only by identity renames;
no additional runtime project was introduced.
Finally restored the Gameplay copy at August 13, 21:45, verified its preserved
Sheffield United 0–2 result and exact Save As filename, canceled without saving,
and returned explicitly to Portal. Both QA files retained their recorded lengths
and timestamps; the temporary replay remained deleted. All owned automation
browsers were closed and the Host-launched companion was restored for the live
game process. No manual NVDA result or complete-menu coverage is claimed.
## Recruitment and match continuation, November 9

Continued in an owned Recruitment copy, preserving the Gameplay and Squads
baseline files. Completed a native staff hire, player renewal, incoming loan and
the FCF 91 friendly (0–4), including live/halftime substitutions, team shouts,
team talks, goals, a scored penalty and incident replay actions. See the screen
coverage ledger for actual participants, results and limits.

All 1,304 pure tests and receipt/preservation checks passed. The career-shell
regression passed after adding focused Save As draft preservation and correcting
focus restoration when the final unread row disappears. Four WCAG-tagged axe
views were clean and the browser reported no JavaScript errors. An initial run
correctly exposed the empty-list focus gap; the test now distinguishes that case
from returning to an existing unread row. Loading the saved checkpoint also
exercised StyleTransitionLooper without an unknown-control stop.

All 23 sound previews started the expected decoded buffers and produced measured
browser output with the Companion autoplay policy and Chromium mute disabled.
Live match SSE and buffer starts were recorded separately from preview checks.
Temporary sound preferences and highlight speed were restored to their original
values. Deliberately intercepted HTTP 503 and invalid audio payload responses
both reached the original client log with the cue name and specific failure.
After removing those tool-only interceptions and reopening the client, all 23
original sound assets decoded successfully. No test server or fault injection
was added to the shipped runtime. Physical listening and manual NVDA were not
performed. A second complete interval/reconnection remains necessary to establish
the event-cursor transition correction.

The subsequent squad/club regression initially exposed repeated provisional
harvests in tactics. The walk/render guard now excludes the row windows that the
loader itself recycles, while full SSE observation and 50-row paging remain
unchanged. Native possession and panorama views were checked separately; the
suite now explicitly establishes panorama before asserting both role columns.
All 1,304 pure tests and receipt checks passed again. The complete squad suite
then passed thirteen checks and eighteen axe views, including the original
50-row second-page/return check and goalkeeper/outfield training transitions.
No nonvisual violations or JavaScript errors were found. The existing visual
database target-size finding remains at 156 nodes. The preserved Squads save
was not overwritten; the owned Recruitment checkpoint was reloaded afterwards.

Completed Kendall's ten-question introductory press conference through actual
native answer buttons and the Finish action. Questions/progress/replies changed
without F5; WCAG-tagged axe on the final question found no violations. This adds
a specific recruitment-press walkthrough, not a claim about every press variant.

### Registration, second friendly and inbox focus follow-up

The owned Recruitment career now includes Paredes's completed permanent transfer,
work permit and squad registration alongside Kendall's registration. Both native
registration checkboxes persisted on reopening. The PSG friendly finished 0–0;
three halftime and three live substitutions were confirmed in the native engine
event list. Collective/individual quick tweaks were submitted, observed active
and reset, with player positions returning to their original sides. Native
individual-shout selection now uses the original streamed table and checkboxes;
the specific reaction to the submitted shout remains unconfirmed. The opened
quick-tweak and shout views had no WCAG-tagged axe violations or unnamed buttons.

The PSG final whistle supplied EndOfGame rather than EndOfPeriod. On the same
finished match the adapted reader changed 92:41 +2 to the native 90:00 (+2).
Live browser output was nonzero on the master/event paths and actual cue buffer
starts were recorded. Reconnecting at halftime produced no old one-shot events;
the subsequent accelerated interval muted one-shots, so a complete normal-speed
interval check is still outstanding. The native highlight-speed preference was
restored to its original factor 1.0. Physical listening and NVDA remain untested.
Archived Play highlights still needs a confirmed destination; no speculative
dropdown-persistence or extra-click change was retained from its investigation.

A later career regression reproduced a final-unread focus race when an entity
name arrived during the deferred return. The panel/binding identity now ignores
only that name revision. On Plugin f30b3a10-b80e-42be-bf00-5860a06d27a8, all
1,304 pure tests and receipt checks passed. The complete career-shell regression
passed its ten checks and four clean WCAG-tagged axe views, including the empty
Unread filter, without JavaScript errors or failed requests. The preceding run
completed the functional checks but recorded one unhandled Failed to fetch;
its original request was not captured and the instrumented repetition did not
reproduce it. Existing client tests now retain stacks and failed-request paths.

The result article's Arsenal crest opened ClubSite; the paired manager portrait
read Teste FM27 Acesso and opened native My Profile (2078922496). ClubSite had no
unnamed buttons or WCAG-tagged axe violations. The runtime/source audit verified
the active module and installed hash, eight identity-only central files, and the
unchanged FM26 50-row harvest under its separate FM27 column-rebind wrapper.

The full squad/club regression then passed all thirteen checks and eighteen
WCAG-tagged axe views on that same Plugin, with no findings or JavaScript errors
in this run. It covered the preserved 24-player/20-player squads, context menus,
stars, medical histories, tactics, set pieces, weekly/general and individual
training, distinct 50-row database pages, Data Hub, competition links, player
instructions, facilities, supporters and wage tables. The original Gameplay and
Squads save lengths and modification times remained unchanged.

An attempted physical-window comparison for archived Play highlights reached
the Windows lock screen. No input was sent to that screen. The user must unlock
Windows before this particular native-pointer comparison can continue; loopback
companion checks and code work do not establish that missing physical-click result.

### Complete current navigator and final interaction regressions (2026-11-09)

Opened all 124 distinct destinations in the owned Recruitment career's current
native navigator, preserving native context when several destinations share a
panel. A structural audit of the captured production HTML checked 8,574 control
instances for empty or unknown names. Its five remaining findings were empty
lineup-slot dropdowns in four squad views and the staff-activity checkbox. The
shared column-header fallback and exact inherited FM26 profile rule corrected
them. Reopening the native lineup choices and toggling/restoring the staff filter
verified that these are working controls. This inventory does not establish every
action or every conditional state of those destinations.

Plugin 7c8a3cdc-51a8-43bc-a0bc-6e417c6cb1c7 passed the three main-menu suites,
ten career-shell checks/four axe views and fifteen squad/club checks/twenty axe
views, including independent fact-cell links, their player/club context menus,
native history focus return and staff-filter restoration. Those runs reported no
JavaScript errors or WCAG-tagged axe findings. The first expanded squad run had
an activation-request timeout at Data Hub goal analysis. Four manual repetitions
and the complete subsequent suite passed, but its original cause is unconfirmed.
The existing driver now records bounded request/input traces and writes failure
diagnostics before closing the browser; no automatic native-command retry or
timeout increase was introduced.

On Plugin a3f23355-5012-4db7-8b31-e0ff263d50f3, the extended existing dropdown
regression passed four checks. The controlled name-revision race failed against
the preceding Plugin by removing the real dropdown's loaded session. With the
correction, both the held production response and a names-only screen event
preserved its choices, native value and cancellation focus. Only the protocol
revision was simulated; the body and dropdown were actual production/native UI.
All 1,304 pure tests and receipt checks passed again. Runtime auditing matched the
active module/installed hash and retained eight identity-only central sources
plus the separately audited streamed-loader adapter, with no additional projects.

The same a3f23355 build then passed all three main-menu suites (six core checks,
five native-widget checks and four dropdown checks), with three clean axe views
and no JavaScript errors. Calling the actual busy-response formatter returned
`first%1Fsecond` in the token header and no raw unit separator. Its complete
career-shell regression passed ten checks and four clean axe views, including
the final unread row's removal/focus without F5. That run recorded one timeout
on the best-effort developer DOM mirror, `/rendered/report`, but no JavaScript
errors or failed user action. Do not describe it as a request-failure-free run;
the intermittent transport failure remains under investigation.

The full squad/club suite also passed on a3f23355: fifteen checks and twenty
WCAG-tagged axe views, all with empty findings and no JavaScript errors. The
Squads checkpoint was reloaded from its unchanged file; no simulation was
advanced or saved by that regression. These five production-client suites
collectively exercised forty checks and twenty-seven axe views on this build.

An additional native key-capture/cancellation check ran after eight hours of
uninterrupted uptime in the same game PID. The capture accepted input focus,
Escape released it, and the dialog's native Cancel returned to the fifty-row
shortcut table with Control+P unchanged. No shortcut was confirmed.

Plugin ac208674-d001-4a48-8143-268cdf483735 adds the shared native segmented-style
selection reader. All 1,304 pure tests and receipt checks passed again, as did
the module/installed-hash audit. The actual post-PSG heat map switched through
Panoramic/In Possession/Out of Possession: exactly one button announced selected,
focus stayed on the trigger and three distinct native intensity tables arrived
without F5. The card's axe findings and JavaScript errors were empty. The forty
checks above were run on the preceding build, not silently attributed to this one.

### Competitive match and native audio continuation (2026-11-09)

Plugin 8f68e0d6-bc84-4a4c-8a03-cfbdbb5f7089 passed all 1,304 pure tests and
receipt checks after the crowd-frame adapter and sound-help wording changes.
The running module, built file and installed hash matched in the subsequent
runtime audit. Its full-play Brighton match view had an empty WCAG-tagged axe
violation list and no browser JavaScript errors at the captured point.

The owned browser used the companion's autoplay policy without Chromium's
headless mute flag. All twenty-three buffers were decoded; the AudioContext was
running. Actual goal-for and goal-against SSE events started their matching decoded
buffers during played Brighton goals. Replayed goals intentionally sounded again,
as in FM26; the help text now explains that behavior and the need to check the
official score/commentary after a disallowed goal. No one-shot behavior changed.

Temporary pressure/wing-drone switches were enabled through the real settings
controls, with successful transport responses and settings readback. The three
pressure loops started at the same audio-clock timestamp. A parallel analyser
measured nonzero output on the isolated pressure and wing-drone buses. Correlating
pressure samples with the actual replay boundaries established nonzero pressure
output during live play as well, rather than attributing only a replay sample to
live action. These are browser graph/output measurements, not physical listening
or manual NVDA verification. Raw local evidence retains replay boundaries, buffer
starts, score timestamps and bus samples; do not infer every pressure layer's
live gain from a single aggregate bus measurement.

A subsequent isolated analyser on each real pressure-stem gain measured all three
nonzero during live play at 50:07: stage 3, level 0.978, cue gate open, with no
active replay. The sources shared their original start time; the gains were about
0.447 each. This closes the browser-output check for the three live layers, while
physical listening remains separate. Later temporary x2 playback is explicitly
outside that normal-speed sample.

Plugin d27342bf-3d07-4d9d-803f-a0a938c3fa2f retained 1,307 passing pure tests and
receipt checks, including three period-window regression/replay/baseline tests.
Its installed hash and active module matched. The corrected live-table tab showed
all fourteen native club rows and points without an incomplete-window note. Its
fourteen club actions reused the original row-action HTML. Spurs opened its real
profile, and Close returned focus to the exact original button. This table and
the native halftime team-talk view had empty WCAG-tagged axe violation lists;
the team-talk check preceded the decorative-badge adjustment.

The later fe0385ce-4c88-4fc9-b28c-3e7c5bf50cfc build passed 1,308 pure tests and
receipt checks, including the native-Match lifecycle regression. Its runtime
module/hash audit passed. The actual xG tab exposed the continuous elapsed-minute
header/note with no WCAG-tagged axe violations. Native empty-overflow status
records, all fourteen final-report club rows and the competition-caption/badge
case were also checked separately; these are targeted live checks, not a rerun
of every earlier suite.

On dea49022-7d40-442f-9c45-ee301a783bac, the owned second Brighton run crossed
halftime and played through 48:00 at normal speed on one uninterrupted connection.
The observed 865-to-zero native window rewind was ignored without resetting
same-match bookmarks. The old goal did not sound; new SSE cues, buffer starts and
played native events agreed, with no replay/fast-forward interval or JavaScript
error in the sample. All measured buses were silent at halftime. Opponent advice
changed the native closing-down value to Nunca and retained it on reopening after
the break. The two shared tool titles followed their selected native toolbar
buttons. Local evidence retains the interval start, halftime, restart and 48:00
snapshots rather than inferring success from compilation or dispatch alone.

Plugin 57bd43a1-40e0-42d1-82e2-a5dfa9f7d056 passed the targeted populated heat-map
tile/card checks: identical nine-area values, the native Mapa Térmico heading,
exact close-origin focus, two clean axe views and no JavaScript errors. Its
career suite completed ten checks and four clean axe views after correcting the
driver's compact/full-inbox row-count assumption. Native unread count fell
47 to 46 while ten compact rows became forty full rows, and All retained the
actual read message/state. That run again recorded a developer DOM-mirror timeout;
its user actions passed. The preceding failed assertions and context trace remain
local evidence; they are not described as passing runs.

On 5bfd43db-ae86-49ca-a83f-59a146dbbbbf, the squad/club suite completed all fifteen
checks and twenty axe views with no violations or JavaScript errors. The three
main-menu suites also passed sixteen checks, including a deliberately blocked
dropdown commit. The production client reported uncertainty, did not repeat the
request, remained cancellable and read the unchanged native value on reopening.
The controlled request failure is recorded separately from unexpected failures.
All 1,308 pure tests, receipt checks and module/installed-hash auditing passed.
These runs preceded the subsequent lost-success-response recovery and FMFC title
adjustments; do not silently attribute them to that later module.

Plugin 62bf3adb-9980-4ab0-ad37-3f2e3d35d562 passed all seventeen checks in the
three main-menu suites, including both controlled commit transport failures.
One request was blocked before reaching the game. The other actually reached
the native server successfully, then its response was deliberately withheld from
the client. Both reported uncertainty without JavaScript errors or an automatic
retry. Escape preserved origin focus and read the actual native value, including
the already-applied change in the second case; the original preference was then
restored. These two deliberate request failures remain explicit in the report.
The FMFC test now requires its native written title instead of accepting an
internal panel identifier. All three core axe views were clean. The same build
passed 1,308 pure tests, receipt checks and the module/installed-hash audit.

Plugin 76c48aba-3f5d-410a-8b86-a6826bd2d052 passed the expanded eleven-check
career suite and five clean axe views, including the real holiday dialog's
filtered-menu return across controlled name revisions. No JavaScript errors or
failed requests were recorded in that run. All 1,308 pure tests, receipt checks
and the active-module/installed-hash audit also passed. This run used the separately
named Processing Recheck QA save and advanced no simulation in the suite itself.

Plugin c66ec738-d37d-41b3-af26-c90085c58fe0 passed all 1,308 pure tests,
receipt checks and the active-module/installed-hash audit after the processing
calendar changes. Native two-day holidays used only the separately named
Processing Recheck save; its saved baseline and Match Conditions checkpoint
remained unchanged. Calendar portrait probes matched Event.Player to the native
Person alias (16822687), then resolved Cecily Wellesley-Smith. The browser later
received eight occurrences through normal SSE updates without F5. HasContextMenu
was false in this context, so no portrait-menu execution is claimed. The actual
processing view had an empty WCAG-tagged axe violation list, with no JavaScript
errors or failed requests. Screenshot, native probes and initial/resolved body
snapshots are retained separately; pending incoming-message text was observed.

The first final career-suite attempt stopped at duplicate tactical-advice
subjects: the driver incorrectly selected a message by subject alone. No native
action or client JavaScript failed. Its failure/log remain local evidence. The
driver now follows the selected message's subject, sender and sent timestamp,
asserts their uniqueness, and checks that same row's unread removal/read return.
It does not rename game messages or change production behavior for the test.

The recheck completed the eleven user-flow checks but correctly failed its final
axe assertion: the selected tactical-advice message had eighteen target-size
findings on adjacent action buttons. There were no client JavaScript errors or
failed requests. On Plugin 4a68e486-3568-4329-8ede-ac3c65d36c49, the shared minimum
button size corrected the actual attachment: all nine measured next-match
buttons were 24 pixels high and the whole message had no WCAG-tagged violations.
Its advice actions were not submitted. The same module passed 1,308 pure tests,
receipt checks and the active-module/installed-hash audit. Previous failed runs
remain distinct evidence rather than being reported as passes.

The full career suite then passed on 4a68e486: eleven checks, five clean axe
views, no JavaScript errors and no failed requests. A second tactical-advice
message was already read during diagnosis; the suite's next selected message
also verified unread-count reduction, removal, read-state return and focus.
The subsequent squad attempt was started before its required save had finished
loading and failed its setup. That orchestration mistake is retained in its log;
it is not a product failure or a passing squad run. The named July 6 Squads
baseline was then loaded and its native date observed before repeating the suite.

That correctly loaded squad run reached the Data Hub after passing the 50-row
database checks, then exposed another driver assumption: it expected exactly one
BWSL button on the entire page. The header and six newly named agenda competition
badges correctly produced seven separate native controls. The regression now
requires the readable entity captions without rejecting other legitimate links.
No production data or actions were removed to satisfy the old global count.
Its failed-run trace recorded no JavaScript error or failed request.

The final squad/club repetition passed all fifteen checks and twenty clean axe
views on 4a68e486, including native context-menu origin focus, youth squads,
injury/ability/potential data, training transitions, 50-row paging, expanded goal
tables, fixture/player instructions and club/staff/finance controls. It advanced
no simulation and recorded no JavaScript errors. These results supersede neither
the retained failed attempts nor the separate conditional gameplay limits.

All three main-menu suites then passed on 4a68e486: seventeen checks, three
clean axe views and no JavaScript errors. Their two deliberate dropdown request
failures remain explicit: one blocked execution and one lost success response;
neither command was repeated and the original preference was restored. Combined
with career and squad suites, this module completed 43 UI checks and 28 clean
axe views, in addition to the targeted tactical-advice message check.

The final real load selected Match Conditions, verified its native September 6
save details and restored Portal at 14:15. The retained title/body trace now
captures Carregar jogo -> Loading (0, 1, 3, 25 and 71 percent native progress) ->
Portal without F5. The game-provided progress label can update on a different
frame from its numeric control; it was not rewritten. A brief empty loading
phase retained the inherited No navigable content message. No JavaScript errors
or failed requests occurred during this load. Mod sound levels remained 100,
with the optional wing drones and pressure switches off. This is automatic
title/update evidence, not physical listening or manual NVDA verification.

The final audit again matched the active module and installed hash in PID 40068.
Gameplay, Squads, Recruitment, Match Conditions and Processing Recheck save
lengths and modification timestamps all matched their preserved checkpoints.
The owned headless test browser was closed and the existing Host launcher
restored the production companion with --watch-pid 40068. A new physical-window
capture still showed the Windows lock screen, so no Windows input or physical
replay comparison was attempted. Conditional gameplay, transport root-cause and
manual screen-reader limits remain listed in KNOWN_ISSUES.md.

## November 9 remaining-work continuation

All native actions below used named QA copies or the existing QA Portal Access
profile. They do not constitute NVDA acceptance or exhaustive career coverage.
Evidence is retained under local artifacts/remaining-* files.

- Remaining Work was saved separately from Match Conditions. September 7's
  Monday S2 session changed from Descanso to Treino físico ligeiro. Cancellation
  preserved Descanso and the exact origin id. Confirmation changed the calendar
  and native week intensity from 48 to 52; reopening and an actual save/reload
  retained the chosen session. SessionIcon was decorative beside SessionName.
  The calendar and chooser had clean WCAG-tagged axe results and no client errors.
- Native calendar Copy/Paste applied the modified week to September 14. Clear
  removed that override and recalculated the game's automatic Sem posse da bola
  focus; it is not an undo operation restoring the previous draft. Those clipboard
  experiments were discarded through the real saved-career load.
- Coach assignment summaries now reuse the original category table. Assigning
  and unassigning the selected coach changed the native and browser workload
  Forte/Mediana/Forte without F5, retaining the checkbox's exact focus. Remove All
  Tasks cleared twelve assignments and nine lead ratings. Ask Assistant then
  produced seventeen assignments. The complete 81-label/checked/disabled state
  array matched after saving and genuinely reloading Remaining Work. The table
  axe check was clean; no JavaScript errors or failed requests were recorded.
- A message body retained its complete focusable paragraph and enabled native
  Frida Maanum link. It opened her actual PlayerReport; Back restored the same
  message and exact link id. Another paragraph contained seven independent links.
  Its second link, Brighton, opened Brighton's context menu and actual club
  profile. Escape and Back returned to that exact link. Both message views had
  clean WCAG-tagged axe checks with no client errors or failed requests.
- FLA's populated Sub-20 squad contained 33 players. Native status/loan reasons,
  condition/fatigue/injury fields and unknown scouting ratings remained readable.
  Gabriel Werneck's context menu/report identified the seventeen-year-old player
  and his Sub-20 team; Back retained all 33 rows and his exact link focus. Axe was
  clean, and no client errors or failed requests occurred.
- Empty-query full-list browsing used the native searchable combobox chevron.
  The initial failure correctly exposed a false page-template identity change.
  After excluding control-internal templates, Brazil still opened Panama: the
  old child-controller pool was indexed as if it were the absolute choice list.
  Resolving the realized native row fixed that distinct bug. Brazil/P selected
  Porto Alegre (RS), with actual native input read-back. Load More reached all
  228 countries; Zimbabwe/H exposed Harare and Hwange. Left and Escape preserved
  the original field value and Browse focus. The biography was cancelled without
  saving the profile. Its axe check was clean. These cases extend the existing
  live-fm27-widgets regression, rather than creating a new test project.

On Plugin b64c5391-8be2-4db0-a22c-753b1da0d059, all 1,308 pure tests and receipt
checks passed. The runtime audit matched the running module and installed hash
in PID 40068. Seven audited central files remain identity-only FM26 copies;
StreamedTableLoader retains its bounded native rebind wrapper, and the dropdown
session differs only by the demonstrated native row-realization guard. The
original hierarchy, harvest and HTML remain audited outside that guard.

The three main-menu suites passed nineteen checks and four clean WCAG-tagged
axe views, including the new full-list regression. There were no JavaScript
errors. The two deliberate dropdown failures remained controlled: one request
was blocked and one native success lost its reply; neither command was replayed,
and the original preference was restored.

The first squad attempt passed the new coach summary and database paging, then
stopped because its driver observed a provisional Show more items control before
the saved native expansion finished binding. The final native goal-type tables
already had eight rows each, with no JavaScript errors or failed requests in the
retained failure trace. The driver now checks the settled row state before
trying another expansion. No production controls were removed for that test.
The repeated squad suite passed sixteen checks and twenty-one clean axe views
on b64c5391, including the nine-category summary. It advanced no simulation and
recorded no JavaScript errors. The five protected checkpoint save lengths and
modification timestamps still matched their preserved originals.

The final career suite on Remaining Work passed eleven checks and five clean
axe views on the same module, with no JavaScript errors or failed requests.
It selected the actual message Ruiz saúda exibição de Maanum by Peter Banks at
13:59: unread rows changed from 41 to 40, the native unread count from 51 to 50,
and the all-message list returned to 41 with correct state and focus, without F5.
The five suite files together passed 46 UI checks and 30 clean axe views.

Afterwards, the real load restored the protected Match Conditions career at
Portal, Sunday September 6, 14:15, Crystal Palace in seven days. No save was
overwritten. That load recorded no JavaScript errors or failed requests. The
production companion was relaunched through the permanent Host. A new physical
window capture still showed the Windows lock screen, so physical replay input
remained stopped and an unlock request was left pending. Native screenshots and
controller checks above remain separate from that unavailable comparison and
from the user's upcoming manual screen-reader validation.





## Latest tactical advice and controlled initial recovery — November 11

Plugin d4ea6207-6a38-472d-85da-b3047324f4d0, Xbox PC0.9.2435.0, game3208,
sole owned WebView2 companion16288/CDP9227. Build0warnings/errors;1451pure
tests0fail0skip and loader/receipt/profile guards passed. Runtime reuse6exact/
4adapted and32receipt hashes verified. No manual NVDA or Steam execution claim.

`scripts/test-web.ps1 -TacticalAdvice`:3 groups/2 clean axe, zero JS/request/CDP
failures. Finds actual NewsItem25205 through native message paging and opens
via /message/open, not /activate. Native SIButton's actual event is
EventFmxAcknowledgeAdvice; no native caption/binding/tooltip was available.
Shared existing command label fallback supplies Acknowledge advice. One Enter
changes the same reaction row to native Ciente:12→11 native/DOM actions and
one additional SuggestionAcknowledgedFrame. Close/reopen retains the same row
and pending actions. Earlier manualba993abf13→12/1clean axe is separate evidence.
No tactic application, Save or simulation. Unsaved acknowledgment restoration
remains required through the exact original QA No-save load.

`scripts/test-web.ps1 -InitialReadRecovery`: controlled component test obtains
the ACTUAL private production failure document through read-only /eval and
substitutes only the initial root response in the sole owned WebView. Real
/events and /body/native state remain untouched. Legacyba builder demonstrably
failed20s recovery (0sources/0body); cleanup restored the healthy real document.
Correctedd4ea builder passed2groups/1clean axe: same actual native Messages
scene/title, document language restored to pt, exactly1source/1open/0errors,
real events/body requests and only one main-frame navigation. No native command,
exception/method patch, Harmony injection, alternative server or invented data.
Cleanup cancellations are frozen separately from execution observations. This
does not reproduce or establish the cause of an unprovoked native crash.

Reports: current-tactical-advice-registered-passed.json,
current-initial-read-recovery-before-failure.json and
current-initial-read-recovery-live-passed.json. Shared exact-module21-suite
regression is in progress; do not treat a running cohort as complete.

## Native taker records and formatted switch captions — November 11

Production d21fed6d-a3fd-4789-abef-6516e1365592, Xbox PC0.9.2435.0,
game3208/sole owned companion16288. Build0warnings/errors,1451pure0fail0skip,
loader/receipt/profile guards passed, runtime6exact4adapted and32receipt hashes
matched. No native Save/simulation, manual NVDA or Steam execution in these tests.

`-SetPieceTakers`:5groups/3clean axe, zero JS/request/CDP failures. Actual native
shared template asset has side-specific instances and4columns; adapted the
original FM26 table rather than replacing it. Before inspection showed generic
fallback, blank priority/action headings and contextless Up/Down/remove actions.
Actual inline row record fields are SetPieceType,SetPieceSide,Index,Player;
example type5/side0/index1 and actual PersonReference. Passing a missing identity
alone was insufficient. Added the exact-schema adapter and shared record-aware
registration. Every captured action now has nonempty PersonReference/type/side
identity, excluding mutable ordinal.

Real left and right native lists reorded/inverted; while replacement HTML was
held before rendering, a retained old row command returned the existing
"That row is no longer available. Refresh." and did not move another player.
One removal and native checkbox/Add-to-left inverse restored the exact original
lists. Close/reopen and logical/exact focus verified. First fixture expected a
different refusal sentence and stopped before its inverse; that evidence is
retained, actual Taylor Hinds Down inverse restored native baseline, and the
corrected fixture independently passed. No unsafe stale command was intentionally
executed before protection. Reports current-setpiece-takers-registered-passed.json
and current-setpiece-takers-{refusal-wording-boundary,wording-boundary-inverse}.json.

`-PenaltyOptions`:3 groups/2 clean axe, zero JS/request/CDP failures. Three options
previously inherited the same Marcadoras de penáltis heading. Actual formatted
native constant-caption function f97abdf5a74842647ba921d183f4a3eb has4inputs,
including constant TranslationID and TranslationArg list. Existing shared caption
resolver recognizes this demonstrated native contract and reads its live formatted
SIText without reformatting gender/player data. All three accessible names now
equal their independently read actual native text; each keyboard toggle/inverse
changes only its inherited native Toggle.value. Original three false states and
captions survive leave/reopen. Both first-taker/both-sides captions also recover
their actual player context. Report current-penalty-options-registered-passed.json;
earlier2d44 manual3option inverses/1axe retained separately. Native screenshots of
both screens were captured and visually inspected alongside tree/model evidence.

Current d21 shared24-suite regression is running. InitialReadRecovery2/1,
TacticalAdvice3/2 and TableRowIdentity9/2 already passed. No previous-module broad
coverage is inherited. Route inventory v5 additionally observes captured cell
identity presence without realization/scroll/activation; null is an investigation
lead, not proof that an index-native row requires a reference or that a command
has been tested. Original protected-save restoration remains a separate task.

# Ongoing focused radio and fixture regression —857f73ae

Before correction, actual keyboard selection/inverse returned native Selected
responses, while the focused radio property was false and its incoming native
HTML checked attribute true. Blur/refresh recovered the exact original fixture;
failure evidence current-fixture-inverse-{repeat,dom-before}.json. Corrected
shared morph allows native checked-property synchronization without moving focus
or protecting an optimistic checked choice as unfinished text. Build0warnings/
errors,1451pure0fail0skip and17JS0fail0skip passed; native runtime6exact/4adapted
and built/installed857f73ae identity match. Registered FixtureIdentity now repeats
four real selection/inverse pairs with exact focus and a single checked radio,
native reference checks, club destination/Back, hidden-owner refusal and axe.
Outcome is pending; no current full-screen/career/NVDA/Steam claim.

Manuale4 evidence already verifies36real reference-keyed fixtures, no invented
header actions/sort states, native Chelsea selection/Blu-neri inverse and hidden
old command refusal before replacement DOM. The old native hidden owner accepted
validation even though IsVisibleInHierarchy was false; no unsafe pre-fix stale
command was sent. Native callback and ancestry inspection establishes the header
templates are informational, not an unimplemented game sorting action.

# November12 — January development advice/style-image regression

Candidate234354.zip SHA256
4DE08DF5180F78AF9B062B3FDF4D433380426716A49FA12AE3BE19093CC1A3EB
includes the observed native development advice command caption, SIImage native
style fallback and isolated after-refresh hook error logging. Debug plugin build
has0warnings/errors; solution rebuild has228 test nullable/unused-field
warnings and0errors. Pure1519C#cases pass with0failed/0skipped plus receipt,
deployment/native-pair and player checks;44JS cases pass. No native API/Steam or
whole-career completion is inferred from these counts.

Both actual support pages on Debug8b77 retain47/Satisfatório with the described
double upward green glyph and no SupportChangeIcon name. The January youth
action is now named and executes through the actual SIButton. The persistent
outcome regression FAILS after five clean axe captures: the native acknowledgement
says loan-listed, but its baseline/readback form remains undefined. Native menu
flags also mark undefined Selected. Keep that failed test and F113 open; earlier
one-off available-form observations do not supersede it. The native inverse
loader restores the exact owned January copy, without Save or simulation.

Cold Release64472ae9/game23020 is now installed and live. Package validation,
full current January route walk and remaining career actions are in progress;
their actual reports must be retained before promotion. All23original saves
matched exact size/mtime/hash before deployment; only3explicit owned extras.
