use serde::Serialize;
use std::sync::Mutex;
use tauri::{
    AppHandle, LogicalPosition, LogicalSize, LogicalUnit, Manager, PixelUnit, WebviewWindow,
    WindowSizeConstraints,
};

const LIST_WIDTH: f64 = 400.0;
const WIDTH_WITH_PREVIEW: f64 = 960.0;
const SCREEN_MARGIN: f64 = 40.0;

static SHIFTED_LEFT_BY: Mutex<f64> = Mutex::new(0.0);

#[derive(Serialize, specta::Type, Clone, Copy, PartialEq, Eq, Debug)]
#[serde(rename_all = "camelCase")]
pub enum PreviewLayout {
    Beside,
    Over,
}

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

fn pin_width(window: &WebviewWindow, scale: f64, width: f64) -> Result<(), String> {
    let only_width_the_desktop_may_use = Some(PixelUnit::Logical(LogicalUnit::new(width)));
    window
        .set_size_constraints(WindowSizeConstraints {
            min_width: only_width_the_desktop_may_use,
            max_width: only_width_the_desktop_may_use,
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
