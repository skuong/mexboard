use mexboard_protocol::methods::doctor::{Check, CheckStatus};
use tauri::{AppHandle, Manager};

use crate::commands::is_signed_in;
use crate::keyring::KeyringError;
use crate::sync_encryption::status::SyncEncryptionStatus;
use crate::sync_encryption::SyncEncryptionState;
use crate::websocket::{ConnectionStatus, WebSocketState};

pub async fn all(app: &AppHandle) -> Vec<Check> {
    match is_signed_in().await {
        Ok(true) => {}
        Ok(false) => return vec![signed_out()],
        Err(error) => return vec![keyring_unreadable(&error)],
    }
    let signed_in = Check::new(
        "sync.signedIn",
        "Signed in",
        CheckStatus::Pass,
        "Signed in to Mexboard.",
    );
    match app.state::<WebSocketState>().status() {
        ConnectionStatus::Connected => vec![signed_in, connected(), encryption(app)],
        ConnectionStatus::Connecting | ConnectionStatus::Reconnecting => {
            vec![signed_in, reconnecting()]
        }
        ConnectionStatus::Off | ConnectionStatus::SignInEnded => vec![signed_in, turned_off()],
    }
}

fn connected() -> Check {
    sync_connection_check(CheckStatus::Pass, "Connected.")
}

fn reconnecting() -> Check {
    sync_connection_check(
        CheckStatus::Warn,
        "No connection right now. Trying again by itself.",
    )
    .with_fix("Check this computer's internet connection, and a VPN if you use one.")
}

fn turned_off() -> Check {
    sync_connection_check(CheckStatus::Warn, "Sync is off.")
        .with_fix("Turn on Sync clips in Settings > Cloud, or run `mxb settings set sync.connectAutomatically true`.")
}

fn sync_connection_check(status: CheckStatus, summary: &str) -> Check {
    Check::new("sync.connected", "Sync is connected", status, summary)
}

fn signed_out() -> Check {
    Check::new(
        "sync.signedIn",
        "Signed in",
        CheckStatus::Warn,
        "Sync is off until you sign in.",
    )
    .with_fix("Sign in from Settings > Cloud to sync with your other devices.")
}

fn keyring_unreadable(error: &KeyringError) -> Check {
    Check::new(
        "sync.signedIn",
        "Signed in",
        CheckStatus::Fail,
        format!("Mexboard couldn't read your sign-in: {error}."),
    )
    .with_fix("Check that your system keyring is unlocked, then try again.")
}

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
