//! Opening the deck key and title of a deck this account is a member of.

use super::api_types::DeckSummary;
use super::deck_cipher::open_title;
use super::deck_key::DeckKey;
use super::sharing_key::SharingKeyPair;

pub const KEY_NOT_HERE_YET: &str =
    "This deck hasn't reached your account yet. It unlocks the next time the owner's Mexboard is online.";

/// The current deck key, when it has been sealed to our sharing key.
pub fn open_deck_key(pair: &SharingKeyPair, deck: &DeckSummary) -> Result<DeckKey, String> {
    let (Some(sealed), Some(current_id)) = (&deck.sealed_deck_key, &deck.deck_key_id) else {
        return Err(KEY_NOT_HERE_YET.to_owned());
    };
    if deck.sealed_deck_key_id.as_ref() != Some(current_id) {
        return Err(KEY_NOT_HERE_YET.to_owned());
    }
    let key = DeckKey::open(pair, &deck.id, sealed).map_err(|_| KEY_NOT_HERE_YET.to_owned())?;
    if &key.key_id() != current_id {
        return Err(KEY_NOT_HERE_YET.to_owned());
    }
    Ok(key)
}

/// The deck's title, or None while its key hasn't reached us.
pub fn open_deck_title(pair: &SharingKeyPair, deck: &DeckSummary) -> Option<String> {
    let key = open_deck_key(pair, deck).ok()?;
    open_title(&key, &deck.id, deck.sealed_title.as_deref()?).ok()
}
