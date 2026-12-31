use tauri::AppHandle;

use crate::window::commands::drawings::{drawings_dir, safe_file_name, write_atomically};

/// Writes the deck as "Copy of <title>" and returns the new file name.
pub fn save_as_copy(app: &AppHandle, title: &str, content: &str) -> Result<String, String> {
    save_as_new_drawing(app, &format!("Copy of {}", safe_title(title)), content)
}

/// Writes the drawing under its title, numbered when that name is taken, and
/// returns the new file name.
pub fn save_as_new_drawing(app: &AppHandle, title: &str, content: &str) -> Result<String, String> {
    let dir = drawings_dir(app)?;
    let base = safe_title(title);
    let file_name = (1..1000)
        .map(|attempt| match attempt {
            1 => base.clone(),
            n => format!("{base} {n}"),
        })
        .map(|name| safe_file_name(&name))
        .find_map(|name| name.ok().filter(|name| !dir.join(name).exists()))
        .ok_or_else(|| "Could not find a free name for the drawing.".to_owned())?;
    write_atomically(&dir.join(&file_name), content.as_bytes())?;
    Ok(file_name)
}

fn safe_title(title: &str) -> String {
    let cleaned: String = title
        .chars()
        .filter(|c| {
            !matches!(c, '/' | '\\' | ':' | '*' | '?' | '"' | '<' | '>' | '|') && !c.is_control()
        })
        .collect();
    let trimmed = cleaned.trim();
    if trimmed.is_empty() {
        "shared presentation".to_owned()
    } else {
        trimmed.to_owned()
    }
}
