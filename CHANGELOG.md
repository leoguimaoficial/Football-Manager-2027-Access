# Changelog

All notable changes to FM27 Access will be documented in this file.

The project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html)
and the [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format.
Version 0.1.0 is the first public release.

## [Unreleased]

## [0.12.0] - 2026-12-31

This update improves keyboard navigation, match reports, squad management and
the names of controls across the Companion. Use installer 1.0.6 or newer.

### Accessibility

- Pressing the opposite history shortcut while the previous page is
  still loading now waits for the confirmed page and navigates once.
  A later keyboard choice can still cancel the pending command.
- Expanding the optional name fields during profile creation moves
  keyboard focus to Middle Name.
- Changing a Portal card keeps keyboard focus on that card's selector
  so you can check the new choice or switch back.
- FMPedia now restores keyboard focus to the related article link when
  you use its Back button within a section.
- Controller preferences now announce the current button and every
  choice, including the default marker. Gameplay preferences distinguish
  continuation frequency from each section's starting page.
- Hall of Fame selections now announce the manager and ranking position
  before you open their honours.
- The league editor now identifies the country for each division limit,
  playability setting and removal button, including unavailable actions.
- Match detail selectors now identify the affected competition or group
  alongside its current setting. The two bulk selectors also identify
  their different scopes.
- When closing a news story after inspecting its match report lands on
  the Portal, a return button lets you reopen the world news page and
  continue from the original story.
- Changing the category in game bookmarks now confirms the actual
  filter and keeps the correct option selected when you reopen the list.
- Each preferred staff role now announces its job title and rating when
  you move between the choices in a staff report.
- Mentoring groups now read the direction and strength of each player's
  influence even when the game uses deeper portrait and flag controls.
- Season previews identify the team, award winners include the season
  and player, and rankings identify the competition and country.
- National team and competition headers group each fixture in one table
  row. The previous and next fixture buttons have distinct names from
  the history controls.
- Returning from a submenu in squad views, tactics or the transfer
  centre now announces the active view and reopens on its option.
- Row selectors now identify their player, staff member or formation. Job
  listings and TransferRoom opportunities include the club and the relevant
  job or playing position. Selection confirmations repeat the row name.
- Cancelling Instant Result restores the original match settings control.
  Cup results distinguish scorers from shootout attempts, with each kick
  marked scored or missed. Replay buttons identify the incident and player
  even when several share the same minute.
- The EFL entrance shows each starter's name, number, position and captain
  indicator together. Escape closes the sound cues page and returns to its
  trigger in match preferences.
- Cup draw messages name both clubs and their competitions. Prize-money
  messages give each financial chart and table its own heading and name
  the income and expenses sort controls separately.
- Return from the player report opened in a post-match interview to the
  same question. The four attribute sort buttons identify their groups.
- The latest results card confirms the detailed view and announces the
  actual round date when the game's date selector and results disagree.
- Expanded match events identify the team, event, players and any assist on
  the replay button. The live momentum card flags a conflicting score, and
  the EFL interval and team talk read the match clock and score once.
- Expanded match charts show the shots and the momentum periods.
  In-match opposition controls identify the player or position they affect.
- Set-piece previews pair each shirt number with its assignment.
  Match penalties identify the players on the order controls, preserve
  focus after changes and skip unavailable players in bulk selection.
- Quick substitutions now recognise the player on the live match card.
  Match Tactics places the player and swap menu beside the position in
  all four views.
- During a cup match, round links now name both clubs. The fixtures
  screen provides a Back button when match controls replace navigation.
- Team talks now select only available players. Bulk actions follow the
  roster's enabled state, and a list awaiting its first row reports its
  count without an invalid range.
- Pre-match news groups both teams' starters and substitutes into
  player and shirt number tables. The starting lists identify captains.
- Pre-match squad selection now places player names beside the position
  menus in all four views. Each menu identifies its player and, when both
  phases are visible, the relevant possession phase.
- Cup fixtures now present each match in a table and identify the teams
  on competition badges and score links.
- Closing a message in Unread keeps focus on the next remaining subject
  or on the empty filter after the final message.
- Suggested team selections now separate each proposed replacement from
  the current player and retain the original selection command.
- Tactical and development advice actions now include the reason for
  their own recommendation when focused.
- Player reports now name each role selector in both possession views.
- Match shot maps now group attempts and expected goals by named pitch
  area, including the left and right sides of the penalty area.
- Closing a message opened by the Portal's Messages button now returns
  keyboard focus to that message in the full inbox.
- Tactics now identifies the Form report when a player's rating cell
  contains only a dash.
- Switching between Detailed and Summary in Individual Training keeps
  keyboard focus on the selected tab when the game rebuilds the tab bar.
- The staff overview now announces the department and its staffing count
  when you focus a board request or job advertisement menu.
- Agent offers now identify the player on each discard button. The four
  value labels in each offer remain readable without interrupting heading
  navigation. A stale discard command cannot target a replacement player.
- The calendar checks the result badge across frames before announcing a
  win, draw or defeat. A recycled row could briefly announce the previous
  match's outcome beside the correct score.

## [0.11.0] - 2026-12-31

This stability update includes 426 corrections reproduced in controlled tests
and six measured optimizations. The [audit report](docs/stability-audit/FINAL_REPORT.md)
describes the changes and test results.

### Installer and recovery

- Preserve the current configuration and recovery backups if installer records are incomplete or inconsistent.
- Keep installer recovery available for the selected game when an interrupted update leaves an unreadable receipt.
- Keep offline installer startup available when a release or update check times out.
- Preserve existing BepInEx configuration encoding and stop before changing a file that cannot be decoded.
- Start the installer with the system language or bundled guide when the corresponding saved record is empty.
- Keep installer discovery available when a local package, release list or installer update record is invalid.
- Report damaged package entries and installation records as invalid data during setup and recovery.
- Keep the last available release list when the installer receives a malformed catalog.
- Restore changed files when a locked configuration or receipt interrupts installation. Preserve earlier staging files.
- Keep the installer open if its update helper fails to start and allow startup with a damaged cleanup receipt.
- Keep searching for valid installations when a game folder or launcher record is damaged.
- Show the compatibility warning when a damaged game file or invalid loader profile prevents startup.
- Clean up files created by an interrupted package extraction and respect cancellation through the final file.
- Restore the previous installer and its update history if the replacement fails to start, so the update can be tried again.
- Preserve earlier partial downloads and guide files when a new installer download fails or is canceled.
- Keep valid versions available in the installer when a catalog entry has a malformed version number.
- Preserve the existing BepInEx logging sections and indentation when applying the production settings. Reject duplicate entries.
- Roll back an installation or update if a staged file changes during copying, preserving the previous files and receipts.

### Messages and Continue

- Keep Alt+Enter tied to the original Continue action when closing a menu changes the available action or starts processing.
- Keep your place after Continue when an existing message finishes loading its identity or becomes available to open. Move to the new message once its arrival is confirmed.
- Recover the original menu and refresh the screen after a refused or interrupted Continue shortcut.
- Verify the message in the reading pane after interrupted clicks and temporary read errors. Skip unavailable rows and cancel outdated history restores when another screen takes focus.
- Keep an already visible message from reopening when its identifier appears after Continue. Recover the next unread message after a temporary read error.
- Preserve the new-message focus after Continue when the game takes longer to answer.
- Preserve a confirmed Continue action when its callback reports a late error after processing or a new message begins.
- Keep the new message in focus when holding Alt+Enter or pressing it again while Continue is pending.
- Return to the new message after Continue when the inbox gains an entry. Keep the original message when the list only reorders.
- Preserve inbox focus when Enter stays held while a message opens. Discard queued selections on leaving the inbox, even when the same list returns.
- Prevent earlier set-piece actions, inbox filters and menu result counts from interrupting a return to the same screen.
- Keep delayed Continue, holiday and bookmark feedback from interrupting a later visit.
- Keep descriptions, Continue status and match shortcuts tied to the current visit when a screen changes between live updates.
- Keep Alt+Enter available for Continue while browsing tactical instructions or set-piece destinations.
- Keep Alt+Enter available for Continue and reserve Alt+Left and Alt+Right for navigation when a calendar day has focus.
- Keep earlier descriptions and Continue status readings from interrupting a newly reopened screen.
- Return to the message list with Alt+Left when a new inbox visit reuses the previous email button's ID.
- Wait for the requested email before moving focus to the reading pane when two messages are opened in quick succession.
- Open a message only once when Enter is pressed repeatedly while its reading pane is updating.
- Keep focus on the intended unread message if the inbox reorders again after returning from a message.
- Return to the displayed email with Alt+Left when opening another message fails. Stop polling for an explicitly refused message.
- Follow the actual inbox message after returning from reading, even when the focused button stays in place and gets another subject.
- Keep focus on a message attachment or control the player reaches while the reading pane is still loading.
- Preserve the player's new position during the unread list refresh after closing a message.
- Keep the inbox search return intact when closing a message with Escape or its Close button, even during repeated key presses.
- Keep message reading focused on the current screen and avoid overlapping checks for the newly opened email.
- Show the new screen's selection and Continue command when it reuses a control identifier from the previous screen.
- Keep a delayed Unread inbox update from moving focus after you open another message or leave the inbox.
- Keep a newer cursor choice when the reading pane updates and return to the current message list with Alt+Left.
- Return focus to the dialog title when an update removes the focused control, so Tab continues inside the dialog.
- Keep a newly opened dropdown usable when an earlier Continue request finishes late.
- Announce the latest Continue status when two status requests finish out of order or the available action changes.

### Tactics and player actions

- Keep player menus, dropdowns, searches and date pickers on their original screen when another popup closes.
- Refresh the lineup after a substitution followed by Alt+P, including when playback reports a status. Recover the player menu after a lost reply.
- Confirm a pitch or set-piece move after a temporary read error, with a single drop and a check of the updated position or category.
- Confirm the Position or Player choice in opposition instructions before announcing it and refuse disabled options.
- Refresh tactical controls after changes to team and opposition instructions, including when a reply is lost.
- Preserve confirmed substitutions when the player menu closes late and recover from a temporary interruption while reading the new player.
- Check the current set-piece frequency before changing it and handle an interrupted display update.
- Verify tactical changes against visible instruction summaries and recover from temporary read errors.
- Confirm tactical instruction changes from the original setting when a menu or editor reports a late error.
- Confirm a player change from the original position after a late selection or menu error, including quick substitutions and the tactics player picker.
- Check the resulting formation or set-piece category when a move reports an error after dispatch. Confirm the change only when the game shows the requested result.
- Check the originating screen before opening or refreshing a player card.
- Keep a held Enter key from reversing an attribute sort or dismissing a calendar or player card as it opens.
- Keep player menu actions tied to the current card and wait for its selection to finish before activating the next control.
- Keep late screen updates available when a body read fails before the history information is ready.
- Keep the selected pitch action during a refresh when the player can change roles or instructions but cannot move.
- Follow the player after a confirmed swap even when the new lineup arrives before its confirmation.
- Follow the moved player when the pitch is rebuilt before the move finishes.
- Close the pitch menu or destination grid when leaving it with Tab and restore the player's position on return.
- Require a fresh keypress to choose a pitch action or movement destination.
- Announce unavailable pitch actions and keep focus on the player's position when a command is missing.
- Open the intended player card after a date change and check the player again if the page was rebuilt.
- Keep a search active when a player card or dropdown finishes opening after focus has moved.
- Finish closing a search before opening a player card, with Escape available to cancel the pending card.
- Remove earlier player menus during rapid card switches so an old button cannot act on the new player.
- Reopen the confirmed tactical instruction for review on the next Enter without applying it twice.
- Prevent a confirmed set-piece move from being submitted again while the destination is loading.
- Prevent a second role choice from reaching the wrong menu while a player card is reopening after a selection.
- Keep keyboard focus on a squad role selector when the game finishes updating the player row in the background.
- Keep the current screen and keyboard focus when a delayed player role response arrives after navigation or Escape.
- Announce a lost player menu response and recover the current screen without submitting the role choice again.
- Send a tactical instruction only once while its confirmation is pending and keep late replies from changing another screen's focus.
- Wait for a confirmed set-piece move and a fresh screen before focusing the destination. Repeated Enter presses during the move send one request.
- Keep cancelled tactical reads quiet and report an unavailable setting when the returned option is missing from the current list.
- Send one set-piece taker action per pending button. Preserve a later focus choice and ignore outdated replies after navigation.
- Match the full destination name after moving a set-piece instruction. Keep the player's new focus if they have already moved on.
- Keep your chosen focus after a player role update and return to the card if the menu becomes unavailable while you are inside it.
- Keep a new player menu open and preserve keyboard focus when an earlier close request finishes late.
- Require a new Enter press to confirm a dropdown or tactical instruction after opening its options.
- Apply screen updates deferred while browsing tactical instructions when you press Escape or move focus away.
- Show the confirmed short value for a tactical instruction and respect a new focus choice while its reply is pending.
- Keep your new keyboard focus when a player card opens late. Escape cancels a card that is still opening.
- Keep your place in a player profile when the command that opened it replies after navigation.
- Send one pitch move while confirmation is pending. Keep the focus you chose if you move away before the result arrives.
- Keep the selected pitch position during a background update while the same player remains available.
- Keep the highlighted pitch action when the formation refreshes, or return to the formation if the player changes.

### Match audio, commentary and statistics

- Keep possession cues aligned with the current passage of play when a delayed read arrives after a cut, replay or camera change. Reset the previous match's tracking when a match ends or is replaced.
- Recover number, slider and playback position confirmations after a temporary read error without repeating the adjustment.
- Check whether playback and match settings are available before activating them. Recover the play or pause direction when a callback reports an error after the button changes.
- Confirm a newly opened match settings card after an interrupted Alt+M click. Report an uncertain result when the card cannot be verified.
- Verify the selected Calendar fixture after an interrupted selection or label read, including the match identity and row.
- Verify numeric edits and playback positions after interrupted callbacks, and reject nonfinite slider inputs.
- Keep sound-setting save warnings accurate when an older page refresh finishes after the save response.
- Keep the latest confirmed possession when two viewers receive match updates out of order.
- Keep distinct shot, defence and restart cues separate across large match clock changes.
- Keep match audio at the last valid position when a reading is nonfinite and limit touchline volume to its intended maximum.
- Ignore malformed match sound names and settings so an invalid update cannot start a cue or enable an audio bed.
- Release a calendar when a pending page read changes screens and ignore obsolete dropdown confirmations, playback requests and table updates.
- Keep the last valid match score when a live update carries an invalid sequence number.
- Preserve extra match statistics when a cell contains both a tally and a percentage.
- Keep the original match statistics accessible when rows are incomplete or team headings are ambiguous.
- Keep player form ratings in match order and mark conflicting or incomplete data as unavailable.
- Wait for the played commentary events before naming a restart or advancing match audio cues.
- Keep screen updates available when audio startup fails and release incomplete match sound layers.
- Keep possession ticks running after a missed beat, reset match sounds on reconnection and release finished flight sounds and previews.
- Preserve possession and replay cues across missed samples and ignore older match readings from another connection.
- Clear the last commentary line on reconnection when the match is quiet.
- Reset match sound position, possession tempo and ball height when the event stream reconnects.
- Keep the latest match score and clock when an older screen arrives after a live score update.
- Keep screen updates available if the match audio device cannot start.
- Stop stale possession ticks, fast-forward audio and sustained match cues when the Companion loses its event stream. Resume from the new stream's current match state.
- Keep a delayed match reading from interrupting a newer answer or speaking after a return to the same screen.
- Respect newer calendar moves and cancellations. Wait for the requested month before allowing a date selection.
- Discard a queued confirmation or playback command if the player leaves the screen before the selection is verified, even when they return to it.
- Start still-active match cues when their audio finishes loading, without replaying completed events.
- Handle a failed audio resume and allow a later gesture to restore playback without overlapping requests.
- Preserve the detailed match readout when a delayed first tap arrives after the second, and ignore stale shortcut replies from another screen.
- Keep sound sliders, spoken percentages and switches in sync with the current session during a delayed or failed save.
- Start enabled wing and pressure sounds from the latest reading when their audio finishes loading.
- Keep the menu search results up to date without repeating the same match count on every background refresh.

### Calendar and fixtures

- Return focus to the Calendar table if a refresh removes the focused fixture. Keep the game’s current selection.
- Confirm the chosen day after a temporary calendar read error and use the verified date when its label is unavailable.
- Verify the date on the original field after a late error from the calendar confirmation button.
- Keep the Calendar's played and upcoming headings available while individual fixture results are still unconfirmed.
- Preserve nested controls, checked states and slider values when an incompatible or invalid live update arrives.
- Keep valid live updates working when an incomplete or malformed update arrives.
- Wait for a confirmed date and check the current field before opening a dropdown.
- Preserve a search query and caret when a date selection rebuilds the page.
- Refresh the fixture count when the schedule changes during loading and keep incompatible rows out of the season view.
- Ask for a fresh calendar selection if the game replaces a date rule while another field is closing.
- Require a fresh Enter or Space press to retry a refused calendar date.
- Let a dropdown selection or search close finish before opening a calendar, with Escape available to cancel the calendar request.
- Open Calendar, the vacation dialog or a bookmark only once per held shortcut.
- Keep an older menu close from opening a date picker after you change screens or choose another calendar.
- Keep focus on your new control when a calendar month finishes loading after you move away.
- Keep a checkbox selection visible while its command is pending, even when an older update arrives from the game.

### Tables and selections

- Check that a row is selectable and confirm the selected row itself before announcing a change in a multi-select table. Preserve a verified checkbox state when its label is unavailable.
- Recover a table selection confirmation after a temporary read error without selecting the row again.
- Confirm the new state of checkboxes, switches and expandable statistics categories after a native callback, including a callback that reports an error after applying the change.
- Check that a selected row still belongs to the same player before announcing the result, even when the table updates during selection.
- Check the starting row before extending a bulk selection and report the actual count after an interrupted selection or clear.
- Confirm the selected row in single-choice tables even if the optional row label is unavailable.
- Verify row selections after interrupted checkbox callbacks and report uncertainty when the current state is unavailable.
- Confirm routine frequency changes on the original checkbox and protect replacement rows and disabled options.
- Keep the final page readable when a table reports a row count near the integer limit.
- Keep table labels and speech settings tied to the right panel while a table loads across frames.
- Ignore a delayed page-turn reply after leaving a table and returning to it.
- Reduce the work needed to assign stable focus IDs to repeated controls and labels.
- Recalculate the current page after a list changes during loading and withhold mixed rows when the list is still changing.
- Remember the last visited row when another dialog opens before the row finishes loading.
- Respect a new cursor position when a previously visited row finishes loading.
- Wait for a stable search result list after the game temporarily clears or resizes it.
- Report an incomplete table when a row disappears during reading or a page ends before the game's reported row count.
- Reveal the first matching menu item with Down Arrow even if its branch was collapsed after filtering.
- Let Alt+M open the menu browser after returning to a screen while a previous request is still pending.
- Keep a replaced search rule’s enabled state accurate while an earlier checkbox action is still pending.
- Keep focus on the active search condition while a move or deletion is pending. Follow the changed row after the result is confirmed.
- Keep page announcements in order when you turn pages quickly, and stop a delayed page count from interrupting a different screen.
- Return focus to the same table when its results shrink to a single page and its page buttons disappear.
- When a dropdown changes in the game while you browse its options, Escape now shows the latest value and keeps focus on the dropdown.
- Reopen the original player submenu after browsing another submenu on the same card.
- Use Right Arrow to reach the first visible child in a filtered menu. Tab can still enter the tree when the previous item is hidden.

### Search, dropdowns and editing

- Confirm ordinary text edits and search conditions after a temporary read error while keeping protected fields private.
- Confirm changes to search conditions and their And/Or switches only while the original rule and its values are still current.
- Check the target again when closing a menu changes the screen or replaces a control. Keep edit confirmations tied to the original screen.
- Recover the updated value after a temporary read error in a stepper or search condition.
- Check the current text before confirming edits to ordinary fields and search conditions, including interrupted callbacks.
- Recover from an interrupted dropdown value read without choosing the option again or announcing a stale value.
- Verify a dropdown choice against its original value binding when the menu reports an error after the selection.
- Confirm value adjustments after late callback errors and require a readable starting value for search conditions.
- Verify search selections on the original screen after interrupted callbacks and reject stale choices.
- Keep the announced slider value in sync when a setting becomes unavailable or its range changes during an edit.
- Wait for a text edit and its updated form before acting on the next button. Stop if the page changes or the button now performs a different action.
- Keep live search results out of ordinary and protected text fields that reuse a search control's identifier.
- Clear a draft when a field switches between protected and ordinary text or a different protected field takes its place.
- Keep online search updates and dialog titles tied to the visible lobby and its current results.
- Keep protected edits tied to the original password field and omit submitted text from feedback.
- Preserve the current control when player names arrive while a filter or menu is open.
- Wait for a numeric field to save and the form to refresh before confirming with Tab and Enter.
- Keep old action and edit results from interrupting a return to the same screen between live updates.
- Announce the latest value after overlapping adjustments to a search condition or preset.
- Allow a changed search condition to respond while its previous action is finishing and keep old feedback off the new rule.
- Wait for a dropdown to close before reopening the same control so a late reply cannot cancel the new list.
- Respect a fresh preview after Escape while the dropdown is still opening.
- Avoid announcing an earlier edit after submitting a newer value for the same field.
- Show the game's accepted text after a field regains focus, while preserving a newer draft.
- Preserve newer live values when a page finishes loading before its screen notification.
- Apply current values to newly loaded controls when updates arrive before the page.
- Keep current player labels, text and search values when older updates arrive after a refresh.
- Keep the previous dropdown choice and the latest search text when typing before a selection finishes.
- Keep a newly opened dropdown usable when the preceding search closes or saves a choice.
- Keep an active search open if a delayed close arrives for a previous dropdown.
- Prevent a held Enter or Space from reopening a dropdown after the selection finishes.
- Allow a dropdown to reopen right after a confirmed choice, even while its screen refresh is still in progress.
- Keep focus and results when starting another search before the previous selection finishes refreshing.
- Keep the newest slider position, range and spoken value when a delayed screen refresh arrives.
- Keep keyboard focus on the next field when a dropdown finishes loading more options or changing submenu levels.
- Keep the next search when typing in a second field while the first selection is being confirmed.
- Focus the menu search field with Alt+M when the current filter has no results.
- Show the number the game accepted after Enter, including limits and refusals, while preserving a newer edit.
- Keep keyboard focus on the paired increase button when a money field without presets reaches its minimum.
- Show the current player search condition when the game replaces a rule during an edit. Leaving that field no longer submits the previous rule's value.
- Resume screen updates when a dropdown fails to open or is cancelled before its options arrive.
- Cancel obsolete simulation focus changes after navigation or keyboard input. Keep the arrival heading available as names finish loading.
- Keep the numeric position and spoken value of a focused slider together. Preserve pending keyboard and drag edits until the game confirms the result.
- Ignore obsolete button, form and radio responses when a previous screen is revisited.
- Silence abandoned dropdown and player submenu requests while still closing any uncertain native popup.
- Keep a failed search from closing a new search on a later visit to the same screen.
- Close a search list once when Escape and focus loss overlap, and recover from a lost reply without repeating the close.
- Move focus to the Navigator search box when typing in the tree leaves no matches, so the query can be corrected or cleared.
- Keep the first search result highlighted until a separate Enter press confirms it.
- Keep typing in a search field when an obsolete query fails, without interrupting the newer results.
- Close a search list once when a filter fails as you move focus away.
- Keep queued shortcut keys tied to the field where you pressed them when a different settings screen opens.
- Show the new screen's own field values when a form reuses an input ID, while keeping unfinished edits during updates to the same screen.
- Keep delayed text, slider and stepper confirmations from interrupting the screen you have moved to.
- Announce a refused submenu close and reload the current dropdown value so keyboard focus returns to a usable control.
- Keep a sorted player report in the chosen order when live attribute values change.
- After a lost reply while loading more dropdown options, use Escape to refresh the field before choosing again.
- Press Enter after Escape to reopen a searchable dropdown with the same query and highlight its first result.

### Keyboard navigation and screen updates

- Resume live updates for a control that is still on screen after a temporary read error.
- Keep Select all on page tied to the page you saw. If the page changes before selection, refresh it before trying again.
- Check the current option and submenu before acting. Stop when closing a child menu replaces the parent or when the listed option has changed.
- Keep focus on the loading screen when using panel navigation or Shift+Tab, and restore the waiting screen when loading finishes.
- Preserve unrelated temporary files when installing, removing or recovering an interrupted update.
- Retry a busy screen once after the server cooldown, even when the game stays on the same page.
- Keep the waiting message inside the existing Companion page and restore the screen when the game becomes ready.
- Keep labels on the previous page intact while the Companion retries a failed screen change.
- Keep mentoring relationships accurate when a hidden group holds old controls or a visible player or relationship is still unresolved.
- Cancel a queued history shortcut if a different page appears before the history position is ready.
- Keep a previous menu or simulation arrival from changing focus after another page has already appeared.
- Keep squad status details tied to the visible player badge when the roster changes.
- Check the selected nation again before changing league settings or removing a league.
- Prevent delayed menu, responsibility and history actions from running after a screen change.
- Keep delayed name updates tied to the current screen and share verified names across its cards.
- Restore the active panel’s speech settings after an interrupted screen read.
- Refresh every connected Companion when a native control is replaced, including when only one connection detects the change.
- Recover the current page after a temporary panel read failure, even when the game stays on the same screen.
- Keep the spoken fallback for unknown sprites while limiting repeated diagnostic messages.
- Let a slow Companion startup finish loading before retrying a failed connection.
- Limit retries after a slow screen to one recovery attempt and keep an earlier screen's timeout from blocking a new page.
- Discard queued shortcut keys when leaving and reopening the key assignment screen.
- Keep the current screen and focus when a delayed page from a missed visit arrives after reconnection.
- Honor a fresh instruction selection after Escape while the game is still reading the setting.
- Cancel a waiting history shortcut if the game changes screens before navigation can start.
- Keep the announced cursor position when the game rebuilds a panel more than once.
- Avoid returning to a closed window after cycling between panels with the keyboard.
- Preserve the restored panel's reading rules after closing a dialog.
- Keep the cursor in loading mode when one loading screen closes over another.
- Restore the correct panel after repeated loading notifications for the same game window.
- Discard popup requests from an earlier visit even when the game returns to the same screen.
- Give returning interview and team talk answers time to load their labels after the game replaces controls in place.
- Prevent repeated menu navigation, open and close commands while the next screen is still loading.
- Keep focus on the next interview question when a refusal for an earlier answer arrives late.
- Keep the latest progress label and percentage when a previous screen read arrives after a live update.
- Release expired requests immediately when the game stops processing frames, so old screen references and cancelled actions do not accumulate in the Companion queue.
- Cancel a pending popup request when navigation invalidates it during a screen refresh.
- Preserve a full screen refresh deferred by a popup so the next read updates the focused control correctly.
- Allow the next explicit speech request after a backend failure, even when the requested text is identical.
- Keep late bookmark and vacation messages from speaking over a different screen or a later visit.
- Keep Tab and Shift+Tab inside a dialog when a radio group is at either end. Return to the selected option without changing the choice.
- Keep focus moving to the new conversation reply when Enter repeats or a modifier key is pressed while the answer is pending.
- Clear the pending focus return after a refused Back or Forward request so it cannot affect the next screen.
- Allow a new context menu after returning to a screen while an older menu request is still pending.
- Close connections accepted during server shutdown instead of starting workers for the retired session.
- Reject malformed local request targets and headers before they reach game commands.
- Prevent an old retry from replacing the screen after a newer refresh succeeds.
- Wait for a confirmed history position after a failed screen read before sending Back or Forward.
- Keep a delayed context-menu response from replacing a newer menu or moving its focus.
- Keep a delayed Alt+I failure from interrupting the latest description.
- Send one quick-save request when Alt+S is held down or pressed again while the first request is pending.
- Stop a pending Navigator result count from interrupting the next screen's announcement.
- Prevent repeated Enter presses from opening the same Navigator destination while its request is pending.
- Keep checking for delayed screen changes after an action completes even if its reply is lost.
- Ignore an older screen read when you leave a page and return before its response arrives.
- Keep a held Back or Forward key from skipping multiple screens or interrupting focus restoration.
- Prevent a repeated tab activation while the game is still loading that tab's content.
- Prevent a repeated action from a context menu while its first request is pending.
- Keep earlier button and radio responses from interrupting a new screen or clearing its pending action.
- Prevent repeated presses from loading the same options twice or reopening an old submenu after Escape.
- Keep focus on the same menu destination when items reorder. If it disappears, return to its parent when available.
- Use the menu on a newly opened screen even when the earlier navigation request is still waiting for a reply.
- Prevent repeated Alt+M or Escape presses from sending duplicate requests to open or close the menu.
- Open the context menu for the player you right-clicked, even when another player still has keyboard focus.
- Prevent an action from the old menu level from firing while its submenu is opening.
- Keep Alt+I from reading the previous action’s description when the focused control changes its command.

### Updating

Close Football Manager and the Companion. Accept the update to installer
**1.0.6** when prompted. Choose **Check for updates**, select **FM27 Access
0.11.0** and choose **Update**.

## [0.10.0] - 2026-12-29

### Added

- Installer 1.0.5 adds **Donate** before **Close** in all 20 languages.
  Donations are optional and help pay for AI tools used in development.
  FM27 Access will always be free and open source. The user guide also
  includes the donation link. [Donate on Ko-fi](https://ko-fi.com/leoguima)

### Performance

- Squad and the Player Database open faster. Large tables reuse data as
  rows load, and the Companion avoids repeated reads when moving between
  screens, opening messages or returning through history.
- Search prepares the list while you type and shows results when the game
  has loaded the current choices.

### Fixed

- Tactical instructions use their own titles. Youth negotiations identify
  part-time contracts. Loan, transfer clause and load-game selectors name
  the player or save, and clause rows wait for their club names.
- The pre-match standings read as a table with club links. Interviews name
  the club, live standings confirm the chosen stage, and match previews
  announce the referee's cards and the printed forecast percentages.
- The Data Hub identifies preferred charts and reads team statistics,
  league ranks and player comparisons. Back restores the player link
  inside a reopened chart.
- Competition controls identify their division. Unscheduled fixtures keep
  the scheduling notice. Injury summaries and homegrown status read the
  written figures once. Match, competition and report artwork no longer
  interrupts the corresponding captions.

- Training change messages open faster. Each weekly preview and its
  session editor announce the weekday and full date across month boundaries.
- Set-piece instructions support keyboard moves between categories in
  tactics and during matches, including moves into an empty category.
  The selected preview side and updated instructions follow the game.
- Match mentality changes can be confirmed while the game displays pending
  instructions. Press interviews and contract talks refresh when a new
  question, reply or exit action appears.
- Contract bonuses identify the amount and threshold together. The
  negotiability and removal controls identify the bonus they affect.
- Squad numbers and reserve-team availability menus identify the player.
  Youth lineups include the assigned positions. Training traits and calendar
  competitions keep their written captions without repeated artwork.

- Player Database opens with fewer repeated table reads. The Companion
  checks the player's record before selection, retains the page when
  names arrive and waits for the native effectiveness value to bind.
- Outside matches, the Companion skips the playback controller search when
  the game reports no match. It also reads fewer native control properties
  when building screens and updating live values.
- Squad opens faster from the Portal and Calendar. The Companion waits for
  the selected team and its ability ratings, reads the title bar as the
  table finishes loading and avoids repeated reads of the same report.

- The Companion reads button names and descriptions together. Live updates
  reuse the current panel selection for player and team names and look up
  calendar details and menu values directly.

- The Companion spends less time checking panels and streamed tables
  during screen updates. Opening messages and navigating history reuse
  the current history read. Calendar navigation looks up the relevant tabs
  directly in the game.

- The Companion reads button states once per label and resolves panel
  titles when needed. A delayed navigation reply can use the completed
  destination already on screen, avoiding another full refresh.

- Large tables refresh faster in the Portal, Calendar and player database.
  The Companion checks each row's readiness while collecting its values.

- Opening a message now checks the reading pane sooner and avoids a second
  read when the game reports the same completed message. Focus goes directly
  to the new text, including when two messages use the same reading pane.

- Back and Forward now combine overlapping screen updates while the game
  restores the destination. Late names and controls still trigger a refresh.

- Searchable lists show results as soon as the game binds the current
  choices. Reopening a verified search after Escape restores its results.
  Enter and Down can highlight the first result while the search is running.
  The first keystroke now prepares the list during the typing pause.

- The Arrange Friendly form now exposes a main landmark for screen reader
  navigation and keeps the native title as its only level-one heading.

- Calendar selections in friendly fixtures, holiday planning and other date
  fields now follow the game's live month and date updates. A delayed selection
  finishes before a subsequent button activation.

- Dropdowns with a readable value now confirm as soon as the game updates
  the field and allow extra time for slower updates. Searchable lists keep
  one selection in progress and respect focus moved with Tab.

- Live substitutions in Your Squad and Tactics now check the player in the
  selected position before announcing success. Confirm Changes and Alt+P
  wait for that check. The replacement control names the outgoing player,
  and the match header shows pending changes with their edit and cancel actions.
- Recruitment Focus now shows one focus per table row. In NVDA browse mode,
  use Ctrl+Alt+Up or Down to read through the focuses without changing the
  selection. Each Edit and Complete button identifies its focus.
- The top press conference button now opens the invitation when the game
  selects it in Messages. You can attend or resume the conference from there.

### Updating

Close Football Manager and the Companion. Accept the installer update to
**1.0.5** if prompted. Choose **Check for updates**, select **FM27 Access
0.10.0** and choose **Update**.

## [0.9.0] - 2026-12-20

### Fixed

- A dropdown choice made with Enter stays in progress when you move focus or
  immediately activate Confirm. Repeated Enter presses send one choice, and
  standard value dropdowns check what the game shows before announcing success.
- Custom Setup reads the approximate player count with its label and gives each
  player-retention checkbox its own name as division rows load.
- Press conferences show the current question and total, for example
  “Question 3 of 7”, and update the count after each answer.

### Documentation

- Added GitHub forms for bug and accessibility reports, feature suggestions and
  questions. The bug form asks for the player's account of what happened, steps
  to reproduce it, the game store and edition, and the game and mod versions.

Close Football Manager and the Companion. In installer **1.0.4**, choose
**Check for updates**, select **FM27 Access 0.9.0** and choose **Install** or
**Update**. The installer keeps your saves, bookmarks and settings.

## [0.8.1] - 2026-12-16

### Fixed

- The career ribbon says Messages or Next Message when it opens the inbox.
  The button and the Alt+\ status shortcut use the game's current action name.
- Response Required opens the exact message selected by the game, including
  when that message is already selected and the unread count is zero.
- Ctrl+Alt+Up and Ctrl+Alt+Down keep the player-swap selector in focus across
  rows during a match. The in-match Tactics table reads the enabled selector
  before the player profile, as the career Tactics table does.
- Vertical table navigation keeps the same control when it has a unique
  native counterpart in the next row.

### Documentation

- Rebuilt the README around downloading, installing and playing with a screen
  reader. Updated the 20-language guide to reflect the maintainer's completed
  screen-reader career and the current compatibility guidance.

Close Football Manager and the Companion. In installer **1.0.4**, choose
**Check for updates**, select **FM27 Access 0.8.1** and choose **Install** or
**Update**. The installer keeps your saves, bookmarks and settings.

## [0.8.0] - 2026-12-16

### Compatibility

- Updated the Steam build target to Football Manager 27.2.1, build 27314995.

### Fixed

- In one-to-one player conversations, the closing action appears automatically
  after the player's final reply and reads before the player details.
- Next Message opens the unread message that the game selects. Closing it
  returns focus to the ribbon so the next unread message can be opened.
- Calendar fixtures announce wins, draws and defeats alongside the original
  scores, including penalty shootouts. The schedule includes month groups,
  TV markers, named fixture selectors and the previous and next team controls.
  Returning from a report restores the selected fixture and originating control.
- The Calendar separates played and upcoming fixtures under their own
  headings, so players can jump directly to either table.
- Post-match formations read each player's tactical role alongside their pitch
  position whenever the game supplies a role. The role follows the formation's
  in-possession or out-of-possession view.
- Competition Overview standings include goals against alongside goals for.
- League player stats announce the category name and whether it is expanded.
  The selected statistic names its results heading and table, and changing it
  refreshes the ranking while keeping focus on the statistic.

Close Football Manager and the Companion. In installer **1.0.4**, choose
**Check for updates**, select **FM27 Access 0.8.0** and choose **Install** or
**Update**. The installer keeps your saves, bookmarks and settings.

## [0.7.0] - 2026-12-12

### Fixed

- Inbox buttons keep their focus while the message list updates. A held
  activation key or repeated click while a command is pending sends it once.
  Mark all as read keeps its place and reports that it is unavailable once the
  unread count reaches zero.
- Play and Pause keep focus through match updates. Live condition and ratings
  updates preserve the place where you are reading in the squad list.

Close Football Manager and the Companion. In installer **1.0.4**, choose
**Check for updates**, select **FM27 Access 0.7.0** and choose **Install** or
**Update**. The installer keeps your saves, bookmarks and settings.

## [0.6.1] - 2026-12-10

### Fixed

- News articles and their reactions read as continuous paragraphs. Player and
  club names in the text no longer interrupt reading with extra button stops.
- Press conferences and post-match interviews place the responses immediately
  after the question, followed by the journalists. The press conference starts
  and finishes with its own command ahead of the dialogue.
- Continue works when the report changes while the same ribbon action is still
  available. Rapid repeat presses against the same action count as one press.
- Holding Enter or Alt+Enter sends a single Continue command. Alt+Enter respects
  the active dialog. The Companion logs missing-control diagnostics silently.

Close Football Manager and the Companion. In installer **1.0.4**, choose
**Check for updates**, select **FM27 Access 0.6.1** and choose **Install** or
**Update**. The installer downloads the mod and keeps your saves, bookmarks
and settings. The fixes were exercised on Steam FM27 27.2.0.

## [0.6.0] - 2026-12-10

### Fixed

- Ctrl+Alt+Up and Ctrl+Alt+Down keep the player-swap dropdown selected when
  moving between available lineup rows in Tactics. The player profile remains
  a separate action in the same cell.
- In team meetings, the Companion reads the dialogue and response choices
  before the player list, including when the game offers a new set of answers.
- The in-match Substitute control reads the remaining substitutions. Live
  squad cards read each player's goals and assists when recorded in the match.

Close Football Manager and the Companion before installing or updating. Open
installer **1.0.4**, choose **Check for updates**, select **FM27 Access 0.6.0**
and choose **Install** or **Update**. The installer keeps your saves, bookmarks
and settings. The gameplay fixes were exercised on Steam FM27 27.2.0.

## [0.5.1] - 2026-12-09

### Fixed

- The Companion discards delayed updates from the previous screen during
  navigation, searches and simulations. If the game changes screens before
  a command can run, the Companion explains what happened and updates
  automatically.

To update, open installer **1.0.4**, choose **Check for updates**, select
**FM27 Access 0.5.1** and choose **Update**.

## [0.5.0] - 2026-12-09

### Football Manager 27.2

- Restored startup on Steam build 27154886 after the game update.
- Player comparison names both players' columns. The comparison and search
  attribute picker announce the game's key and preferred attributes.
- Tables read headers in the same order as their cells. Screen readers can
  hear a column's full native tooltip, and the load dialog announces save
  names when choosing a file.
- The tactical effectiveness report reads the overall score with its native
  caption and descriptive rating. Comparison arrows are read with the
  corresponding score or factor.
- The live match shows the squad bar and exposes each player's individual
  adjustments, including the current instruction state.
- Player Instructions names its position picker in both phases of play.
  The opposition table exposes the native choice between position-based and
  player-specific instructions. Empty tactics slots name the Form report link.
- The Draft knockout table names each club and exposes the score's native
  match command.
- The medical season summary reads the current and previous injury histories
  with their own dates. Income and expenditure explain how to read an
  individual category when the combined chart has unnamed lines.

### Online career

- The multiplayer menu and server setup use the game's titles and section
  headings. Server searches announce their result count without moving focus.
- The join card presents the host's rules and league list as readable details.
  Press Escape to cancel the password prompt or join card and return to the
  button that opened it. The Companion keeps passwords out of document responses
  and command URLs.
- Game Status identifies Steam and Xbox accounts and names each manager's
  selection, password, control and administrator actions for hosts and guests.
  The team picker announces the club or nation on each selection control.
- The Game Status shortcut announces where it goes and how many managers
  still need to continue.
- Joining a game exposes the game's waiting message as the dialog description
  for screen readers.
- The save browser names each file and folder selection control from its own
  row, including when saving an online career.
- Team meetings refresh their response choices when the game moves to the
  next turn.
- Online match synchronization announces the game's localized waiting message.

### Shuffle Draft

- The next player choices reappear during live multiplayer rounds. In the
  tactics setup, the next step appears as soon as the game enables it.
- The draft introduction reads the competition title and the game's instructions.
- The dugout advice button and its menu identify their purpose in the Companion.
- The Companion opens the club creation screen and identifies draft setup
  screens by their game captions. The round timer, connected managers and
  player actions are easier to find with a screen reader.
- Use the player name to find the pick and favourite buttons in either the
  list or tile view. The pick confirmation recovers when the game attaches
  its commands after the dialog appears.
- The lobby's AI-manager selector becomes available as soon as the game
  enables it. After the animation between rounds, the next set of players
  returns automatically in the Companion.
- The re-draft instructions and selection screen use their game titles.
  Both views name the player on each return and removal button.
- In the match centre, each group standings table announces its group name.
- The online browser announces which servers require a password and names
  each selection control with its server and host.
- The online Draft lobby identifies Steam players, administrator controls
  and each manager's password action. The password dialog has a readable
  title, and entered passwords stay out of document responses and command URLs.
- The invitation list names the friend on each Invite button and returns
  focus to the lobby's invitation button when closed.

Use **Check for updates** in installer **1.0.4** to select FM27 Access **0.5.0**.
Close the game and Companion before updating. Your saves, bookmarks and settings
are kept. Steam FM27 27.2 is the tested target for this release.

## [0.4.0] - 2026-12-08

### Keyboard focus

- Mark all as read keeps its place in the Companion when the game disables
  the button. Press Tab to continue through the inbox.
- Proposing promises or terms in a contract negotiation moves focus to the
  agent's reply.
- When you move focus while a table page loads, the arriving rows leave focus
  where you moved it.

### Conversations

- Meeting responses come before the participant list in the Companion.
- In agent Quick Chats, the agent's dialogue comes before the response choices.

Use **Check for updates** in installer **1.0.4** to select FM27 Access **0.4.0**.
Close the game and Companion before updating. Your saves, bookmarks and settings
are kept.

## [0.3.0] - 2026-12-06

### Inbox and player profiles

- The Actions button follows the summary in player and staff reports, as in
  FM26 Access. Contract tabs omit the second button when both open the same
  person's native menu.
- Profile submenus announce their own names and return focus to the option
  that opened them.
- Pressing Left rapidly in Actions submenus keeps focus inside the menu as
  each level closes.
- Opening an Actions or context menu no longer interrupts the screen reader
  with a separate confirmation.
- Alt+I starts with the article text on news highlights, then reads details
  such as the score or transfer fee.
- Related information in a message is announced before its attached cards.
- Match preparation messages show the training week as a table with named
  sessions and fixtures. The opponent report also reads its form results.
- Player reports expose the positions and their familiarity ratings as a
  keyboard-selectable group. The player's name is available as a heading.
- Fixed an inbox message sometimes returning straight to the list after the
  game had opened it. Rapid repeat presses now share one native selection.
- When the game points Continue at Messages, the Companion announces both the
  action and its destination.
- Fixed messages that could require a second press to open. The Companion now
  reads the active page while the game switches between messages.
- The player profile opens Transfer Status directly when the other items in its
  Transfer list are already available under Actions. Ask the agent, hire an
  intermediary and offer via TransferRoom from the player's Actions menu.

### Matches

- The competition's Games screen uses a table with separate home team, score
  and away team columns. Detailed results list each team's goals and cards
  with their minutes. Upcoming games identify kick-off times and keep match
  actions together.
- The clock and live commentary stay at the top, directly above the match's
  Play/Pause control.
- The match squad, its player menus and the in-match tactics table show player
  condition as a percentage when the game supplies a numeric value.

Use **Check for updates** in installer **1.0.4** to select FM27 Access **0.3.0**.
Close the game and Companion before updating. Your saves, bookmarks and settings
are kept.

## [0.2.0] - 2026-11-20

### Game compatibility

- Restored startup after the latest Steam update to Football Manager 27.
- Compatible game updates are less likely to require a new mod version. Larger
  changes to the game can still require an update to FM27 Access.

### Creating a career

- Club choices work again in Quick Start. The unemployment option uses the
  game's language, and decorative background images no longer interrupt reading.
- The setup summary makes the chosen club, starting date and player count easier
  to read. League choices identify the nation and men's or women's competition,
  while keeping the game's division counts and playable/view-only descriptions.
- The biography button for adding another favourite club has a clear name in
  the game's language, without a repeated label underneath.
- Before starting the career, club information is organized into headings and
  lists. Board and supporter expectations, kits, facilities, cup competitions
  and rivals can be read item by item instead of as continuous text.

Use **Check for updates** in the installer to select version 0.2.0. Close the
game and Companion before updating. Your saves and settings are kept.

## [0.1.1] - 2026-11-15

### Faster screens and steadier table selection

- Adapt DnDeezNuts's FM26 Access 0.2.17 improvements. In the measured FC Porto
  men's checkpoint, repeated screen loads were about 9% faster for Squad, 15%
  for Tactics and 12% for Player Database; results depend on the screen/machine.
- Rapid player-checkbox presses retain the intended selections, including when
  a table refresh is in progress. A stale response no longer unticks a choice.
- Multi-page tables offer **Select all on page**, alongside the existing full
  list selection and clear actions.

### Xbox/Microsoft Store compatibility and installer 1.0.4

- Correct the false incompatible-game rejection on Xbox/Microsoft Store while
  retaining checks for the game functions the mod needs.
- One installer chooses the appropriate loader name for Xbox/Microsoft Store
  and other stores, keeps one proxy only and preserves owned-file migration and
  rollback. Update both the installer and the mod to receive the complete fix.
- The full manual retains all content in all twenty languages, including the
  same new update instructions. Saves, bookmarks and settings remain in place.

Steam has scoped live evidence; the Xbox correction is checked against the
preserved real 0.9.2435.0 compiler/API inputs and installer cases. A fresh Xbox
launch is still pending. See [testing](docs/TESTING.md) for exact evidence.

## [0.1.0] - 2026-11-15

The entries below summarize implemented work supported by the source and
development records. In-game checks cover specific scenarios; they do not
establish complete career, match or screen reader compatibility. See the
[testing record](docs/TESTING.md) and [known issues](docs/KNOWN_ISSUES.md).

The packages were refreshed for Steam on the same date, at the maintainer's
explicit request, without changing the mod version. Exact source/build and
download verification are recorded in [distribution](docs/DISTRIBUTION.md).

### Complete guide in all twenty languages

The full manual and installer 1.0.3 were published on the same date, preserving
the existing mod package and version.

- All twenty languages now contain the complete beginner manual, with the same
  paragraphs, steps, shortcuts and references. Previously shorter translations
  have been expanded to match the English and Portuguese editions.
- The guide build refuses missing content or translations based on an older
  source revision. Installer 1.0.3 includes the complete offline manual.

### Installer and manual refresh

Installer engine 1.0.2 and the revised manual were published independently on
the same date. The mod package, its source archive and its 0.1.0 tag are unchanged.

- The installer checks for its own updates when it opens and asks before
  downloading and restarting. The prompt shows the current and available versions.
- An installed mod now has one Repair action when its version is selected.
- Version notes are displayed as readable text with paragraphs and bullets,
  without Markdown punctuation. Public notes describe changes for players.
- Expanded beginner guidance in English and Portuguese covers the first day,
  delegation, players, tactics, training, deals, finances and the first match.
  Official FM27 feature references explain what is new without promising
  accessibility coverage for untested modes.
- All twenty editions clarify that Xbox game files belong inside Content,
  distinguish currently tested stores and explain installer startup updates.
- The offline manual has a new light/dark layout, contents, skip link, visible
  keyboard focus, mobile reflow, high-contrast support and print styling.

### Added

- Universal native Windows installer with independent engine versioning, public
  GitHub version discovery, per-game receipts, package integrity checks, safe
  cancellation/rollback, repair, removal and a separate installer update path.
- Complete distribution packaging with the pinned IL2CPP x64 BepInEx runtime,
  production console-off defaults, manifests, checksums and corresponding source.
- Full GitHub-hosted compilation using private, pinned compiler references;
  developer builds detect game/reference updates, and maintainer builds can
  refresh the private input and public pin automatically. Releases promote approved artifacts
  without depending on the developer's computer.
- Twenty installer language resource sets and a self-contained multilingual HTML
  guide with offline fallback and independent documentation updates.
- Player-oriented setup and gameplay instructions adapted from the public FM26
  manual: screen-reader setup, Enter-to-confirm lists, searchable navigation,
  table columns, bookmarks, career setup and separate match shortcut tables.
- Installer messages and error explanations are available as read-only multiline
  fields in the Tab sequence. Standard Windows dialogs confirm completed installs,
  updates, repairs and removal, with the result retained for later reading.
- GitHub validation and selected-build publication workflows, with run/commit
  verification and a required-reviewer environment gate before release publication.

- Initial FM27 adaptation of FM26 Access 0.2.16, retaining its accessible Companion
  Web interface, speech pipeline, keyboard navigation and table paging.
- Accessible presentation of FM27's Portal, including messages, agenda,
  standings, native categories, read state and unread updates.
- FM27 readers for squad status, injury reasons and histories, player attributes,
  form, ability and potential, with contextual player and club actions.
- Native tactical-effectiveness factors, role information and modern team
  instruction tables, retaining the game's own action and possession context.
- Adaptations for career setup, coach biography, guided tutorials, database
  selection and custom database controls using the existing form patterns.
- Weekly training calendar tables, native plan categories, projected impacts
  and contextual popup controls.
- Public project overview, contribution guidance, credits and ongoing repository
  and changelog maintenance rules.

### Changed

- Adapted native FM27 layers, labels, searchable choices, shortcut capture,
  colour controls and form tables while retaining FM26 interaction patterns.
- Preserved separate possession-phase tactic pitches, native player and position
  pickers, player instructions and role details. Panoramic keeps FM26's existing
  presentation.
- Restored message purpose, topics and important people as separate native-backed
  sections and lists. Message prose stays readonly while useful person links
  remain in the appropriate lists and tables.
- Consolidated redundant entity artwork and captions only where the same native
  identity and action are demonstrated, preserving distinct destinations.
- Kept informative headings separate from action buttons and retained complete
  labels and on-demand descriptions.
- Restored the original five-project solution and permanent Host/reloadable
  Plugin architecture, with the Companion application built separately.
- Made Release the default, with developer tools requiring explicit Debug opt-in.
  Production builds omit developer endpoints, recordings, startup self-tests and
  symbols; the Companion disables WebView developer tools.
- Preserved existing build and receipt-aware deployment tooling for development,
  with separate loader and logging ownership, alongside the universal player installer.
- Consolidated maintained documentation in English while preserving official
  game localization, original legal notices and attributed FM26 references.

### Fixed

- Steam startup uses Doorstop's supported `version.dll` proxy, preserving the
  exact pinned loader bytes while leaving native WinHTTP to Windows. The installer
  repairs the existing 0.1.0 installation by retiring only its unchanged, owned
  old proxy; shared or modified files are preserved and conflicting proxies refused.
- Complete packages require installer engine 1.0.1 for that receipt-aware repair.
  The mod remains 0.1.0; compiler references and build examples follow Steam.
- Release packaging correctly reads GitHub release arrays and full catalog
  pages, reusing the validated installer engine when its version is unchanged.
- Opening the installer no longer announces automatic discovery/status updates
  or restores focus a second time. Messages remain available in the Tab sequence.

- Automatic arrivals no longer speak internal panel identifiers when a native
  title has not bound yet. Actual short titles and explicit reading remain.
- Late native confirmation callbacks now update ordinary buttons automatically
  through the existing bounded screen-settling mechanism.
- Restored team-talk player and reaction rows by retaining their actual native
  references instead of interpreting them as set-piece taker records.
- Corrected match-preference labels and fullscreen selection, removed redundant
  decorative glyphs, and preserved the native controls and saved settings.
- Removed a synthetic heading from the half-time command ribbon and an extra
  landmark from match-statistics overlays, preserving native content and controls.
- Corrected the pre-match FM Menu name and duplicated team-selection headings
  and substitutes strips while retaining table player-selection commands.
- Repaired message opening, body replacement and history races, retaining actual
  message identity, stale-command refusal and contextual focus return.
- Restored the empty-inbox presentation while allowing late-arriving rows to
  recover automatically; message filters retain native selection state.
- Prevented covered background screens from being presented or focused while
  native overlays are opening or replacing one another.
- Corrected Global Search dismissal and native Back handling, preserving genuine
  history errors and exact origin focus.
- Preserved World-menu origin through hierarchical navigation and native Back,
  and identified Site pages from their actual bound entity headers.
- Retained native-disabled dropdown options through virtualized continuations
  and rechecked realized option identity and availability before commands.
- Restored squad position values and contextual column labels, native fractional
  percentages, late summary values and selected-state updates.
- Preserved full calendar events, native fixture and player associations, and
  late-loading overview content without creating duplicate commands.
- Recovered initial Companion loading errors through the existing live-update
  shell, with contextual error feedback if recovery is unavailable.
- Hardened local HTTP framing, request authorization and shutdown handling while
  avoiding automatic replay of game commands. The historical connection timeout
  remains unresolved.

[Unreleased]: https://github.com/leoguimaoficial/Football-Manager-2027-Access/commits/main
[0.11.0]: https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/tag/v0.11.0
[0.10.0]: https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/tag/v0.10.0
[0.9.0]: https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/tag/v0.9.0
[0.8.1]: https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/tag/v0.8.1
[0.8.0]: https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/tag/v0.8.0
[0.7.0]: https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/tag/v0.7.0
[0.6.1]: https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/tag/v0.6.1
[0.6.0]: https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/tag/v0.6.0
[0.5.1]: https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/tag/v0.5.1
[0.5.0]: https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/tag/v0.5.0
[0.4.0]: https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/tag/v0.4.0
