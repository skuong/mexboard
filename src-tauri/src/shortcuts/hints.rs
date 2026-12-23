/// Why registering a shortcut usually fails, and what to do about it.
#[cfg(target_os = "linux")]
pub const CONFLICT_HINT: &str = "Another app or your desktop environment likely owns this combo. \
    Pick a different one in Preferences or free it in system settings.";
#[cfg(target_os = "windows")]
pub const CONFLICT_HINT: &str =
    "Another app has already registered this combo. Pick a different one \
    in Preferences, or use PowerToys Keyboard Manager to remap a combo to `mexboard.exe show`.";
#[cfg(target_os = "macos")]
pub const CONFLICT_HINT: &str =
    "Another app may own this combo. Check System Settings > Keyboard > \
    Keyboard Shortcuts, or pick a different one in Preferences.";
#[cfg(not(any(target_os = "linux", target_os = "windows", target_os = "macos")))]
pub const CONFLICT_HINT: &str = "";

/// What to do on Wayland, where Mexboard can't register shortcuts itself.
pub const WAYLAND_HINT: &str = "Wayland doesn't let apps set shortcuts that work everywhere. \
    Add a shortcut in your desktop's keyboard settings that runs \
    `mexboard show --from-shortcut` or `mexboard paste-next --from-shortcut`.";
