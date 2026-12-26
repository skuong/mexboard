//! Commands for decks other people shared with this account.

use tauri::{command, AppHandle, Emitter};

use super::api_types::{DeckList, ShareRole};
use super::deck_access::{open_deck_key, open_deck_title};
use super::deck_cipher::open_title;
use super::deck_transfer::download_version;
use super::received_copy::save_as_new_drawing;
use super::sharing_context::SharingContext;
use super::views::{to_received_deck, OpenedSharedDeck, ReceivedDeck, ReceivedDecks};
use super::waiting_keys::hand_out_waiting_keys;
use crate::sync_encryption::server_api::SyncServer;

/// Decks shared with this account, newest first. Also hands the deck key of
/// this account's own decks to anyone who can take it now, so the app calls it
/// in the background too, whenever the server says something changed.
#[command]
#[specta::specta]
pub async fn list_received_decks(
    app: AppHandle,
    server: SyncServer,
) -> Result<ReceivedDecks, String> {
    let context = SharingContext::start(&app, &server).await?;
    let DeckList {
        decks,
        email_proven,
    } = context.api.list_decks().await?;
    for owned in decks.iter().filter(|deck| deck.role == ShareRole::Owner) {
        if let Err(error) = hand_out_waiting_keys(&context, &owned.id).await {
            log::warn!("Could not hand out the key of deck {}: {error}", owned.id);
        }
    }
    let mut received: Vec<ReceivedDeck> = decks
        .iter()
        .filter(|deck| deck.role != ShareRole::Owner)
        .map(|deck| to_received_deck(deck, open_deck_title(&context.key_pair, deck)))
        .collect();
    received.sort_by(|a, b| b.updated_at.total_cmp(&a.updated_at));
    Ok(ReceivedDecks {
        decks: received,
        email_proven,
    })
}

/// Downloads and opens a deck someone shared, to view or present it.
#[command]
#[specta::specta]
pub async fn open_received_deck(
    app: AppHandle,
    server: SyncServer,
    deck_id: String,
) -> Result<OpenedSharedDeck, String> {
    let context = SharingContext::start(&app, &server).await?;
    let deck = context.api.deck_details(&deck_id).await?.deck;
    let deck_key = open_deck_key(&context.key_pair, &deck)?;
    let content = download_version(&context.api, &deck, &deck_key).await?;
    let title = open_title(
        &deck_key,
        &deck.id,
        deck.sealed_title.as_deref().unwrap_or_default(),
    )
    .unwrap_or_else(|_| "Shared presentation".to_owned());
    if let Err(error) = context.api.mark_opened(&deck_id).await {
        log::warn!("Could not note that deck {deck_id} was opened: {error}");
    }
    Ok(OpenedSharedDeck {
        deck_id,
        title,
        owner_name: deck.owner.name,
        role: deck.role,
        version: deck.current_version.unwrap_or_default(),
        content: String::from_utf8(content)
            .map_err(|_| "The shared deck is damaged.".to_owned())?,
    })
}

/// Saves an editable copy among this account's drawings, when the owner allows it.
#[command]
#[specta::specta]
pub async fn save_received_deck_copy(
    app: AppHandle,
    server: SyncServer,
    deck_id: String,
) -> Result<String, String> {
    let opened = open_received_deck(app.clone(), server, deck_id).await?;
    if opened.role != ShareRole::Copy {
        return Err("The owner lets you view this deck, not copy it.".to_owned());
    }
    let file_name = save_as_new_drawing(&app, &opened.title, &opened.content)?;
    let _ = app.emit("drawings::changed", ());
    Ok(file_name)
}

/// Leaves a deck someone shared, so it no longer shows here.
#[command]
#[specta::specta]
pub async fn leave_received_deck(server: SyncServer, deck_id: String) -> Result<(), String> {
    super::api::SharedDecksApi { server: &server }
        .delete_or_leave(&deck_id)
        .await
}
