//! Previews of links, loaded only when the user presses Load preview in the
//! preview pane. Nothing here runs on its own, because a visit can use up a
//! one-time sign-in link.

mod fetch;
mod meta_tags;
mod youtube;

use base64::Engine;
use fetch::{download, secure_url, MAX_IMAGE_BYTES, MAX_PAGE_BYTES};
use reqwest::{Client, Url};
use serde::Serialize;

#[derive(Serialize, specta::Type, Default)]
#[serde(rename_all = "camelCase")]
pub struct LinkPreview {
    pub title: Option<String>,
    pub description: Option<String>,
    pub site_name: Option<String>,
    /// The channel or author, for videos.
    pub author_name: Option<String>,
    /// The preview picture as a `data:` URL, so the webview makes no request.
    pub image_data_url: Option<String>,
    /// Where the link led after redirects.
    pub final_url: String,
}

/// Visits `url` once and reads its title, description and preview picture.
#[tauri::command]
#[specta::specta]
pub async fn load_link_preview(url: String) -> Result<LinkPreview, String> {
    let url = secure_url(&url)?;
    let client = fetch::client()?;
    let (mut preview, picture_address) = if youtube::is_youtube_link(&url) {
        video_preview(&client, &url).await?
    } else {
        page_preview(&client, url).await?
    };
    if let Some(address) = picture_address {
        preview.image_data_url = picture_data_url(&client, &address).await;
    }
    Ok(preview)
}

/// A preview without its picture yet, and the address of that picture.
type PreviewAndPictureAddress = (LinkPreview, Option<String>);

async fn page_preview(client: &Client, url: Url) -> Result<PreviewAndPictureAddress, String> {
    let page = download(client, url, MAX_PAGE_BYTES).await?;
    let final_url = page.final_url.to_string();
    if !page.content_type.contains("html") {
        return Ok((
            LinkPreview {
                final_url,
                ..Default::default()
            },
            None,
        ));
    }
    let meta = meta_tags::read_page_meta(&String::from_utf8_lossy(&page.bytes));
    let picture_address = meta
        .image_url
        .and_then(|image| page.final_url.join(&image).ok());
    let preview = LinkPreview {
        title: meta.title,
        description: meta.description,
        site_name: meta.site_name,
        final_url,
        ..Default::default()
    };
    Ok((preview, picture_address.map(|address| address.to_string())))
}

async fn video_preview(client: &Client, url: &Url) -> Result<PreviewAndPictureAddress, String> {
    let answer = download(client, youtube::oembed_url(url), MAX_PAGE_BYTES).await?;
    let details: youtube::VideoDetails = serde_json::from_slice(&answer.bytes)
        .map_err(|_| "YouTube didn't describe this video".to_string())?;
    let preview = LinkPreview {
        title: details.title,
        site_name: details.provider_name,
        author_name: details.author_name,
        final_url: url.to_string(),
        ..Default::default()
    };
    Ok((preview, details.thumbnail_url))
}

/// The picture at `address` as a `data:` URL, or `None` when it can't be had.
async fn picture_data_url(client: &Client, address: &str) -> Option<String> {
    let picture = download(client, secure_url(address).ok()?, MAX_IMAGE_BYTES)
        .await
        .ok()?;
    let is_whole_picture = picture.bytes.len() < MAX_IMAGE_BYTES;
    if !picture.content_type.starts_with("image/") || !is_whole_picture {
        return None;
    }
    let media_type = picture
        .content_type
        .split(';')
        .next()
        .unwrap_or("image/png")
        .trim();
    let encoded = base64::engine::general_purpose::STANDARD.encode(&picture.bytes);
    Some(format!("data:{media_type};base64,{encoded}"))
}
