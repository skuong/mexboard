//! "Copy into Mexboard" on mexboard.com opens mexboard://library/<deck id>.
//! The app downloads the deck's drawing file, checks it against the hash the
//! server recorded when it was published, and saves it as a new drawing.

use serde::Deserialize;
use sha2::{Digest, Sha256};
use std::sync::LazyLock;
use std::time::Duration;
use tauri::{command, AppHandle, Emitter};

use crate::shared_decks::received_copy::save_as_new_drawing;
use crate::sync_encryption::server_api::SyncServer;

static HTTP: LazyLock<reqwest::Client> = LazyLock::new(|| {
    reqwest::Client::builder()
        .timeout(Duration::from_secs(120))
        .build()
        .expect("a client with only a timeout set always builds")
});

#[derive(Deserialize)]
struct LibraryCopy {
    title: String,
    sha256: String,
    drawing: String,
}

/// Deck ids are UUIDs made by the server; anything else never reaches the URL.
fn is_deck_id(value: &str) -> bool {
    !value.is_empty()
        && value.len() <= 64
        && value.chars().all(|c| c.is_ascii_hexdigit() || c == '-')
}

fn sha256_hex(text: &str) -> String {
    Sha256::digest(text.as_bytes())
        .iter()
        .map(|byte| format!("{byte:02x}"))
        .collect()
}

async fn download_copy(server: &SyncServer, deck_id: &str) -> Result<LibraryCopy, String> {
    let base = server.api_base_url.trim_end_matches('/');
    let response = HTTP
        .get(format!("{base}/api/library/copies/{deck_id}"))
        .bearer_auth(&server.session_token)
        .send()
        .await
        .map_err(|error| format!("Mexboard's server could not be reached: {error}"))?;
    if !response.status().is_success() {
        return Err("This deck can't be copied. Its author may have turned copies off.".into());
    }
    let text = response.text().await.map_err(|error| error.to_string())?;
    serde_json::from_str(&text)
        .map_err(|error| format!("The server sent an unexpected reply: {error}"))
}

/// Saves a library deck as "Copy of <title>" and returns the new drawing's file name.
#[command]
#[specta::specta]
pub async fn copy_library_deck(
    app: AppHandle,
    server: SyncServer,
    deck_id: String,
) -> Result<String, String> {
    if !is_deck_id(&deck_id) {
        return Err("That link doesn't name a deck.".into());
    }
    let copy = download_copy(&server, &deck_id).await?;
    if sha256_hex(&copy.drawing) != copy.sha256 {
        return Err(
            "The downloaded deck didn't match the published one, so it wasn't saved.".into(),
        );
    }
    let file_name = save_as_new_drawing(&app, &copy.title, &copy.drawing)?;
    let _ = app.emit("drawings::changed", ());
    Ok(file_name)
}

#[cfg(test)]
mod tests {
    use super::{is_deck_id, sha256_hex};

    #[test]
    fn accepts_only_server_made_ids() {
        assert!(is_deck_id("8eb0e293-872b-4bf9-be49-3ecd3fbb71da"));
        assert!(!is_deck_id("../../etc"));
        assert!(!is_deck_id("abc?x=1"));
        assert!(!is_deck_id(""));
    }

    #[test]
    fn hashes_like_the_server() {
        assert_eq!(
            sha256_hex("abc"),
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
    }
}
