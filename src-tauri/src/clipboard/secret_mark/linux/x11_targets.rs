//! Asks the X11 clipboard's owner which types it offers (its TARGETS).

use std::thread::sleep;
use std::time::{Duration, Instant};

use x11rb::connection::Connection;
use x11rb::protocol::xproto::{Atom, AtomEnum, ConnectionExt as _, CreateWindowAux, WindowClass};
use x11rb::protocol::Event;
use x11rb::{COPY_FROM_PARENT, CURRENT_TIME, NONE};

/// How long the clipboard's owner gets to answer before the copy counts as unmarked.
const ANSWER_TIMEOUT: Duration = Duration::from_millis(250);
const POLL_INTERVAL: Duration = Duration::from_millis(5);

pub fn offered_types() -> Result<Vec<String>, String> {
    let (connection, screen_number) = x11rb::connect(None).map_err(|error| error.to_string())?;
    let root_window = connection.setup().roots[screen_number].root;
    let window = connection
        .generate_id()
        .map_err(|error| error.to_string())?;
    connection
        .create_window(
            0,
            window,
            root_window,
            0,
            0,
            1,
            1,
            0,
            WindowClass::INPUT_ONLY,
            COPY_FROM_PARENT,
            &CreateWindowAux::new(),
        )
        .map_err(|error| error.to_string())?;

    let clipboard = intern(&connection, b"CLIPBOARD")?;
    let targets = intern(&connection, b"TARGETS")?;
    let answer_property = intern(&connection, b"MEXBOARD_TARGETS")?;
    connection
        .convert_selection(window, clipboard, targets, answer_property, CURRENT_TIME)
        .map_err(|error| error.to_string())?;
    connection.flush().map_err(|error| error.to_string())?;

    if !owner_answered(&connection, window)? {
        return Ok(Vec::new());
    }
    let answer = connection
        .get_property(true, window, answer_property, AtomEnum::ATOM, 0, 1024)
        .map_err(|error| error.to_string())?
        .reply()
        .map_err(|error| error.to_string())?;
    let atoms: Vec<Atom> = answer.value32().map(Iterator::collect).unwrap_or_default();
    atoms
        .into_iter()
        .map(|atom| atom_name(&connection, atom))
        .collect()
}

/// False when nobody owns the clipboard or the owner had nothing to offer.
fn owner_answered(connection: &impl Connection, window: u32) -> Result<bool, String> {
    let deadline = Instant::now() + ANSWER_TIMEOUT;
    loop {
        match connection
            .poll_for_event()
            .map_err(|error| error.to_string())?
        {
            Some(Event::SelectionNotify(notice)) if notice.requestor == window => {
                return Ok(notice.property != NONE)
            }
            Some(_) => {}
            None if Instant::now() >= deadline => {
                return Err("the clipboard's owner didn't list its types in time".to_string())
            }
            None => sleep(POLL_INTERVAL),
        }
    }
}

fn intern(connection: &impl Connection, name: &[u8]) -> Result<Atom, String> {
    Ok(connection
        .intern_atom(false, name)
        .map_err(|error| error.to_string())?
        .reply()
        .map_err(|error| error.to_string())?
        .atom)
}

fn atom_name(connection: &impl Connection, atom: Atom) -> Result<String, String> {
    let reply = connection
        .get_atom_name(atom)
        .map_err(|error| error.to_string())?
        .reply()
        .map_err(|error| error.to_string())?;
    Ok(String::from_utf8_lossy(&reply.name).into_owned())
}
