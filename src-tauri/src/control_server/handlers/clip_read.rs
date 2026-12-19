use base64::Engine;
use mexboard_protocol::methods::clip::{
    ClipContent, ClipPage, ClipWithContent, GetClipParams, ListClipsParams,
};
use mexboard_protocol::{ErrorCode, ResponseError};
use tauri::{AppHandle, Manager};

use super::clip_lookup::{find, summarize};
use super::errors::{clipboard_failed, from_database};
use crate::clipboard::history_item::HistoryContent;
use crate::control_server::caller::Caller;
use crate::database::Database;

const DEFAULT_PAGE_SIZE: u8 = 20;
const LARGEST_PAGE_SIZE: u8 = 100;

pub fn list(app: &AppHandle, params: ListClipsParams) -> Result<ClipPage, ResponseError> {
    let database = app.state::<Database>();
    let limit = params
        .limit
        .unwrap_or(DEFAULT_PAGE_SIZE)
        .clamp(1, LARGEST_PAGE_SIZE);
    let search = params
        .search
        .as_deref()
        .map(str::trim)
        .filter(|query| !query.is_empty());
    let (items, total) = match (search, params.favorites_only) {
        (Some(_), true) => {
            return Err(ResponseError::new(
                ErrorCode::InvalidRequest,
                "Search and favorites can't be combined yet.",
            )
            .with_hint("Search all clips, or list only the favorites."))
        }
        (Some(query), false) => database
            .search(query, limit, params.offset)
            .map_err(from_database)?,
        (None, true) => database
            .get_favorites(limit, params.offset)
            .map_err(from_database)?,
        (None, false) => database
            .get_all(limit, params.offset)
            .map_err(from_database)?,
    };
    let end = params.offset + items.len() as u32;
    Ok(ClipPage {
        items: items.iter().map(summarize).collect(),
        total,
        next_offset: (end < total).then_some(end),
    })
}

/// A secret clip's content is sent only when the client asks to reveal it,
/// which `mxb` allows only for a person at a terminal, and never to an agent.
pub fn get(
    app: &AppHandle,
    caller: &Caller,
    params: GetClipParams,
) -> Result<ClipWithContent, ResponseError> {
    let database = app.state::<Database>();
    let item = find(&database, params.clip)?;
    if item.is_secret && caller.is_agent() {
        return Err(ResponseError::new(
            ErrorCode::SecretHidden,
            format!(
                "Clip {} is secret, and agents never see secret clips.",
                item.id
            ),
        ));
    }
    if item.is_secret && !params.reveal {
        return Err(ResponseError::new(
            ErrorCode::NeedsTerminal,
            format!("Clip {} is secret.", item.id),
        )
        .with_hint("To see it yourself, run `mxb clip get --reveal` in a terminal."));
    }
    let content = match HistoryContent::load(&database, item.id).map_err(clipboard_failed)? {
        HistoryContent::Text(text) => ClipContent::Text { text },
        HistoryContent::Files(paths) => ClipContent::Files {
            paths: paths
                .iter()
                .map(|path| path.display().to_string())
                .collect(),
        },
        HistoryContent::Image(image) => ClipContent::Image {
            png_base64: encode_png(image)?,
        },
    };
    Ok(ClipWithContent {
        clip: summarize(&item),
        content,
    })
}

fn encode_png(image: crate::clipboard::ClipboardImage) -> Result<String, ResponseError> {
    let failed = |error: String| {
        ResponseError::new(
            ErrorCode::Internal,
            format!("The image couldn't be read: {error}"),
        )
    };
    let buffer = image::RgbaImage::from_raw(image.width, image.height, image.rgba)
        .ok_or_else(|| failed("its size doesn't match its pixels".to_string()))?;
    let mut png = std::io::Cursor::new(Vec::new());
    buffer
        .write_to(&mut png, image::ImageFormat::Png)
        .map_err(|error| failed(error.to_string()))?;
    Ok(base64::engine::general_purpose::STANDARD.encode(png.into_inner()))
}
