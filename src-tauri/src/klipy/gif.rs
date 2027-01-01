use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct Gif {
    pub slug: String,
    pub title: String,
    pub width: u32,
    pub height: u32,
    pub still_url: String,
    pub preview_url: Option<String>,
    pub file_url: String,
    pub blur_preview: Option<String>,
}

#[derive(Debug, Clone, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct GifPage {
    pub page: u32,
    pub has_next: bool,
    pub gifs: Vec<Gif>,
}
