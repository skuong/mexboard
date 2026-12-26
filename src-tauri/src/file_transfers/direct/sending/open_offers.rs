use std::collections::HashMap;
use std::sync::{Arc, Mutex, MutexGuard, PoisonError};

use tauri::{AppHandle, Manager};

use super::session::SendingSession;
use crate::file_transfers::direct::messages::DirectDecline;
use crate::file_transfers::direct::requests::DirectSession;

#[derive(Clone, PartialEq, Eq, Hash)]
pub struct OfferId {
    pub transfer_id: String,
    pub phone_id: String,
}

/// Offers a phone may still decline, which it does through the server.
#[derive(Default)]
pub struct OpenOffers(Mutex<HashMap<OfferId, Arc<SendingSession>>>);

impl OpenOffers {
    pub fn add(&self, id: OfferId, session: Arc<SendingSession>) {
        self.lock().insert(id, session);
    }

    pub fn take(&self, id: &OfferId) -> Option<Arc<SendingSession>> {
        self.lock().remove(id)
    }

    fn lock(&self) -> MutexGuard<'_, HashMap<OfferId, Arc<SendingSession>>> {
        self.0.lock().unwrap_or_else(PoisonError::into_inner)
    }
}

pub fn handle_decline(app: &AppHandle, sender_named_by_server: &str, decline: &DirectDecline) {
    if !decline
        .devices
        .are_as_named_by_server(app, sender_named_by_server)
    {
        return log::warn!("Ignored an answer meant for other devices");
    }
    let id = OfferId {
        transfer_id: decline.transfer_id.clone(),
        phone_id: decline.devices.from_device_id.clone(),
    };
    if let Some(session) = app.state::<OpenOffers>().take(&id) {
        tauri::async_runtime::spawn(async move { session.give_up().await });
    }
}
