//! theSVG (https://thesvg.org) brand icons for the Icons tab.
//!
//! theSVG has more than 8,000 brand logos, far too many to bundle with the
//! app, so the catalog and each logo are downloaded the first time they are
//! needed and kept in the app's cache folder for offline use.

use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};
use std::time::{Duration, SystemTime};
use tauri::{AppHandle, Manager};

const CATALOG_URL: &str = "https://thesvg.org/api/registry.json";
const ICON_BASE_URL: &str = "https://thesvg.org/icons";
const REQUEST_TIMEOUT: Duration = Duration::from_secs(20);
/// How long a downloaded catalog is used before it is downloaded again.
const CATALOG_MAX_AGE: Duration = Duration::from_secs(24 * 60 * 60);
/// Brand logos are a few kilobytes; anything far bigger is not a logo.
const MAX_SVG_BYTES: usize = 1024 * 1024;
const MAX_NAME_LENGTH: usize = 128;

/// One brand in theSVG's catalog, as shown in the Icons tab.
#[derive(Debug, Clone, PartialEq, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct ThesvgIcon {
    pub slug: String,
    pub title: String,
    pub aliases: Vec<String>,
    pub categories: Vec<String>,
    /// The license theSVG records for the logo, such as "CC0-1.0" or
    /// "brand-use". Empty when the catalog gives no license for it.
    pub license: Option<String>,
    /// A link to the brand's own usage guidelines, when theSVG has one.
    pub guidelines_url: Option<String>,
    /// Variant names such as "default", "mono" or "wordmarkLight".
    pub variants: Vec<String>,
}

/// The shape of theSVG's `registry.json`. Every field except the slug is
/// optional so that one odd entry can't hide the whole catalog.
#[derive(Deserialize)]
struct CatalogFile {
    icons: Vec<serde_json::Value>,
}

#[derive(Deserialize)]
struct CatalogEntry {
    slug: String,
    #[serde(default)]
    title: Option<String>,
    #[serde(default)]
    aliases: Option<Vec<String>>,
    #[serde(default)]
    categories: Option<Vec<String>>,
    #[serde(default)]
    license: Option<String>,
    #[serde(default)]
    guidelines: Option<String>,
    #[serde(default)]
    variants: Option<Vec<String>>,
}

/// Returns theSVG's catalog of brand icons. Uses the cached copy when it is
/// less than a day old, and falls back to an older cached copy when the
/// download fails, so the tab keeps working offline.
#[tauri::command]
#[specta::specta]
pub async fn get_thesvg_icons(app: AppHandle) -> Result<Vec<ThesvgIcon>, String> {
    let catalog_path = cache_dir(&app)?.join("registry.json");
    let cached_catalog = tokio::fs::read(&catalog_path).await.ok();

    if let Some(cached_catalog) = &cached_catalog {
        if is_fresh(&catalog_path).await {
            if let Ok(icons) = parse_catalog(cached_catalog) {
                return Ok(icons);
            }
        }
    }

    match download(CATALOG_URL).await {
        Ok(downloaded_catalog) => {
            let icons = parse_catalog(&downloaded_catalog)?;
            write_to_cache(&catalog_path, &downloaded_catalog).await;
            Ok(icons)
        }
        Err(download_error) => match cached_catalog {
            Some(cached_catalog) => {
                log::warn!("Using the cached theSVG catalog: {download_error}");
                parse_catalog(&cached_catalog)
            }
            None => Err(download_error),
        },
    }
}

/// Returns the SVG markup of one variant of a theSVG logo, downloading it the
/// first time and reading it from the cache after that.
#[tauri::command]
#[specta::specta]
pub async fn get_thesvg_icon_svg(
    app: AppHandle,
    slug: String,
    variant: String,
) -> Result<String, String> {
    let file_name = variant_file_name(&variant)?;
    if !is_valid_slug(&slug) {
        return Err(format!("Not a theSVG icon name: {slug}"));
    }

    let icon_dir = cache_dir(&app)?.join(&slug);
    let icon_path = icon_dir.join(&file_name);
    if let Ok(cached_svg) = tokio::fs::read_to_string(&icon_path).await {
        return Ok(cached_svg);
    }

    let downloaded_svg = download(&format!("{ICON_BASE_URL}/{slug}/{file_name}")).await?;
    let svg = String::from_utf8(downloaded_svg)
        .map_err(|_| format!("theSVG sent an unreadable file for {slug}"))?;
    if !svg.contains("<svg") {
        return Err(format!("theSVG did not send an SVG for {slug}"));
    }

    if tokio::fs::create_dir_all(&icon_dir).await.is_ok() {
        write_to_cache(&icon_path, svg.as_bytes()).await;
    }
    Ok(svg)
}

fn parse_catalog(catalog_json: &[u8]) -> Result<Vec<ThesvgIcon>, String> {
    let catalog: CatalogFile = serde_json::from_slice(catalog_json)
        .map_err(|error| format!("Couldn't read theSVG's catalog: {error}"))?;

    Ok(catalog
        .icons
        .into_iter()
        .filter_map(|entry| serde_json::from_value::<CatalogEntry>(entry).ok())
        .filter(|entry| is_valid_slug(&entry.slug))
        .map(|entry| ThesvgIcon {
            title: entry
                .title
                .filter(|title| !title.is_empty())
                .unwrap_or_else(|| entry.slug.clone()),
            aliases: entry.aliases.unwrap_or_default(),
            categories: entry.categories.unwrap_or_default(),
            license: entry.license.filter(|license| !license.is_empty()),
            guidelines_url: entry.guidelines.filter(|url| url.starts_with("https://")),
            variants: entry
                .variants
                .filter(|variants| !variants.is_empty())
                .unwrap_or_else(|| vec!["default".to_string()]),
            slug: entry.slug,
        })
        .collect())
}

/// Slugs are used in URLs and folder names, so only lowercase letters, digits
/// and dashes are allowed. (Some real slugs contain "---".)
fn is_valid_slug(slug: &str) -> bool {
    !slug.is_empty()
        && slug.len() <= MAX_NAME_LENGTH
        && !slug.starts_with('-')
        && slug.chars().all(|character| {
            character.is_ascii_lowercase() || character.is_ascii_digit() || character == '-'
        })
}

/// theSVG names variants in camelCase ("wordmarkLight") but stores them as
/// kebab-case files ("wordmark-light.svg").
fn variant_file_name(variant: &str) -> Result<String, String> {
    let is_valid = !variant.is_empty()
        && variant.len() <= MAX_NAME_LENGTH
        && variant
            .chars()
            .all(|character| character.is_ascii_alphabetic());
    if !is_valid {
        return Err(format!("Not a theSVG icon variant: {variant}"));
    }

    let mut file_name = String::with_capacity(variant.len() + 5);
    for character in variant.chars() {
        if character.is_ascii_uppercase() {
            file_name.push('-');
            file_name.push(character.to_ascii_lowercase());
        } else {
            file_name.push(character);
        }
    }
    file_name.push_str(".svg");
    Ok(file_name)
}

fn cache_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_cache_dir()
        .map_err(|error| error.to_string())?
        .join("icons")
        .join("thesvg");
    std::fs::create_dir_all(&dir).map_err(|error| error.to_string())?;
    Ok(dir)
}

async fn is_fresh(path: &Path) -> bool {
    let Ok(metadata) = tokio::fs::metadata(path).await else {
        return false;
    };
    metadata
        .modified()
        .ok()
        .and_then(|modified| SystemTime::now().duration_since(modified).ok())
        .is_some_and(|age| age < CATALOG_MAX_AGE)
}

/// Caching is an optimization: a failed write only means downloading again.
async fn write_to_cache(path: &Path, contents: &[u8]) {
    if let Err(error) = tokio::fs::write(path, contents).await {
        log::debug!("Couldn't cache {}: {error}", path.display());
    }
}

async fn download(url: &str) -> Result<Vec<u8>, String> {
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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_catalog_entries_and_fills_in_missing_fields() {
        let catalog = br#"{
            "total": 3,
            "icons": [
                {"slug": "github", "title": "GitHub", "aliases": [], "categories": ["Software"],
                 "hex": "181717", "url": "https://github.com", "guidelines": "https://github.com/logos",
                 "links": null, "license": "brand-use", "variants": ["default", "mono", "wordmarkLight"]},
                {"slug": "1001tracklists", "license": "CC0-1.0", "guidelines": null, "variants": null},
                {"title": "No slug, so it is skipped"}
            ]
        }"#;

        let icons = parse_catalog(catalog).unwrap();

        assert_eq!(icons.len(), 2);
        assert_eq!(
            icons[0],
            ThesvgIcon {
                slug: "github".into(),
                title: "GitHub".into(),
                aliases: vec![],
                categories: vec!["Software".into()],
                license: Some("brand-use".into()),
                guidelines_url: Some("https://github.com/logos".into()),
                variants: vec!["default".into(), "mono".into(), "wordmarkLight".into()],
            }
        );
        assert_eq!(icons[1].title, "1001tracklists");
        assert_eq!(icons[1].variants, vec!["default".to_string()]);
        assert_eq!(icons[1].guidelines_url, None);
    }

    #[test]
    fn rejects_a_catalog_that_is_not_json() {
        assert!(parse_catalog(b"<html>").is_err());
    }

    #[test]
    fn accepts_only_url_safe_slugs() {
        assert!(is_valid_slug("github"));
        assert!(is_valid_slug("aws-res-amazon-dynamodb"));
        assert!(is_valid_slug("01dotai"));
        assert!(is_valid_slug(
            "gcp-cloud-optimization-ai---fleet-routing-api"
        ));
        assert!(!is_valid_slug(""));
        assert!(!is_valid_slug("../secrets"));
        assert!(!is_valid_slug("GitHub"));
        assert!(!is_valid_slug("a/b"));
        assert!(!is_valid_slug("-leading-dash"));
    }

    #[test]
    fn turns_camel_case_variants_into_kebab_case_file_names() {
        assert_eq!(variant_file_name("default").unwrap(), "default.svg");
        assert_eq!(
            variant_file_name("wordmarkLight").unwrap(),
            "wordmark-light.svg"
        );
        assert!(variant_file_name("../x").is_err());
        assert!(variant_file_name("").is_err());
    }
}
