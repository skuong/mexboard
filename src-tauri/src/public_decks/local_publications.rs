//! Which local drawings are published, and as which public deck. Kept beside
//! the drawings in a hidden file, like the drawings shared with accounts.

use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::path::PathBuf;
use tauri::AppHandle;

use crate::window::commands::drawings::{drawings_dir, write_atomically};

const FILE_NAME: &str = ".public-decks.json";

/// One published drawing: its public deck, and a hash of the drawing as it
/// was when last published, so the app can tell when it has changed since.
#[derive(Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LocalPublication {
    pub deck_id: String,
    pub published_hash: String,
}

type LocalPublications = HashMap<String, LocalPublication>;

fn publications_path(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(drawings_dir(app)?.join(FILE_NAME))
}

fn read_all(app: &AppHandle) -> Result<LocalPublications, String> {
    match std::fs::read_to_string(publications_path(app)?) {
        Ok(text) => serde_json::from_str(&text).map_err(|error| error.to_string()),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(HashMap::new()),
        Err(error) => Err(error.to_string()),
    }
}

fn write_all(app: &AppHandle, publications: &LocalPublications) -> Result<(), String> {
    let text = serde_json::to_string_pretty(publications).map_err(|error| error.to_string())?;
    write_atomically(&publications_path(app)?, text.as_bytes())
}

pub fn find_publication(
    app: &AppHandle,
    file_name: &str,
) -> Result<Option<LocalPublication>, String> {
    Ok(read_all(app)?.remove(file_name))
}

pub fn remember_publication(
    app: &AppHandle,
    file_name: &str,
    publication: LocalPublication,
) -> Result<(), String> {
    let mut publications = read_all(app)?;
    publications.insert(file_name.to_owned(), publication);
    write_all(app, &publications)
}

pub fn forget_drawing(app: &AppHandle, file_name: &str) -> Result<(), String> {
    let mut publications = read_all(app)?;
    if publications.remove(file_name).is_some() {
        write_all(app, &publications)?;
    }
    Ok(())
}

/// Keeps a renamed drawing's public deck.
pub fn rename_drawing(app: &AppHandle, from: &str, to: &str) -> Result<(), String> {
    let mut publications = read_all(app)?;
    if let Some(publication) = publications.remove(from) {
        publications.insert(to.to_owned(), publication);
        write_all(app, &publications)?;
    }
    Ok(())
}
