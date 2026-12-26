//! Commands the Share dialog calls for a drawing this account owns.

use tauri::{command, AppHandle};

use super::api_types::{ShareRole, SlidesShownInInvite};
use super::deck_transfer::upload_version;
use super::local_shares::{content_hash, forget_drawing, remember_share, LocalShare};
use super::member_keys::changes_for_new_people;
use super::owned_drawing::{load_owned_share, read_drawing_file, to_drawing_share, NOT_SHARED};
use super::sharing_context::SharingContext;
use super::start_share::start_sharing_drawing;
use super::views::{DrawingShare, InviteResult};
use super::waiting_keys::hand_out_waiting_keys;
use crate::sync_encryption::server_api::SyncServer;

pub const ONLY_VIEW_OR_COPY: &str = "People can view or copy a shared drawing; only you own it.";

/// The drawing's share, or None when it isn't shared. Hands the deck key to
/// anyone who has set up Mexboard since they were invited.
#[command]
#[specta::specta]
pub async fn get_drawing_share(
    app: AppHandle,
    server: SyncServer,
    file_name: String,
) -> Result<Option<DrawingShare>, String> {
    let context = SharingContext::start(&app, &server).await?;
    let share = match load_owned_share(&app, &context, &file_name).await {
        Ok(share) => share,
        Err(error) if error == NOT_SHARED => return Ok(None),
        Err(error) => return Err(error),
    };
    let share = if hand_out_waiting_keys(&context, &share.local.deck_id).await? {
        load_owned_share(&app, &context, &file_name).await?
    } else {
        share
    };
    let drawing = read_drawing_file(&app, &file_name)?;
    Ok(Some(to_drawing_share(&share, &drawing)))
}

/// Shares the drawing with these emails, starting a share when there is none,
/// and has the server email the new people. `shown` is what the email may show.
#[command]
#[specta::specta]
pub async fn share_drawing(
    app: AppHandle,
    server: SyncServer,
    file_name: String,
    emails: Vec<String>,
    role: ShareRole,
    shown: Option<SlidesShownInInvite>,
) -> Result<InviteResult, String> {
    if role == ShareRole::Owner {
        return Err(ONLY_VIEW_OR_COPY.to_owned());
    }
    let context = SharingContext::start(&app, &server).await?;
    let drawing = read_drawing_file(&app, &file_name)?;
    let (deck_id, deck_key) = match load_owned_share(&app, &context, &file_name).await {
        Ok(share) => (share.local.deck_id, share.deck_key),
        Err(error) if error == NOT_SHARED => {
            start_sharing_drawing(&app, &context, &drawing).await?
        }
        Err(error) => return Err(error),
    };
    let people = context.api.look_up_people(&emails).await?;
    let changes = changes_for_new_people(&deck_key, &deck_id, &people, role)?;
    let outcome = context
        .api
        .invite_members(&deck_id, &changes, shown.as_ref())
        .await?;
    let share = load_owned_share(&app, &context, &drawing.file_name).await?;
    Ok(InviteResult {
        share: to_drawing_share(&share, &drawing),
        not_emailed: outcome.not_emailed,
        reason: outcome.reason,
    })
}

/// Uploads the drawing as saved now, so everyone gets the new version.
#[command]
#[specta::specta]
pub async fn send_drawing_update(
    app: AppHandle,
    server: SyncServer,
    file_name: String,
) -> Result<DrawingShare, String> {
    let context = SharingContext::start(&app, &server).await?;
    let drawing = read_drawing_file(&app, &file_name)?;
    let share = load_owned_share(&app, &context, &file_name).await?;
    let deck_id = share.local.deck_id.clone();
    upload_version(
        &context.api,
        &deck_id,
        &share.deck_key,
        &drawing.title,
        &drawing.content,
    )
    .await?;
    let uploaded = LocalShare {
        deck_id,
        uploaded_hash: content_hash(&drawing.content),
    };
    remember_share(&app, &drawing.file_name, uploaded)?;
    let share = load_owned_share(&app, &context, &drawing.file_name).await?;
    Ok(to_drawing_share(&share, &drawing))
}

/// Stops sharing: the server deletes the deck, and nobody can download it again.
#[command]
#[specta::specta]
pub async fn stop_sharing_drawing(
    app: AppHandle,
    server: SyncServer,
    file_name: String,
) -> Result<(), String> {
    let context = SharingContext::start(&app, &server).await?;
    let share = load_owned_share(&app, &context, &file_name).await?;
    context.api.delete_or_leave(&share.local.deck_id).await?;
    forget_drawing(&app, &file_name)
}
