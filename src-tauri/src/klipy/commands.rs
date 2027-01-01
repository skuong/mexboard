use super::client::{fetch_page, Feed};
use super::error::KlipyError;
use super::gif::{Gif, GifPage};
use crate::clipboard::{ClipboardManager, WebCopy};
use crate::commands::download_media;
use crate::utils::simulate_ctrl_v::simulate_ctrl_v;
use tauri::{AppHandle, Manager, State};

#[tauri::command]
#[specta::specta]
pub async fn get_trending_gifs(page: u32) -> Result<GifPage, KlipyError> {
    fetch_page(Feed::Trending, page.max(1)).await
}

#[tauri::command]
#[specta::specta]
pub async fn search_gifs(query: String, page: u32) -> Result<GifPage, KlipyError> {
    fetch_page(Feed::Search(query.trim()), page.max(1)).await
}

#[tauri::command]
#[specta::specta]
pub async fn paste_gif_to_other_app(
    gif: Gif,
    manager: State<'_, ClipboardManager>,
    app_handle: AppHandle,
) -> Result<(), String> {
    let media = download_media(gif.file_url.clone(), Some(gif.slug.clone())).await?;
    let web_copy = WebCopy {
        url: &gif.file_url,
        title: &gif.title,
    };
    manager
        .write_downloaded_file(media.file_path.into(), web_copy)
        .await?;

    if let Some(window) = app_handle.get_webview_window("main") {
        let _ = window.hide();
    }
    simulate_ctrl_v().await
}
