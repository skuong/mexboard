use std::io::ErrorKind;
use std::time::Instant;

use rustix::event::{poll, PollFd, PollFlags, Timespec};
use wayland_client::backend::WaylandError;
use wayland_client::EventQueue;

use super::probe_state::ProbeState;

/// Handles the compositor's events until `is_done` says so, or until
/// `deadline`. Returns whether `is_done` was reached in time.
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

        // Another thread may be reading this connection's socket. Then the
        // events land in the queue without a read here.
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
            // Another reader got there first, or the wakeup held no whole message.
            Err(WaylandError::Io(error)) if error.kind() == ErrorKind::WouldBlock => {}
            Err(error) => return Err(error.to_string()),
        }
    }
}
