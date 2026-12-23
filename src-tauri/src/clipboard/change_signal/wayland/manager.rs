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

    pub fn subscribe_to_clipboard_events(&self, seat: &WlSeat, queue: &QueueHandle<WatchState>) {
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
