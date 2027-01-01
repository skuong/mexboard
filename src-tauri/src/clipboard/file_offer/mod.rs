#[cfg(target_os = "linux")]
mod linux;

use super::ClipboardManager;
use std::path::PathBuf;

#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
pub struct FileOffer<'a> {
    pub paths: &'a [PathBuf],
    pub web_copy: Option<WebCopy<'a>>,
}

#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
pub struct WebCopy<'a> {
    pub url: &'a str,
    pub title: &'a str,
}

pub async fn write_file_offer(
    manager: &ClipboardManager,
    offer: FileOffer<'_>,
) -> Result<(), String> {
    #[cfg(target_os = "linux")]
    return linux::write_file_offer(manager, offer).await;

    #[cfg(not(target_os = "linux"))]
    return manager.write_file_list(offer.paths).await;
}
