use tauri::AppHandle;

use super::cache::{cache_dir, is_fresh, write_to_cache};
use super::catalog::{parse_catalog, ThesvgIcon};
use super::download::{download, CATALOG_URL};
use super::names::{is_valid_slug, variant_file_name};

const ICON_BASE_URL: &str = "https://thesvg.org/icons";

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
