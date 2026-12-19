use mexboard_protocol::methods::clip::{ClipKind, ClipSummary};

/// The longest preview shown in a table, so one clip stays on one line.
const PREVIEW_CHARACTERS: usize = 60;

pub fn kind_name(kind: ClipKind) -> &'static str {
    match kind {
        ClipKind::Text => "text",
        ClipKind::Image => "image",
        ClipKind::Files => "files",
        ClipKind::Color => "color",
    }
}

/// What a table shows for a clip: its text, or a stand-in for what has none.
pub fn preview(clip: &ClipSummary) -> String {
    if clip.is_secret {
        return "(secret, use --reveal in a terminal)".to_string();
    }
    if clip.kind == ClipKind::Image {
        return match (clip.width, clip.height) {
            (Some(width), Some(height)) => format!("Image {width}x{height}"),
            _ => "Image".to_string(),
        };
    }
    shorten(clip.preview.as_deref().unwrap_or_default())
}

fn shorten(text: &str) -> String {
    let one_line = text.split_whitespace().collect::<Vec<_>>().join(" ");
    if one_line.chars().count() <= PREVIEW_CHARACTERS {
        return one_line;
    }
    let start: String = one_line.chars().take(PREVIEW_CHARACTERS - 1).collect();
    format!("{start}…")
}

/// "clip 412", for messages such as "Copied clip 412".
pub fn label(clip: &ClipSummary) -> String {
    format!("clip {}", clip.id)
}

/// Such as "1 clip" or "3 clips".
pub fn clip_count(count: u32) -> String {
    if count == 1 {
        "1 clip".to_string()
    } else {
        format!("{count} clips")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn keeps_previews_on_one_short_line() {
        assert_eq!(shorten("a\n  b"), "a b");
        let long = "x".repeat(100);
        assert_eq!(shorten(&long).chars().count(), PREVIEW_CHARACTERS);
    }
}
