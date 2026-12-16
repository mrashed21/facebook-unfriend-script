# Facebook Bulk Unfriend Script


A lightweight JavaScript console script (`facebook-unfriend.js`) to automate unfriending multiple friends on Facebook directly from your browser's Developer Console.

## Features

- **Configurable limit**: Unfriend up to a specific number of accounts per run (defaults to `1000`).
- **Smart button detection**: Targets friend list 3-dot ("More") menu buttons while ignoring navigation, banner, and dialog controls.
- **Auto-scrolling**: Automatically detects the scrollable friend list container (or falls back to window scrolling) and retries up to 3 times to load more friends.
- **Safe confirmation handling**: Skips menus that don't have an **Unfriend** option and automatically halts if the confirmation dialog isn't found to prevent misclicks.
- **Stop anytime**: Gracefully pause/stop the script mid-run with a single console command.
- **Built-in delays**: Uses short delays between clicks and scrolls to let Facebook's UI update properly.

## Prerequisites

- A desktop web browser (Chrome, Edge, Firefox, Brave, etc.).
- Facebook interface language set to **English** (the script matches English labels such as `Unfriend`, `Confirm`, and `More`).

## How to Use

1. Open Facebook in your desktop browser and go to your **All Friends** list:
   `https://www.facebook.com/friends/list`
2. Open the browser **Developer Tools** console:
   - **Windows / Linux**: `Ctrl + Shift + J` (Chrome/Edge) or `Ctrl + Shift + K` (Firefox)
   - **macOS**: `Cmd + Option + J` (Chrome/Edge) or `Cmd + Option + K` (Firefox)
3. Copy the contents of `facebook-unfriend.js` and paste it into the console.
   - *Note*: If your browser blocks pasting into the console, type `allow pasting` and press `Enter` first.
4. *(Optional)* Change the last line before pressing `Enter` to set a smaller batch limit (recommended):
   ```js
   bulkUnfriend(50);
   ```
5. Press `Enter` to start. Progress will be logged in the console.

## Stopping the Script

To stop the script safely while it is running, enter the following in the console:

```js
window.stopUnfriend = true;
```

It will finish the current action and stop cleanly, logging the total number of unfriended accounts.

## How It Works

1. Scans the page for visible 3-dot menu buttons (`aria-haspopup="menu"` or `aria-label` containing `"more"`), excluding already-processed buttons and header/dialog elements.
2. Scrolls each button into view and clicks it to open the action menu.
3. Finds and clicks the visible menu item containing `unfriend`. If none exists, closes the menu with `Escape` and moves on.
4. Finds and clicks the `Confirm` (or `Unfriend`) button inside the confirmation dialog. If not found, stops execution to avoid unintended clicks.
5. Waits `2.5s` between unfriends and scrolls down when no unprocessed buttons remain on screen (up to 3 scroll attempts).

## Limitations & Troubleshooting

- **English UI required**: If your Facebook language is not English, the script will not recognize the `Unfriend` / `Confirm` buttons.
- **DOM changes**: Facebook frequently updates its HTML structure and obfuscated CSS classes (e.g., `x1ey2m1c`, `x1ebt8du`). If the script finds `0` candidate buttons, the selectors in `getCandidateButtons()` may need updating.
- **Rate limits**: Unfriending too many accounts in one session can trigger temporary action blocks from Facebook. Run in smaller batches (e.g., `50`–`100` at a time) and wait between runs.

## Disclaimer

This script is provided for educational and personal convenience purposes only. Automated interactions may violate Facebook's Terms of Service and could result in temporary restrictions on your account. Use responsibly and at your own risk.
