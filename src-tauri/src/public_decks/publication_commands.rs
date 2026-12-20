//! Commands the publish dialog uses to remember which public deck a drawing is.

use serde::Serialize;
use tauri::{command, AppHandle};

use super::local_publications::{
    find_publication, forget_drawing, remember_publication, LocalPublication,
};
use crate::shared_decks::local_shares::content_hash;
use crate::window::commands::drawings::{drawings_dir, safe_file_name};

/// A drawing's public deck, and whether the drawing changed since it was published.
#[derive(Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct DrawingPublication {
    pub deck_id: String,
    pub has_unpublished_changes: bool,
}

fn drawing_hash(app: &AppHandle, file_name: &str) -> Result<String, String> {
    let path = drawings_dir(app)?.join(safe_file_name(file_name)?);
    let content = std::fs::read(path).map_err(|error| error.to_string())?;
    Ok(content_hash(&content))
}

/// The drawing's public deck, or None when it was never published.
#[command]
#[specta::specta]
pub fn get_drawing_publication(
    app: AppHandle,
    file_name: String,
) -> Result<Option<DrawingPublication>, String> {
    let Some(publication) = find_publication(&app, &file_name)? else {
        return Ok(None);
    };
    Ok(Some(DrawingPublication {
        has_unpublished_changes: drawing_hash(&app, &file_name)? != publication.published_hash,
        deck_id: publication.deck_id,
    }))
}

/// Notes that the drawing, as saved now, was just published as this deck.
#[command]
#[specta::specta]
pub fn remember_drawing_publication(
    app: AppHandle,
    file_name: String,
    deck_id: String,
) -> Result<(), String> {
    let published_hash = drawing_hash(&app, &file_name)?;
    remember_publication(
        &app,
        &file_name,
        LocalPublication {
            deck_id,
            published_hash,
        },
    )
}

/// Forgets the drawing's public deck, after it was unpublished.
#[command]
#[specta::specta]
pub fn forget_drawing_publication(app: AppHandle, file_name: String) -> Result<(), String> {
    forget_drawing(&app, &file_name)
}
