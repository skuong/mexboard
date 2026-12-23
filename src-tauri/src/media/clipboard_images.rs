//! The `image://` routes that serve clipboard items' pictures to the webview.

use super::image_protocol_handler::{image_response, query_param, status_response};
use crate::clipboard::copied_file_details::{copied_file_paths, is_picture_file};
use crate::database::Database;
use tauri::{http::Response, http::StatusCode, Manager, UriSchemeResponder};

/// Larger picture files are left out of the preview, so a huge file can't stall it.
const MAX_COPIED_PICTURE_BYTES: u64 = 30 * 1024 * 1024;

/// `/preview?id=<clipboard id>`: an image item's small preview, as WebP.
pub fn clipboard_preview(app: &tauri::AppHandle, query: &str, responder: UriSchemeResponder) {
    respond_with_item_image(app, query, responder, Database::get_preview_by_id);
}

/// `/full?id=<clipboard id>`: an image item's whole stored picture, as WebP.
pub fn clipboard_full_image(app: &tauri::AppHandle, query: &str, responder: UriSchemeResponder) {
    respond_with_item_image(app, query, responder, Database::get_image_by_id);
}

fn respond_with_item_image(
    app: &tauri::AppHandle,
    query: &str,
    responder: UriSchemeResponder,
    load: fn(&Database, u32) -> crate::database::Result<Option<Vec<u8>>>,
) {
    let Some(id) = query_number(query, "id") else {
        responder.respond(status_response(StatusCode::BAD_REQUEST));
        return;
    };
    let response = match load(&app.state::<Database>(), id) {
        Ok(Some(bytes)) => image_response("image/webp", bytes),
        Ok(None) => status_response(StatusCode::NOT_FOUND),
        Err(error) => {
            log::error!("Failed to load the picture of clipboard item {id}: {error}");
            status_response(StatusCode::INTERNAL_SERVER_ERROR)
        }
    };
    responder.respond(response);
}

/// `/copied-file?id=<clipboard id>&index=<n>`: the n-th file of a copied-files
/// item, when it is a picture. Only paths kept in that item can be read.
pub fn copied_picture_file(app: &tauri::AppHandle, query: &str, responder: UriSchemeResponder) {
    let (Some(id), Some(index)) = (query_number(query, "id"), query_number(query, "index")) else {
        responder.respond(status_response(StatusCode::BAD_REQUEST));
        return;
    };
    let paths = copied_file_paths(&app.state::<Database>(), id).unwrap_or_default();
    let response = match paths.get(index as usize) {
        Some(path) if is_picture_file(path) => read_picture_file(path),
        _ => status_response(StatusCode::NOT_FOUND),
    };
    responder.respond(response);
}

fn read_picture_file(path: &std::path::Path) -> Response<Vec<u8>> {
    let is_small_enough =
        std::fs::metadata(path).is_ok_and(|m| m.len() <= MAX_COPIED_PICTURE_BYTES);
    if !is_small_enough {
        return status_response(StatusCode::NOT_FOUND);
    }
    match std::fs::read(path) {
        Ok(bytes) => image_response(picture_content_type(path), bytes),
        Err(_) => status_response(StatusCode::NOT_FOUND),
    }
}

fn picture_content_type(path: &std::path::Path) -> &'static str {
    let extension = path
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("")
        .to_ascii_lowercase();
    match extension.as_str() {
        "jpg" | "jpeg" => "image/jpeg",
        "gif" => "image/gif",
        "webp" => "image/webp",
        "bmp" => "image/bmp",
        "avif" => "image/avif",
        "svg" => "image/svg+xml",
        _ => "image/png",
    }
}

fn query_number(query: &str, name: &str) -> Option<u32> {
    query_param(query, name)?.parse().ok()
}
