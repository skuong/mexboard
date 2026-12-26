use tauri::{command, AppHandle};

use super::send_relay;

/// Sends a message straight to the user's other connected devices, or to the
/// chosen ones. `body` is JSON.
#[command]
#[specta::specta]
pub async fn send_relay_message(
    app: AppHandle,
    body: String,
    to_device_ids: Option<Vec<String>>,
) -> Result<(), String> {
    let body = serde_json::from_str(&body).map_err(|_| "The message isn't JSON".to_string())?;
    send_relay(&app, body, to_device_ids.as_deref()).await
}
