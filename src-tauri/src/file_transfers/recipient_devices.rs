//! Whether the devices a transfer goes to can open compressed files. Apps
//! from before compression can't, so their files are sent as they are.

use reqwest::Method;
use serde::Deserialize;

use crate::sync_encryption::server_api::SyncServer;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct ListedDevice {
    id: String,
    #[serde(default)]
    can_receive_compressed_files: bool,
}

#[derive(Deserialize)]
struct DevicesBody {
    devices: Vec<ListedDevice>,
}

/// False when any of them can't, or the device list can't be read.
pub async fn every_recipient_opens_compressed(
    server: &SyncServer,
    to_device_ids: &[String],
) -> bool {
    match server
        .call::<DevicesBody>(Method::GET, "/api/devices", None)
        .await
    {
        Ok((status, Some(body))) if status.is_success() => {
            opens_compressed(&body.devices, to_device_ids)
        }
        Ok((status, _)) => {
            log::debug!("Sending files uncompressed: the device list answered {status}");
            false
        }
        Err(error) => {
            log::debug!("Sending files uncompressed: the device list failed: {error}");
            false
        }
    }
}

fn opens_compressed(devices: &[ListedDevice], to_device_ids: &[String]) -> bool {
    to_device_ids.iter().all(|id| {
        devices
            .iter()
            .any(|device| &device.id == id && device.can_receive_compressed_files)
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn device(id: &str, can_receive_compressed_files: bool) -> ListedDevice {
        ListedDevice {
            id: id.into(),
            can_receive_compressed_files,
        }
    }

    #[test]
    fn needs_every_recipient_to_open_compressed_files() {
        let devices = [device("phone", true), device("laptop", false)];
        assert!(opens_compressed(&devices, &["phone".into()]));
        assert!(!opens_compressed(
            &devices,
            &["phone".into(), "laptop".into()]
        ));
        assert!(!opens_compressed(&devices, &["unknown".into()]));
    }

    #[test]
    fn an_older_server_that_leaves_it_out_means_no() {
        let body: DevicesBody = serde_json::from_str(r#"{"devices":[{"id":"phone"}]}"#).unwrap();
        assert!(!opens_compressed(&body.devices, &["phone".into()]));
    }
}
