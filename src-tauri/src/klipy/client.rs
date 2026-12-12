use super::api::{Response, FORMAT_FILTER};
use super::error::KlipyError;
use super::gif::GifPage;
use reqwest::StatusCode;
use std::sync::LazyLock;
use std::time::Duration;

const API_BASE_URL: &str = "https://api.klipy.com/api/v1";
const REQUEST_TIMEOUT: Duration = Duration::from_secs(10);
/// GIFs per page. KLIPY allows up to 50; 24 fills a few screens of the grid.
pub const PER_PAGE: u32 = 24;

static HTTP: LazyLock<reqwest::Client> = LazyLock::new(|| {
    reqwest::Client::builder()
        .timeout(REQUEST_TIMEOUT)
        .build()
        .expect("a client with only a timeout set always builds")
});

/// What to ask KLIPY for.
pub enum Feed<'a> {
    Trending,
    Search(&'a str),
}

/// The KLIPY key. Release builds get it from `KLIPY_API_KEY` when they're
/// compiled; in development it can also come from `.env`.
fn api_key() -> Result<String, KlipyError> {
    option_env!("KLIPY_API_KEY")
        .map(str::to_owned)
        .or_else(|| std::env::var("KLIPY_API_KEY").ok())
        .filter(|key| !key.trim().is_empty())
        .ok_or(KlipyError::MissingApiKey)
}

/// Fetches one page (counting from 1) of trending or search results.
pub async fn fetch_page(feed: Feed<'_>, page: u32) -> Result<GifPage, KlipyError> {
    let key = api_key()?;
    let (endpoint, search_query) = match feed {
        Feed::Trending => ("trending", None),
        Feed::Search(query) => ("search", Some(query)),
    };
    let url = format!("{API_BASE_URL}/{key}/gifs/{endpoint}");

    let page_param = page.to_string();
    let per_page_param = PER_PAGE.to_string();
    let mut query = vec![
        ("page", page_param.as_str()),
        ("per_page", per_page_param.as_str()),
        ("format_filter", FORMAT_FILTER),
    ];
    if let Some(search_query) = search_query {
        query.push(("q", search_query));
    }

    let response = HTTP
        .get(url)
        .query(&query)
        .send()
        .await
        // Without the URL: it contains the key.
        .map_err(|error| KlipyError::Network(error.without_url().to_string()))?;

    match response.status() {
        StatusCode::UNAUTHORIZED | StatusCode::FORBIDDEN => return Err(KlipyError::InvalidApiKey),
        StatusCode::TOO_MANY_REQUESTS => return Err(KlipyError::RateLimited),
        status if !status.is_success() => {
            return Err(KlipyError::BadResponse(format!("HTTP {status}")))
        }
        _ => {}
    }

    let body = response
        .bytes()
        .await
        .map_err(|error| KlipyError::Network(error.without_url().to_string()))?;
    serde_json::from_slice::<Response>(&body)
        .map_err(|error| KlipyError::BadResponse(error.to_string()))?
        .into_page(page)
        .ok_or_else(|| KlipyError::BadResponse("KLIPY reported a failure".into()))
}
