use std::time::Duration;

pub(super) const CATALOG_URL: &str = "https://thesvg.org/api/registry.json";
const REQUEST_TIMEOUT: Duration = Duration::from_secs(20);
/// Brand logos are a few kilobytes; anything far bigger is not a logo.
const MAX_SVG_BYTES: usize = 1024 * 1024;

pub(super) async fn download(url: &str) -> Result<Vec<u8>, String> {
    let client = reqwest::Client::builder()
        .timeout(REQUEST_TIMEOUT)
        .user_agent(concat!("Mexboard/", env!("CARGO_PKG_VERSION")))
        .build()
        .map_err(|error| error.to_string())?;
    let response = client
        .get(url)
        .send()
        .await
        .and_then(reqwest::Response::error_for_status)
        .map_err(|error| format!("Couldn't reach theSVG: {error}"))?;
    let bytes = response
        .bytes()
        .await
        .map_err(|error| format!("Couldn't reach theSVG: {error}"))?;

    if url != CATALOG_URL && bytes.len() > MAX_SVG_BYTES {
        return Err("theSVG sent a file that is too large for an icon".to_string());
    }
    Ok(bytes.to_vec())
}
