//! Downloads a public deck's drawing file and checks it against the hash the
//! server recorded when it was published.

use serde::Deserialize;
use sha2::{Digest, Sha256};
use std::sync::LazyLock;
use std::time::Duration;

pub static HTTP: LazyLock<reqwest::Client> = LazyLock::new(|| {
    reqwest::Client::builder()
        .timeout(Duration::from_secs(120))
        .build()
        .expect("a client with only a timeout set always builds")
});

#[derive(Deserialize)]
pub struct DownloadedDrawing {
    pub title: String,
    sha256: String,
    pub drawing: String,
}

/// Deck ids are UUIDs made by the server; anything else never reaches the URL.
pub fn check_deck_id(value: &str) -> Result<(), String> {
    let is_deck_id = !value.is_empty()
        && value.len() <= 64
        && value.chars().all(|c| c.is_ascii_hexdigit() || c == '-');
    is_deck_id
        .then_some(())
        .ok_or_else(|| "That link doesn't name a deck.".into())
}

fn sha256_hex(text: &str) -> String {
    Sha256::digest(text.as_bytes())
        .iter()
        .map(|byte| format!("{byte:02x}"))
        .collect()
}

pub async fn download_drawing(
    request: reqwest::RequestBuilder,
    refusal: &str,
) -> Result<DownloadedDrawing, String> {
    let response = request
        .send()
        .await
        .map_err(|error| format!("Mexboard's server could not be reached: {error}"))?;
    if !response.status().is_success() {
        return Err(refusal.to_owned());
    }
    let reply = response.text().await.map_err(|error| error.to_string())?;
    let download: DownloadedDrawing = serde_json::from_str(&reply)
        .map_err(|error| format!("The server sent an unexpected reply: {error}"))?;
    if sha256_hex(&download.drawing) != download.sha256 {
        return Err(
            "The downloaded deck didn't match the published one, so it wasn't saved.".into(),
        );
    }
    Ok(download)
}

#[cfg(test)]
mod tests {
    use super::{check_deck_id, sha256_hex};

    #[test]
    fn accepts_only_server_made_ids() {
        assert!(check_deck_id("8eb0e293-872b-4bf9-be49-3ecd3fbb71da").is_ok());
        assert!(check_deck_id("../../etc").is_err());
        assert!(check_deck_id("abc?x=1").is_err());
        assert!(check_deck_id("").is_err());
    }

    #[test]
    fn hashes_like_the_server() {
        assert_eq!(
            sha256_hex("abc"),
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
    }
}
