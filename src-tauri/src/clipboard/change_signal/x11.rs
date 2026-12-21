use super::change_counter::ChangeCounter;
use x11rb::connection::Connection;
use x11rb::protocol::xfixes::{ConnectionExt as _, SelectionEventMask};
use x11rb::protocol::xproto::ConnectionExt as _;
use x11rb::protocol::Event;

/// Counts changes of the CLIPBOARD selection's owner until the X server
/// connection closes. Each new copy makes its app the owner.
pub fn watch(counter: &ChangeCounter) -> Result<(), String> {
    let (connection, screen_number) = x11rb::connect(None).map_err(|error| error.to_string())?;
    let root_window = connection.setup().roots[screen_number].root;
    // XFixes must be told which version the client speaks before first use.
    connection
        .xfixes_query_version(5, 0)
        .map_err(|error| error.to_string())?
        .reply()
        .map_err(|error| format!("XFixes is not available: {error}"))?;
    let clipboard_atom = connection
        .intern_atom(false, b"CLIPBOARD")
        .map_err(|error| error.to_string())?
        .reply()
        .map_err(|error| error.to_string())?
        .atom;
    let events = SelectionEventMask::SET_SELECTION_OWNER
        | SelectionEventMask::SELECTION_WINDOW_DESTROY
        | SelectionEventMask::SELECTION_CLIENT_CLOSE;
    connection
        .xfixes_select_selection_input(root_window, clipboard_atom, events)
        .map_err(|error| error.to_string())?
        .check()
        .map_err(|error| error.to_string())?;

    counter.mark_watching();
    let result = count_owner_changes(&connection, counter);
    counter.mark_stopped();
    result
}

fn count_owner_changes(
    connection: &impl Connection,
    counter: &ChangeCounter,
) -> Result<(), String> {
    loop {
        match connection.wait_for_event() {
            Ok(Event::XfixesSelectionNotify(_)) => counter.record_change(),
            Ok(_) => {}
            Err(error) => return Err(format!("Lost the X11 connection: {error}")),
        }
    }
}
