<div align="center">

<img src="icons/icon.svg" width="96" alt="Meeting Tracker logo" />

# Meeting Tracker

**Keep track of who has given their update in your daily stand-up.**

![Version](https://img.shields.io/badge/version-1.1-16a34a)
![Manifest V3](https://img.shields.io/badge/manifest-v3-16a34a)
![Chrome](https://img.shields.io/badge/browser-Chrome-16a34a?logo=googlechrome&logoColor=white)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-16a34a)](LICENSE)

</div>

---

Meeting Tracker is a lightweight Chrome extension that adds a checkbox next to every participant in your video call. Tick people off as they finish their update, and always know who is still left to speak.

It works on **Google Meet** out of the box, in any interface language, and on any self-hosted **LaSuite Meet** instance you add.

| Google Meet | LaSuite Meet |
| :---: | :---: |
| <img src="docs/demo-google-meet.png" width="400" alt="Meeting Tracker on Google Meet: participant list with checkboxes and struck-through names" /> | <img src="docs/demo-lasuite.png" width="400" alt="Meeting Tracker on LaSuite Meet: participant list with checkboxes and struck-through names" /> |

## Why Meeting Tracker?

**The problem:** In a daily stand-up with many people, it's easy to lose track of who has already given their update. People get skipped, someone is asked twice, and the host keeps scanning the participant list or a separate note.

**The solution:** Meeting Tracker puts a checkbox next to each person in the meeting's own participant list. Tick them off as they finish, their name gets crossed out, and you can see at a glance who's still left. There's no extra tool or spreadsheet, and it resets with one click.

## Contents

- [Why Meeting Tracker?](#why-meeting-tracker)
- [Features](#features)
- [Installation](#installation)
- [Usage](#usage)
- [Permissions & privacy](#permissions--privacy)
- [Project structure](#project-structure)
- [Support](#support)
- [Credits](#credits)
- [License](#license)

## Features

- **Per-participant checkboxes** in the meeting's participant panel
- **Strike-through names** for everyone who has already spoken
- **Click anywhere on a row** to toggle a participant
- **Clear All Checked** to reset the list for the next meeting
- **Survives page reloads** for the duration of the browser tab
- **Multi-platform:** Google Meet built in, LaSuite Meet via custom endpoints

## Installation

1. Clone or download this repository.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode** (top-right corner).
4. Click **Load unpacked** and select the project folder.

See the [Chrome documentation](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked) for more details.

> [!TIP]
> After pulling new changes, click the reload icon on the extension's card in `chrome://extensions`, then refresh any open meeting tabs.

## Usage

### Google Meet

1. Join a meeting on [meet.google.com](https://meet.google.com/).
2. Open the **People** panel.
3. Tick each participant as they finish their update.

### LaSuite Meet

1. Click the Meeting Tracker icon in the Chrome toolbar.
2. Under **Custom LaSuite Meet endpoints**, enter your instance URL (e.g. `https://meet.example.org/`) and click **Add**.
3. Grant the site permission when Chrome asks.
4. Join a meeting on that instance and open the participants panel. Tabs that are already open are activated immediately.

To stop tracking an instance, click **Remove** next to it in the popup. This also revokes the site permission.

## Permissions & privacy

Meeting Tracker runs entirely in your browser. It has no backend, uses no analytics, and does not share data with third parties.

| Permission | Why it is needed |
| --- | --- |
| `storage` | Saves your list of custom LaSuite Meet endpoints (synced via your Chrome profile) |
| `scripting` | Activates the tracker on the LaSuite Meet sites you add |
| `tabs` | Activates the tracker in meeting tabs that are already open |
| Optional host access | Requested only for the specific LaSuite Meet sites you add |

Checked participants are stored in the tab's session storage and are cleared when the tab is closed.

## Project structure

```
meeting-tracker/
├── manifest.json            # Extension manifest (Manifest V3)
├── popup.html               # Toolbar popup UI
├── scripts/
│   ├── background.js        # Restores custom endpoints on startup and reload
│   ├── content.js           # Adds checkboxes to the participant list
│   └── popup.js             # Adds and removes custom LaSuite Meet endpoints
├── icons/                   # Extension icons (SVG sources and PNG exports)
└── docs/                    # README screenshots
```

## Support

Found a bug or have a feature request? Please [open an issue](https://github.com/agusmakmun/meeting-tracker/issues).

## Credits

Originally created by **Fahmi Jabbar**, and rewritten by **Agus Makmun**.

## License

Released under the [Apache License 2.0](LICENSE). See [NOTICE](NOTICE) for attribution.
