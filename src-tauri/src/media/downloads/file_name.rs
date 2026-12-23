/// Used when the URL doesn't end in a usable file extension.
const DEFAULT_EXTENSION: &str = "gif";
const DEFAULT_STEM: &str = "mexboard-media";
const MAX_STEM_LENGTH: usize = 60;

/// The extension of the URL's last path segment, lowercased, if it looks like
/// one (short and alphanumeric); otherwise the default.
pub fn file_extension(url: &url::Url) -> String {
    url.path_segments()
        .and_then(|mut segments| segments.next_back())
        .and_then(|file_name| std::path::Path::new(file_name).extension())
        .and_then(|extension| extension.to_str())
        .filter(|extension| {
            extension.len() <= 5
                && extension
                    .chars()
                    .all(|character| character.is_ascii_alphanumeric())
        })
        .map_or_else(|| DEFAULT_EXTENSION.to_string(), str::to_ascii_lowercase)
}

/// A file name (without extension) that chat apps show to the people who
/// receive the file, such as `happy-cat` for KLIPY's slug `happy-cat`. Only
/// letters, digits, `-` and `_` are kept, so the name can't leave the folder.
pub fn file_stem(name: Option<&str>) -> String {
    let stem: String = name
        .unwrap_or_default()
        .chars()
        .map(|character| match character {
            'a'..='z' | 'A'..='Z' | '0'..='9' | '-' | '_' => character,
            _ => '-',
        })
        .take(MAX_STEM_LENGTH)
        .collect();
    let stem = collapse_dashes(&stem);
    let stem = stem.trim_matches('-');
    if stem.is_empty() {
        DEFAULT_STEM.to_string()
    } else {
        stem.to_string()
    }
}

fn collapse_dashes(text: &str) -> String {
    let mut collapsed = String::with_capacity(text.len());
    for character in text.chars() {
        if character == '-' && collapsed.ends_with('-') {
            continue;
        }
        collapsed.push(character);
    }
    collapsed
}

#[cfg(test)]
mod tests {
    use super::{file_extension, file_stem};

    fn extension_of(url: &str) -> String {
        file_extension(&url::Url::parse(url).unwrap())
    }

    #[test]
    fn uses_the_last_segments_extension() {
        assert_eq!(
            extension_of("https://example.com/media/cat.GIF?size=2"),
            "gif"
        );
        assert_eq!(extension_of("https://example.com/a.b/clip.mp4"), "mp4");
    }

    #[test]
    fn falls_back_when_there_is_no_usable_extension() {
        assert_eq!(extension_of("https://example.com/media/abc"), "gif");
        assert_eq!(extension_of("https://example.com/"), "gif");
        assert_eq!(
            extension_of("https://example.com/file.not-an-extension"),
            "gif"
        );
    }

    #[test]
    fn keeps_a_slug_and_replaces_anything_that_could_leave_the_folder() {
        assert_eq!(file_stem(Some("happy-cat_2")), "happy-cat_2");
        assert_eq!(file_stem(Some("../../etc/passwd")), "etc-passwd");
        assert_eq!(file_stem(Some("Été à Paris")), "t-Paris");
    }

    #[test]
    fn falls_back_when_no_name_is_left() {
        assert_eq!(file_stem(None), "mexboard-media");
        assert_eq!(file_stem(Some("///")), "mexboard-media");
    }
}
