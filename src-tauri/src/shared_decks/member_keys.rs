//! Sealing the deck key to the people a deck is shared with.

use super::api_types::{DeckMember, LookedUpPerson, MemberChange, SealedDeckKey, ShareRole};
use super::deck_key::DeckKey;
use super::sharing_key::public_key_id;

/// The deck key sealed to one public key, or nothing when there is no key yet.
pub fn seal_to(
    deck_key: &DeckKey,
    deck_id: &str,
    public_key: Option<&str>,
) -> Result<SealedDeckKey, String> {
    let Some(public_key) = public_key else {
        return Ok(SealedDeckKey::default());
    };
    Ok(SealedDeckKey {
        sealed_deck_key: Some(
            deck_key
                .seal_for(public_key, deck_id)
                .map_err(|e| e.to_string())?,
        ),
        deck_key_id: Some(deck_key.key_id()),
        sealed_for_key_id: Some(public_key_id(public_key).map_err(|e| e.to_string())?),
    })
}

/// Changes that add newly looked-up people with a role.
pub fn changes_for_new_people(
    deck_key: &DeckKey,
    deck_id: &str,
    people: &[LookedUpPerson],
    role: ShareRole,
) -> Result<Vec<MemberChange>, String> {
    people
        .iter()
        .map(|person| {
            Ok(MemberChange {
                email: person.email.clone(),
                role,
                sealed: seal_to(deck_key, deck_id, person.public_key.as_deref())?,
            })
        })
        .collect()
}

/// Changes that hand the current deck key to everyone who can take it now
/// but doesn't hold it, such as someone who just set up Mexboard.
pub fn changes_for_waiting_members(
    deck_key: &DeckKey,
    deck_id: &str,
    members: &[DeckMember],
) -> Result<Vec<MemberChange>, String> {
    members
        .iter()
        .filter(|member| member.role != ShareRole::Owner && !member.holds_current_deck_key)
        .filter(|member| member.public_key.is_some())
        .map(|member| change_for_member(deck_key, deck_id, member))
        .collect()
}

/// Changes that give everyone but the removed person the new deck key. People
/// who can't take it yet stay invited and get it later.
pub fn changes_for_new_deck_key(
    deck_key: &DeckKey,
    deck_id: &str,
    members: &[DeckMember],
    removed_member_id: &str,
) -> Result<Vec<MemberChange>, String> {
    members
        .iter()
        .filter(|member| member.id != removed_member_id && member.role != ShareRole::Owner)
        .map(|member| change_for_member(deck_key, deck_id, member))
        .collect()
}

/// Keeps the member's role and seals the deck key to their current sharing key.
fn change_for_member(
    deck_key: &DeckKey,
    deck_id: &str,
    member: &DeckMember,
) -> Result<MemberChange, String> {
    Ok(MemberChange {
        email: member.email.clone(),
        role: member.role,
        sealed: seal_to(deck_key, deck_id, member.public_key.as_deref())?,
    })
}

#[cfg(test)]
#[path = "member_keys_tests.rs"]
mod tests;
