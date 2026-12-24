use std::fs::File;
use std::io::Write;

use rustix::fs::{memfd_create, MemfdFlags};
use wayland_client::protocol::{wl_buffer::WlBuffer, wl_shm, wl_shm::WlShm};
use wayland_client::QueueHandle;

use super::probe_state::ProbeState;

const BYTES_PER_PIXEL: i32 = 4;

/// A 1×1 buffer with one fully transparent pixel. A surface needs a buffer
/// before the compositor maps it and gives it the keyboard focus.
pub fn transparent_pixel(shm: &WlShm, queue: &QueueHandle<ProbeState>) -> Result<WlBuffer, String> {
    let file = memfd_create("mexboard-key-watch", MemfdFlags::CLOEXEC)
        .map_err(|error| format!("No shared memory for the buffer: {error}"))?;
    let mut file = File::from(file);
    file.write_all(&[0; BYTES_PER_PIXEL as usize])
        .map_err(|error| format!("Couldn't fill the buffer: {error}"))?;

    let pool = shm.create_pool(std::os::fd::AsFd::as_fd(&file), BYTES_PER_PIXEL, queue, ());
    let buffer = pool.create_buffer(
        0,
        1,
        1,
        BYTES_PER_PIXEL,
        wl_shm::Format::Argb8888,
        queue,
        (),
    );
    // The buffer keeps the memory alive on the compositor's side.
    pool.destroy();
    Ok(buffer)
}
