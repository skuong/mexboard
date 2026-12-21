use super::copied_files::COPIED_FILES_MIME;
use super::Clipboard;

/// The history list shows a few lines of each clip, so its pages carry only
/// the start of long texts. Pasting and copying load the whole clip by id.
const LIST_PREVIEW_CHARS: usize = 2_000;

impl Clipboard {
    /// This item as the history list needs it: text longer than
    /// [`LIST_PREVIEW_CHARS`] is cut. Copied-file lists stay whole, because
    /// "Send to" reads the paths from them.
    pub fn shortened_for_list(mut self) -> Self {
        if self.mime.as_deref() != Some(COPIED_FILES_MIME) {
            if let Some(content) = self.content.as_mut() {
                keep_first_chars(content, LIST_PREVIEW_CHARS);
            }
        }
        self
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
