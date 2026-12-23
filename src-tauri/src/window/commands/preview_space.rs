//! Widens the main window to make room for the clip preview pane, and narrows
//! it back. The window only changes size: on Wayland an app can't move its
//! own window, so the room is taken on the right, where the window grows.
//!
//! The width is pinned with a minimum and maximum as well as asked for, because
//! some compositors (COSMIC among them) keep a floating window at the size they
//! last gave it, and GTK only overrides that size to meet the window's limits.

use serde::Serialize;
use std::sync::Mutex;
use tauri::{
    AppHandle, LogicalPosition, LogicalSize, LogicalUnit, Manager, PixelUnit, WebviewWindow,
    WindowSizeConstraints,
};

const LIST_WIDTH: f64 = 400.0;
const WIDTH_WITH_PREVIEW: f64 = 960.0;
/// Room kept free around a widened window, so it never touches the screen edges.
const SCREEN_MARGIN: f64 = 40.0;

/// How far the window moved left to fit the pane, so closing it can move it back.
/// Always 0 on Wayland, where the window can't move itself.
static SHIFTED_LEFT_BY: Mutex<f64> = Mutex::new(0.0);

/// Where the preview pane shows.
#[derive(Serialize, specta::Type, Clone, Copy, PartialEq, Eq, Debug)]
#[serde(rename_all = "camelCase")]
pub enum PreviewLayout {
    /// Beside the list, in a window widened for it.
    Beside,
    /// Over the list, in the window as it is, because the screen is too narrow.
    Over,
}

/// Widens the main window for the preview pane when the screen has room.
#[tauri::command]
#[specta::specta]
pub fn open_preview_space(app: AppHandle) -> Result<PreviewLayout, String> {
    let window = main_window(&app)?;
    let scale = window.scale_factor().map_err(|e| e.to_string())?;
    let Some(monitor) = window.current_monitor().map_err(|e| e.to_string())? else {
        return Ok(PreviewLayout::Over);
    };
    let screen_left = f64::from(monitor.position().x) / scale;
    let screen_width = f64::from(monitor.size().width) / scale;
    if screen_width < WIDTH_WITH_PREVIEW + SCREEN_MARGIN {
        return Ok(PreviewLayout::Over);
    }

    if !crate::commands::is_wayland_session() {
        shift_left_to_fit(&window, scale, screen_left + screen_width)?;
    }
    pin_width(&window, scale, WIDTH_WITH_PREVIEW)?;
    Ok(PreviewLayout::Beside)
}

/// Narrows the main window back to the list's width.
#[tauri::command]
#[specta::specta]
pub fn close_preview_space(app: AppHandle) -> Result<(), String> {
    let window = main_window(&app)?;
    let scale = window.scale_factor().map_err(|e| e.to_string())?;
    pin_width(&window, scale, LIST_WIDTH)?;

    let shifted_by =
        std::mem::take(&mut *SHIFTED_LEFT_BY.lock().unwrap_or_else(|e| e.into_inner()));
    if shifted_by > 0.0 {
        let position = window
            .outer_position()
            .map_err(|e| e.to_string())?
            .to_logical::<f64>(scale);
        window
            .set_position(LogicalPosition::new(position.x + shifted_by, position.y))
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

/// Sets the window to `width` and holds it there, leaving its height free.
fn pin_width(window: &WebviewWindow, scale: f64, width: f64) -> Result<(), String> {
    let pinned = Some(PixelUnit::Logical(LogicalUnit::new(width)));
    window
        .set_size_constraints(WindowSizeConstraints {
            min_width: pinned,
            max_width: pinned,
            ..Default::default()
        })
        .map_err(|e| e.to_string())?;
    let height = window
        .inner_size()
        .map_err(|e| e.to_string())?
        .to_logical::<f64>(scale)
        .height;
    window
        .set_size(LogicalSize::new(width, height))
        .map_err(|e| e.to_string())
}

/// Moves the window left when the widened window would cross the screen's right edge.
fn shift_left_to_fit(window: &WebviewWindow, scale: f64, screen_right: f64) -> Result<(), String> {
    let position = window
        .outer_position()
        .map_err(|e| e.to_string())?
        .to_logical::<f64>(scale);
    let overflow = position.x + WIDTH_WITH_PREVIEW + SCREEN_MARGIN / 2.0 - screen_right;
    if overflow <= 0.0 {
        return Ok(());
    }
    window
        .set_position(LogicalPosition::new(position.x - overflow, position.y))
        .map_err(|e| e.to_string())?;
    *SHIFTED_LEFT_BY.lock().unwrap_or_else(|e| e.into_inner()) = overflow;
    Ok(())
}

fn main_window(app: &AppHandle) -> Result<WebviewWindow, String> {
    app.get_webview_window("main")
        .ok_or_else(|| "The main window isn't open".to_string())
}
