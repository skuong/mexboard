use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::Duration;
use tokio::io::AsyncWriteExt;

const DOWNLOAD_TIMEOUT: Duration = Duration::from_secs(30);
/// KLIPY's biggest GIFs are a few MB.
const MAX_DOWNLOAD_BYTES: u64 = 25 * 1024 * 1024;

/// Downloads `url` to `destination`, streamed to disk and capped in size.
///
/// The file is written under a temporary name and renamed when complete, so
/// two downloads of the same GIF at once never leave a half-written file
/// where the clipboard points.
pub async fn fetch_to_file(url: url::Url, destination: &Path) -> Result<(), String> {
    ensure_public_web_address(&url)?;
    let client = reqwest::Client::builder()
        .timeout(DOWNLOAD_TIMEOUT)
        .build()
        .map_err(|error| error.to_string())?;
    let mut response = client
        .get(url)
        .send()
        .await
        .and_then(reqwest::Response::error_for_status)
        .map_err(|error| format!("Download failed: {error}"))?;
    if response
        .content_length()
        .is_some_and(|length| length > MAX_DOWNLOAD_BYTES)
    {
        return Err("Download failed: the file is too large".into());
    }

    let partial_path = unique_partial_path(destination);
    let written = write_body(&mut response, &partial_path).await;
    let renamed = match written {
        Ok(()) => tokio::fs::rename(&partial_path, destination)
            .await
            .map_err(|error| error.to_string()),
        Err(error) => Err(error),
    };
    if renamed.is_err() {
        let _ = tokio::fs::remove_file(&partial_path).await;
    }
    renamed
}

/// A name beside `destination` that no other download in progress uses.
fn unique_partial_path(destination: &Path) -> PathBuf {
    static NEXT_DOWNLOAD: AtomicU64 = AtomicU64::new(0);
    let download_number = NEXT_DOWNLOAD.fetch_add(1, Ordering::Relaxed);
    destination.with_extension(format!("part-{}-{download_number}", std::process::id()))
}

async fn write_body(response: &mut reqwest::Response, path: &Path) -> Result<(), String> {
    let mut file = tokio::fs::File::create(path)
        .await
        .map_err(|error| error.to_string())?;
    let mut total_bytes: u64 = 0;
    while let Some(chunk) = response
        .chunk()
        .await
        .map_err(|error| format!("Download failed: {error}"))?
    {
        total_bytes += chunk.len() as u64;
        if total_bytes > MAX_DOWNLOAD_BYTES {
            return Err("Download failed: the file is too large".into());
        }
        file.write_all(&chunk)
            .await
            .map_err(|error| error.to_string())?;
    }
    file.flush().await.map_err(|error| error.to_string())
}

/// Only `https` addresses on the internet: the command that downloads is
/// callable from the webview, so it mustn't reach this computer or its
/// local network.
fn ensure_public_web_address(url: &url::Url) -> Result<(), String> {
    if url.scheme() != "https" {
        return Err("Only https downloads are allowed".into());
    }
    let is_local = match url.host() {
        Some(url::Host::Domain(domain)) => {
            domain == "localhost" || domain.ends_with(".localhost") || domain.ends_with(".local")
        }
        Some(url::Host::Ipv4(address)) => {
            address.is_loopback()
                || address.is_private()
                || address.is_link_local()
                || address.is_unspecified()
        }
        Some(url::Host::Ipv6(address)) => address.is_loopback() || address.is_unspecified(),
        None => true,
    };
    if is_local {
        return Err("Downloads from this computer or its network are not allowed".into());
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::ensure_public_web_address;

    fn is_allowed(url: &str) -> bool {
        ensure_public_web_address(&url::Url::parse(url).unwrap()).is_ok()
    }

    #[test]
    fn allows_https_on_the_internet() {
        assert!(is_allowed("https://static.klipy.com/ii/cat.gif"));
    }

    #[test]
    fn refuses_other_schemes_and_local_addresses() {
        assert!(!is_allowed("http://static.klipy.com/cat.gif"));
        assert!(!is_allowed("file:///etc/passwd"));
        assert!(!is_allowed("https://localhost/cat.gif"));
        assert!(!is_allowed("https://127.0.0.1/cat.gif"));
        assert!(!is_allowed("https://192.168.1.10/cat.gif"));
        assert!(!is_allowed("https://[::1]/cat.gif"));
    }
}
