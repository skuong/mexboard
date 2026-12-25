use super::copied_files::COPIED_FILES_MIME;
use super::{Clipboard, ClipboardsResponse, PartialSelectClipboards};

const MAX_LIST_PREVIEW_CHARS: usize = 2_000;

impl Clipboard {
    pub fn shortened_for_list(mut self) -> Self {
        let is_copied_files = self.mime.as_deref() == Some(COPIED_FILES_MIME);
        if is_copied_files {
            return self;
        }
        if let Some(content) = self.content.as_mut() {
            keep_first_chars(content, MAX_LIST_PREVIEW_CHARS);
        }
        self
    }
}

impl ClipboardsResponse {
    /// A page of clips for the list, with long text shortened.
    pub fn from_page((rows, total): (Vec<PartialSelectClipboards>, u32)) -> Self {
        Self {
            items: rows
                .into_iter()
                .map(Clipboard::from)
                .map(Clipboard::shortened_for_list)
                .collect(),
            total,
        }
    }
}

fn keep_first_chars(text: &mut String, max_chars: usize) {
    if let Some((cut_at, _)) = text.char_indices().nth(max_chars) {
        text.truncate(cut_at);
    }
}

#[cfg(test)]
mod tests {
    use super::keep_first_chars;

    #[test]
    fn leaves_short_text_alone() {
        let mut text = "short".to_string();
        keep_first_chars(&mut text, 10);
        assert_eq!(text, "short");
    }

    #[test]
    fn cuts_long_text_between_characters() {
        let mut text = "ខ្មែរabc".to_string();
        keep_first_chars(&mut text, 3);
        assert_eq!(text, "ខ្ម");
    }
}
