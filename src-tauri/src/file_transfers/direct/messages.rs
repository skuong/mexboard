use std::net::Ipv4Addr;

use serde::{Deserialize, Serialize};
use serde_json::Value;

use crate::file_transfers::protocol::SealedFileSize;

const ASK_KIND: &str = "direct-files-ask";

/// Names both devices, since the server could pass it to or from another one.
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DirectAsk {
    pub from_device_id: String,
    pub to_device_id: String,
    pub transfer: AskedTransfer,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AskedTransfer {
    pub id: String,
    pub sealed_manifest: String,
    pub files: Vec<SealedFileSize>,
}

impl DirectAsk {
    pub fn from_relay_body(body: &Value) -> Option<Self> {
        if body.get("kind")? != ASK_KIND {
            return None;
        }
        Self::deserialize(body)
            .inspect_err(|error| log::warn!("Ignored a direct transfer: {error}"))
            .ok()
    }
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DirectAnswer {
    pub from_device_id: String,
    pub to_device_id: String,
    pub transfer_id: String,
    #[serde(flatten)]
    pub decision: DirectDecision,
}

#[derive(Debug, Serialize)]
#[serde(tag = "kind")]
pub enum DirectDecision {
    #[serde(rename = "direct-files-accept")]
    Accept(DirectEndpoint),
    #[serde(rename = "direct-files-decline")]
    Decline,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DirectEndpoint {
    pub addresses: Vec<Ipv4Addr>,
    pub port: u16,
    pub certificate_sha256: String,
    pub token: String,
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn reads_an_ask() {
        let ask = DirectAsk::from_relay_body(&json!({
            "kind": "direct-files-ask",
            "fromDeviceId": "phone",
            "toDeviceId": "desktop",
            "transfer": {
                "id": "t",
                "sealedManifest": "v1.k.b",
                "files": [{ "sealedSize": 45, "chunkCount": 1 }],
            },
        }))
        .unwrap();
        assert_eq!(ask.transfer.files[0].sealed_size, 45);
    }

    #[test]
    fn leaves_other_relay_messages_alone() {
        for body in [json!({ "kind": "hello" }), json!("text"), json!({})] {
            assert!(DirectAsk::from_relay_body(&body).is_none());
        }
    }

    #[test]
    fn writes_the_answers_the_phone_reads() {
        let answer = |decision| {
            serde_json::to_value(DirectAnswer {
                from_device_id: "desktop".into(),
                to_device_id: "phone".into(),
                transfer_id: "t".into(),
                decision,
            })
            .unwrap()
        };
        let endpoint = DirectEndpoint {
            addresses: vec![Ipv4Addr::new(192, 168, 1, 5)],
            port: 40_000,
            certificate_sha256: "abc".into(),
            token: "def".into(),
        };
        assert_eq!(
            answer(DirectDecision::Accept(endpoint)),
            json!({
                "kind": "direct-files-accept",
                "fromDeviceId": "desktop",
                "toDeviceId": "phone",
                "transferId": "t",
                "addresses": ["192.168.1.5"],
                "port": 40_000,
                "certificateSha256": "abc",
                "token": "def",
            })
        );
        assert_eq!(
            answer(DirectDecision::Decline)["kind"],
            "direct-files-decline"
        );
    }
}
