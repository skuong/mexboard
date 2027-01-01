use std::io::ErrorKind;
use std::time::Instant;

use rustix::event::{poll, PollFd, PollFlags, Timespec};
use wayland_client::backend::WaylandError;
use wayland_client::EventQueue;

use super::probe_state::ProbeState;

pub fn dispatch_until(
    queue: &mut EventQueue<ProbeState>,
    state: &mut ProbeState,
    deadline: Instant,
    mut is_done: impl FnMut(&mut ProbeState) -> bool,
) -> Result<bool, String> {
    loop {
        queue
            .dispatch_pending(state)
            .map_err(|error| error.to_string())?;
        if is_done(state) {
            return Ok(true);
        }
        let Some(time_left) = deadline.checked_duration_since(Instant::now()) else {
            return Ok(false);
        };
        queue.flush().map_err(|error| error.to_string())?;

        let Some(read_guard) = queue.prepare_read() else {
            continue;
        };
        let timeout = Timespec::try_from(time_left).map_err(|error| error.to_string())?;
        let socket_fd = read_guard.connection_fd();
        let mut socket = [PollFd::new(&socket_fd, PollFlags::IN)];
        let ready = poll(&mut socket, Some(&timeout)).map_err(|error| error.to_string())?;
        if ready == 0 {
            continue;
        }
        match read_guard.read() {
            Ok(_) => {}
            Err(WaylandError::Io(error)) if error.kind() == ErrorKind::WouldBlock => {}
            Err(error) => return Err(error.to_string()),
        }
    }
}
