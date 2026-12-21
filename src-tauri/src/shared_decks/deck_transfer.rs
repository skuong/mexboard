//! Uploads a drawing as a new deck version, and downloads one, sealing and
//! opening it chunk by chunk with the deck key.

use super::api::SharedDecksApi;
use super::api_types::{DeckSummary, VersionUpload};
use super::deck_cipher::{open_chunk, seal_chunk, seal_title, ChunkPosition};
use super::deck_key::DeckKey;

/// How much of a deck goes in one sealed chunk; must match the server.
pub const DECK_CHUNK_SIZE: usize = 4 * 1024 * 1024;
const MAX_CHUNKS: usize = 8;
pub const TOO_LARGE: &str = "This drawing is too large to share. The limit is 32 MB.";

/// Seals and uploads the drawing, then makes it the version people get.
pub async fn upload_version(
    api: &SharedDecksApi<'_>,
    deck_id: &str,
    deck_key: &DeckKey,
    title: &str,
    content: &[u8],
) -> Result<u32, String> {
    let chunks: Vec<&[u8]> = content.chunks(DECK_CHUNK_SIZE).collect();
    if chunks.is_empty() || chunks.len() > MAX_CHUNKS {
        return Err(TOO_LARGE.to_owned());
    }
    let upload = VersionUpload {
        chunk_count: chunks.len(),
        size_bytes: content.len(),
        deck_key_id: deck_key.key_id(),
        sealed_title: seal_title(deck_key, deck_id, title),
    };
    let version = api.start_version(deck_id, &upload).await?;
    for (chunk_index, chunk) in chunks.iter().enumerate() {
        let position = ChunkPosition {
            deck_id,
            version,
            chunk_index,
            is_last_chunk: chunk_index + 1 == chunks.len(),
        };
        let sealed = seal_chunk(deck_key, position, chunk);
        api.upload_chunk(deck_id, version, chunk_index, sealed)
            .await?;
    }
    api.finish_version(deck_id, version).await?;
    Ok(version)
}

/// Downloads and opens the deck's current version.
pub async fn download_version(
    api: &SharedDecksApi<'_>,
    deck: &DeckSummary,
    deck_key: &DeckKey,
) -> Result<Vec<u8>, String> {
    let version = deck.current_version.ok_or("This deck has no slides yet")?;
    let mut content = Vec::new();
    for chunk_index in 0..deck.chunk_count {
        let sealed = api.download_chunk(&deck.id, version, chunk_index).await?;
        let position = ChunkPosition {
            deck_id: &deck.id,
            version,
            chunk_index,
            is_last_chunk: chunk_index + 1 == deck.chunk_count,
        };
        let chunk = open_chunk(deck_key, position, &sealed)
            .map_err(|error| format!("The shared deck could not be opened: {error}"))?;
        content.extend_from_slice(&chunk);
    }
    Ok(content)
}
