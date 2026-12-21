use super::super::change_counter::ChangeCounter;
use std::sync::Arc;
use wayland_protocols::ext::data_control::v1::client::ext_data_control_offer_v1::ExtDataControlOfferV1;
use wayland_protocols_wlr::data_control::v1::client::zwlr_data_control_offer_v1::ZwlrDataControlOfferV1;

/// An offer of clipboard content. The watcher never reads it, but must
/// destroy it once a newer one replaces it, or the compositor keeps it.
pub enum Offer {
    Ext(ExtDataControlOfferV1),
    Wlr(ZwlrDataControlOfferV1),
}

impl Offer {
    fn destroy(self) {
        match self {
            Self::Ext(offer) => offer.destroy(),
            Self::Wlr(offer) => offer.destroy(),
        }
    }
}

pub struct WatchState {
    counter: Arc<ChangeCounter>,
    clipboard_offer: Option<Offer>,
    primary_selection_offer: Option<Offer>,
    device_gone: bool,
}

impl WatchState {
    pub fn new(counter: Arc<ChangeCounter>) -> Self {
        Self {
            counter,
            clipboard_offer: None,
            primary_selection_offer: None,
            device_gone: false,
        }
    }

    pub fn is_device_gone(&self) -> bool {
        self.device_gone
    }

    pub fn device_finished(&mut self) {
        self.device_gone = true;
    }

    pub fn clipboard_changed(&mut self, offer: Option<Offer>) {
        replace_offer(&mut self.clipboard_offer, offer);
        self.counter.record_change();
    }

    /// Mexboard doesn't record the primary selection (text that's only
    /// highlighted), so its offers are just cleaned up.
    pub fn primary_selection_changed(&mut self, offer: Option<Offer>) {
        replace_offer(&mut self.primary_selection_offer, offer);
    }
}

fn replace_offer(slot: &mut Option<Offer>, offer: Option<Offer>) {
    if let Some(old) = std::mem::replace(slot, offer) {
        old.destroy();
    }
}
