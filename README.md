# FM27 Access

Play Football Manager 2027 with your keyboard and screen reader. FM27 Access
is a free, open-source Windows mod for blind and low-vision players. Its
Companion window gives you access to the game's menus, reports and controls
through familiar headings, links, forms and tables.

**Stable release 0.8.1** · **Windows 10 or 11, 64-bit** · **Steam FM27 27.2.1 (build 27314995)**

[Download the Windows installer](https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/latest/download/FM27Access-Installer.exe) · [Download the user guide](https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/latest/download/FM27Access-UserGuide.html) · [See the 0.8.1 release notes](https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/tag/v0.8.1)

## Play a career with a screen reader

The project maintainer has played through a full career with a screen reader.
You can set up your manager and club, make day-to-day decisions, play matches
and carry your save forward across seasons.

- Read the Inbox, respond to decisions and advance your career.
- Compare players, manage your squad, plan training and work through transfers
  and contracts.
- Set your lineup, formation and tactical instructions by keyboard.
- Follow live commentary and scores, pause play, make substitutions and read
  post-match reports.
- Check fixtures, standings and player statistics, or jump to a screen with
  searchable navigation, shortcuts and bookmarks.

Steam is the primary supported store. The installer also detects Xbox PC
(Microsoft Store) and Epic installations. Fresh launch checks on those two
stores are pending for 0.8.1. Multiplayer and Shuffle Draft have their own
tested scenarios and limitations. [Known issues and compatibility](docs/KNOWN_ISSUES.md) · [Testing record](docs/TESTING.md)

## Install and start playing

You need the full Windows PC edition of Football Manager 2027, a screen reader
such as NVDA, and Microsoft Edge WebView2. The mod package includes BepInEx and
the .NET runtime it needs.

1. Close Football Manager and the Companion if either is open.
2. Open `FM27Access-Installer.exe`, choose your language and select your game
   installation. If the installer needs a path, browse to the folder containing
   `fm.exe`.
3. Select **FM27 Access 0.8.1** and choose **Install**.
4. Start Football Manager normally. On the first launch, allow a few minutes for
   the Companion to open. Once it appears, use your screen reader and keyboard in
   that window.

**Updating from an earlier version?** Open installer **1.0.4** and choose
**Check for updates**, then select **FM27 Access 0.8.1** and choose **Update**.
The installer keeps your saves, bookmarks and settings.

**Installing offline?** Put the complete ZIP and matching manifest in the same
folder. Choose **Install ZIP** in the installer and select the manifest.
[Download the 0.8.1 ZIP](https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/download/v0.8.1/FM27Access-v0.8.1.zip) · [Download the 0.8.1 manifest](https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/download/v0.8.1/FM27Access-Manifest.json)

The same installer handles updates, repair and removal. The installer and
offline user guide are available in 20 languages. [Installation help](INSTALL.md)

## What's new in 0.8.1

- The career ribbon announces when it will open Messages or Next Message. When
  the game requires a response, it opens the message the game has selected.
- In live Tactics, Ctrl+Alt+Up and Ctrl+Alt+Down keep focus on the player-swap
  selector as you move between lineup rows.

[Full changelog](CHANGELOG.md)

## Help and feedback

The user guide covers the first launch, career setup, keyboard shortcuts,
matches and troubleshooting. [Download the offline HTML guide](https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/latest/download/FM27Access-UserGuide.html)

If a screen or action gives you trouble, tell us what you were trying to do,
which game store and version you use, your mod version and screen reader, and
what the Companion announced. Keep personal information and save files out of
public reports. [Report an issue](https://github.com/leoguimaoficial/Football-Manager-2027-Access/issues)

## Contributing and credits

FM27 Access builds on [Football Manager 2026 Access](https://github.com/DnDeezNuts/Football-Manager-2026-Access),
created by DnDeezNuts. It carries forward the original project's accessibility
work with the author's permission. [Credits and third-party notices](CREDITS.md)

Player feedback, screen-reader testing, documentation and code contributions are
welcome. [Contribution guide](CONTRIBUTING.md) · [Build instructions](BUILDING.md) · [Developer documentation](docs/README.md)

FM27 Access is licensed under the [GNU General Public License v3.0](LICENSE).
It is an unofficial community project independent of Sports Interactive and
SEGA. Football Manager and related trademarks belong to their respective owners.
