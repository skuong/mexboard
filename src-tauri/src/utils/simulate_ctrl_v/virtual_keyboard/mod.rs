mod key_presses;
mod keymap_state;
mod seat_keymap;

use key_presses::{send_ctrl_v, KeymapChoice};

pub enum Unavailable {
    NotOffered,
    SeatKeymapRefused,
    Failed(String),
}

pub fn press_ctrl_v() -> Result<(), Unavailable> {
    match send_ctrl_v(KeymapChoice::SeatsOwn) {
        Err(Unavailable::SeatKeymapRefused) => {
            log::info!("The desktop wants a keymap of its own for typing, so it gets a copy");
            send_ctrl_v(KeymapChoice::CopyOfSeats)
        }
        result => result,
    }
}
