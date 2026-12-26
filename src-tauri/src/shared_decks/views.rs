//! What the sharing commands return to the app's screens.

use serde::Serialize;

use super::api_types::{DeckMember, DeckSummary, NotEmailedReason, ShareRole};

#[derive(Clone, Copy, Debug, Serialize, specta::Type, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub enum SharePersonState {
    /// Holds the current deck key and can open the slides.
    Ready,
    /// The email has no Mexboard account yet.
    WaitingForAccount,
    /// Has an account, but no sharing key yet, or a new one since.
    WaitingForKey,
}

#[derive(Clone, Debug, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct SharePerson {
    pub id: String,
    pub email: String,
    pub name: Option<String>,
    pub role: ShareRole,
    pub state: SharePersonState,
    pub has_opened_current_version: bool,
}

/// A drawing's share as its owner sees it in the Share dialog.
#[derive(Clone, Debug, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct DrawingShare {
    pub deck_id: String,
    pub version: Option<u32>,
    pub has_unshared_changes: bool,
    pub people: Vec<SharePerson>,
}

/// What came of adding people in the Share dialog.
#[derive(Clone, Debug, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct InviteResult {
    pub share: DrawingShare,
    /// People who were added, but got no email.
    pub not_emailed: Vec<String>,
    /// Why they got no email, or null when everyone did.
    pub reason: Option<NotEmailedReason>,
}

/// The Shared with me list.
#[derive(Clone, Debug, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct ReceivedDecks {
    pub decks: Vec<ReceivedDeck>,
    /// False while the account still has to confirm its email address, which
    /// it needs before decks shared with that address show here.
    pub email_proven: bool,
}

/// A deck someone shared with this account, for the Shared with me list.
#[derive(Clone, Debug, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct ReceivedDeck {
    pub deck_id: String,
    /// Null while the deck key hasn't reached this account yet.
    pub title: Option<String>,
    pub owner_name: String,
    pub role: ShareRole,
    pub version: Option<u32>,
    pub is_new_version: bool,
    pub can_open: bool,
    pub updated_at: f64,
}

#[derive(Clone, Debug, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct OpenedSharedDeck {
    pub deck_id: String,
    pub title: String,
    pub owner_name: String,
    pub role: ShareRole,
    pub version: u32,
    /// The `.excalidraw` document.
    pub content: String,
}

pub fn to_share_person(member: &DeckMember, current_version: Option<u32>) -> SharePerson {
    let state = if member.role == ShareRole::Owner || member.holds_current_deck_key {
        SharePersonState::Ready
    } else if member.has_account {
        SharePersonState::WaitingForKey
    } else {
        SharePersonState::WaitingForAccount
    };
    SharePerson {
        id: member.id.clone(),
        email: member.email.clone(),
        name: member.name.clone(),
        role: member.role,
        state,
        has_opened_current_version: current_version.is_some()
            && member.opened_version == current_version,
    }
}

pub fn to_received_deck(deck: &DeckSummary, title: Option<String>) -> ReceivedDeck {
    ReceivedDeck {
        deck_id: deck.id.clone(),
        can_open: title.is_some(),
        title,
        owner_name: deck.owner.name.clone(),
        role: deck.role,
        version: deck.current_version,
        is_new_version: deck.opened_version.is_some()
            && deck.opened_version != deck.current_version,
        updated_at: deck.updated_at,
    }
}
