use fontdb::Database;
use serde::Serialize;
use specta::Type;
use std::collections::BTreeMap;
use tauri::{AppHandle, Manager};

use super::writing_systems::WritingSystems;
use super::InstalledFonts;

#[derive(Debug, PartialEq, Serialize, Type)]
#[serde(rename_all = "camelCase")]
pub struct InstalledFont {
    family: String,
    draws_khmer: bool,
    draws_latin: bool,
}

/// Every font family installed now, from A to Z.
#[tauri::command]
#[specta::specta]
pub async fn list_installed_fonts(app: AppHandle) -> Result<Vec<InstalledFont>, String> {
    tauri::async_runtime::spawn_blocking(move || families_in(&app.state::<InstalledFonts>().scan()))
        .await
        .map_err(|error| error.to_string())
}

fn families_in(fonts: &Database) -> Vec<InstalledFont> {
    let mut families = BTreeMap::new();
    for face in fonts.faces() {
        let Some((family, _)) = face.families.first() else {
            continue;
        };
        if is_hidden(family) {
            continue;
        }
        families
            .entry(family.to_lowercase())
            .or_insert_with(|| installed_font(fonts, face.id, family));
    }
    families.into_values().collect()
}

fn installed_font(fonts: &Database, face: fontdb::ID, family: &str) -> InstalledFont {
    let drawn = WritingSystems::drawn_by(fonts, face);
    InstalledFont {
        family: family.to_owned(),
        draws_khmer: drawn.khmer,
        draws_latin: drawn.latin,
    }
}

/// macOS keeps its own interface fonts under names like ".SF NS".
fn is_hidden(family: &str) -> bool {
    family.is_empty() || family.starts_with('.')
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hides_only_fonts_without_a_name_to_show() {
        assert!(is_hidden(""));
        assert!(is_hidden(".SF NS"));
        assert!(!is_hidden("Khmer OS Battambang"));
    }

    #[test]
    fn lists_each_family_once_in_alphabetical_order() {
        let mut fonts = Database::new();
        fonts.load_system_fonts();
        let names: Vec<String> = families_in(&fonts)
            .iter()
            .map(|font| font.family.to_lowercase())
            .collect();

        let mut unique_and_sorted = names.clone();
        unique_and_sorted.sort();
        unique_and_sorted.dedup();
        assert_eq!(names, unique_and_sorted);
    }
}
