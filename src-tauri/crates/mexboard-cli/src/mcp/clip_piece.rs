use mexboard_protocol::methods::clip::{ClipContent, ClipSummary, ClipWithContent};
use schemars::JsonSchema;
use serde::Serialize;

/// The most text an agent gets in one answer, so a huge clip can't flood it.
const PIECE_CHARS: usize = 32 * 1024;

/// One clip's content as an agent receives it: text in pieces, file paths,
/// and no image pixels.
#[derive(Debug, Serialize, JsonSchema)]
#[serde(rename_all = "camelCase")]
pub struct ClipPiece {
    pub clip: ClipSummary,
    /// The text from `offset`, up to 32 KB, for text clips.
    pub text: Option<String>,
    pub offset: usize,
    /// Where the next piece starts, when there is more text.
    pub next_offset: Option<usize>,
    /// The whole text's length in characters.
    pub total_chars: Option<usize>,
    /// The paths of copied files, for file clips.
    pub files: Option<Vec<String>>,
    /// Why some content isn't here, such as an image.
    pub note: Option<String>,
}

impl ClipPiece {
    pub fn from_clip(clip: ClipWithContent, offset: usize) -> Self {
        let mut piece = Self {
            clip: clip.clip,
            text: None,
            offset,
            next_offset: None,
            total_chars: None,
            files: None,
            note: None,
        };
        match clip.content {
            ClipContent::Text { text } => {
                let total = text.chars().count();
                piece.text = Some(text.chars().skip(offset).take(PIECE_CHARS).collect());
                piece.total_chars = Some(total);
                piece.next_offset = Some(offset + PIECE_CHARS).filter(|next| *next < total);
            }
            ClipContent::Files { paths } => piece.files = Some(paths),
            ClipContent::Image { .. } => {
                piece.note = Some(
                    "Images aren't sent to agents yet. The person can save it with \
                     `mxb clip get <clip> --output image.png`."
                        .to_string(),
                );
            }
        }
        piece
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use mexboard_protocol::methods::clip::ClipKind;

    fn text_clip(text: String) -> ClipWithContent {
        ClipWithContent {
            clip: ClipSummary {
                id: 1,
                kind: ClipKind::Text,
                preview: None,
                is_favorite: false,
                is_secret: false,
                created_at: 0,
                width: None,
                height: None,
            },
            content: ClipContent::Text { text },
        }
    }

    #[test]
    fn splits_long_text_into_pieces() {
        let text = "a".repeat(PIECE_CHARS + 10);
        let first = ClipPiece::from_clip(text_clip(text.clone()), 0);
        assert_eq!(first.next_offset, Some(PIECE_CHARS));
        let last = ClipPiece::from_clip(text_clip(text), PIECE_CHARS);
        assert_eq!(last.text.as_deref(), Some("aaaaaaaaaa"));
        assert_eq!(last.next_offset, None);
    }
}
