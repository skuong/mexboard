//! Watches the Wayland clipboard through the data-control protocol, the one
//! arboard already needs for reading. The compositor sends a `selection`
//! event to every data-control device whenever something new is copied.

mod events;
mod manager;
mod watch_state;

use super::change_counter::ChangeCounter;
use manager::DataControlManager;
use std::sync::Arc;
use watch_state::WatchState;
use wayland_client::globals::registry_queue_init;
use wayland_client::protocol::wl_seat::WlSeat;
use wayland_client::Connection;

/// Counts clipboard changes until the compositor goes away or drops the
/// data-control device. Returns `Err` when watching can't start.
pub fn watch(counter: &Arc<ChangeCounter>) -> Result<(), String> {
    let connection = Connection::connect_to_env().map_err(|error| error.to_string())?;
    let (globals, mut queue) =
        registry_queue_init::<WatchState>(&connection).map_err(|error| error.to_string())?;
    let queue_handle = queue.handle();

    let seat: WlSeat = globals
        .bind(&queue_handle, 1..=1, ())
        .map_err(|error| format!("No Wayland seat: {error}"))?;
    let manager = DataControlManager::bind(&globals, &queue_handle)?;
    let mut state = WatchState::new(Arc::clone(counter));
    manager.watch_seat(&seat, &queue_handle);

    // The first round trip delivers the current selection.
    queue
        .roundtrip(&mut state)
        .map_err(|error| error.to_string())?;
    counter.mark_watching();

    let result = loop {
        if state.is_device_gone() {
            break Err("the compositor stopped the clipboard device".to_string());
        }
        if let Err(error) = queue.blocking_dispatch(&mut state) {
            break Err(format!("Lost the Wayland connection: {error}"));
        }
    };
    counter.mark_stopped();
    result
}
