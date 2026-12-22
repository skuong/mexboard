use serde::{Deserialize, Serialize};

/// One GIF, reduced to what the GIF tab needs.
///
/// The grid shows `still_url` (a small JPEG, a few KB) and plays
/// `preview_url` (a small MP4) only for the GIF the user points at. Animated
/// GIF or WebP files are never shown in the grid, because the webview keeps
/// every decoded frame of them in memory.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct Gif {
    pub slug: String,
    pub title: String,
    /// Size of the still, used to lay out the grid before anything loads.
    pub width: u32,
    pub height: u32,
    pub still_url: String,
    /// `None` when KLIPY has no MP4 for this GIF; the still is shown instead.
    pub preview_url: Option<String>,
    /// The full GIF file that gets pasted or dragged into other apps.
    pub file_url: String,
    /// A tiny blurred image (data URL) to show while the still loads.
    pub blur_preview: Option<String>,
}

/// One page of trending or search results.
#[derive(Debug, Clone, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct GifPage {
    pub page: u32,
    pub has_next: bool,
    pub gifs: Vec<Gif>,
}
