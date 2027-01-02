use std::sync::Arc;

use tauri::{AppHandle, Manager};

use super::open_offers::{OfferId, OpenOffers};
use super::session::{SendingCard, SendingEnd, SendingSession};
use crate::file_transfers::direct::listener::DirectListener;
use crate::file_transfers::direct::messages::{DescribedTransfer, Devices, DirectOffer};
use crate::file_transfers::sealed_transfer::SealedTransfer;
use crate::relay::send_relay;
use crate::websocket::sync_device_id;

type OfferError = Box<dyn std::error::Error + Send + Sync>;

pub async fn offer_to_phone(
    app: &AppHandle,
    transfer: Arc<SealedTransfer>,
    phone_id: &str,
    card: Box<dyn SendingCard>,
) -> SendingEnd {
    let id = OfferId {
        transfer_id: transfer.id.clone(),
        phone_id: phone_id.to_owned(),
    };
    let end = offer_and_serve(app, transfer, &id, card).await;
    app.state::<OpenOffers>().take(&id);
    end.unwrap_or_else(|error| {
        log::warn!("Could not offer files directly: {error}");
        SendingEnd::GivenUp(None)
    })
}

async fn offer_and_serve(
    app: &AppHandle,
    transfer: Arc<SealedTransfer>,
    id: &OfferId,
    card: Box<dyn SendingCard>,
) -> Result<SendingEnd, OfferError> {
    let listener = DirectListener::open().await?;
    let (session, token) = SendingSession::new(transfer.clone(), card);
    let session = Arc::new(session);
    let offer = DirectOffer {
        devices: Devices {
            from_device_id: sync_device_id(app)?,
            to_device_id: id.phone_id.clone(),
        },
        transfer: DescribedTransfer {
            id: transfer.id.clone(),
            sealed_manifest: transfer.sealed_manifest.clone(),
            files: transfer.sealed_sizes.clone(),
        },
        endpoint: listener.endpoint(token),
    };
    app.state::<OpenOffers>().add(id.clone(), session.clone());
    let body = serde_json::to_value(offer)?;
    send_relay(app, body, Some(std::slice::from_ref(&id.phone_id))).await?;
    Ok(listener.serve(session).await)
}
