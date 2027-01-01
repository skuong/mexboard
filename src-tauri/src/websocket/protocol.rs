use serde::Deserialize;
use serde_json::json;

use crate::sync_encryption::server_api::KeyRequest;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SyncedClip {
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
    Backlog {
        clips: Vec<SyncedClip>,
    },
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
    Relay {
        #[serde(rename = "fromDeviceId")]
        from_device_id: String,
        payload: String,
    },
    SharedDecksChanged,
    DeviceRemoved,
}

pub fn clip_frame(content: &str, encrypted: bool) -> String {
    json!({ "type": "clip", "content": content, "encrypted": encrypted }).to_string()
}

pub fn hello_frame(since: i64) -> String {
    json!({ "type": "hello", "since": since }).to_string()
}

pub fn relay_frame(payload: &str, to_device_ids: Option<&[String]>) -> String {
    let mut frame = json!({ "type": "relay", "payload": payload });
    if let Some(ids) = to_device_ids {
        frame["toDeviceIds"] = json!(ids);
    }
    frame.to_string()
}
