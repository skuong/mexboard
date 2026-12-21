//! The two versions of the data-control protocol: `ext-data-control-v1`
//! (the standard one) and the older `wlr-data-control-unstable-v1`. Both
//! send the same events; `events.rs` handles them.

use super::watch_state::WatchState;
use wayland_client::globals::GlobalList;
use wayland_client::protocol::wl_seat::WlSeat;
use wayland_client::QueueHandle;
use wayland_protocols::ext::data_control::v1::client::ext_data_control_manager_v1::ExtDataControlManagerV1;
use wayland_protocols_wlr::data_control::v1::client::zwlr_data_control_manager_v1::ZwlrDataControlManagerV1;

pub enum DataControlManager {
    Ext(ExtDataControlManagerV1),
    Wlr(ZwlrDataControlManagerV1),
}

impl DataControlManager {
    pub fn bind(globals: &GlobalList, queue: &QueueHandle<WatchState>) -> Result<Self, String> {
        if let Ok(manager) = globals.bind(queue, 1..=1, ()) {
            return Ok(Self::Ext(manager));
        }
        globals
            .bind(queue, 1..=1, ())
            .map(Self::Wlr)
            .map_err(|_| "the compositor offers no data-control protocol".to_string())
    }

    /// Asks for the seat's clipboard events. The device lives as long as the
    /// connection, and its events arrive through `queue`.
    pub fn watch_seat(&self, seat: &WlSeat, queue: &QueueHandle<WatchState>) {
        match self {
            Self::Ext(manager) => {
                manager.get_data_device(seat, queue, ());
            }
            Self::Wlr(manager) => {
                manager.get_data_device(seat, queue, ());
            }
        }
    }
}
