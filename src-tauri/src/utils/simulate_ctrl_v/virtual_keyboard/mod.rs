//! Ctrl+V through `zwp_virtual_keyboard_v1`, with Ctrl sent as a real key.
//!
//! enigo sends Ctrl through the protocol's `modifiers` request instead. COSMIC
//! puts that on its keyboard state, but rebuilds the state from the keys held
//! when the virtual keyboard's first key arrives, then ignores the `modifiers`
//! request that lets go of Ctrl, because the state has no Ctrl by then. The
//! focused app is never told that Ctrl went up, so Space and other keys keep
//! arriving with Ctrl until a layout switch resends the state. Key presses for
//! Ctrl go through the same path as a real keyboard's, so they never stick.
//!
//! The virtual keyboard asks to use the seat's own keymap (`no_keymap`), so
//! COSMIC keeps the layout the user picked, such as Khmer. Compositors that
//! don't take that get a copy of the seat's keymap instead.

mod key_presses;
mod keymap_state;
mod seat_keymap;

use key_presses::{send_ctrl_v, KeymapChoice};

pub enum Unavailable {
    /// The compositor has no virtual keyboard, as on GNOME.
    NotOffered,
    /// The compositor refused to type with the seat's own keymap.
    SeatKeymapRefused,
    Failed(String),
}

/// Presses and lets go of Ctrl+V in the focused app. Blocks the thread.
pub fn press_ctrl_v() -> Result<(), Unavailable> {
    match send_ctrl_v(KeymapChoice::SeatsOwn) {
        Err(Unavailable::SeatKeymapRefused) => {
            log::info!("The desktop wants a keymap of its own for typing, so it gets a copy");
            send_ctrl_v(KeymapChoice::CopyOfSeats)
        }
        result => result,
    }
}
