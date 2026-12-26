use serde::{Deserialize, Serialize};

use super::names::is_valid_slug;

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

/// The shape of theSVG's `registry.json`.
#[derive(Deserialize)]
struct CatalogFile {
    icons: Vec<serde_json::Value>,
}

/// Every field except the slug is optional so that one odd entry can't hide
/// the whole catalog.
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

pub(super) fn parse_catalog(catalog_json: &[u8]) -> Result<Vec<ThesvgIcon>, String> {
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
}
