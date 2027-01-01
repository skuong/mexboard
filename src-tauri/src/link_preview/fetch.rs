use reqwest::{redirect, Client, Response, Url};
use std::time::Duration;

const REQUEST_TIMEOUT: Duration = Duration::from_secs(5);
const MAX_REDIRECTS: usize = 5;
pub const MAX_PAGE_BYTES: usize = 1024 * 1024;
pub const MAX_IMAGE_BYTES: usize = 2 * 1024 * 1024;

pub fn client() -> Result<Client, String> {
    Client::builder()
        .timeout(REQUEST_TIMEOUT)
        .user_agent("Mexboard link preview")
        .redirect(redirect::Policy::custom(|attempt| {
            let is_secure = attempt.url().scheme() == "https";
            if attempt.previous().len() >= MAX_REDIRECTS || !is_secure {
                attempt.stop()
            } else {
                attempt.follow()
            }
        }))
        .build()
        .map_err(|error| error.to_string())
}

pub fn secure_url(address: &str) -> Result<Url, String> {
    let url = Url::parse(address.trim()).map_err(|_| "That isn't a web address".to_string())?;
    if url.scheme() != "https" {
        return Err("Previews load only for https links".to_string());
    }
    Ok(url)
}

pub struct Download {
    pub final_url: Url,
    pub content_type: String,
    pub bytes: Vec<u8>,
}

pub async fn download(client: &Client, url: Url, max_bytes: usize) -> Result<Download, String> {
    let mut response = client.get(url).send().await.map_err(describe_error)?;
    if !response.status().is_success() {
        return Err(format!("The site answered {}", response.status()));
    }
    let final_url = response.url().clone();
    let content_type = content_type_of(&response);
    let mut bytes = Vec::new();
    while let Some(chunk) = response.chunk().await.map_err(describe_error)? {
        let room = max_bytes.saturating_sub(bytes.len());
        bytes.extend_from_slice(&chunk[..chunk.len().min(room)]);
        if bytes.len() >= max_bytes {
            break;
        }
    }
    Ok(Download {
        final_url,
        content_type,
        bytes,
    })
}

fn content_type_of(response: &Response) -> String {
    response
        .headers()
        .get(reqwest::header::CONTENT_TYPE)
        .and_then(|value| value.to_str().ok())
        .unwrap_or("")
        .to_ascii_lowercase()
}

fn describe_error(error: reqwest::Error) -> String {
    if error.is_timeout() {
        "The site took too long to answer".to_string()
    } else {
        format!("Couldn't reach the site: {error}")
    }
}

#[cfg(test)]
mod tests {
    use super::secure_url;

    #[test]
    fn visits_only_https_links() {
        assert!(secure_url(" https://example.com/page ").is_ok());
        for address in ["http://example.com", "file:///etc/passwd", "no address"] {
            assert!(secure_url(address).is_err(), "{address}");
        }
    }
}
