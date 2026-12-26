//! What the server's shared-deck routes send and receive. Titles and keys are
//! sealed text the server can't read.

use serde::{Deserialize, Serialize};

use super::sharing_key::SharingKeyPair;
use crate::sync_encryption::SyncKey;

/// What someone may do with a shared deck.
#[derive(Clone, Copy, Debug, Deserialize, Serialize, specta::Type, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum ShareRole {
    Owner,
    /// Open, present and save an editable copy.
    Copy,
    /// Open and present.
    View,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StoredSharingKey {
    pub sealed_private_key: String,
    pub key_id: String,
    pub sync_key_id: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SharingKeyUpload {
    pub public_key: String,
    pub sealed_private_key: String,
    pub key_id: String,
    pub sync_key_id: String,
}

impl SharingKeyUpload {
    pub fn new(pair: &SharingKeyPair, sync_key: &SyncKey) -> Self {
        Self {
            public_key: pair.public_key(),
            sealed_private_key: pair.seal_private_key(sync_key),
            key_id: pair.key_id(),
            sync_key_id: sync_key.key_id(),
        }
    }
}

/// One looked-up email.
#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LookedUpPerson {
    pub email: String,
    /// Null when the email can't receive decks yet and gets an invite instead.
    pub public_key: Option<String>,
}

#[derive(Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DeckOwner {
    pub name: String,
}

/// A deck as the caller sees it, with their own sealed copy of the deck key.
#[derive(Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DeckSummary {
    pub id: String,
    pub role: ShareRole,
    pub owner: DeckOwner,
    pub current_version: Option<u32>,
    pub chunk_count: usize,
    pub sealed_title: Option<String>,
    pub deck_key_id: Option<String>,
    pub sealed_deck_key: Option<String>,
    pub sealed_deck_key_id: Option<String>,
    pub opened_version: Option<u32>,
    pub updated_at: f64,
}

/// Someone a deck is shared with, as the owner sees them.
#[derive(Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DeckMember {
    pub id: String,
    pub email: String,
    pub name: Option<String>,
    pub role: ShareRole,
    pub has_account: bool,
    pub public_key: Option<String>,
    pub holds_current_deck_key: bool,
    pub opened_version: Option<u32>,
}

#[derive(Deserialize)]
pub struct DeckDetailsResponse {
    pub deck: DeckSummary,
    pub members: Option<Vec<DeckMember>>,
}

/// The deck key sealed to one person, and which keys those were. All empty
/// while the person can't receive it yet.
#[derive(Clone, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SealedDeckKey {
    pub sealed_deck_key: Option<String>,
    pub deck_key_id: Option<String>,
    pub sealed_for_key_id: Option<String>,
}

/// A person to add or update.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MemberChange {
    pub email: String,
    pub role: ShareRole,
    #[serde(flatten)]
    pub sealed: SealedDeckKey,
}

/// What an invite email shows of the slides. It leaves this computer unsealed,
/// so it holds only what the sharer saw and agreed to in the Share dialog.
#[derive(Clone, Debug, Deserialize, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct SlidesShownInInvite {
    pub title: String,
    pub slide_count: u32,
    /// A small PNG as base64, or null when the slide can't be made small enough.
    pub first_slide: Option<String>,
}

/// Why some people were added without getting an email.
#[derive(Clone, Copy, Debug, Deserialize, Serialize, specta::Type, PartialEq, Eq)]
#[serde(rename_all = "kebab-case")]
pub enum NotEmailedReason {
    /// The sharer hasn't confirmed their own email address yet.
    UnconfirmedAddress,
    DailyLimit,
    MailFailed,
}

/// The server's reply to adding people with an invite.
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct InviteOutcome {
    pub not_emailed: Vec<String>,
    pub reason: Option<NotEmailedReason>,
}

/// The decks an account shares or was given.
#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DeckList {
    pub decks: Vec<DeckSummary>,
    /// False while the account still has to confirm its email address, which
    /// it needs before it gets decks shared with that address.
    pub email_proven: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct VersionUpload {
    pub chunk_count: usize,
    pub size_bytes: usize,
    pub deck_key_id: String,
    pub sealed_title: String,
}
