use super::change_counter::ChangeCounter;
use super::{wayland, x11};
use std::sync::Arc;
use std::thread;

pub struct ClipboardChangeSignal {
    counter: Arc<ChangeCounter>,
}

impl ClipboardChangeSignal {
    pub fn start() -> Self {
        let counter = Arc::new(ChangeCounter::default());
        let watcher_counter = Arc::clone(&counter);
        let spawned = thread::Builder::new()
            .name("clipboard-change-watcher".into())
            .spawn(move || watch(&watcher_counter));
        if let Err(error) = spawned {
            log::warn!("Could not start the clipboard change watcher: {error}");
        }
        Self { counter }
    }

    pub fn change_number(&self) -> Option<u64> {
        self.counter.change_number()
    }
}

fn watch(counter: &Arc<ChangeCounter>) {
    if std::env::var_os("WAYLAND_DISPLAY").is_some() {
        match wayland::watch(counter) {
            Ok(()) => return,
            Err(error) => log::info!("Can't watch the Wayland clipboard, trying X11: {error}"),
        }
    }
    if let Err(error) = x11::watch(counter) {
        log::info!("Can't watch the clipboard for changes, reading it on every tick: {error}");
    }
}
