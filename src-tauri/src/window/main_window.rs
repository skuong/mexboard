use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::time::{Duration, Instant};
use tauri::{Manager, WindowEvent};

/// When the main window last hid because it lost focus.
static HIDDEN_ON_BLUR_AT: Mutex<Option<Instant>> = Mutex::new(None);

/// On X11, pressing a global shortcut grabs the keyboard, which takes focus
/// from the window and hides it just before the shortcut arrives.
const SHORTCUT_BLUR_WINDOW: Duration = Duration::from_millis(300);

/// Set while one of the main window's own dialogs, such as a folder picker,
/// is up. The dialog takes focus, and the window must stay behind it.
static DIALOG_IS_OPEN: AtomicBool = AtomicBool::new(false);

/// Hides the main window instead of closing it, and whenever it loses focus.
pub fn setup(app: &tauri::App) {
    let Some(window) = app.get_webview_window("main") else {
        return;
    };
    let handle = window.clone();
    window.on_window_event(move |event| match event {
        WindowEvent::CloseRequested { api, .. } => {
            api.prevent_close();
            let _ = handle.hide();
        }
        WindowEvent::Focused(false) => {
            if DIALOG_IS_OPEN.load(Ordering::Relaxed) {
                return;
            }
            if handle.is_visible().unwrap_or(false) {
                *HIDDEN_ON_BLUR_AT.lock().unwrap_or_else(|e| e.into_inner()) = Some(Instant::now());
            }
            let _ = handle.hide();
        }
        _ => {}
    });
}

/// Whether the window was showing until a moment ago, when it lost focus,
/// e.g. to the keyboard grab of the shortcut that is being handled.
pub fn was_just_hidden_on_blur() -> bool {
    HIDDEN_ON_BLUR_AT
        .lock()
        .unwrap_or_else(|e| e.into_inner())
        .is_some_and(|at| at.elapsed() < SHORTCUT_BLUR_WINDOW)
}

/// Keeps the main window showing while its own dialog has focus. The window
/// hides on blur again once this is dropped.
pub struct KeepShowingForDialog;

impl KeepShowingForDialog {
    pub fn start() -> Self {
        DIALOG_IS_OPEN.store(true, Ordering::Relaxed);
        Self
    }
}

impl Drop for KeepShowingForDialog {
    fn drop(&mut self) {
        DIALOG_IS_OPEN.store(false, Ordering::Relaxed);
    }
}
