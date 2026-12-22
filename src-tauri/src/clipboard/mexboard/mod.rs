mod clipboard_image;
mod read_file_list;
mod read_image;
mod read_text;
mod record_copied_files;
mod record_copied_image;
mod record_copied_text;
mod recorded;
mod with_clipboard;
mod write_file;
mod write_image;
mod write_text;

pub use clipboard_image::ClipboardImage;
pub(crate) use record_copied_files::record_copied_files;
pub(crate) use record_copied_image::record_copied_image;
pub(crate) use record_copied_text::record_copied_text;
pub(crate) use recorded::Recorded;

use super::file_offer::{write_file_offer, FileOffer, WebCopy};
use std::sync::{Mutex, MutexGuard, PoisonError};

/// Access to the system clipboard, shared as Tauri state.
///
/// The `arboard` handle is created on first use and recreated after a failure,
/// since a stale handle (e.g. after the display server restarted) fails every
/// call.
#[derive(Default)]
pub struct ClipboardManager {
    clipboard: Mutex<Option<arboard::Clipboard>>,
}

impl ClipboardManager {
    /// The text on the clipboard, or `None` when it holds no text.
    pub async fn read_text(&self) -> Result<Option<String>, String> {
        read_text::read_text(self).await
    }

    /// The files on the clipboard, or `None` when it holds no files.
    pub async fn read_file_list(&self) -> Result<Option<Vec<std::path::PathBuf>>, String> {
        read_file_list::read_file_list(self).await
    }

    /// The image on the clipboard, or `None` when it holds no image.
    pub async fn read_image(&self) -> Result<Option<ClipboardImage>, String> {
        read_image::read_image(self).await
    }

    pub async fn write_text(&self, text: String) -> Result<(), String> {
        write_text::write_text(self, text).await
    }

    pub async fn write_image(&self, image: ClipboardImage) -> Result<(), String> {
        write_image::write_image(self, image).await
    }

    /// Puts files on the clipboard so pasting inserts the files themselves.
    pub async fn write_files(&self, paths: &[std::path::PathBuf]) -> Result<(), String> {
        let offer = FileOffer {
            paths,
            web_copy: None,
        };
        write_file_offer(self, offer).await
    }

    /// Puts a file downloaded from the web on the clipboard. Apps that paste
    /// text or HTML rather than files get `web_copy`'s address instead.
    pub async fn write_downloaded_file(
        &self,
        path: std::path::PathBuf,
        web_copy: WebCopy<'_>,
    ) -> Result<(), String> {
        let offer = FileOffer {
            paths: std::slice::from_ref(&path),
            web_copy: Some(web_copy),
        };
        write_file_offer(self, offer).await
    }

    /// Puts files on the clipboard as a plain file list (`text/uri-list` on
    /// Linux), the only way where the richer offer isn't possible.
    pub(crate) async fn write_file_list(&self, paths: &[std::path::PathBuf]) -> Result<(), String> {
        write_file::write_files(self, paths).await
    }

    /// Drops the clipboard handle and opens a fresh one.
    pub fn reinitialize(&self) -> Result<(), String> {
        let mut clipboard_slot = self.clipboard_slot();
        *clipboard_slot = None;
        *clipboard_slot = Some(arboard::Clipboard::new().map_err(|error| error.to_string())?);
        Ok(())
    }

    /// The slot holding the handle. A panic while it was locked can't leave it invalid (at
    /// worst it holds a stale handle that gets replaced), so poisoning is ignored.
    fn clipboard_slot(&self) -> MutexGuard<'_, Option<arboard::Clipboard>> {
        self.clipboard
            .lock()
            .unwrap_or_else(PoisonError::into_inner)
    }
}
