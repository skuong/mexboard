//! KLIPY's response format, and how it's turned into [`Gif`]s.
//!
//! Every field is optional so one odd item (or an ad mixed into the results)
//! is skipped instead of failing the whole page.

use super::gif::{Gif, GifPage};
use serde::Deserialize;

#[derive(Debug, Deserialize)]
pub struct Response {
    pub result: bool,
    pub data: Option<ResponseData>,
}

#[derive(Debug, Deserialize)]
pub struct ResponseData {
    pub current_page: Option<u32>,
    #[serde(default)]
    pub has_next: bool,
    #[serde(default)]
    pub data: Vec<Item>,
}

#[derive(Debug, Default, Deserialize)]
#[serde(default)]
pub struct Item {
    #[serde(rename = "type")]
    pub kind: Option<String>,
    pub slug: Option<String>,
    pub title: Option<String>,
    pub file: Option<Sizes>,
    pub blur_preview: Option<String>,
}

/// The same GIF rendered at several sizes, from largest to smallest.
#[derive(Debug, Default, Deserialize)]
#[serde(default)]
pub struct Sizes {
    pub hd: Option<Formats>,
    pub md: Option<Formats>,
    pub sm: Option<Formats>,
    pub xs: Option<Formats>,
}

#[derive(Debug, Default, Deserialize)]
#[serde(default)]
pub struct Formats {
    pub gif: Option<Rendition>,
    pub jpg: Option<Rendition>,
    pub mp4: Option<Rendition>,
}

#[derive(Debug, Deserialize)]
pub struct Rendition {
    pub url: String,
    pub width: u32,
    pub height: u32,
}

/// The formats requested from KLIPY: only what [`Item::into_gif`] uses, which
/// keeps responses small.
pub const FORMAT_FILTER: &str = "gif,jpg,mp4";

impl Response {
    /// The page's GIFs, or `None` if KLIPY reported a failure.
    pub fn into_page(self, requested_page: u32) -> Option<GifPage> {
        if !self.result {
            return None;
        }
        let data = self.data?;
        Some(GifPage {
            page: data.current_page.unwrap_or(requested_page),
            has_next: data.has_next,
            gifs: data.data.into_iter().filter_map(Item::into_gif).collect(),
        })
    }
}

impl Item {
    /// Picks the small still and MP4 for the grid and the full GIF for
    /// pasting. Returns `None` for anything that isn't a usable GIF.
    pub fn into_gif(self) -> Option<Gif> {
        if self.kind.as_deref().is_some_and(|kind| kind != "gif") {
            return None;
        }
        let sizes = self.file?;
        let slug = self.slug.filter(|slug| !slug.is_empty())?;

        // The smallest size that has a still, so its MP4 matches the still.
        let preview_size = [&sizes.sm, &sizes.xs, &sizes.md]
            .into_iter()
            .flatten()
            .find(|formats| formats.jpg.as_ref().is_some_and(Rendition::has_size))?;
        let still = preview_size.jpg.as_ref()?;

        // The largest GIF file, as the old GIF tab pasted.
        let file = [&sizes.hd, &sizes.md, &sizes.sm]
            .into_iter()
            .flatten()
            .find_map(|formats| formats.gif.as_ref())?;

        Some(Gif {
            title: self.title.unwrap_or_else(|| slug.clone()),
            slug,
            width: still.width,
            height: still.height,
            still_url: still.url.clone(),
            preview_url: preview_size.mp4.as_ref().map(|mp4| mp4.url.clone()),
            file_url: file.url.clone(),
            blur_preview: self
                .blur_preview
                .filter(|blur| blur.starts_with("data:image/")),
        })
    }
}

impl Rendition {
    fn has_size(&self) -> bool {
        self.width > 0 && self.height > 0 && !self.url.is_empty()
    }
}

#[cfg(test)]
mod tests {
    use super::Response;

    fn rendition(name: &str, width: u32, height: u32) -> serde_json::Value {
        serde_json::json!({
            "url": format!("https://static.klipy.com/{name}"),
            "width": width,
            "height": height,
            "size": 1000,
        })
    }

    fn gif_item(slug: &str) -> serde_json::Value {
        serde_json::json!({
            "id": 1,
            "slug": slug,
            "title": "Happy cat",
            "type": "gif",
            "blur_preview": "data:image/jpeg;base64,AAAA",
            "file": {
                "hd": { "gif": rendition("hd.gif", 498, 280) },
                "md": { "gif": rendition("md.gif", 320, 180) },
                "sm": {
                    "gif": rendition("sm.gif", 220, 124),
                    "jpg": rendition("sm.jpg", 220, 124),
                    "mp4": rendition("sm.mp4", 220, 124),
                },
            },
        })
    }

    fn page(items: Vec<serde_json::Value>) -> Response {
        serde_json::from_value(serde_json::json!({
            "result": true,
            "data": { "current_page": 2, "per_page": 24, "has_next": true, "data": items },
        }))
        .unwrap()
    }

    #[test]
    fn picks_the_small_still_and_mp4_and_the_largest_gif() {
        let page = page(vec![gif_item("happy-cat")]).into_page(2).unwrap();
        assert_eq!(page.page, 2);
        assert!(page.has_next);
        let gif = &page.gifs[0];
        assert_eq!(gif.slug, "happy-cat");
        assert_eq!((gif.width, gif.height), (220, 124));
        assert_eq!(gif.still_url, "https://static.klipy.com/sm.jpg");
        assert_eq!(
            gif.preview_url.as_deref(),
            Some("https://static.klipy.com/sm.mp4")
        );
        assert_eq!(gif.file_url, "https://static.klipy.com/hd.gif");
        assert_eq!(
            gif.blur_preview.as_deref(),
            Some("data:image/jpeg;base64,AAAA")
        );
    }

    #[test]
    fn skips_ads_and_items_without_a_still_or_gif_file() {
        let ad = serde_json::json!({ "type": "ad", "content": "<div></div>" });
        let no_still = serde_json::json!({
            "slug": "no-still",
            "file": { "hd": { "gif": rendition("hd.gif", 10, 10) } },
        });
        let no_gif_file = serde_json::json!({
            "slug": "no-gif-file",
            "file": { "sm": { "jpg": rendition("sm.jpg", 10, 10) } },
        });
        let page = page(vec![ad, no_still, gif_item("kept"), no_gif_file])
            .into_page(1)
            .unwrap();
        let slugs: Vec<_> = page.gifs.iter().map(|gif| gif.slug.as_str()).collect();
        assert_eq!(slugs, ["kept"]);
    }

    #[test]
    fn a_failed_result_has_no_page() {
        let response: Response = serde_json::from_str(r#"{ "result": false }"#).unwrap();
        assert!(response.into_page(1).is_none());
    }

    #[test]
    fn drops_a_blur_preview_that_isnt_an_image_data_url() {
        let mut item = gif_item("cat");
        item["blur_preview"] = serde_json::json!("javascript:alert(1)");
        let page = page(vec![item]).into_page(1).unwrap();
        assert_eq!(page.gifs[0].blur_preview, None);
    }
}
