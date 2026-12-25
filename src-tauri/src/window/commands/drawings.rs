use serde::Serialize;
use std::path::PathBuf;
use tauri::{AppHandle, Emitter, Manager};

use crate::public_decks::local_publications;
use crate::shared_decks::local_shares;

#[derive(Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct DrawingFile {
    pub file_name: String,
    pub modified_at: String,
}

pub(crate) fn drawings_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|error| error.to_string())?
        .join("drawings");
    std::fs::create_dir_all(&dir).map_err(|error| error.to_string())?;
    Ok(dir)
}

/// Previews live in a hidden subfolder so `list_drawings` never sees them and
/// the `.excalidraw` files stay plain Excalidraw documents.
fn thumbnails_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = drawings_dir(app)?.join(".thumbnails");
    std::fs::create_dir_all(&dir).map_err(|error| error.to_string())?;
    Ok(dir)
}

/// Path of a drawing's preview image. The name is validated, so it can come
/// straight from a protocol request.
pub(crate) fn thumbnail_path(app: &AppHandle, file_name: &str) -> Result<PathBuf, String> {
    let file_name = safe_file_name(file_name)?;
    Ok(thumbnails_dir(app)?.join(format!("{file_name}.png")))
}

/// Writes to a temp file and renames it into place, so a crash mid-write
/// can't leave a corrupt file behind.
pub(crate) fn write_atomically(path: &std::path::Path, bytes: &[u8]) -> Result<(), String> {
    let mut temp_name = path.as_os_str().to_owned();
    temp_name.push(".tmp");
    let temp_path = PathBuf::from(temp_name);
    std::fs::write(&temp_path, bytes).map_err(|error| error.to_string())?;
    std::fs::rename(&temp_path, path).map_err(|error| {
        let _ = std::fs::remove_file(&temp_path);
        error.to_string()
    })
}

fn remove_if_exists(path: &std::path::Path) -> Result<(), String> {
    match std::fs::remove_file(path) {
        Ok(()) => Ok(()),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(()),
        Err(error) => Err(error.to_string()),
    }
}

const EXTENSION: &str = "excalidraw";
const INVALID_CHARS: &[char] = &['/', '\\', ':', '*', '?', '"', '<', '>', '|'];

fn has_drawing_extension(path: &std::path::Path) -> bool {
    path.extension()
        .and_then(|ext| ext.to_str())
        .is_some_and(|ext| ext.eq_ignore_ascii_case(EXTENSION))
}

pub(crate) fn safe_file_name(file_name: &str) -> Result<String, String> {
    let invalid = || "Enter a valid drawing name".to_string();
    let name = file_name.trim();
    if name
        .chars()
        .any(|c| INVALID_CHARS.contains(&c) || c.is_control())
    {
        return Err(invalid());
    }
    // Keep an existing extension's casing so files created elsewhere round-trip.
    let (stem, extension) = if has_drawing_extension(std::path::Path::new(name)) {
        name.split_at(name.len() - EXTENSION.len() - 1)
    } else {
        (name, ".excalidraw")
    };
    let stem = stem.trim();
    if stem.is_empty() || stem == "." || stem == ".." {
        return Err(invalid());
    }
    Ok(format!("{stem}{extension}"))
}

#[tauri::command]
#[specta::specta]
pub fn list_drawings(app: AppHandle) -> Result<Vec<DrawingFile>, String> {
    let dir = drawings_dir(&app)?;
    let mut drawings = std::fs::read_dir(dir)
        .map_err(|error| error.to_string())?
        .filter_map(Result::ok)
        .filter_map(|entry| {
            let path = entry.path();
            if !has_drawing_extension(&path) {
                return None;
            }
            let metadata = entry.metadata().ok()?;
            if !metadata.is_file() {
                return None;
            }
            let modified_at = metadata
                .modified()
                .ok()
                .map(chrono::DateTime::<chrono::Utc>::from)
                .map(|date| date.to_rfc3339())?;
            Some(DrawingFile {
                file_name: path.file_name()?.to_string_lossy().into_owned(),
                modified_at,
            })
        })
        .collect::<Vec<_>>();
    drawings.sort_by(|a, b| b.modified_at.cmp(&a.modified_at));
    Ok(drawings)
}

#[tauri::command]
#[specta::specta]
pub fn read_drawing(app: AppHandle, file_name: String) -> Result<String, String> {
    let file_name = safe_file_name(&file_name)?;
    std::fs::read_to_string(drawings_dir(&app)?.join(file_name)).map_err(|error| error.to_string())
}

#[tauri::command]
#[specta::specta]
pub fn drawing_exists(app: AppHandle, file_name: String) -> Result<bool, String> {
    let file_name = safe_file_name(&file_name)?;
    Ok(drawings_dir(&app)?.join(file_name).is_file())
}

/// Saves what is on the canvas and leaves the drawing's preview as it was, so
/// the Draw window can save often without redrawing the preview each time.
#[tauri::command]
#[specta::specta]
pub fn save_drawing_content(
    app: AppHandle,
    file_name: String,
    content: String,
) -> Result<(), String> {
    let file_name = safe_file_name(&file_name)?;
    write_atomically(&drawings_dir(&app)?.join(&file_name), content.as_bytes())?;
    let _ = app.emit("drawings::changed", ());
    Ok(())
}

/// Saves a drawing. `thumbnail` is a base64-encoded PNG preview; `None`
/// (e.g. an empty canvas) removes any old preview.
#[tauri::command]
#[specta::specta]
pub fn save_drawing(
    app: AppHandle,
    file_name: String,
    content: String,
    thumbnail: Option<String>,
) -> Result<(), String> {
    let file_name = safe_file_name(&file_name)?;
    write_atomically(&drawings_dir(&app)?.join(&file_name), content.as_bytes())?;
    // The drawing is saved at this point; a preview problem must not fail the save.
    let preview_path = thumbnail_path(&app, &file_name)?;
    let preview = thumbnail.and_then(|encoded| {
        use base64::Engine;
        base64::engine::general_purpose::STANDARD
            .decode(encoded)
            .ok()
    });
    let preview_result = match preview {
        Some(bytes) => write_atomically(&preview_path, &bytes),
        None => remove_if_exists(&preview_path),
    };
    if let Err(error) = preview_result {
        log::warn!("Could not update preview for {file_name}: {error}");
    }
    let _ = app.emit("drawings::changed", ());
    Ok(())
}

/// Payload of the `drawing::renamed` event sent to the draw window.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DrawingRenamed {
    pub from: String,
    pub to: String,
}

/// Renames a drawing and returns its new file name. Fails if another drawing
/// already uses the new name.
#[tauri::command]
#[specta::specta]
pub fn rename_drawing(
    app: AppHandle,
    file_name: String,
    new_name: String,
) -> Result<String, String> {
    let from = safe_file_name(&file_name)?;
    let to = safe_file_name(&new_name)?;
    if from == to {
        return Ok(to);
    }
    let dir = drawings_dir(&app)?;
    let from_path = dir.join(&from);
    let to_path = dir.join(&to);
    if !from_path.is_file() {
        return Err(format!("\"{from}\" no longer exists"));
    }
    // A case-only rename on a case-insensitive filesystem sees the source as
    // the "existing" target; that's the same file, so let it through.
    let case_only = from.eq_ignore_ascii_case(&to);
    if to_path.exists() && !(case_only && cfg!(not(target_os = "linux"))) {
        return Err(format!("A drawing named \"{to}\" already exists"));
    }
    std::fs::rename(&from_path, &to_path).map_err(|error| error.to_string())?;
    // Move the preview too; a missing one is fine.
    let from_preview = thumbnail_path(&app, &from)?;
    if from_preview.is_file() {
        if let Err(error) = std::fs::rename(&from_preview, thumbnail_path(&app, &to)?) {
            log::warn!("Could not rename preview for {from}: {error}");
        }
    }
    if let Err(error) = local_shares::rename_drawing(&app, &from, &to) {
        log::warn!("Could not move the share of {from}: {error}");
    }
    if let Err(error) = local_publications::rename_drawing(&app, &from, &to) {
        log::warn!("Could not move the public deck of {from}: {error}");
    }
    let _ = app.emit_to(
        "draw",
        "drawing::renamed",
        DrawingRenamed {
            from,
            to: to.clone(),
        },
    );
    let _ = app.emit("drawings::changed", ());
    Ok(to)
}

#[tauri::command]
#[specta::specta]
pub fn delete_drawing(app: AppHandle, file_name: String) -> Result<(), String> {
    let file_name = safe_file_name(&file_name)?;
    let path = drawings_dir(&app)?.join(&file_name);
    remove_if_exists(&path)?;
    if let Err(error) = remove_if_exists(&thumbnail_path(&app, &file_name)?) {
        log::warn!("Could not delete preview for {file_name}: {error}");
    }
    if let Err(error) = local_shares::forget_drawing(&app, &file_name) {
        log::warn!("Could not forget the share of {file_name}: {error}");
    }
    if let Err(error) = local_publications::forget_drawing(&app, &file_name) {
        log::warn!("Could not forget the public deck of {file_name}: {error}");
    }
    let _ = app.emit_to("draw", "drawing::deleted", file_name);
    let _ = app.emit("drawings::changed", ());
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::safe_file_name;

    #[test]
    fn adds_extension_and_trims() {
        assert_eq!(safe_file_name(" sketch ").unwrap(), "sketch.excalidraw");
        assert_eq!(
            safe_file_name("sketch.excalidraw").unwrap(),
            "sketch.excalidraw"
        );
    }

    #[test]
    fn keeps_existing_extension_casing() {
        assert_eq!(safe_file_name("Foo.EXCALIDRAW").unwrap(), "Foo.EXCALIDRAW");
    }

    #[test]
    fn rejects_unsafe_names() {
        for name in [
            "",
            " ",
            ".",
            "..",
            "../x",
            "a/b",
            "a\\b",
            "a:b",
            "a*b",
            "a?b",
            "..excalidraw",
            "x\0y",
        ] {
            assert!(safe_file_name(name).is_err(), "{name:?} should be rejected");
        }
    }
}
