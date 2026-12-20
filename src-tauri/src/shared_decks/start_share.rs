//! Starting to share a drawing that wasn't shared before.

use tauri::AppHandle;

use super::deck_key::DeckKey;
use super::deck_transfer::upload_version;
use super::local_shares::{content_hash, remember_share, LocalShare};
use super::member_keys::seal_to;
use super::owned_drawing::DrawingFile;
use super::sharing_context::SharingContext;

/// Makes the deck, uploads its first version and seals its key to ourselves.
/// A deck that fails halfway is deleted again, so no empty share is left.
pub async fn start_sharing_drawing(
    app: &AppHandle,
    context: &SharingContext<'_>,
    drawing: &DrawingFile,
) -> Result<(String, DeckKey), String> {
    let deck_id = context.api.create_deck().await?;
    let deck_key = DeckKey::generate();
    if let Err(error) = upload_first_version(context, &deck_id, &deck_key, drawing).await {
        if let Err(cleanup) = context.api.delete_or_leave(&deck_id).await {
            log::warn!("Could not delete the unfinished deck {deck_id}: {cleanup}");
        }
        return Err(error);
    }
    let local = LocalShare {
        deck_id: deck_id.clone(),
        uploaded_hash: content_hash(&drawing.content),
    };
    remember_share(app, &drawing.file_name, local)?;
    Ok((deck_id, deck_key))
}

async fn upload_first_version(
    context: &SharingContext<'_>,
    deck_id: &str,
    deck_key: &DeckKey,
    drawing: &DrawingFile,
) -> Result<(), String> {
    let content = &drawing.content;
    upload_version(&context.api, deck_id, deck_key, &drawing.title, content).await?;
    let own_key = seal_to(deck_key, deck_id, Some(&context.key_pair.public_key()))?;
    context.api.save_own_sealed_key(deck_id, &own_key).await
}
