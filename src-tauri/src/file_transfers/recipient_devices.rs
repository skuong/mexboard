//! What the devices a transfer goes to can do.

use reqwest::Method;
use serde::Deserialize;

use crate::sync_encryption::server_api::SyncServer;

#[derive(Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RecipientDevice {
    pub id: String,
    #[serde(default)]
    platform: String,
    #[serde(default)]
    is_connected: bool,
    /// False for apps from before compression, whose files are sent as they are.
    #[serde(default)]
    pub can_receive_compressed_files: bool,
}

impl RecipientDevice {
    pub fn is_open_phone(&self) -> bool {
        self.platform == "android" && self.is_connected
    }
}

#[derive(Deserialize)]
struct DevicesBody {
    devices: Vec<RecipientDevice>,
}

/// `None` when the server's device list can't be read or lacks one of them.
pub async fn look_up_recipients(
    server: &SyncServer,
    to_device_ids: &[String],
) -> Option<Vec<RecipientDevice>> {
    let answer = server
        .call::<DevicesBody>(Method::GET, "/api/devices", None)
        .await;
    match answer {
        Ok((status, Some(body))) if status.is_success() => pick(&body.devices, to_device_ids),
        Ok((status, _)) => {
            log::debug!("Could not look up who gets the files: the server answered {status}");
            None
        }
        Err(error) => {
            log::debug!("Could not look up who gets the files: {error}");
            None
        }
    }
}

fn pick(devices: &[RecipientDevice], ids: &[String]) -> Option<Vec<RecipientDevice>> {
    let find = |id| devices.iter().find(|device| &device.id == id).cloned();
    ids.iter().map(find).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn read_devices(json: &str) -> Vec<RecipientDevice> {
        serde_json::from_str::<DevicesBody>(json).unwrap().devices
    }

    #[test]
    fn finds_every_recipient_or_none() {
        let devices = read_devices(r#"{"devices":[{"id":"phone"},{"id":"laptop"}]}"#);
        let found = pick(&devices, &["laptop".into()]).unwrap();
        assert_eq!(found[0].id, "laptop");
        assert!(pick(&devices, &["laptop".into(), "unknown".into()]).is_none());
    }

    #[test]
    fn only_a_connected_android_phone_is_an_open_phone() {
        let devices = read_devices(
            r#"{"devices":[
                {"id":"a","platform":"android","isConnected":true},
                {"id":"b","platform":"android","isConnected":false},
                {"id":"c","platform":"linux","isConnected":true},
                {"id":"d"}
            ]}"#,
        );
        let open: Vec<_> = devices.iter().map(RecipientDevice::is_open_phone).collect();
        assert_eq!(open, [true, false, false, false]);
    }

    #[test]
    fn an_older_server_that_leaves_it_out_means_no_compression() {
        let devices = read_devices(r#"{"devices":[{"id":"phone"}]}"#);
        assert!(!devices[0].can_receive_compressed_files);
    }
}
