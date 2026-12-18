//! File messages from the sync connection.

use serde::Deserialize;
use std::sync::atomic::Ordering;
use tauri::{AppHandle, Manager};

use super::handle_offer::handle_offer;
use super::protocol::{FileOffer, FileOfferOutcome};
use super::publish::publish;
use super::state::FileTransfersState;
use super::views::{Delivery, IncomingStatus};

#[derive(Deserialize)]
#[serde(tag = "type")]
pub enum FileMessage {
    /// Another device sent this computer files.
    #[serde(rename = "file-offer")]
    Offer { offer: FileOffer },
    /// The sender took the files back, or the server deleted them.
    #[serde(rename = "file-withdrawn", rename_all = "camelCase")]
    Withdrawn { transfer_id: String },
    /// A device this computer sent files to received or declined them.
    #[serde(rename = "file-delivery", rename_all = "camelCase")]
    Delivery {
        transfer_id: String,
        device_id: String,
        outcome: FileOfferOutcome,
    },
}

pub fn handle_file_message(app: &AppHandle, message: FileMessage) {
    let state = app.state::<FileTransfersState>();
    match message {
        FileMessage::Offer { offer } => return handle_offer(app, &offer),
        FileMessage::Withdrawn { transfer_id } => {
            state.update_incoming(&transfer_id, |entry| {
                entry.cancelled.store(true, Ordering::Relaxed);
                if entry.view.status != IncomingStatus::Received {
                    entry.view.status = IncomingStatus::Withdrawn;
                }
            });
        }
        FileMessage::Delivery {
            transfer_id,
            device_id,
            outcome,
        } => {
            state.update_outgoing(&transfer_id, |entry| {
                entry
                    .view
                    .deliveries
                    .retain(|delivery| delivery.device_id != device_id);
                entry.view.deliveries.push(Delivery { device_id, outcome });
            });
        }
    }
    publish(app);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_the_servers_file_messages() {
        let offer = r#"{"v":1,"type":"file-offer","offer":{"id":"3f2b8c1e-5d4a-4e6b-9c7d-1a2b3c4d5e6f","fromDeviceId":"phone-1","sealedManifest":"v1.k.b","files":[{"sealedSize":45,"chunkCount":1}],"createdAt":1,"expiresAt":2}}"#;
        assert!(matches!(
            serde_json::from_str(offer),
            Ok(FileMessage::Offer { .. })
        ));
        let withdrawn = r#"{"v":1,"type":"file-withdrawn","transferId":"t"}"#;
        assert!(matches!(
            serde_json::from_str(withdrawn),
            Ok(FileMessage::Withdrawn { .. })
        ));
        let delivery = r#"{"v":1,"type":"file-delivery","transferId":"t","deviceId":"d","outcome":"declined"}"#;
        assert!(matches!(
            serde_json::from_str(delivery),
            Ok(FileMessage::Delivery {
                outcome: FileOfferOutcome::Declined,
                ..
            })
        ));
    }

    #[test]
    fn leaves_clip_messages_alone() {
        let clip = r#"{"v":1,"type":"clip","clip":{"content":"hi","createdAt":1}}"#;
        assert!(serde_json::from_str::<FileMessage>(clip).is_err());
    }
}
