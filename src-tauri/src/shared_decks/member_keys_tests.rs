use super::*;
use crate::shared_decks::sharing_key::SharingKeyPair;

fn member(email: &str, role: ShareRole, holds_key: bool, public_key: Option<String>) -> DeckMember {
    DeckMember {
        id: email.to_owned(),
        email: email.to_owned(),
        name: None,
        role,
        has_account: public_key.is_some(),
        public_key,
        holds_current_deck_key: holds_key,
        opened_version: None,
    }
}

#[test]
fn only_people_who_can_take_the_key_and_lack_it_get_it() {
    let newcomer = SharingKeyPair::generate();
    let members = [
        member(
            "owner@example.com",
            ShareRole::Owner,
            false,
            Some(newcomer.public_key()),
        ),
        member(
            "lina@example.com",
            ShareRole::Copy,
            true,
            Some(newcomer.public_key()),
        ),
        member("sam@example.com", ShareRole::View, false, None),
        member(
            "dara@example.com",
            ShareRole::View,
            false,
            Some(newcomer.public_key()),
        ),
    ];
    let deck_key = DeckKey::generate();
    let changes = changes_for_waiting_members(&deck_key, "deck-1", &members).unwrap();

    assert_eq!(changes.len(), 1);
    assert_eq!(changes[0].email, "dara@example.com");
    assert_eq!(changes[0].role, ShareRole::View);
    let sealed = changes[0].sealed.sealed_deck_key.as_deref().unwrap();
    assert_eq!(
        DeckKey::open(&newcomer, "deck-1", sealed).unwrap().key_id(),
        deck_key.key_id()
    );
}
