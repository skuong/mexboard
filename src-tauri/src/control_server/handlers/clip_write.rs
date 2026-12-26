use mexboard_protocol::methods::clip::ClipSummary;
use mexboard_protocol::methods::clip_actions::{
    AddClipParams, ClearClipsOutput, ClearClipsParams, ClipParams, SetFavoriteParams,
};
use mexboard_protocol::methods::paste_clips::PasteClipsParams;
use mexboard_protocol::methods::Empty;
use mexboard_protocol::{ErrorCode, ResponseError};
use tauri::{AppHandle, Manager};

use super::clip_lookup::{find, summarize};
use super::errors::{clipboard_failed, from_database};
use crate::clipboard::last_chosen_separator::last_chosen_separator;
use crate::clipboard::monitoring::record_and_share_text;
use crate::clipboard::paste_clipboard_to_other_app::paste_clipboard_to_other_app;
use crate::clipboard::paste_clips_to_other_app::paste_clips_to_other_app;
use crate::clipboard::write_clipboard_item_to_system_clipboard::write_clipboard_item_to_system_clipboard;
use crate::clipboard::ClipboardManager;
use crate::control_server::notify_history_changed;
use crate::crypto;
use crate::database::Database;

/// Saves the text first, then copies it. The clipboard monitor then finds it
/// already saved, so it's shared with other devices once, from here.
pub async fn add(app: &AppHandle, params: AddClipParams) -> Result<ClipSummary, ResponseError> {
    if params.text.is_empty() {
        return Err(ResponseError::new(
            ErrorCode::InvalidRequest,
            "There's no text to copy.",
        ));
    }
    let hash = crypto::hash_bytes::hash(params.text.as_bytes());
    record_and_share_text(app, params.text.clone())
        .await
        .map_err(from_database)?;
    app.state::<ClipboardManager>()
        .write_text(params.text)
        .await
        .map_err(clipboard_failed)?;
    notify_history_changed(app);

    let database = app.state::<Database>();
    let id = database
        .find_id_by_hash(hash)
        .map_err(from_database)?
        .ok_or_else(|| ResponseError::new(ErrorCode::Internal, "The new clip wasn't saved."))?;
    let item = database.get_summary_by_id(id).map_err(from_database)?;
    item.as_ref()
        .map(summarize)
        .ok_or_else(|| ResponseError::new(ErrorCode::Internal, "The new clip wasn't saved."))
}

pub async fn copy(app: &AppHandle, params: ClipParams) -> Result<ClipSummary, ResponseError> {
    let item = find(&app.state::<Database>(), params.clip)?;
    write_clipboard_item_to_system_clipboard(item.id, app.clone())
        .await
        .map_err(clipboard_failed)?;
    Ok(summarize(&item))
}

pub async fn paste(app: &AppHandle, params: ClipParams) -> Result<Empty, ResponseError> {
    let item = find(&app.state::<Database>(), params.clip)?;
    paste_clipboard_to_other_app(item.id, app.clone())
        .await
        .map_err(clipboard_failed)?;
    Ok(Empty::default())
}

/// Pastes nothing when one of the clips isn't there, so a wrong id can't
/// leave a gap in what's pasted.
pub async fn paste_together(
    app: &AppHandle,
    params: PasteClipsParams,
) -> Result<Empty, ResponseError> {
    let ids = {
        let database = app.state::<Database>();
        params
            .clips
            .into_iter()
            .map(|clip| Ok(find(&database, clip)?.id))
            .collect::<Result<Vec<u32>, ResponseError>>()?
    };
    let separator = params
        .separator
        .unwrap_or_else(|| last_chosen_separator(app));
    paste_clips_to_other_app(ids, separator, app.clone())
        .await
        .map_err(clipboard_failed)?;
    Ok(Empty::default())
}

pub fn set_favorite(
    app: &AppHandle,
    params: SetFavoriteParams,
) -> Result<ClipSummary, ResponseError> {
    let database = app.state::<Database>();
    let mut item = find(&database, params.clip)?;
    if item.is_favorite != params.is_favorite {
        item.is_favorite = database
            .toggle_is_favorite(item.id)
            .map_err(from_database)?;
        notify_history_changed(app);
    }
    Ok(summarize(&item))
}

pub fn delete(app: &AppHandle, params: ClipParams) -> Result<ClipSummary, ResponseError> {
    let database = app.state::<Database>();
    let item = find(&database, params.clip)?;
    database.delete(item.id).map_err(from_database)?;
    notify_history_changed(app);
    Ok(summarize(&item))
}

pub fn clear(app: &AppHandle, params: ClearClipsParams) -> Result<ClearClipsOutput, ResponseError> {
    let database = app.state::<Database>();
    let counts = if params.dry_run {
        database.count_clear(params.include_favorites)
    } else {
        database.clear_history(params.include_favorites)
    }
    .map_err(from_database)?;
    if !params.dry_run {
        notify_history_changed(app);
    }
    Ok(ClearClipsOutput {
        deleted: counts.deleted,
        kept: counts.kept,
        dry_run: params.dry_run,
    })
}
