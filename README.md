# Mexboard

<p align="center">
  <img width="395" alt="Mexboard UI in dark mode" src="https://github.com/user-attachments/assets/f6b9f0f2-8c25-4e06-a3a5-2cd4f13e131f" />
  <img width="395" alt="Mexboard UI in light mode" src="https://github.com/user-attachments/assets/900b5163-8d3a-4b50-b400-fae882ee2f8c" />
  <img width="376" alt="Gifs from KLIPY in Mexboard UI" src="https://github.com/user-attachments/assets/ccb6aaea-b20d-4cc1-85cb-c6e4f89b898e" />
</p>


**Mexboard** is a Clipboard Manager app built with **[Tauri](https://v2.tauri.app/)** for creators and developers. It works on **Linux** and **Windows**.

## Motivation
Many clipboard managers I used on Linux don't have features that I need i.e **keyboard shortcuts**, emojis and symbols selection, **sync clipboard across device**, and they don't have **nice UI**.

Mexboard is fast, have most features that I need, and have nice UI.

## Quick Start
Download the latest version from [Releases](https://github.com/skuong/mexboard/releases) and install.

## 📖 Usage
### Linux
Run `mexboard show` or `mexboard show --tab=clipboards` to show clipboard list.

You can add the command to your system keymap.

Example:

- Super + v: `mexboard show --from-shortcut`. Then you can open Mexboard window using Super + v.

`--from-shortcut` tells Mexboard that a shortcut ran the command, so Settings > Shortcuts can show that the shortcut works. On Wayland, Mexboard also uses the desktop's activation token so its window gets focus.

Details for **Pop OS 24.04**:
Navigate to `Settings` > `Input devices` > `Keyboard` > `Keyboard shortcuts` > `Custom`, then click `Add shortcut`:

- Shortcut name: `Mexboard` (or whatever you like)
- Command: `mexboard show --from-shortcut`
- Shortcut: `Super + v` (make sure there's no conflict)

### Windows
Run `mexboard show` or `mexboard show --tab=clipboards` in a new Terminal or PowerShell window to show clipboard list.

You can add the command to your system keymap. You can use [PowerToys](https://learn.microsoft.com/en-us/windows/powertoys/).

Example:

- Win + Alt + V: C:\Users\sokhuong\AppData\Local\Mexboard\mexboard.exe show

or 

- Win + Alt + V: C:\Users\sokhuong\AppData\Local\Mexboard\mexboard.exe show --tab=clipboards

Details for **PowerToys**:
- Action: `Run Program`
- App: `C:\Users\[YOUR_USERNAME]\AppData\Local\Mexboard\mexboard.exe`
- Args: `show --tab=clipboards`
- Start in: `C:\Users\sokhuong\AppData\Local\Mexboard`
- Elevation: `Normal`
- If running: `Start another` (Mexboard will handle single instance so don't need to worry whether multiple app will be opened)
- Visibility: `Normal`

### Paste history in order
Press `Ctrl + Alt + V` (`Control + Option + V` on macOS) to paste your newest clipboard item into the app you're in. Each further press pastes the next older item. It starts again from the newest when you copy something new, open Mexboard, or wait 10 seconds. Secret items are skipped. You can change the shortcut in Preferences > Keyboard.

To paste several items at once, press `X` on each one in the Mexboard window, then `Enter`. They paste in the order you picked them. To fill in a form with them instead, choose `Paste one by one` beside the Paste button, and each press of the shortcut pastes your next pick.

- **macOS:** Mexboard needs Accessibility permission (System Settings > Privacy & Security > Accessibility) to paste. Preferences shows a button to open that page when it's missing.
- **Linux on Wayland (COSMIC, GNOME, KDE...):** apps can't register shortcuts that work everywhere, so add a custom shortcut in your desktop's keyboard settings with the command `mexboard paste-next --from-shortcut`, the same way as `mexboard show` above.
- **Windows and Linux on X11:** if you keep holding the shortcut's keys, Mexboard pastes when you let go of them.

## 🤝 Contributing
### Clone the repo
```bash
git clone https://github.com/skuong/mexboard.git
cd mexboard
```

### Development

**Requirements:**

- [Pnpm](https://pnpm.io/) package manager
- [Tauri](https://tauri.app/) toolchain
- System dependencies for Tauri (see [Tauri documentation](https://tauri.app/v1/guides/getting-started/prerequisites))

#### Set up environment variables
```bash
cp .env.example .env
```

VITE_BETTER_AUTH_BASE_URL=http://localhost:8787
and
VITE_WEBSOCKET_BASE_URL=ws://localhost:8787
are for cloud sync.

Don't worry about it for getting the app to work.

#### Install dependencies

```bash
pnpm i
```

#### Run in development mode
```bash
pnpm tauri dev
```

#### Run the test suite

```bash
cd src-tauri
cargo test
```

#### Update the open source licenses
After you add or update a dependency, update the notices shown in Settings > About, and commit `license-notices.json`.

```bash
pnpm write-license-notices
```

#### Build for production
```bash
pnpm tauri build
```

#### Submit a pull request

If you'd like to contribute, please fork the repository and open a pull request to the `beta` branch.
