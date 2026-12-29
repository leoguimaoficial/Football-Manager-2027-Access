# FM27 Access

Play Football Manager 2027 with a keyboard and screen reader. **FM27 Access**
is a free, open-source Windows mod for blind and low-vision players. Its
Companion window presents the game's menus, reports and controls as accessible
headings, tables, links and forms.

## Contents

- [Download](#download)
- [Requirements and compatibility](#requirements-and-compatibility)
- [Installation](#installation)
- [Playing with the Companion](#playing-with-the-companion)
- [Release notes](#release-notes)
- [Help and support](#help-and-support)
- [Donations](#donations)
- [Contributing](#contributing)
- [Credits and license](#credits-and-license)

## Download

**Current stable release · FM27 Access 0.10.0**

**[Download the Windows installer](https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/latest/download/FM27Access-Installer.exe)**

The Windows installer downloads the mod and handles installation, updates,
repair and removal. The installer and standalone HTML user guide are available
in 20 languages. [Download the user guide](https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/latest/download/FM27Access-UserGuide.html) · [Browse all 0.10.0 release files](https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/tag/v0.10.0)

### Offline package

Download both files for the same version and keep them in one folder.
[FM27 Access 0.10.0 ZIP](https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/download/v0.10.0/FM27Access-v0.10.0.zip) · [Matching 0.10.0 manifest](https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/download/v0.10.0/FM27Access-Manifest.json)

## Requirements and compatibility

- Windows 10 or 11, 64-bit.
- The full Windows PC edition of Football Manager 2027.
- A screen reader such as NVDA and the Microsoft Edge WebView2 Runtime.

The mod package includes BepInEx and the required .NET runtime.

| Game store | Compatibility with FM27 Access 0.10.0 |
| --- | --- |
| Steam | Primary supported store. This release targets Football Manager 27.2.1, build 27314995. |
| Xbox PC / Microsoft Store | The installer detects the game. A fresh launch check for this release is pending. |
| Epic Games Store | The installer detects the game. A fresh launch check for this release is pending. |

See the verified store and gameplay scenarios in the [testing record](docs/TESTING.md)
and the outstanding cases in [known issues](docs/KNOWN_ISSUES.md).

## Installation

### First-time setup

1. Close Football Manager and the Companion if either is open.
2. Run `FM27Access-Installer.exe` and choose your language and game installation.
   If the installer needs a location, use **Browse** and select the folder
   containing `fm.exe`.
3. Select **FM27 Access 0.10.0** and choose **Install**.
4. When installation finishes, launch Football Manager as usual. The Companion
   opens automatically. Allow a few minutes on the first launch while the mod
   prepares the game integration.

### Update an existing installation

Close the game and Companion. Accept the installer update to **1.0.5** if
prompted. Choose **Check for updates**, select **FM27 Access 0.10.0** and
choose **Update**. Updates preserve
saved careers, bookmarks and settings.

### Install from a ZIP

With the game and Companion closed, open the Windows installer, choose
**Install ZIP** and select the manifest you downloaded alongside the package.
For store-specific paths, repair and removal, see the
[installation guide](INSTALL.md).

## Playing with the Companion

Once the Companion opens, move focus to its window. Use your screen reader's
usual web navigation to move through headings, tables and form controls.
Press **Tab** to reach controls, **Enter** to activate them and **Escape** to
close an open dialog or menu.

### Start with these shortcuts

| Shortcut | Action |
| --- | --- |
| `Alt+M` | Open the searchable navigation menu outside a match. |
| `Alt+\` | Hear the current Continue action and the in-game date and time. |
| `Alt+Enter` | Activate the current Continue action. |
| `Alt+S` | Save your career. |

### Manage a career

- **Career setup and Inbox** — Create your manager, choose a club, read messages
  and respond to decisions as the calendar advances.
- **Squad, recruitment and training** — Compare players, work through transfers
  and contracts, and plan training.
- **Tactics and live matches** — Set the lineup and instructions, follow match
  commentary, pause play and make substitutions.
- **Competition and match reports** — Read fixtures, standings, player
  statistics and post-match analysis.

The project maintainer played through a full career using FM27 Access with a
screen reader. The user guide covers career setup, match controls and the
full shortcut reference. [Download the user guide](https://github.com/leoguimaoficial/Football-Manager-2027-Access/releases/latest/download/FM27Access-UserGuide.html)

## Release notes

Version 0.10.0 speeds up searches, large tables, Squad, Messages and
navigation between screens. Live substitutions now check the player in the
selected position before confirming changes or resuming play. The installer
adds an optional donation button and the user guide covers it in all 20 languages.
[Read the full changelog](CHANGELOG.md)

## Help and support

If the Companion does not appear on first launch, give the game a few minutes.
Check that WebView2 is installed, then try **Repair** in the installer if the
problem persists. [Installation troubleshooting](INSTALL.md)

Use the GitHub forms to report a bug or accessibility problem, suggest an
improvement, or ask for help. Start with what you were trying to do and what
happened. Keep game saves and personal information out of public reports.
[Open an issue on GitHub](https://github.com/leoguimaoficial/Football-Manager-2027-Access/issues/new/choose)

## Donations

FM27 Access will always be free and open source. Donations are entirely
optional and help cover the cost of the AI tools we use to develop the project.
Thank you to everyone who helps keep FM27 Access accessible to more players.

[Donate on Ko-fi](https://ko-fi.com/leoguima)

## Contributing

Accessibility feedback, screen-reader testing, documentation and code
contributions are welcome.

- [Contribution guide](CONTRIBUTING.md) explains how to report problems and
  prepare changes.
- [Build instructions](BUILDING.md) explain the Windows development setup and
  local game dependencies.
- [Developer documentation](docs/README.md) covers the Companion, native
  integration and release verification.

## Credits and license

FM27 Access builds on **Football Manager 2026 Access**, created by
**DnDeezNuts**, and adapts its accessibility work with the original author's
permission. [Original project](https://github.com/DnDeezNuts/Football-Manager-2026-Access) · [Credits and dependency notices](CREDITS.md)

FM27 Access is an unofficial community project independent of Sports Interactive
and SEGA. Football Manager and related trademarks belong to their respective
owners. The project is licensed under the [GNU General Public License v3.0](LICENSE).
