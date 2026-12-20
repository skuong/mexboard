//! Commands that change who has a shared drawing, and how.

use tauri::{command, AppHandle};

use super::api_types::{DeckMember, MemberChange, ShareRole};
use super::deck_key::DeckKey;
use super::deck_transfer::upload_version;
use super::local_shares::{content_hash, remember_share, LocalShare};
use super::member_keys::{changes_for_new_deck_key, seal_to};
use super::owned_drawing::{load_owned_share, read_drawing_file, to_drawing_share};
use super::share_commands::ONLY_VIEW_OR_COPY;
use super::sharing_context::SharingContext;
use super::views::DrawingShare;
use crate::sync_encryption::server_api::SyncServer;

/// Changes one person between Can view and Can copy.
#[command]
#[specta::specta]
pub async fn change_share_role(
    app: AppHandle,
    server: SyncServer,
    file_name: String,
    member_id: String,
    role: ShareRole,
) -> Result<DrawingShare, String> {
    if role == ShareRole::Owner {
        return Err(ONLY_VIEW_OR_COPY.to_owned());
    }
    let context = SharingContext::start(&app, &server).await?;
    let share = load_owned_share(&app, &context, &file_name).await?;
    let member = find_member(share.details.members.as_deref(), &member_id)?;
    let change = MemberChange {
        email: member.email.clone(),
        role,
        sealed: seal_to(
            &share.deck_key,
            &share.local.deck_id,
            member.public_key.as_deref(),
        )?,
    };
    context
        .api
        .save_members(&share.local.deck_id, &[change])
        .await?;
    let drawing = read_drawing_file(&app, &file_name)?;
    let share = load_owned_share(&app, &context, &file_name).await?;
    Ok(to_drawing_share(&share, &drawing))
}

/// Removes someone, then sends the drawing again under a new deck key, so
/// later versions are out of their reach. Copies they already opened stay
/// with them.
#[command]
#[specta::specta]
pub async fn remove_share_person(
    app: AppHandle,
    server: SyncServer,
    file_name: String,
    member_id: String,
) -> Result<DrawingShare, String> {
    let context = SharingContext::start(&app, &server).await?;
    let share = load_owned_share(&app, &context, &file_name).await?;
    let deck_id = share.local.deck_id.clone();
    find_member(share.details.members.as_deref(), &member_id)?;
    context.api.remove_member(&deck_id, &member_id).await?;

    let drawing = read_drawing_file(&app, &file_name)?;
    let new_key = DeckKey::generate();
    upload_version(
        &context.api,
        &deck_id,
        &new_key,
        &drawing.title,
        &drawing.content,
    )
    .await?;
    let own_key = seal_to(&new_key, &deck_id, Some(&context.key_pair.public_key()))?;
    context.api.save_own_sealed_key(&deck_id, &own_key).await?;

    let remaining = share.details.members.unwrap_or_default();
    let changes = changes_for_new_deck_key(&new_key, &deck_id, &remaining, &member_id)?;
    if !changes.is_empty() {
        context.api.save_members(&deck_id, &changes).await?;
    }
    let local = LocalShare {
        deck_id,
        uploaded_hash: content_hash(&drawing.content),
    };
    remember_share(&app, &drawing.file_name, local)?;
    let share = load_owned_share(&app, &context, &file_name).await?;
    Ok(to_drawing_share(&share, &drawing))
}

fn find_member<'a>(
    members: Option<&'a [DeckMember]>,
    member_id: &str,
) -> Result<&'a DeckMember, String> {
    members
        .unwrap_or_default()
        .iter()
        .find(|member| member.id == member_id && member.role != ShareRole::Owner)
        .ok_or_else(|| "That person no longer has this drawing.".to_owned())
}
