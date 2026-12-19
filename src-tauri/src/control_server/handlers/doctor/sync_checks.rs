use mexboard_protocol::methods::doctor::{Check, CheckStatus};
use tauri::{AppHandle, Manager};

use crate::commands::get_session_token;
use crate::sync_encryption::status::SyncEncryptionStatus;
use crate::sync_encryption::SyncEncryptionState;
use crate::websocket::WebSocketState;

/// Sign-in, connection and encryption. Each later check is skipped when an
/// earlier one explains why it can't run.
pub async fn all(app: &AppHandle) -> Vec<Check> {
    if get_session_token().is_none() {
        let signed_out = Check::new(
            "sync.signedIn",
            "Signed in",
            CheckStatus::Warn,
            "Sync is off until you sign in.",
        )
        .with_fix("Sign in from Settings > Cloud to sync with your other devices.");
        return vec![signed_out];
    }
    let signed_in = Check::new(
        "sync.signedIn",
        "Signed in",
        CheckStatus::Pass,
        "Signed in to Mexboard.",
    );
    if !app.state::<WebSocketState>().is_connected().await {
        let offline = Check::new("sync.connected", "Sync is connected", CheckStatus::Warn, "Not connected right now.")
            .with_fix("Connect from Settings > Cloud, or run `mxb settings set sync.connectAutomatically true`.");
        return vec![signed_in, offline];
    }
    let connected = Check::new(
        "sync.connected",
        "Sync is connected",
        CheckStatus::Pass,
        "Connected.",
    );
    vec![signed_in, connected, encryption(app)]
}

/// Never shows or changes the Encryption key; only says what to do in the app.
fn encryption(app: &AppHandle) -> Check {
    let id = "sync.encryption";
    let title = "Clips are encrypted";
    match SyncEncryptionStatus::of(&app.state::<SyncEncryptionState>()) {
        SyncEncryptionStatus::On { security_code } => Check::new(
            id,
            title,
            CheckStatus::Pass,
            format!("On, with Encryption key {security_code}."),
        ),
        SyncEncryptionStatus::NeedsApproval => Check::new(
            id,
            title,
            CheckStatus::Warn,
            "This device doesn't have the Encryption key yet.",
        )
        .with_fix("Approve this device from one that has the key, in Settings > Cloud."),
        SyncEncryptionStatus::CheckSecurityCode { .. } => Check::new(
            id,
            title,
            CheckStatus::Warn,
            "The Encryption key arrived and waits for you to check it.",
        )
        .with_fix(
            "Compare the Encryption key in Settings > Cloud with another device, then confirm it.",
        ),
        SyncEncryptionStatus::Off => Check::new(
            id,
            title,
            CheckStatus::Warn,
            "You turned encryption off on this device.",
        )
        .with_fix("Turn it back on in Settings > Cloud."),
        SyncEncryptionStatus::TurnedOffElsewhere => Check::new(
            id,
            title,
            CheckStatus::Warn,
            "Encryption was turned off on another device, so nothing is sent from here.",
        )
        .with_fix("Open Settings > Cloud to choose what to do."),
        SyncEncryptionStatus::Unknown => Check::new(
            id,
            title,
            CheckStatus::Skip,
            "Not known until the app reaches the server.",
        ),
    }
}
