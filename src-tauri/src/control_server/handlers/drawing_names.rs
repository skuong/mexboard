//! Renaming a drawing for a client, as the Draw window's name chip does.

use mexboard_protocol::methods::drawing_rename::{RenameDrawingParams, RenamedDrawing};
use mexboard_protocol::{ErrorCode, ResponseError};
use tauri::AppHandle;

use super::drawing_files::find_drawing;
use crate::window::commands::drawings::rename_drawing;
use crate::window::safe_file_name;

/// Renames the drawing's file, as the Draw window's name chip does, and tells
/// the Draw window when it shows that drawing.
pub fn rename(
    app: &AppHandle,
    params: RenameDrawingParams,
) -> Result<RenamedDrawing, ResponseError> {
    let previous = find_drawing(app, &params.drawing)?;
    let wanted = safe_file_name(&params.new_name)
        .map_err(|error| ResponseError::new(ErrorCode::InvalidRequest, error))?;
    if is_another_drawings_name(app, &previous, &wanted) {
        return Err(ResponseError::new(
            ErrorCode::DrawingNameTaken,
            format!("Another drawing is already named \"{wanted}\"."),
        )
        .with_hint("Pick another name, or rename that drawing first."));
    }
    let drawing = rename_drawing(app.clone(), previous.clone(), wanted)
        .map_err(|error| ResponseError::new(ErrorCode::Internal, error))?;
    Ok(RenamedDrawing { previous, drawing })
}

/// Whether another drawing already has the name. Where file names ignore case,
/// as on Windows and macOS, a change of case only finds the drawing itself.
fn is_another_drawings_name(app: &AppHandle, previous: &str, wanted: &str) -> bool {
    let same_file = wanted == previous
        || (wanted.eq_ignore_ascii_case(previous) && cfg!(not(target_os = "linux")));
    !same_file && find_drawing(app, wanted).is_ok()
}
