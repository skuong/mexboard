use std::ops::RangeInclusive;

use wayland_client::globals::GlobalList;
use wayland_client::protocol::{
    wl_compositor::WlCompositor, wl_seat::WlSeat, wl_shm::WlShm, wl_surface::WlSurface,
};
use wayland_client::{Dispatch, Proxy, QueueHandle};
use wayland_protocols_wlr::layer_shell::v1::client::{
    zwlr_layer_shell_v1::{Layer, ZwlrLayerShellV1},
    zwlr_layer_surface_v1::{KeyboardInteractivity, ZwlrLayerSurfaceV1},
};

use super::blank_buffer::transparent_pixel;
use super::probe_state::ProbeState;

const NAMESPACE: &str = "mexboard-key-watch";

fn bind<I>(
    globals: &GlobalList,
    handle: &QueueHandle<ProbeState>,
    versions: RangeInclusive<u32>,
    name: &str,
) -> Result<I, String>
where
    I: Proxy + 'static,
    ProbeState: Dispatch<I, ()>,
{
    globals
        .bind(handle, versions, ())
        .map_err(|_| format!("the desktop has no {name}"))
}

/// The invisible surface that takes the keyboard focus.
pub struct FocusProbe {
    shm: WlShm,
    surface: WlSurface,
    layer_surface: ZwlrLayerSurfaceV1,
}

impl FocusProbe {
    pub fn show(globals: &GlobalList, handle: &QueueHandle<ProbeState>) -> Result<Self, String> {
        let compositor: WlCompositor = bind(globals, handle, 1..=4, "compositor")?;
        let shm: WlShm = bind(globals, handle, 1..=1, "shared memory")?;
        let seat: WlSeat = bind(globals, handle, 1..=7, "seat")?;
        let layer_shell: ZwlrLayerShellV1 = bind(globals, handle, 1..=4, "layer shell")?;
        seat.get_keyboard(handle, ());

        let surface = compositor.create_surface(handle, ());
        // Clicks go through to whatever is underneath.
        let no_input = compositor.create_region(handle, ());
        surface.set_input_region(Some(&no_input));
        no_input.destroy();

        let layer_surface = layer_shell.get_layer_surface(
            &surface,
            None,
            Layer::Overlay,
            NAMESPACE.into(),
            handle,
            (),
        );
        layer_surface.set_size(1, 1);
        layer_surface.set_keyboard_interactivity(KeyboardInteractivity::Exclusive);
        surface.commit();
        Ok(Self {
            shm,
            surface,
            layer_surface,
        })
    }

    pub fn attach_pixel(&self, state: &mut ProbeState, handle: &QueueHandle<ProbeState>) {
        match transparent_pixel(&self.shm, handle) {
            Ok(buffer) => {
                self.surface.attach(Some(&buffer), 0, 0);
                self.surface.commit();
            }
            Err(error) => {
                log::warn!("Can't show the surface that reads the keyboard: {error}");
                state.watch_ended = true;
            }
        }
    }

    pub fn close(&self) {
        self.layer_surface.destroy();
        self.surface.destroy();
    }
}
