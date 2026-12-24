use mexboard_protocol::methods::doctor::{Check, CheckStatus};
use tauri::{AppHandle, Manager};

use crate::clipboard::monitoring::MonitorState;
use crate::clipboard::ClipboardManager;
use crate::commands::{get_paste_permission, is_wayland_session, PastePermission};
use crate::shortcuts::status::{status, ShortcutOwner};
use crate::shortcuts::{GlobalShortcutAction, CONFLICT_HINT, WAYLAND_HINT};

pub async fn clipboard_access(app: &AppHandle) -> Check {
    let title = "Clipboard can be read";
    match app.state::<ClipboardManager>().read_text().await {
        Ok(_) => Check::new(
            "clipboard.read",
            title,
            CheckStatus::Pass,
            "Mexboard can see what you copy.",
        ),
        Err(error) => {
            Check::new("clipboard.read", title, CheckStatus::Fail, error).with_fix(clipboard_fix())
        }
    }
}

fn clipboard_fix() -> &'static str {
    if is_wayland_session() {
        "Your desktop must allow clipboard managers. On COSMIC, set COSMIC_DATA_CONTROL_ENABLED=1 and log in again."
    } else {
        "Restart Mexboard. If it still fails, run `mxb logs` and report what it shows."
    }
}

pub fn saving_new_copies(app: &AppHandle) -> Check {
    let title = "New copies are saved";
    if app.state::<MonitorState>().is_saving() {
        Check::new(
            "clipboard.monitoring",
            title,
            CheckStatus::Pass,
            "The history is recording.",
        )
    } else {
        Check::new(
            "clipboard.monitoring",
            title,
            CheckStatus::Warn,
            "The history is paused.",
        )
        .with_fix("Run `mxb settings set clipboard.monitoring true`.")
    }
}

/// A shortcut Mexboard registers works once the system takes it. One the
/// desktop runs (Wayland) shows that it works only when it's pressed.
pub fn shortcuts(app: &AppHandle) -> Vec<Check> {
    GlobalShortcutAction::ALL
        .into_iter()
        .map(|action| shortcut_check(app, action))
        .collect()
}

fn shortcut_check(app: &AppHandle, action: GlobalShortcutAction) -> Check {
    let (id, title) = match action {
        GlobalShortcutAction::ToggleWindowVisibility => {
            ("shortcuts.toggleWindow", "Show or hide shortcut works")
        }
        GlobalShortcutAction::PasteHistoryInOrder => {
            ("shortcuts.pasteInOrder", "Paste in order shortcut works")
        }
    };
    let shortcut = status(app, action);
    if let Some(failure) = shortcut.last_press_failure {
        return Check::new(
            id,
            title,
            CheckStatus::Fail,
            format!("The last press reached Mexboard, but nothing was pasted. {failure}."),
        )
        .with_fix(
            "Press the shortcut again and let go of its keys. If it still pastes nothing, run `mxb logs` and report what it shows.",
        );
    }
    match (shortcut.owner, shortcut.last_used_on) {
        (ShortcutOwner::Desktop, Some(day)) => Check::new(
            id,
            title,
            CheckStatus::Pass,
            format!("Your desktop's shortcut last reached Mexboard on {day}."),
        ),
        (ShortcutOwner::Desktop, None) => Check::new(
            id,
            title,
            CheckStatus::Warn,
            "No shortcut from your desktop has reached Mexboard yet.",
        )
        .with_fix(WAYLAND_HINT),
        (ShortcutOwner::Mexboard, _) => {
            let keys = shortcut.keys.unwrap_or_default();
            if shortcut.is_registered {
                Check::new(
                    id,
                    title,
                    CheckStatus::Pass,
                    format!("{keys} is registered."),
                )
            } else {
                Check::new(
                    id,
                    title,
                    CheckStatus::Fail,
                    format!("{keys} couldn't be registered."),
                )
                .with_fix(CONFLICT_HINT)
            }
        }
    }
}

pub fn paste_permission() -> Check {
    let title = "Mexboard may paste into other apps";
    match get_paste_permission() {
        PastePermission::NotNeeded => Check::new(
            "paste.permission",
            title,
            CheckStatus::Pass,
            "This system asks for no permission.",
        ),
        PastePermission::Granted => Check::new(
            "paste.permission",
            title,
            CheckStatus::Pass,
            "Accessibility is allowed.",
        ),
        PastePermission::Missing => Check::new(
            "paste.permission",
            title,
            CheckStatus::Fail,
            "Accessibility isn't allowed.",
        )
        .with_fix("Allow Mexboard under System Settings > Privacy & Security > Accessibility."),
    }
}
