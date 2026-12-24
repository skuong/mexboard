use std::time::{Duration, Instant};

use wayland_client::globals::registry_queue_init;
use wayland_client::{Connection, EventQueue};

use super::probe_state::ProbeState;
use super::probe_surface::FocusProbe;
use super::timed_dispatch::dispatch_until;
use crate::utils::held_modifiers::KeyRelease;

/// How long the compositor gets to hand the surface the keyboard focus. If it
/// doesn't, there is no way to tell, and the paste goes ahead.
const FOCUS_TIMEOUT: Duration = Duration::from_millis(500);

/// Takes the keyboard focus with an invisible surface and waits, for at most
/// `timeout`, until no modifier is held. Blocks the thread.
pub fn watch(timeout: Duration) -> Result<KeyRelease, String> {
    let connection = Connection::connect_to_env().map_err(|error| error.to_string())?;
    let (globals, mut queue) =
        registry_queue_init::<ProbeState>(&connection).map_err(|error| error.to_string())?;
    let handle = queue.handle();
    let probe = FocusProbe::show(&globals, &handle)?;
    let mut state = ProbeState::default();

    let started = Instant::now();
    let release = watch_shown_probe(&probe, &mut queue, &mut state, started, timeout);
    probe.close();
    // Make sure the compositor has dropped the surface before the paste keys.
    let _ = queue.roundtrip(&mut state);
    release
}

fn watch_shown_probe(
    probe: &FocusProbe,
    queue: &mut EventQueue<ProbeState>,
    state: &mut ProbeState,
    started: Instant,
    timeout: Duration,
) -> Result<KeyRelease, String> {
    let handle = queue.handle();
    let has_focus = dispatch_until(queue, state, started + FOCUS_TIMEOUT, |state| {
        if state.pending_configure.take().is_some() {
            probe.attach_pixel(state, &handle);
        }
        state.has_keyboard_focus || state.watch_ended
    })?;
    if !has_focus || state.watch_ended {
        return Err("the desktop didn't give the keyboard focus".into());
    }

    let is_released = dispatch_until(queue, state, started + timeout, |state| {
        state.modifiers_are_up() || state.watch_ended
    })?;
    Ok(match (is_released, state.modifiers_are_up()) {
        (true, true) => KeyRelease::ReleasedAfterTakingFocus,
        // The focus moved on before the keys came up: they can't be read.
        (true, false) => KeyRelease::Released,
        (false, _) => KeyRelease::StillHeld,
    })
}
