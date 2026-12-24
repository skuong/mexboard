use wayland_client::globals::GlobalListContents;
use wayland_client::protocol::{
    wl_buffer::WlBuffer, wl_compositor::WlCompositor, wl_keyboard, wl_region::WlRegion,
    wl_registry::WlRegistry, wl_seat::WlSeat, wl_shm::WlShm, wl_shm_pool::WlShmPool,
    wl_surface::WlSurface,
};
use wayland_client::{delegate_noop, Connection, Dispatch, QueueHandle};
use wayland_protocols_wlr::layer_shell::v1::client::{
    zwlr_layer_shell_v1::ZwlrLayerShellV1,
    zwlr_layer_surface_v1::{self, ZwlrLayerSurfaceV1},
};

/// What the invisible surface has learned from the compositor so far.
#[derive(Default)]
pub struct ProbeState {
    /// The serial of a configure that still needs a buffer, once one came.
    pub pending_configure: Option<u32>,
    pub has_keyboard_focus: bool,
    /// The raw xkb mask of the modifiers held down, from the last
    /// `wl_keyboard.modifiers`. `None` until the first one.
    pub held_modifiers: Option<u32>,
    /// The compositor closed the surface, or moved the focus elsewhere, so the
    /// keyboard can no longer be read.
    pub watch_ended: bool,
}

impl ProbeState {
    pub fn modifiers_are_up(&self) -> bool {
        self.held_modifiers == Some(0)
    }
}

impl Dispatch<ZwlrLayerSurfaceV1, ()> for ProbeState {
    fn event(
        state: &mut Self,
        layer_surface: &ZwlrLayerSurfaceV1,
        event: zwlr_layer_surface_v1::Event,
        _: &(),
        _: &Connection,
        _: &QueueHandle<Self>,
    ) {
        match event {
            zwlr_layer_surface_v1::Event::Configure { serial, .. } => {
                layer_surface.ack_configure(serial);
                state.pending_configure = Some(serial);
            }
            zwlr_layer_surface_v1::Event::Closed => state.watch_ended = true,
            _ => {}
        }
    }
}

impl Dispatch<wl_keyboard::WlKeyboard, ()> for ProbeState {
    fn event(
        state: &mut Self,
        _: &wl_keyboard::WlKeyboard,
        event: wl_keyboard::Event,
        _: &(),
        _: &Connection,
        _: &QueueHandle<Self>,
    ) {
        match event {
            wl_keyboard::Event::Enter { .. } => state.has_keyboard_focus = true,
            wl_keyboard::Event::Leave { .. } => {
                state.has_keyboard_focus = false;
                state.watch_ended = true;
            }
            wl_keyboard::Event::Modifiers { mods_depressed, .. } => {
                state.held_modifiers = Some(mods_depressed);
            }
            // The keymap's file descriptor is closed when the event is dropped.
            _ => {}
        }
    }
}

impl Dispatch<WlRegistry, GlobalListContents> for ProbeState {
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

delegate_noop!(ProbeState: ignore WlCompositor);
delegate_noop!(ProbeState: ignore WlSurface);
delegate_noop!(ProbeState: ignore WlRegion);
delegate_noop!(ProbeState: ignore WlShm);
delegate_noop!(ProbeState: ignore WlShmPool);
delegate_noop!(ProbeState: ignore WlBuffer);
delegate_noop!(ProbeState: ignore WlSeat);
delegate_noop!(ProbeState: ignore ZwlrLayerShellV1);
