use crate::websocket::{send_text_via_websocket, WebSocketState};
use crate::{
    clipboard::{record_copied_image, record_copied_text, Recorded},
    database::Database,
};
use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{AppHandle, Manager};
use tokio::time::{interval, Duration};

use crate::clipboard::manager;

pub struct MonitorState {
    pub is_monitoring: AtomicBool,
}

impl MonitorState {
    pub fn new() -> Self {
        Self {
            is_monitoring: AtomicBool::new(true),
        }
    }
}

pub fn start(app_handle: &AppHandle) {
    let app = app_handle.clone();

    tauri::async_runtime::spawn(async move {
        let mut ticker = interval(Duration::from_millis(500));

        loop {
            // Wait on every iteration, paused or not, so pausing doesn't spin.
            ticker.tick().await;
            let monitor_state = app.state::<MonitorState>();
            if !monitor_state.is_monitoring.load(Ordering::Relaxed) {
                continue;
            }

            let db = app.state::<Database>();
            let socket = app.state::<WebSocketState>();

            let clipboard_text = app.state::<manager::ClipboardManager>().read_text().await;

            match clipboard_text {
                Ok(text) => {
                    if !text.is_empty() {
                        match record_copied_text(text.clone(), &db) {
                            // Only share new text; re-copies are already on the other side.
                            Ok(Recorded::Added) => {
                                let _result = send_text_via_websocket(socket, text).await;
                            }
                            Ok(Recorded::MovedToTop) => {}
                            Err(error) => log::error!("Failed to save copied text: {error}"),
                        }
                    }
                }
                Err(_) => {
                    let clipboard_image =
                        app.state::<manager::ClipboardManager>().read_image().await;

                    match clipboard_image {
                        Ok(image) => {
                            if let Some(image) = image {
                                if let Err(error) = record_copied_image(image, &db) {
                                    log::error!("Failed to save copied image: {error}");
                                }
                            }
                        }
                        Err(err) => {
                            log::error!("Failed to read clipboard as image: {}", err);
                        }
                    }
                }
            }
        }
    });
}
