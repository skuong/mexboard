use std::sync::atomic::Ordering;

use mexboard_protocol::methods::doctor::{Check, CheckStatus};
use tauri::{AppHandle, Manager};

use crate::clipboard::monitoring::MonitorState;
use crate::clipboard::ClipboardManager;
use crate::commands::{get_paste_permission, is_wayland_session, PastePermission};
use crate::shortcuts::{self, GlobalShortcutAction, CONFLICT_HINT};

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
    if app
        .state::<MonitorState>()
        .is_monitoring
        .load(Ordering::Relaxed)
    {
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

/// Wayland doesn't let apps own system-wide shortcuts, so there the desktop's
/// own shortcuts run `mexboard show` and `mexboard paste-next` instead.
pub fn shortcuts(app: &AppHandle) -> Vec<Check> {
    GlobalShortcutAction::ALL
        .into_iter()
        .map(|action| {
            let (id, title) = match action {
                GlobalShortcutAction::ToggleWindowVisibility => {
                    ("shortcuts.toggleWindow", "Show or hide shortcut works")
                }
                GlobalShortcutAction::PasteHistoryInOrder => {
                    ("shortcuts.pasteInOrder", "Paste in order shortcut works")
                }
            };
            let accelerator = shortcuts::load_accelerator(app, action);
            if shortcuts::is_registered(app, action) {
                return Check::new(
                    id,
                    title,
                    CheckStatus::Pass,
                    format!("{accelerator} is registered."),
                );
            }
            let status = if is_wayland_session() {
                CheckStatus::Warn
            } else {
                CheckStatus::Fail
            };
            Check::new(
                id,
                title,
                status,
                format!("{accelerator} couldn't be registered."),
            )
            .with_fix(CONFLICT_HINT)
        })
        .collect()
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
