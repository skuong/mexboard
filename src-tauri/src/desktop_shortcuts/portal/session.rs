//! One portal session for the app's lifetime, which holds Mexboard's
//! shortcuts and the keys the desktop gave them.

use std::sync::Mutex;

use ashpd::desktop::global_shortcuts::{GlobalShortcuts, NewShortcut, Shortcut};
use ashpd::desktop::Session;
use tauri::AppHandle;

use super::triggers::to_trigger;
use crate::desktop_shortcuts::keys::Keys;
use crate::shortcuts::{load_accelerator, GlobalShortcutAction};

/// Matches the Tauri identifier. Unsandboxed apps tell the portal who they
/// are, so the desktop can show Mexboard's name in its settings.
const APP_ID: &str = "com.mexboard";

pub struct PortalSession {
    pub portal: GlobalShortcuts<'static>,
    /// A session may ask for shortcuts only once, so asking again, after the
    /// user cancelled the desktop's dialog, takes a new one.
    session: tokio::sync::Mutex<Session<'static, GlobalShortcuts<'static>>>,
    bound: Mutex<Vec<Shortcut>>,
}

impl PortalSession {
    pub async fn open() -> Option<Self> {
        match APP_ID.parse() {
            Ok(app_id) => {
                if let Err(error) = ashpd::register_host_app(app_id).await {
                    log::info!("The portal didn't take Mexboard's app ID: {error}");
                }
            }
            Err(error) => log::warn!("{APP_ID} isn't a valid app ID: {error}"),
        }
        let portal = GlobalShortcuts::new().await.ok()?;
        let session = portal.create_session().await.ok()?;
        let bound = portal
            .list_shortcuts(&session)
            .await
            .ok()?
            .response()
            .ok()?;
        log::info!("Using the shortcuts portal");
        Some(Self {
            portal,
            session: tokio::sync::Mutex::new(session),
            bound: Mutex::new(bound.shortcuts().to_vec()),
        })
    }

    pub fn keys_description(&self, action: GlobalShortcutAction) -> Option<String> {
        let bound = self.bound.lock().unwrap_or_else(|error| error.into_inner());
        let shortcut = bound
            .iter()
            .find(|shortcut| shortcut.id() == action.settings_field())?;
        Some(shortcut.trigger_description().to_string()).filter(|keys| !keys.is_empty())
    }

    pub fn set_bound(&self, shortcuts: Vec<Shortcut>) {
        *self.bound.lock().unwrap_or_else(|error| error.into_inner()) = shortcuts;
    }

    /// Both shortcuts go together, in a new session, since a session may ask only once.
    pub async fn bind(&self, app: &AppHandle) -> Result<(), String> {
        let shortcuts: Vec<NewShortcut> = GlobalShortcutAction::ALL
            .into_iter()
            .map(|action| new_shortcut(app, action))
            .collect();
        let mut session = self.session.lock().await;
        *session = self
            .portal
            .create_session()
            .await
            .map_err(|error| format!("Can't reach your desktop's shortcuts portal: {error}"))?;
        let response = self
            .portal
            .bind_shortcuts(&session, &shortcuts, None)
            .await
            .and_then(|request| request.response())
            .map_err(|error| format!("The desktop didn't add the shortcuts: {error}"))?;
        self.set_bound(response.shortcuts().to_vec());
        Ok(())
    }

    /// Portals older than version 2 have no such page, and say so.
    pub async fn configure(&self) -> Result<(), String> {
        let session = self.session.lock().await;
        self.portal
            .configure_shortcuts(&session, None, None)
            .await
            .map_err(|error| {
                log::info!("The portal didn't open its shortcut settings: {error}");
                "Change Mexboard's keys in your desktop's settings for apps".to_string()
            })
    }
}

fn new_shortcut(app: &AppHandle, action: GlobalShortcutAction) -> NewShortcut {
    let description = match action {
        GlobalShortcutAction::ToggleWindowVisibility => "Show or hide Mexboard",
        GlobalShortcutAction::PasteHistoryInOrder => "Paste clipboard history in order",
    };
    let trigger = Keys::parse(&load_accelerator(app, action))
        .ok()
        .map(|keys| to_trigger(&keys));
    NewShortcut::new(action.settings_field(), description).preferred_trigger(trigger.as_deref())
}
