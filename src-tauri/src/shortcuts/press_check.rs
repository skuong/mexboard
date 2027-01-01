use std::sync::atomic::{AtomicBool, Ordering};

static IS_CHECKING: AtomicBool = AtomicBool::new(false);

pub fn is_checking() -> bool {
    IS_CHECKING.load(Ordering::Relaxed)
}

#[tauri::command]
#[specta::specta]
pub fn set_shortcut_press_check(is_checking: bool) {
    IS_CHECKING.store(is_checking, Ordering::Relaxed);
}
