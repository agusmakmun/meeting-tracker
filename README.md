<img src="icons/icon.svg" width="80" alt="Meeting Tracker icon" />

# Meeting Tracker

A Chrome extension for daily stand-ups: tick off each co-worker in the meeting's participant list once they've given their update, so you always know who's left.

Works on **Google Meet** out of the box, and on any **LaSuite Meet** instance you add.

| Google Meet | LaSuite Meet |
| :---: | :---: |
| <img src="docs/demo-google-meet.png" width="400" alt="Meeting Tracker on Google Meet: participant list with checkboxes and struck-through names" /> | <img src="docs/demo-lasuite.png" width="400" alt="Meeting Tracker on LaSuite Meet: participant list with checkboxes and struck-through names" /> |

## Features

- A checkbox next to every participant in the participant panel
- Checked participants get their name struck through
- Click anywhere on a participant row to toggle them
- **Clear All Checked** button to reset for the next meeting
- Checks survive a page reload (kept for the browser tab's session)

## Installation

1. Clone or download this repository.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select this folder.

More details: [Chrome docs – Load an unpacked extension](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked).

After pulling updates, click the reload icon on the extension's card in `chrome://extensions`.

## Usage

### Google Meet

1. Join a meeting at `https://meet.google.com/`.
2. Open the participant panel (**Show everyone**).
3. Tick each person as they finish their update.

### LaSuite Meet

1. Click the extension icon in the toolbar.
2. Under **Custom LaSuite Meet endpoints**, enter your instance URL (e.g. `https://meet.example.org/`) and click **Add**.
3. Allow the site permission Chrome asks for.
4. Open a meeting on that instance and open the participants panel. Tabs that are already open are picked up right away.

To stop tracking an instance, click **Remove** next to it in the popup. This also revokes the site permission.

## Project structure

```
manifest.json          Extension manifest (MV3)
popup.html             Toolbar popup UI
scripts/popup.js       Add/remove custom LaSuite Meet endpoints
scripts/background.js  Restores custom endpoints after browser start or extension reload
scripts/content.js     Adds checkboxes to the participant list
icons/                 icon.svg (large), icon-small.svg (16–48px), PNG exports
```

## Questions & issues

Found a bug or have a question? Please [open an issue](https://github.com/agusmakmun/meeting-tracker/issues).
