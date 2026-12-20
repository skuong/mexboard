//! A local drawing being shared: its file, its share and its deck key.

use tauri::AppHandle;

use super::api_types::DeckDetailsResponse;
use super::deck_access::open_deck_key;
use super::deck_key::DeckKey;
use super::local_shares::{content_hash, find_share, LocalShare};
use super::sharing_context::SharingContext;
use super::views::{to_share_person, DrawingShare};
use crate::window::commands::drawings::{drawings_dir, safe_file_name};

pub const NOT_SHARED: &str = "This drawing isn't shared.";

/// The drawing's file name, its title and its saved contents.
pub struct DrawingFile {
    pub file_name: String,
    pub title: String,
    pub content: Vec<u8>,
}

pub fn read_drawing_file(app: &AppHandle, file_name: &str) -> Result<DrawingFile, String> {
    let file_name = safe_file_name(file_name)?;
    let content = std::fs::read(drawings_dir(app)?.join(&file_name))
        .map_err(|_| "Save the drawing before sharing it.".to_owned())?;
    let title = file_name
        .rsplit_once('.')
        .map_or(file_name.as_str(), |(stem, _)| stem)
        .to_owned();
    Ok(DrawingFile {
        file_name,
        title,
        content,
    })
}

/// The share of a drawing, its details from the server and its deck key.
pub struct OwnedShare {
    pub local: LocalShare,
    pub details: DeckDetailsResponse,
    pub deck_key: DeckKey,
}

pub async fn load_owned_share(
    app: &AppHandle,
    context: &SharingContext<'_>,
    file_name: &str,
) -> Result<OwnedShare, String> {
    let local = find_share(app, &safe_file_name(file_name)?)?.ok_or(NOT_SHARED)?;
    let details = context.api.deck_details(&local.deck_id).await?;
    let deck_key = open_deck_key(&context.key_pair, &details.deck)?;
    Ok(OwnedShare {
        local,
        details,
        deck_key,
    })
}

/// The share as the Share dialog shows it.
pub fn to_drawing_share(share: &OwnedShare, drawing: &DrawingFile) -> DrawingShare {
    let version = share.details.deck.current_version;
    let members = share.details.members.as_deref().unwrap_or_default();
    DrawingShare {
        deck_id: share.local.deck_id.clone(),
        version,
        has_unshared_changes: content_hash(&drawing.content) != share.local.uploaded_hash,
        people: members
            .iter()
            .map(|member| to_share_person(member, version))
            .collect(),
    }
}
