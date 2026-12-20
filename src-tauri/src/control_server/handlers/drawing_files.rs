//! Reading drawing files directly, for what needs no Excalidraw code.

use mexboard_protocol::{ErrorCode, ResponseError};
use serde::Deserialize;
use tauri::AppHandle;

use crate::window::{drawings_dir, safe_file_name};

/// The drawing's checked file name, or DRAWING_NOT_FOUND.
pub fn find_drawing(app: &AppHandle, drawing: &str) -> Result<String, ResponseError> {
    let file_name = safe_file_name(drawing)
        .map_err(|error| ResponseError::new(ErrorCode::InvalidRequest, error))?;
    let dir = drawings_dir(app).map_err(|error| ResponseError::new(ErrorCode::Internal, error))?;
    if dir.join(&file_name).is_file() {
        return Ok(file_name);
    }
    Err(ResponseError::new(
        ErrorCode::DrawingNotFound,
        format!("There's no drawing named \"{file_name}\"."),
    )
    .with_hint("List the drawings with `mxb drawing list` or the list_drawings tool."))
}

#[derive(Deserialize)]
struct SceneFile {
    #[serde(default)]
    elements: Vec<SceneElement>,
}

#[derive(Deserialize)]
struct SceneElement {
    #[serde(rename = "type")]
    kind: String,
    #[serde(default, rename = "isDeleted")]
    is_deleted: bool,
}

/// Frames in the drawing, each one a slide. 0 when the file can't be read.
pub fn count_slides(app: &AppHandle, file_name: &str) -> u32 {
    let Ok(dir) = drawings_dir(app) else {
        return 0;
    };
    let Ok(text) = std::fs::read_to_string(dir.join(file_name)) else {
        return 0;
    };
    serde_json::from_str::<SceneFile>(&text)
        .map(|scene| frame_count(&scene.elements))
        .unwrap_or(0)
}

fn frame_count(elements: &[SceneElement]) -> u32 {
    let frames = elements
        .iter()
        .filter(|element| !element.is_deleted)
        .filter(|element| matches!(element.kind.as_str(), "frame" | "magicframe"))
        .count();
    u32::try_from(frames).unwrap_or(u32::MAX)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn counts_frames_that_are_not_deleted() {
        let scene: SceneFile = serde_json::from_str(
            r#"{"elements":[{"type":"frame"},{"type":"magicframe"},
                {"type":"frame","isDeleted":true},{"type":"rectangle"}]}"#,
        )
        .unwrap();
        assert_eq!(frame_count(&scene.elements), 2);
    }
}
