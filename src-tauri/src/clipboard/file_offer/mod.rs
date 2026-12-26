//! Puts files on the clipboard so other apps paste the files themselves, the
//! way a file manager's "Copy" does, including apps that run in a sandbox.

#[cfg(target_os = "linux")]
mod linux;

use super::ClipboardManager;
use std::path::PathBuf;

/// Files to put on the clipboard, and optionally where they came from on the
/// web, for apps that paste text or HTML rather than files.
// Only Linux offers the web copy; macOS and Windows get the files alone.
#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
pub struct FileOffer<'a> {
    pub paths: &'a [PathBuf],
    pub web_copy: Option<WebCopy<'a>>,
}

/// The web address a downloaded file came from, such as a GIF's URL on KLIPY.
/// Text editors then paste the address, and rich text editors the image.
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
