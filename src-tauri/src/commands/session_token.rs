use zeroize::Zeroizing;

use crate::keyring::{self, KeyringItem};

#[tauri::command]
#[specta::specta]
pub async fn get_session_token() -> Result<Option<String>, String> {
    let token = keyring::read(KeyringItem::SessionToken)
        .await
        .map_err(|error| error.to_string())?;
    Ok(token.map(|token| token.as_str().to_owned()))
}

#[tauri::command]
#[specta::specta]
pub async fn save_session_token(token: String) -> Result<(), String> {
    keyring::save(KeyringItem::SessionToken, Zeroizing::new(token))
        .await
        .map_err(|error| error.to_string())
}

#[tauri::command]
#[specta::specta]
pub async fn delete_session_token() -> Result<(), String> {
    keyring::remove(KeyringItem::SessionToken)
        .await
        .map_err(|error| error.to_string())
}

pub async fn is_signed_in() -> Result<bool, keyring::KeyringError> {
    Ok(keyring::read(KeyringItem::SessionToken).await?.is_some())
}
