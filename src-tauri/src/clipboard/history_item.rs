use crate::clipboard::copied_files::{content_to_paths, copied_files_hash, COPIED_FILES_MIME};
use crate::clipboard::{ClipboardImage, ClipboardManager};
use crate::crypto;
use crate::database::{self, Database};
use image::ImageFormat;
use std::path::PathBuf;

/// What a history item puts on the clipboard.
pub enum HistoryContent {
    Text(String),
    Image(ClipboardImage),
    /// Files copied in a file manager, put back as files.
    Files(Vec<PathBuf>),
}

impl HistoryContent {
    /// Loads item `id` from the history, decoding a stored image.
    pub fn load(database: &Database, id: u32) -> Result<Self, String> {
        let item = database
            .get_clipboard_by_id(id)?
            .ok_or(database::Error::NotFound(id))?;

        if let Some(text) = item.content {
            if item.mime.as_deref() == Some(COPIED_FILES_MIME) {
                return Ok(Self::Files(content_to_paths(&text)));
            }
            return Ok(Self::Text(text));
        }
        let Some(webp_bytes) = database.get_image_by_id(id)? else {
            return Err(format!("Clipboard item {id} has neither text nor an image"));
        };
        let image = image::load_from_memory_with_format(&webp_bytes, ImageFormat::WebP)
            .map_err(|error| format!("Failed to decode clipboard item {id}: {error}"))?
            .to_rgba8();
        Ok(Self::Image(ClipboardImage::from(image)))
    }

    /// The same hash the clipboard monitor computes when it reads this
    /// content back.
    pub fn hash(&self) -> [u8; 32] {
        let hash = match self {
            Self::Text(text) => crypto::hash_bytes::hash(text.as_bytes()),
            Self::Image(image) => crypto::hash_bytes::hash(&image.rgba),
            Self::Files(paths) => copied_files_hash(paths),
        };
        *hash.as_bytes()
    }

    pub async fn write_to(self, clipboard: &ClipboardManager) -> Result<(), String> {
        match self {
            Self::Text(text) => clipboard.write_text(text).await,
            Self::Image(image) => clipboard.write_image(image).await,
            Self::Files(paths) => clipboard.write_files(&paths).await,
        }
    }
}

/// Turns texts that follow each other into one text with `separator` between
/// them. Images and files stay on their own.
pub fn join_neighboring_texts(
    contents: Vec<HistoryContent>,
    separator: &str,
) -> Vec<HistoryContent> {
    let mut joined: Vec<HistoryContent> = Vec::new();
    for content in contents {
        match (joined.last_mut(), content) {
            (Some(HistoryContent::Text(text)), HistoryContent::Text(next_text)) => {
                text.push_str(separator);
                text.push_str(&next_text);
            }
            (_, content) => joined.push(content),
        }
    }
    joined
}

#[cfg(test)]
mod tests {
    use super::{join_neighboring_texts, HistoryContent};

    fn text(content: &str) -> HistoryContent {
        HistoryContent::Text(content.to_string())
    }

    fn files() -> HistoryContent {
        HistoryContent::Files(vec!["/tmp/report.pdf".into()])
    }

    fn describe(contents: Vec<HistoryContent>) -> Vec<String> {
        contents
            .into_iter()
            .map(|content| match content {
                HistoryContent::Text(text) => text,
                HistoryContent::Image(_) => "<image>".into(),
                HistoryContent::Files(_) => "<files>".into(),
            })
            .collect()
    }

    #[test]
    fn texts_become_one_paste_in_their_order() {
        let joined = join_neighboring_texts(vec![text("Dara"), text("Phnom Penh")], ", ");
        assert_eq!(describe(joined), ["Dara, Phnom Penh"]);
    }

    #[test]
    fn files_are_pasted_between_the_texts_around_them() {
        let contents = vec![text("a"), text("b"), files(), text("c")];
        let joined = join_neighboring_texts(contents, "\n");
        assert_eq!(describe(joined), ["a\nb", "<files>", "c"]);
    }
}
