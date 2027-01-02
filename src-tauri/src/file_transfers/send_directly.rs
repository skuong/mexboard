use std::sync::{atomic::AtomicBool, Arc};

use tauri::{AppHandle, Manager};

use super::direct::{offer_to_phone, DirectProblem, SendingCard, SendingEnd};
use super::protocol::FileOfferOutcome;
use super::publish::publish;
use super::recipient_devices::RecipientDevice;
use super::sealed_transfer::SealedTransfer;
use super::state::{is_cancelled, FileTransfersState, OutgoingEntry};
use super::views::{Delivery, DirectFailure};
use crate::settings_registry::{self, SettingKey};

pub fn phones_to_offer(app: &AppHandle, recipients: &[RecipientDevice]) -> Vec<String> {
    if !settings_registry::is_on(app, SettingKey::ShareFilesDirectly) {
        return vec![];
    }
    let phones = recipients.iter().filter(|device| device.is_open_phone());
    phones.map(|device| device.id.clone()).collect()
}

pub async fn send_directly(
    app: &AppHandle,
    transfer: &Arc<SealedTransfer>,
    phone_id: &str,
    cancelled: &Arc<AtomicBool>,
) -> bool {
    let card = OutgoingCard {
        app: app.clone(),
        id: transfer.id.clone(),
        cancelled: cancelled.clone(),
    };
    let outcome = match offer_to_phone(app, transfer.clone(), phone_id, Box::new(card)).await {
        SendingEnd::Received => FileOfferOutcome::Received,
        SendingEnd::Declined => FileOfferOutcome::Declined,
        SendingEnd::GivenUp(problem) => {
            show_problem(app, &transfer.id, phone_id, problem);
            return false;
        }
    };
    change_card(app, &transfer.id, |entry| {
        entry.view.deliveries.push(Delivery {
            device_id: phone_id.to_owned(),
            outcome,
        });
    });
    true
}

fn show_problem(app: &AppHandle, id: &str, phone_id: &str, problem: Option<DirectProblem>) {
    let Some(problem) = problem else { return };
    change_card(app, id, |entry| {
        entry.view.direct_failures.push(DirectFailure {
            device_id: phone_id.to_owned(),
            problem,
        });
    });
}

fn change_card(app: &AppHandle, id: &str, change: impl FnOnce(&mut OutgoingEntry)) {
    app.state::<FileTransfersState>()
        .update_outgoing(id, change);
    publish(app);
}

pub fn restart_progress(app: &AppHandle, id: &str, is_direct: bool) {
    change_card(app, id, |entry| {
        entry.view.is_direct = is_direct;
        entry.view.sent_bytes = 0.0;
    });
}

struct OutgoingCard {
    app: AppHandle,
    id: String,
    cancelled: Arc<AtomicBool>,
}

impl SendingCard for OutgoingCard {
    fn is_cancelled(&self) -> bool {
        is_cancelled(&self.cancelled)
    }

    fn show_connected(&self) {
        restart_progress(&self.app, &self.id, true);
    }

    fn add_sent_bytes(&self, plaintext_bytes: u64) {
        change_card(&self.app, &self.id, |entry| {
            entry.view.sent_bytes += plaintext_bytes as f64;
        });
    }
}
