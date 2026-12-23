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
    manager.subscribe_to_clipboard_events(&seat, &queue_handle);
    queue
        .roundtrip(&mut state)
        .map_err(|error| error.to_string())?;
    counter.start_watching();

    let result = loop {
        if state.is_device_gone() {
            break Err("the compositor stopped the clipboard device".to_string());
        }
        if let Err(error) = queue.blocking_dispatch(&mut state) {
            break Err(format!("Lost the Wayland connection: {error}"));
        }
    };
    counter.stop_watching();
    result
}
