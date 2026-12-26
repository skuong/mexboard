//! The JSON sync protocol (see the server's sync-protocol.ts).

use serde::Deserialize;
use serde_json::json;

use crate::sync_encryption::server_api::KeyRequest;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SyncedClip {
    /// The clip's text, or a sealed clip when `encrypted` is true.
    pub content: String,
    #[serde(default)]
    pub encrypted: bool,
    pub created_at: i64,
}

#[derive(Deserialize)]
#[serde(tag = "type", rename_all = "kebab-case")]
pub enum ServerMessage {
    Clip {
        clip: SyncedClip,
    },
    /// Clips that arrived while this device was away, oldest first.
    Backlog {
        clips: Vec<SyncedClip>,
    },
    /// The account's sync key id, or null when encryption is off.
    Encryption {
        #[serde(rename = "keyId")]
        key_id: Option<String>,
    },
    ClipRejected {
        reason: String,
    },
    KeyRequest {
        request: KeyRequest,
    },
    KeyRequestClosed {
        id: String,
    },
    /// A sealed message another device sent while this one was connected.
    Relay {
        #[serde(rename = "fromDeviceId")]
        from_device_id: String,
        payload: String,
    },
    /// Something changed in the decks this account shares or was given.
    SharedDecksChanged,
    /// Another device took this computer off the account. The connection
    /// closes next.
    DeviceRemoved,
}

pub fn clip_frame(content: &str, encrypted: bool) -> String {
    json!({ "type": "clip", "content": content, "encrypted": encrypted }).to_string()
}

/// Asks for the clips sent since this time, in milliseconds since the epoch.
pub fn hello_frame(since: i64) -> String {
    json!({ "type": "hello", "since": since }).to_string()
}

/// A sealed relay message for the chosen devices, or all of them when `None`.
pub fn relay_frame(payload: &str, to_device_ids: Option<&[String]>) -> String {
    let mut frame = json!({ "type": "relay", "payload": payload });
    if let Some(ids) = to_device_ids {
        frame["toDeviceIds"] = json!(ids);
    }
    frame.to_string()
}
