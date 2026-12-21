//! Which local drawings are shared, and as which deck. Kept beside the
//! drawings in a hidden file, so the `.excalidraw` files stay plain.

use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::path::PathBuf;
use tauri::AppHandle;

use crate::window::commands::drawings::{drawings_dir, write_atomically};

const FILE_NAME: &str = ".shared-decks.json";

/// One shared drawing: its deck, and a hash of what was last uploaded, so the
/// app can tell when the owner has changes nobody has received yet.
#[derive(Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LocalShare {
    pub deck_id: String,
    pub uploaded_hash: String,
}

type LocalShares = HashMap<String, LocalShare>;

fn shares_path(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(drawings_dir(app)?.join(FILE_NAME))
}

fn read_all(app: &AppHandle) -> Result<LocalShares, String> {
    match std::fs::read_to_string(shares_path(app)?) {
        Ok(text) => serde_json::from_str(&text).map_err(|error| error.to_string()),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(HashMap::new()),
        Err(error) => Err(error.to_string()),
    }
}

fn write_all(app: &AppHandle, shares: &LocalShares) -> Result<(), String> {
    let text = serde_json::to_string_pretty(shares).map_err(|error| error.to_string())?;
    write_atomically(&shares_path(app)?, text.as_bytes())
}

pub fn find_share(app: &AppHandle, file_name: &str) -> Result<Option<LocalShare>, String> {
    Ok(read_all(app)?.remove(file_name))
}

pub fn remember_share(app: &AppHandle, file_name: &str, share: LocalShare) -> Result<(), String> {
    let mut shares = read_all(app)?;
    shares.insert(file_name.to_owned(), share);
    write_all(app, &shares)
}

pub fn forget_drawing(app: &AppHandle, file_name: &str) -> Result<(), String> {
    let mut shares = read_all(app)?;
    if shares.remove(file_name).is_some() {
        write_all(app, &shares)?;
    }
    Ok(())
}

/// Keeps a renamed drawing's share.
pub fn rename_drawing(app: &AppHandle, from: &str, to: &str) -> Result<(), String> {
    let mut shares = read_all(app)?;
    if let Some(share) = shares.remove(from) {
        shares.insert(to.to_owned(), share);
        write_all(app, &shares)?;
    }
    Ok(())
}

/// A short fingerprint of a drawing's contents.
pub fn content_hash(content: &[u8]) -> String {
    blake3::hash(content).to_hex().to_string()
}
