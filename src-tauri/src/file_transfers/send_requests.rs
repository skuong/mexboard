//! Files that another program, such as a file manager's menu, asked Mexboard
//! to send. They wait here until the window opens the Send dialog for them,
//! so a request that starts Mexboard isn't lost while the window loads.
//! Nothing is sent until the user picks devices in that dialog.

use std::sync::{Mutex, MutexGuard, PoisonError};

use tauri::{AppHandle, Emitter, Manager, Runtime};

/// Tells the window that files are waiting (use-send-requests.ts).
const SEND_REQUESTED_EVENT: &str = "file-transfers::send-requested";

#[derive(Default)]
pub struct SendRequests {
    waiting_paths: Mutex<Vec<String>>,
}

impl SendRequests {
    fn waiting_paths(&self) -> MutexGuard<'_, Vec<String>> {
        self.waiting_paths
            .lock()
            .unwrap_or_else(PoisonError::into_inner)
    }

    fn add(&self, paths: Vec<String>) {
        let mut waiting = self.waiting_paths();
        for path in paths {
            if !waiting.contains(&path) {
                waiting.push(path);
            }
        }
    }

    /// The waiting files, which are then no longer waiting.
    pub fn take(&self) -> Vec<String> {
        std::mem::take(&mut *self.waiting_paths())
    }
}

/// Queues the files, shows the window and asks it to open the Send dialog.
pub fn request_send<R: Runtime>(app: &AppHandle<R>, paths: Vec<String>) {
    if paths.is_empty() {
        return;
    }
    app.state::<SendRequests>().add(paths);
    if let Some(window) = app.get_webview_window("main") {
        // Opening the window ends any "paste in order" run, as the shortcut does.
        app.state::<crate::paste_sequence::PasteSequence>().reset();
        let _ = window.show();
        let _ = window.set_focus();
    }
    let _ = app.emit(SEND_REQUESTED_EVENT, ());
}

#[cfg(test)]
mod tests {
    use super::SendRequests;

    #[test]
    fn takes_each_waiting_file_once() {
        let requests = SendRequests::default();
        requests.add(vec!["/a".into(), "/b".into()]);
        requests.add(vec!["/b".into(), "/c".into()]);
        assert_eq!(requests.take(), vec!["/a", "/b", "/c"]);
        assert!(requests.take().is_empty());
    }
}
