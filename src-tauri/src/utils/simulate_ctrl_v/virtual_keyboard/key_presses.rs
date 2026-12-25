use std::os::fd::AsFd;
use std::thread::sleep;
use std::time::Duration;

use wayland_client::globals::registry_queue_init;
use wayland_client::protocol::{wl_keyboard::KeymapFormat, wl_seat::WlSeat};
use wayland_client::Connection;
use wayland_protocols_misc::zwp_virtual_keyboard_v1::client::{
    zwp_virtual_keyboard_manager_v1::ZwpVirtualKeyboardManagerV1,
    zwp_virtual_keyboard_v1::{self, ZwpVirtualKeyboardV1},
};

use super::keymap_state::KeymapState;
use super::seat_keymap::PasteKeys;
use super::Unavailable;

const KEY_DELAY: Duration = Duration::from_millis(20);
const PRESSED: u32 = 1;
const RELEASED: u32 = 0;

pub enum KeymapChoice {
    /// Type with the seat's keymap as it is, layout and all. COSMIC 1.11 and
    /// later then work out Ctrl from its key, as for a real keyboard.
    SeatsOwn,
    /// Hand the compositor a copy of the seat's keymap to type with. Such a
    /// compositor keeps the virtual keyboard's modifiers apart, and is told
    /// about Ctrl with the `modifiers` request too.
    CopyOfSeats,
}

pub fn send_ctrl_v(keymap_choice: KeymapChoice) -> Result<(), Unavailable> {
    let failed = |error: &dyn std::fmt::Display| Unavailable::Failed(error.to_string());
    let connection = Connection::connect_to_env().map_err(|error| failed(&error))?;
    let (globals, mut queue) =
        registry_queue_init::<KeymapState>(&connection).map_err(|error| failed(&error))?;
    let handle = queue.handle();
    let manager: ZwpVirtualKeyboardManagerV1 = globals
        .bind(&handle, 1..=1, ())
        .map_err(|_| Unavailable::NotOffered)?;
    let seat: WlSeat = globals
        .bind(&handle, 1..=7, ())
        .map_err(|_| Unavailable::Failed("the desktop has no seat".into()))?;

    seat.get_keyboard(&handle, ());
    let mut state = KeymapState::default();
    queue
        .roundtrip(&mut state)
        .map_err(|error| failed(&error))?;
    let keymap = state.take_keymap().map_err(|error| failed(&error))?;
    let keys = PasteKeys::find(&keymap).map_err(|error| failed(&error))?;

    let keyboard = manager.create_virtual_keyboard(&seat, &handle, ());
    let format = match keymap_choice {
        KeymapChoice::SeatsOwn => KeymapFormat::NoKeymap.into(),
        KeymapChoice::CopyOfSeats => keymap.format,
    };
    keyboard.keymap(format, keymap.file.as_fd(), keymap.size);
    let sends_modifiers = matches!(keymap_choice, KeymapChoice::CopyOfSeats);
    let typed = type_ctrl_v(&connection, &keyboard, &keys, sends_modifiers);

    if let Err(error) = queue.roundtrip(&mut state) {
        return Err(match connection.protocol_error() {
            Some(refusal) if refused_keymap(&refusal.object_interface, refusal.code) => {
                Unavailable::SeatKeymapRefused
            }
            _ => failed(&error),
        });
    }
    keyboard.destroy();
    let _ = queue.roundtrip(&mut state);
    typed
}

fn type_ctrl_v(
    connection: &Connection,
    keyboard: &ZwpVirtualKeyboardV1,
    keys: &PasteKeys,
    sends_modifiers: bool,
) -> Result<(), Unavailable> {
    let press = |key: u32, key_state: u32| {
        keyboard.key(0, key, key_state);
        if sends_modifiers && key == keys.ctrl {
            let held = if key_state == PRESSED {
                keys.ctrl_mask
            } else {
                0
            };
            keyboard.modifiers(held, 0, 0, 0);
        }
        let flushed = connection
            .flush()
            .map_err(|error| Unavailable::Failed(error.to_string()));
        sleep(KEY_DELAY);
        flushed
    };
    let v_clicked = press(keys.ctrl, PRESSED)
        .and_then(|()| press(keys.v, PRESSED))
        .and_then(|()| press(keys.v, RELEASED));
    // Let go of Ctrl even if V failed, or it stays down.
    let ctrl_released = press(keys.ctrl, RELEASED);
    v_clicked.and(ctrl_released)
}

/// A compositor without `no_keymap` takes the keys as sent before any keymap,
/// and refuses them before typing anything.
fn refused_keymap(interface: &str, code: u32) -> bool {
    interface == "zwp_virtual_keyboard_v1"
        && code == zwp_virtual_keyboard_v1::Error::NoKeymap as u32
}
