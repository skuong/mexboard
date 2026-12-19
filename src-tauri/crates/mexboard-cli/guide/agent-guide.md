# Mexboard agent guide

Mexboard is a clipboard manager for Linux, macOS and Windows that keeps everything you copy in a searchable history, syncs it between your devices with end-to-end encryption, and adds emoji, icons, GIFs and a drawing board with slides. `mxb` is its command line, and `mxb mcp` is an MCP server that lets AI agents use the same features. Both talk to the running Mexboard app, which stays the only thing that reads or changes your clips and settings.

## Before you start

- Agents can use Mexboard only after the person turns on "Let agents use Mexboard" in Mexboard's Settings, under Agents. Until then every tool answers `AGENTS_TURNED_OFF`. Ask the person to turn it on. You can't turn it on yourself.
- Call `get_status` first. It tells you the app version, whether sync is connected, the encryption state and how many clips there are.
- Every error starts with a code such as `CLIP_NOT_FOUND`, then what happened, what to do, and a link to the docs.

## What you can and can't do

- You can list, read, add, copy, pin and delete clips, read and change settings, and run health checks.
- You never see secret clips. They show up in lists, but reading one answers `SECRET_HIDDEN`.
- You can't clear the history, paste into another app, change encryption, sign in or out, or approve devices. Ask the person to do those in Mexboard.
- Deleting a clip can't be undone. Check with the person before you call `delete_clip`.
- Long text comes in pieces of up to 32 KB. Pass `nextOffset` back as `offset` to read the next piece.
- Mexboard lists each step you take, without clip content, in Settings, so the person can see what you did.

## Clips

A clip is named by its id, such as `42`, or by its place in the history, such as `@1` for the newest clip and `@2` for the one before it. Ids stay the same, places move when something new is copied, so use ids once you have them.

## Settings

| Setting | What it does |
| --- | --- |
| `clipboard.perPage` | Clips loaded at a time in the history |
| `clipboard.monitoring` | Whether new copies are saved. Goes back to on when Mexboard restarts |
| `tabs.shown` | Tabs in the tab bar, in order, such as `clipboard,emoji,draw` |
| `shortcuts.toggleWindow` | Shortcut that shows or hides Mexboard, such as `Meta+V` |
| `shortcuts.pasteInOrder` | Shortcut that pastes the next older clip |
| `sync.connectAutomatically` | Connect to sync whenever the person is signed in |
| `files.autoDownloadSmall` | Download files under 25 MB from the person's devices on their own |

`list_settings` gives each one's current value and allowed values.

## Worked tasks

### Check that Mexboard is working

1. Call `get_status`.
2. If something looks wrong, call `run_doctor` and read each check that isn't `pass`. Each one has a fix.

### Find a clip and copy it back

1. Call `list_clips` with `search` set to a few words from it.
2. Call `get_clip` with the clip's id to read it, if you need to.
3. Call `copy_clip` with the id. It's now on the clipboard, ready for the person to paste.

### Change a setting

1. Call `get_setting` to see the current value and the allowed values.
2. Call `set_setting` with the new value as text, such as `50` or `false`.
3. A shortcut that another app uses answers `SHORTCUT_UNAVAILABLE`. Suggest another one.

### Shortcuts or pasting don't work

1. Call `run_doctor` and look at the `shortcuts.*`, `paste.permission` and `clipboard.read` checks.
2. On Linux with Wayland, apps can't own shortcuts that work everywhere. Ask the person to add custom shortcuts in their desktop's keyboard settings that run `mexboard show` and `mexboard paste-next`.
3. On COSMIC, if `clipboard.read` fails, the person sets `COSMIC_DATA_CONTROL_ENABLED=1` and logs in again.
4. On macOS, pasting into other apps needs Accessibility permission, under System Settings > Privacy & Security > Accessibility.

## Without MCP

Agents that only run shell commands can use `mxb` with `--json`. Every command prints one JSON object whose first field, `schema`, names its shape. Exit codes: 0 done, 1 something failed, 2 wrong usage, 3 not found, 4 the app can't be reached, 5 a yes or a terminal is needed, 6 a conflict such as a taken shortcut. The plain CLI acts for the person, so ask before you change or delete anything with it.

Docs: https://mexboard.com/docs
