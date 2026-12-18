//! Finding the clip a client names, and describing it the way clients see it.

use mexboard_protocol::methods::clip::{ClipKind, ClipRef, ClipSummary};
use mexboard_protocol::ResponseError;

use super::errors::{clip_not_found, from_database};
use crate::clipboard::copied_files::{content_to_paths, COPIED_FILES_MIME};
use crate::clipboard::PartialSelectClipboards;
use crate::database::Database;

/// The longest preview sent, so a list stays small even for long clips.
const PREVIEW_CHARACTERS: usize = 200;

/// The clip's row, by id or by its place in the history (1 is the newest).
pub fn find(database: &Database, clip: ClipRef) -> Result<PartialSelectClipboards, ResponseError> {
    match clip {
        ClipRef::Id(id) => database
            .get_summary_by_id(id)
            .map_err(from_database)?
            .ok_or_else(|| clip_not_found(&format!("clip {id}"))),
        ClipRef::Position(position) => {
            let (items, _) = database
                .get_all(1, position.saturating_sub(1))
                .map_err(from_database)?;
            items
                .into_iter()
                .next()
                .ok_or_else(|| clip_not_found(&format!("clip at place @{position}")))
        }
    }
}

pub fn summarize(item: &PartialSelectClipboards) -> ClipSummary {
    let kind = kind_of(item);
    ClipSummary {
        id: item.id,
        kind,
        preview: if item.is_secret {
            None
        } else {
            preview(item, kind)
        },
        is_favorite: item.is_favorite,
        is_secret: item.is_secret,
        created_at: item.created_at.parse().unwrap_or_default(),
        width: item.width,
        height: item.height,
    }
}

pub fn kind_of(item: &PartialSelectClipboards) -> ClipKind {
    match (&item.content, item.mime.as_deref()) {
        (None, _) => ClipKind::Image,
        (Some(_), Some(COPIED_FILES_MIME)) => ClipKind::Files,
        (Some(_), _) if item.is_color => ClipKind::Color,
        (Some(_), _) => ClipKind::Text,
    }
}

/// The start of the text, or the copied files' names.
fn preview(item: &PartialSelectClipboards, kind: ClipKind) -> Option<String> {
    let content = item.content.as_deref()?;
    let text = match kind {
        ClipKind::Files => content_to_paths(content)
            .iter()
            .filter_map(|path| path.file_name()?.to_str().map(String::from))
            .collect::<Vec<_>>()
            .join(", "),
        _ => content.to_string(),
    };
    Some(text.chars().take(PREVIEW_CHARACTERS).collect())
}
