use wayland_client::globals::GlobalListContents;
use wayland_client::protocol::{wl_keyboard, wl_registry::WlRegistry, wl_seat::WlSeat};
use wayland_client::{delegate_noop, Connection, Dispatch, QueueHandle, WEnum};
use wayland_protocols_misc::zwp_virtual_keyboard_v1::client::{
    zwp_virtual_keyboard_manager_v1::ZwpVirtualKeyboardManagerV1,
    zwp_virtual_keyboard_v1::ZwpVirtualKeyboardV1,
};

use super::seat_keymap::SeatKeymap;

/// Keeps the keymap the compositor sends for the seat's keyboard.
#[derive(Default)]
pub struct KeymapState {
    keymap: Option<SeatKeymap>,
}

impl KeymapState {
    pub fn take_keymap(&mut self) -> Result<SeatKeymap, String> {
        self.keymap
            .take()
            .ok_or_else(|| "the desktop sent no keymap".into())
    }
}

impl Dispatch<wl_keyboard::WlKeyboard, ()> for KeymapState {
    fn event(
        state: &mut Self,
        _: &wl_keyboard::WlKeyboard,
        event: wl_keyboard::Event,
        _: &(),
        _: &Connection,
        _: &QueueHandle<Self>,
    ) {
        if let wl_keyboard::Event::Keymap {
            format: WEnum::Value(format),
            fd,
            size,
        } = event
        {
            state.keymap = Some(SeatKeymap {
                format: format.into(),
                file: fd,
                size,
            });
        }
    }
}

impl Dispatch<WlRegistry, GlobalListContents> for KeymapState {
    fn event(
        _: &mut Self,
        _: &WlRegistry,
        _: <WlRegistry as wayland_client::Proxy>::Event,
        _: &GlobalListContents,
        _: &Connection,
        _: &QueueHandle<Self>,
    ) {
    }
}

delegate_noop!(KeymapState: ignore WlSeat);
delegate_noop!(KeymapState: ignore ZwpVirtualKeyboardManagerV1);
delegate_noop!(KeymapState: ignore ZwpVirtualKeyboardV1);
