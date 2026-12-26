//! Calls that upload and download deck versions, and change who has a deck.

use reqwest::Method;
use serde_json::Value;

use super::api::{with_json, SharedDecksApi};
use super::api_types::{
    InviteOutcome, MemberChange, SealedDeckKey, SlidesShownInInvite, VersionUpload,
};

impl SharedDecksApi<'_> {
    pub async fn start_version(
        &self,
        deck_id: &str,
        upload: &VersionUpload,
    ) -> Result<u32, String> {
        let request = with_json(
            self.request(Method::POST, &format!("/shared-decks/{deck_id}/versions")),
            upload,
        );
        let body: Value = Self::json(request).await?;
        body["version"]
            .as_u64()
            .map(|version| version as u32)
            .ok_or_else(|| "The server sent no version".into())
    }

    pub async fn upload_chunk(
        &self,
        deck_id: &str,
        version: u32,
        index: usize,
        sealed: Vec<u8>,
    ) -> Result<(), String> {
        let path = format!("/shared-decks/{deck_id}/versions/{version}/chunks/{index}");
        Self::send(self.request(Method::PUT, &path).body(sealed))
            .await
            .map(drop)
    }

    pub async fn finish_version(&self, deck_id: &str, version: u32) -> Result<(), String> {
        let path = format!("/shared-decks/{deck_id}/versions/{version}/finish");
        Self::send(self.request(Method::POST, &path))
            .await
            .map(drop)
    }

    pub async fn download_chunk(
        &self,
        deck_id: &str,
        version: u32,
        index: usize,
    ) -> Result<Vec<u8>, String> {
        let path = format!("/shared-decks/{deck_id}/versions/{version}/chunks/{index}");
        let response = Self::send(self.request(Method::GET, &path)).await?;
        let bytes = response.bytes().await.map_err(|error| error.to_string())?;
        Ok(bytes.to_vec())
    }

    pub async fn save_members(
        &self,
        deck_id: &str,
        changes: &[MemberChange],
    ) -> Result<(), String> {
        let body = serde_json::json!({ "members": changes });
        let request = with_json(
            self.request(Method::PUT, &format!("/shared-decks/{deck_id}/members")),
            &body,
        );
        Self::send(request).await.map(drop)
    }

    /// Adds people and emails those who don't have an invite to this deck yet.
    pub async fn invite_members(
        &self,
        deck_id: &str,
        changes: &[MemberChange],
        shown: Option<&SlidesShownInInvite>,
    ) -> Result<InviteOutcome, String> {
        let body = serde_json::json!({ "members": changes, "invite": { "shown": shown } });
        let path = format!("/shared-decks/{deck_id}/members");
        Self::json(with_json(self.request(Method::PUT, &path), &body)).await
    }

    /// Saves the deck key sealed to the owner's own sharing key.
    pub async fn save_own_sealed_key(
        &self,
        deck_id: &str,
        sealed: &SealedDeckKey,
    ) -> Result<(), String> {
        let path = format!("/shared-decks/{deck_id}/members/me/key");
        Self::send(with_json(self.request(Method::PUT, &path), sealed))
            .await
            .map(drop)
    }

    pub async fn remove_member(&self, deck_id: &str, member_id: &str) -> Result<(), String> {
        let path = format!("/shared-decks/{deck_id}/members/{member_id}");
        Self::send(self.request(Method::DELETE, &path))
            .await
            .map(drop)
    }
}
