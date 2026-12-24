//! How big the Draw window opens.

use tauri::{AppHandle, Manager, Monitor};

/// Wide enough for the slide rail, Excalidraw's toolbar, the buttons beside it
/// with their words, Library, and the slides and animations panel docked.
const PREFERRED_SIZE: (f64, f64) = (1600.0, 960.0);
/// Narrower than this, the buttons beside the toolbar push Library off the edge.
pub(super) const MIN_SIZE: (f64, f64) = (1200.0, 640.0);
/// Room left around the window on a screen smaller than the preferred size.
const SCREEN_SHARE: f64 = 0.9;

/// The preferred size, shrunk to fit the screen the main window is on, but
/// never below the smallest size where every button still shows.
pub(super) fn opening_size(app: &AppHandle) -> (f64, f64) {
    let Some(monitor) = screen(app) else {
        return PREFERRED_SIZE;
    };
    let scale = monitor.scale_factor();
    let screen_width = f64::from(monitor.size().width) / scale;
    let screen_height = f64::from(monitor.size().height) / scale;
    let fit = |preferred: f64, screen: f64, smallest: f64| {
        preferred.min(screen * SCREEN_SHARE).max(smallest)
    };
    (
        fit(PREFERRED_SIZE.0, screen_width, MIN_SIZE.0),
        fit(PREFERRED_SIZE.1, screen_height, MIN_SIZE.1),
    )
}

fn screen(app: &AppHandle) -> Option<Monitor> {
    let main_window_screen = app
        .get_webview_window("main")
        .and_then(|window| window.current_monitor().ok().flatten());
    main_window_screen.or_else(|| app.primary_monitor().ok().flatten())
}
