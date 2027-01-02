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
    #[serde(default)]
    pub from_device_id: String,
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
    DeviceRemoved {
        reason: Option<String>,
    },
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

#[cfg(test)]
mod tests {
    use super::{relay_frame, ServerMessage};
    use serde_json::{json, Value};

    #[test]
    fn a_relay_frame_names_its_devices_or_goes_to_all_of_them() {
        let to_all: Value = serde_json::from_str(&relay_frame("sealed", None)).unwrap();
        assert_eq!(to_all, json!({ "type": "relay", "payload": "sealed" }));

        let phone = ["phone".to_string()];
        let to_phone: Value = serde_json::from_str(&relay_frame("sealed", Some(&phone))).unwrap();
        assert_eq!(to_phone["toDeviceIds"], json!(["phone"]));
    }

    #[test]
    fn a_removal_says_when_the_whole_account_was_deleted() {
        let read_reason = |frame: &str| match serde_json::from_str(frame).unwrap() {
            ServerMessage::DeviceRemoved { reason } => reason,
            _ => panic!("not a removal"),
        };
        assert_eq!(read_reason(r#"{"v":1,"type":"device-removed"}"#), None);
        assert_eq!(
            read_reason(r#"{"v":1,"type":"device-removed","reason":"account-deleted"}"#),
            Some("account-deleted".to_string())
        );
    }
}
