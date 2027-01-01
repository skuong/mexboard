use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::time::{Duration, Instant};
use tauri::{Manager, WindowEvent};

static HIDDEN_ON_BLUR_AT: Mutex<Option<Instant>> = Mutex::new(None);

const SHORTCUT_BLUR_WINDOW: Duration = Duration::from_millis(300);

static DIALOG_IS_OPEN: AtomicBool = AtomicBool::new(false);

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

pub fn was_just_hidden_on_blur() -> bool {
    HIDDEN_ON_BLUR_AT
        .lock()
        .unwrap_or_else(|e| e.into_inner())
        .is_some_and(|at| at.elapsed() < SHORTCUT_BLUR_WINDOW)
}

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
