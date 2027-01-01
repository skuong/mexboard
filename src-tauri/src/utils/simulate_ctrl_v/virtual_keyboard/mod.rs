mod key_presses;
mod keymap_state;
mod seat_keymap;

use key_presses::{press_ctrl_v_like_a_real_keyboard, KeymapChoice};

pub enum Unavailable {
    NotOffered,
    SeatKeymapRefused,
    Failed(String),
}

pub fn press_ctrl_v() -> Result<(), Unavailable> {
    match press_ctrl_v_like_a_real_keyboard(KeymapChoice::SeatsOwn) {
        Err(Unavailable::SeatKeymapRefused) => {
            log::info!("The desktop wants a keymap of its own for typing, so it gets a copy");
            press_ctrl_v_like_a_real_keyboard(KeymapChoice::CopyOfSeats)
        }
        result => result,
    }
}
