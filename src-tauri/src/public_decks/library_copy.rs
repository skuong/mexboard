//! "Copy into Mexboard" on mexboard.com opens mexboard://library/<deck id>.
//! The app downloads the deck's drawing file and saves it as a new drawing.

use tauri::{command, AppHandle, Emitter};

use super::drawing_download::{check_deck_id, download_drawing, HTTP};
use crate::shared_decks::received_copy::save_as_copy;
use crate::sync_encryption::server_api::SyncServer;

/// Saves a library deck as "Copy of <title>" and returns the new drawing's file name.
#[command]
#[specta::specta]
pub async fn copy_library_deck(
    app: AppHandle,
    server: SyncServer,
    deck_id: String,
) -> Result<String, String> {
    check_deck_id(&deck_id)?;
    let base = server.api_base_url.trim_end_matches('/');
    let request = HTTP
        .get(format!("{base}/api/library/copies/{deck_id}"))
        .bearer_auth(&server.session_token);
    let copy = download_drawing(
        request,
        "This deck can't be copied. Its author may have turned copies off.",
    )
    .await?;
    let file_name = save_as_copy(&app, &copy.title, &copy.drawing)?;
    let _ = app.emit("drawings::changed", ());
    Ok(file_name)
}
