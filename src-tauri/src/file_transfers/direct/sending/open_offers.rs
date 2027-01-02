use std::collections::HashMap;
use std::sync::{Arc, Mutex, MutexGuard, PoisonError};

use tauri::{AppHandle, Manager};

use super::session::SendingSession;
use crate::file_transfers::direct::messages::ReplyToOffer;

#[derive(Clone, PartialEq, Eq, Hash)]
pub struct OfferId {
    pub transfer_id: String,
    pub phone_id: String,
}

#[derive(Default)]
pub struct OpenOffers(Mutex<HashMap<OfferId, Arc<SendingSession>>>);

impl OpenOffers {
    pub fn add(&self, id: OfferId, session: Arc<SendingSession>) {
        self.lock().insert(id, session);
    }

    pub fn take(&self, id: &OfferId) -> Option<Arc<SendingSession>> {
        self.lock().remove(id)
    }

    fn find(&self, id: &OfferId) -> Option<Arc<SendingSession>> {
        self.lock().get(id).cloned()
    }

    fn lock(&self) -> MutexGuard<'_, HashMap<OfferId, Arc<SendingSession>>> {
        self.0.lock().unwrap_or_else(PoisonError::into_inner)
    }
}

pub fn handle_decline(app: &AppHandle, sender_named_by_server: &str, decline: &ReplyToOffer) {
    let offer = offer_replied_to(app, sender_named_by_server, decline);
    if let Some(session) = offer.and_then(|id| app.state::<OpenOffers>().take(&id)) {
        let problem = decline.problem();
        tauri::async_runtime::spawn(async move { session.stop_waiting_for_phone(problem).await });
    }
}

pub fn handle_trying(app: &AppHandle, sender_named_by_server: &str, trying: &ReplyToOffer) {
    let offer = offer_replied_to(app, sender_named_by_server, trying);
    if let Some(session) = offer.and_then(|id| app.state::<OpenOffers>().find(&id)) {
        session.wait_while_phone_tries();
    }
}

fn offer_replied_to(
    app: &AppHandle,
    sender_named_by_server: &str,
    reply: &ReplyToOffer,
) -> Option<OfferId> {
    if !reply
        .devices
        .are_as_named_by_server(app, sender_named_by_server)
    {
        log::warn!("Ignored an answer meant for other devices");
        return None;
    }
    Some(OfferId {
        transfer_id: reply.transfer_id.clone(),
        phone_id: reply.devices.from_device_id.clone(),
    })
}
