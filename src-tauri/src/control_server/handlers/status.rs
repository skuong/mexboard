//! What `mxb status` shows: versions, sync, encryption, history and folders.

use mexboard_protocol::methods::app::{AppPaths, AppStatus, EncryptionSummary};
use mexboard_protocol::ResponseError;
use tauri::{AppHandle, Manager};

use super::app_actions::{app_version, APP_VERSION};
use super::errors::from_database;
use crate::clipboard::monitoring::MonitorState;
use crate::commands::{is_signed_in, is_wayland_session};
use crate::database::Database;
use crate::sync_encryption::status::SyncEncryptionStatus;
use crate::sync_encryption::SyncEncryptionState;
use crate::websocket::WebSocketState;

pub async fn status(app: &AppHandle) -> Result<AppStatus, ResponseError> {
    let (_, clip_count) = app
        .state::<Database>()
        .get_all(1, 0)
        .map_err(from_database)?;
    let saving = app.state::<MonitorState>().status();
    let sync_connected = app.state::<WebSocketState>().is_connected().await;
    Ok(AppStatus {
        app_version: app_version(),
        release_channel: release_channel().to_string(),
        os: std::env::consts::OS.to_string(),
        display_server: display_server(),
        // `mxb doctor` says when the keyring itself fails.
        signed_in: is_signed_in().await.unwrap_or(false),
        sync_connected,
        encryption: encryption_summary(app),
        clip_count,
        monitoring: saving.is_saving(),
        saving: Some(saving),
        agents_allowed: crate::agent_access::is_allowed(app),
        paths: paths(app),
    })
}

/// Beta builds carry a pre-release version such as `1.38.0-beta.1`.
fn release_channel() -> &'static str {
    if APP_VERSION.contains('-') {
        "beta"
    } else {
        "stable"
    }
}

fn display_server() -> Option<String> {
    if !cfg!(target_os = "linux") {
        return None;
    }
    Some(
        if is_wayland_session() {
            "wayland"
        } else {
            "x11"
        }
        .to_string(),
    )
}

/// The state and the key's check code that every device shows, never the key.
fn encryption_summary(app: &AppHandle) -> EncryptionSummary {
    let status = SyncEncryptionStatus::of(&app.state::<SyncEncryptionState>());
    let state = serde_json::to_value(&status)
        .ok()
        .and_then(|value| value.get("state")?.as_str().map(String::from))
        .unwrap_or_else(|| "unknown".to_string());
    let key_fingerprint = match status {
        SyncEncryptionStatus::On { security_code } => Some(security_code),
        _ => None,
    };
    EncryptionSummary {
        state,
        key_fingerprint,
    }
}

fn paths(app: &AppHandle) -> AppPaths {
    let path = app.path();
    let data_folder = path.app_data_dir().unwrap_or_default();
    AppPaths {
        settings_file: data_folder
            .join(crate::settings::file_name())
            .display()
            .to_string(),
        data_folder: data_folder.display().to_string(),
        log_folder: path.app_log_dir().unwrap_or_default().display().to_string(),
    }
}
