//! The GlobalShortcuts portal, on GNOME 48 and later, KDE Plasma and some
//! other desktops. Mexboard asks for its shortcuts once, the desktop shows
//! its own dialog where the user accepts or changes the keys, and then the
//! portal tells Mexboard about every press.

mod activations;
mod session;
mod triggers;

use std::sync::OnceLock;

use tauri::AppHandle;

use session::PortalSession;

/// Set once the portal answers, so only desktops that have it use it.
static SESSION: OnceLock<PortalSession> = OnceLock::new();

/// Opens a session with the portal, if the desktop has one, and starts
/// listening for presses. Run once at start-up.
pub async fn connect(app: AppHandle) {
    let Some(session) = PortalSession::open().await else {
        return;
    };
    if SESSION.set(session).is_err() {
        return;
    }
    if let Some(session) = SESSION.get() {
        activations::listen(app, session).await;
    }
}

pub fn is_connected() -> bool {
    SESSION.get().is_some()
}

/// How the desktop describes the keys it gave the action, such as "Super+V".
pub fn keys_description(action: crate::shortcuts::GlobalShortcutAction) -> Option<String> {
    SESSION.get()?.keys_description(action)
}

/// Asks for both of Mexboard's shortcuts. The desktop shows its dialog.
pub async fn bind(app: &AppHandle) -> Result<(), String> {
    let session = SESSION
        .get()
        .ok_or("Your desktop has no shortcuts portal")?;
    session.bind(app).await
}

/// Opens the desktop's own page for changing Mexboard's shortcuts.
pub async fn configure() -> Result<(), String> {
    let session = SESSION
        .get()
        .ok_or("Your desktop has no shortcuts portal")?;
    session.configure().await
}
