mod activations;
mod session;
mod triggers;

use std::sync::OnceLock;

use tauri::AppHandle;

use session::PortalSession;

static SESSION: OnceLock<PortalSession> = OnceLock::new();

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

pub fn keys_description(action: crate::shortcuts::GlobalShortcutAction) -> Option<String> {
    SESSION.get()?.keys_description(action)
}

pub async fn bind(app: &AppHandle) -> Result<(), String> {
    let session = SESSION
        .get()
        .ok_or("Your desktop has no shortcuts portal")?;
    session.bind(app).await
}

pub async fn configure() -> Result<(), String> {
    let session = SESSION
        .get()
        .ok_or("Your desktop has no shortcuts portal")?;
    session.configure().await
}
