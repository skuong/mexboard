//! Runs the whole sharing flow against a local server. Skipped unless
//! MEXBOARD_TEST_API points at one, with sessions for owner@example.com
//! (OWNER_TOKEN) and lina@example.com (LINA_TOKEN), who confirmed their emails,
//! and one for any other account (KEY_RESET_TOKEN), whose sync key is replaced.

use super::api_types::{ShareRole, SlidesShownInInvite};
use super::deck_access::{open_deck_key, open_deck_title};
use super::deck_key::DeckKey;
use super::deck_transfer::{download_version, upload_version, DECK_CHUNK_SIZE};
use super::member_keys::{changes_for_new_people, seal_to};
use super::reseal_sharing_key::reseal_sharing_key;
use super::sharing_context::SharingContext;
use crate::sync_encryption::server_api::SyncServer;
use crate::sync_encryption::SyncKey;

fn server(token_variable: &str) -> Option<SyncServer> {
    Some(SyncServer {
        api_base_url: std::env::var("MEXBOARD_TEST_API").ok()?,
        session_token: std::env::var(token_variable).ok()?,
    })
}

#[test]
fn a_deck_reaches_the_person_it_was_shared_with_and_no_one_else() {
    let (Some(owner_server), Some(lina_server)) = (server("OWNER_TOKEN"), server("LINA_TOKEN"))
    else {
        eprintln!("skipped: MEXBOARD_TEST_API, OWNER_TOKEN and LINA_TOKEN are not set");
        return;
    };
    tauri::async_runtime::block_on(async {
        let owner = SharingContext::with_sync_key(&owner_server, &SyncKey::from_bytes([1; 32]))
            .await
            .unwrap();
        let lina = SharingContext::with_sync_key(&lina_server, &SyncKey::from_bytes([2; 32]))
            .await
            .unwrap();

        // Two chunks, so chunk order and the last-chunk flag are exercised.
        let content: Vec<u8> = (0..DECK_CHUNK_SIZE + 1000)
            .map(|i| (i % 251) as u8)
            .collect();
        let deck_id = owner.api.create_deck().await.unwrap();
        let deck_key = DeckKey::generate();
        upload_version(&owner.api, &deck_id, &deck_key, "Ocean currents", &content)
            .await
            .unwrap();
        let own_key = seal_to(&deck_key, &deck_id, Some(&owner.key_pair.public_key())).unwrap();
        owner
            .api
            .save_own_sealed_key(&deck_id, &own_key)
            .await
            .unwrap();

        let emails = vec!["lina@example.com".to_owned(), "sam@example.com".to_owned()];
        let people = owner.api.look_up_people(&emails).await.unwrap();
        let changes =
            changes_for_new_people(&deck_key, &deck_id, &people, ShareRole::Copy).unwrap();
        let shown = SlidesShownInInvite {
            title: "Ocean currents".to_owned(),
            slide_count: 12,
            first_slide: None,
        };
        let outcome = owner
            .api
            .invite_members(&deck_id, &changes, Some(&shown))
            .await
            .unwrap();
        assert!(outcome.not_emailed.is_empty());

        let received = lina.api.list_decks().await.unwrap().decks;
        let deck = received
            .iter()
            .find(|deck| deck.id == deck_id)
            .expect("Lina sees the deck");
        assert_eq!(deck.role, ShareRole::Copy);
        assert_eq!(
            open_deck_title(&lina.key_pair, deck).as_deref(),
            Some("Ocean currents")
        );
        let lina_key = open_deck_key(&lina.key_pair, deck).unwrap();
        assert_eq!(
            download_version(&lina.api, deck, &lina_key).await.unwrap(),
            content
        );

        let details = owner.api.deck_details(&deck_id).await.unwrap();
        let members = details.members.expect("the owner sees the members");
        let sam = members
            .iter()
            .find(|member| member.email == "sam@example.com")
            .unwrap();
        assert!(!sam.has_account && !sam.holds_current_deck_key);
        let lina_member = members
            .iter()
            .find(|member| member.email == "lina@example.com")
            .unwrap();
        assert!(lina_member.holds_current_deck_key);

        // After removal, the owner sends a new version under a new deck key.
        owner
            .api
            .remove_member(&deck_id, &lina_member.id)
            .await
            .unwrap();
        let new_key = DeckKey::generate();
        upload_version(
            &owner.api,
            &deck_id,
            &new_key,
            "Ocean currents",
            b"version two",
        )
        .await
        .unwrap();
        assert!(lina.api.deck_details(&deck_id).await.is_err());
        assert!(lina.api.download_chunk(&deck_id, 2, 0).await.is_err());

        owner.api.delete_or_leave(&deck_id).await.unwrap();
        assert!(owner.api.deck_details(&deck_id).await.is_err());
    });
}

#[test]
fn shared_slides_still_open_after_the_sync_key_is_replaced() {
    let Some(server) = server("KEY_RESET_TOKEN") else {
        eprintln!("skipped: MEXBOARD_TEST_API and KEY_RESET_TOKEN are not set");
        return;
    };
    tauri::async_runtime::block_on(async {
        let old_key = SyncKey::from_bytes([1; 32]);
        let new_key = SyncKey::generate();
        let owner = SharingContext::with_sync_key(&server, &old_key)
            .await
            .unwrap();
        let deck_id = owner.api.create_deck().await.unwrap();
        let deck_key = DeckKey::generate();
        upload_version(&owner.api, &deck_id, &deck_key, "Tides", b"slides")
            .await
            .unwrap();
        let own_key = seal_to(&deck_key, &deck_id, Some(&owner.key_pair.public_key())).unwrap();
        owner
            .api
            .save_own_sealed_key(&deck_id, &own_key)
            .await
            .unwrap();

        reseal_sharing_key(&server, &old_key, &new_key)
            .await
            .unwrap();

        let owner = SharingContext::with_sync_key(&server, &new_key)
            .await
            .unwrap();
        let deck = owner.api.deck_details(&deck_id).await.unwrap().deck;
        assert_eq!(
            open_deck_title(&owner.key_pair, &deck).as_deref(),
            Some("Tides")
        );

        owner.api.delete_or_leave(&deck_id).await.unwrap();
        reseal_sharing_key(&server, &new_key, &old_key)
            .await
            .unwrap();
    });
}
