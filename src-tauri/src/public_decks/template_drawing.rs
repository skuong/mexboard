//! Starts a drawing from a template: a public deck Mexboard offers to
//! everyone, signed in or not.

use tauri::{command, AppHandle, Emitter};

use super::drawing_download::{check_deck_id, download_drawing, HTTP};
use crate::shared_decks::received_copy::save_as_new_drawing;
use crate::window::commands::drawings::{thumbnail_path, write_atomically};

#[derive(serde::Deserialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct TemplateSource {
    api_base_url: String,
    deck_id: String,
    cover_url: String,
}

/// The template's cover stands in for the preview until the drawing is first saved.
async fn save_cover_as_preview(
    app: &AppHandle,
    cover_url: &str,
    file_name: &str,
) -> Result<(), String> {
    let response = HTTP
        .get(cover_url)
        .send()
        .await
        .and_then(reqwest::Response::error_for_status)
        .map_err(|error| error.to_string())?;
    let cover = response.bytes().await.map_err(|error| error.to_string())?;
    write_atomically(&thumbnail_path(app, file_name)?, &cover)
}

/// Saves a template under its title and returns the new drawing's file name.
#[command]
#[specta::specta]
pub async fn create_drawing_from_template(
    app: AppHandle,
    template: TemplateSource,
) -> Result<String, String> {
    check_deck_id(&template.deck_id)?;
    let base = template.api_base_url.trim_end_matches('/');
    let request = HTTP.get(format!("{base}/api/templates/{}/drawing", template.deck_id));
    let download = download_drawing(request, "This template isn't available any more.").await?;
    let file_name = save_as_new_drawing(&app, &download.title, &download.drawing)?;
    if let Err(error) = save_cover_as_preview(&app, &template.cover_url, &file_name).await {
        log::warn!("Could not save a preview for {file_name}: {error}");
    }
    let _ = app.emit("drawings::changed", ());
    Ok(file_name)
}
