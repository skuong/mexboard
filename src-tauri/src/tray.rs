use crate::clipboard::monitoring::{change_saving, MonitorState, SavingChange, SavingStatus};
use crate::window::{request_app_exit, AppExit};
use tauri::menu::{Menu, MenuItem};
use tauri::tray::TrayIconBuilder;
use tauri::{AppHandle, Manager, Runtime, Wry};

const PAUSE_ITEM_ID: &str = "pause-saving";
/// How long the tray's pause lasts.
const TRAY_PAUSE_MINUTES: u32 = 60;

/// The tray's pause item, kept so its label can follow the saving status.
struct PauseItem(MenuItem<Wry>);

pub fn setup(app: &tauri::App) -> Result<(), Box<dyn std::error::Error>> {
    let show_item = MenuItem::with_id(app, "show", "Show Window", true, None::<&str>)?;
    let hide_item = MenuItem::with_id(app, "hide", "Hide Window", true, None::<&str>)?;
    let pause_item = MenuItem::with_id(
        app,
        PAUSE_ITEM_ID,
        pause_item_label(SavingStatus::Saving),
        true,
        None::<&str>,
    )?;
    let quit_item = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;

    let menu = Menu::with_items(app, &[&show_item, &hide_item, &pause_item, &quit_item])?;
    app.manage(PauseItem(pause_item));

    let _tray = TrayIconBuilder::new()
        .icon(
            app.default_window_icon()
                .ok_or("the app has no default window icon for the tray")?
                .clone(),
        )
        .menu(&menu)
        .on_menu_event(move |app, event| match event.id.as_ref() {
            "show" => {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.show();
                    let _ = window.set_focus();
                }
            }
            "hide" => {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.hide();
                }
            }
            PAUSE_ITEM_ID => toggle_pause(app),
            "quit" => request_app_exit(app, AppExit::Quit),
            _ => {}
        })
        .build(app)?;

    Ok(())
}

/// Keeps the pause item's label in step with whether copies are being saved.
pub fn show_saving_status<R: Runtime>(app: &AppHandle<R>, status: SavingStatus) {
    if let Some(item) = app.try_state::<PauseItem>() {
        let _ = item.0.set_text(pause_item_label(status));
    }
}

fn pause_item_label(status: SavingStatus) -> &'static str {
    if status.is_saving() {
        "Pause Saving for 1 Hour"
    } else {
        "Resume Saving"
    }
}

fn toggle_pause(app: &AppHandle) {
    let change = if app.state::<MonitorState>().is_saving() {
        SavingChange::PauseFor {
            minutes: TRAY_PAUSE_MINUTES,
        }
    } else {
        SavingChange::Resume
    };
    change_saving(app, change);
}
