//! Runs Mexboard's action when the portal says one of its shortcuts was
//! pressed, and keeps the keys up to date when the user changes them.

use futures_util::StreamExt;
use tauri::AppHandle;

use super::session::PortalSession;
use crate::shortcuts::{press_check, presses, GlobalShortcutAction};

pub async fn listen(app: AppHandle, session: &'static PortalSession) {
    if let Ok(mut changes) = session.portal.receive_shortcuts_changed().await {
        tauri::async_runtime::spawn(async move {
            while let Some(change) = changes.next().await {
                session.set_bound(change.shortcuts().to_vec());
            }
        });
    }
    let Ok(mut activations) = session.portal.receive_activated().await else {
        log::warn!("Can't listen for shortcuts from the portal");
        return;
    };
    while let Some(activation) = activations.next().await {
        let Some(action) = action_for(activation.shortcut_id()) else {
            continue;
        };
        let token = activation
            .options()
            .get("activation_token")
            .and_then(|token| token.downcast_ref::<String>().ok());
        presses::record(&app, action);
        match action {
            GlobalShortcutAction::ToggleWindowVisibility if press_check::is_checking() => {
                crate::window::show_main(&app, token.as_deref())
            }
            GlobalShortcutAction::ToggleWindowVisibility => {
                crate::window::toggle_main(&app, token.as_deref())
            }
            GlobalShortcutAction::PasteHistoryInOrder => crate::paste_sequence::press(&app),
        }
    }
}

fn action_for(shortcut_id: &str) -> Option<GlobalShortcutAction> {
    GlobalShortcutAction::ALL
        .into_iter()
        .find(|action| action.settings_field() == shortcut_id)
}
