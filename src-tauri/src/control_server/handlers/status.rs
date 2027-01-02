use mexboard_protocol::methods::app::{AppPaths, AppStatus, EncryptionSummary};
use mexboard_protocol::ResponseError;
use tauri::{AppHandle, Manager};

use super::app_actions::{app_version, APP_VERSION};
use super::errors::from_database;
use crate::clipboard::monitoring::MonitorState;
use crate::commands::{is_signed_in, is_wayland_session};
use crate::database::Database;
use crate::microsoft_store::path_other_apps_can_open;
use crate::sync_encryption::status::SyncEncryptionStatus;
use crate::sync_encryption::SyncEncryptionState;
use crate::websocket::{ConnectionStatus, WebSocketState};

pub async fn status(app: &AppHandle) -> Result<AppStatus, ResponseError> {
    let (_, clip_count) = app
        .state::<Database>()
        .get_all(1, 0)
        .map_err(from_database)?;
    let saving = app.state::<MonitorState>().status();
    let sync_connected = app.state::<WebSocketState>().status() == ConnectionStatus::Connected;
    Ok(AppStatus {
        app_version: app_version(),
        release_channel: release_channel().to_string(),
        os: std::env::consts::OS.to_string(),
        display_server: display_server(),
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
    let data_folder = path_other_apps_can_open(path.app_data_dir().unwrap_or_default());
    let log_folder = path_other_apps_can_open(path.app_log_dir().unwrap_or_default());
    AppPaths {
        settings_file: data_folder
            .join(crate::settings::file_name())
            .display()
            .to_string(),
        data_folder: data_folder.display().to_string(),
        log_folder: log_folder.display().to_string(),
    }
}
