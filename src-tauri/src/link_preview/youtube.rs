//! YouTube links: their title, channel and thumbnail come from YouTube's
//! public oEmbed address, which needs no API key.

use reqwest::Url;
use serde::Deserialize;

const OEMBED_ADDRESS: &str = "https://www.youtube.com/oembed";

#[derive(Deserialize)]
pub struct VideoDetails {
    pub title: Option<String>,
    pub author_name: Option<String>,
    pub provider_name: Option<String>,
    pub thumbnail_url: Option<String>,
}

pub fn is_youtube_link(url: &Url) -> bool {
    let host = url
        .host_str()
        .unwrap_or("")
        .trim_start_matches("www.")
        .trim_start_matches("m.");
    matches!(host, "youtube.com" | "youtu.be" | "music.youtube.com")
}

/// The oEmbed address that describes the video at `url`.
pub fn oembed_url(url: &Url) -> Url {
    let mut oembed = Url::parse(OEMBED_ADDRESS).expect("the oEmbed address is valid");
    oembed
        .query_pairs_mut()
        .append_pair("url", url.as_str())
        .append_pair("format", "json");
    oembed
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn knows_youtube_hosts() {
        assert!(is_youtube_link(
            &Url::parse("https://www.youtube.com/watch?v=abc").unwrap()
        ));
        assert!(is_youtube_link(
            &Url::parse("https://youtu.be/abc").unwrap()
        ));
        assert!(!is_youtube_link(
            &Url::parse("https://notyoutube.com/watch").unwrap()
        ));
    }

    #[test]
    fn asks_oembed_for_json() {
        let oembed = oembed_url(&Url::parse("https://youtu.be/abc").unwrap());
        assert_eq!(
            oembed.as_str(),
            "https://www.youtube.com/oembed?url=https%3A%2F%2Fyoutu.be%2Fabc&format=json"
        );
    }
}
