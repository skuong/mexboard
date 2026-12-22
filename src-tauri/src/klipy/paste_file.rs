//! Which of a GIF's sizes gets pasted or dragged into other apps.

use super::api::{Rendition, Sizes};

/// GIFs above this are skipped for a smaller size where KLIPY has one, so
/// they stay under chat apps' upload limits (Discord's free limit is 10 MB).
const MAX_PASTE_BYTES: u64 = 8 * 1024 * 1024;

/// The largest GIF file within the size limit, or the smallest one when all
/// are over it. A file whose size KLIPY doesn't report counts as within it.
pub fn gif_file_to_paste(sizes: &Sizes) -> Option<&Rendition> {
    let gif_files: Vec<&Rendition> = [&sizes.hd, &sizes.md, &sizes.sm]
        .into_iter()
        .flatten()
        .filter_map(|formats| formats.gif.as_ref())
        .collect();
    gif_files
        .iter()
        .find(|file| file.size.is_none_or(|size| size <= MAX_PASTE_BYTES))
        .or(gif_files.last())
        .copied()
}

#[cfg(test)]
mod tests {
    use super::gif_file_to_paste;
    use crate::klipy::api::Sizes;

    const MB: u64 = 1024 * 1024;

    fn sizes(hd_bytes: Option<u64>, md_bytes: Option<u64>) -> Sizes {
        let gif = |name: &str, size: Option<u64>| serde_json::json!({ "gif": { "url": name, "width": 10, "height": 10, "size": size } });
        serde_json::from_value(serde_json::json!({
            "hd": gif("hd.gif", hd_bytes),
            "md": gif("md.gif", md_bytes),
        }))
        .unwrap()
    }

    fn picked(sizes: &Sizes) -> &str {
        &gif_file_to_paste(sizes).unwrap().url
    }

    #[test]
    fn picks_the_largest_gif_within_the_limit() {
        assert_eq!(picked(&sizes(Some(3 * MB), Some(MB))), "hd.gif");
        assert_eq!(picked(&sizes(Some(12 * MB), Some(2 * MB))), "md.gif");
    }

    #[test]
    fn picks_the_smallest_when_every_gif_is_over_the_limit() {
        assert_eq!(picked(&sizes(Some(20 * MB), Some(9 * MB))), "md.gif");
    }

    #[test]
    fn treats_an_unreported_size_as_within_the_limit() {
        assert_eq!(picked(&sizes(None, Some(MB))), "hd.gif");
    }
}
