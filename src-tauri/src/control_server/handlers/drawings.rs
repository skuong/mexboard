//! Drawings and slides. Listing and opening happen here; the rest is drawing
//! work that a window does with Excalidraw, through `drawing_jobs`.

use mexboard_protocol::methods::drawing::{
    DrawingList, DrawingSummary, GetDrawingParams, OpenDrawingParams, OpenedDrawing,
};
use mexboard_protocol::methods::drawing_changes::{
    AppliedOutline, ApplyOutlineParams, UpdateSlideParams, UpdatedSlide,
};
use mexboard_protocol::methods::drawing_render::{RenderDrawingParams, RenderedDrawing};
use mexboard_protocol::methods::drawing_view::DrawingView;
use mexboard_protocol::{ErrorCode, ResponseError};
use tauri::AppHandle;

use super::drawing_files::{count_slides, find_drawing};
use crate::drawing_jobs::job::{DrawingJob, DrawingJobAnswer, PresentParams};
use crate::drawing_jobs::run;

pub fn list(app: &AppHandle) -> Result<DrawingList, ResponseError> {
    let files = crate::window::list_drawings(app.clone()).map_err(internal)?;
    let drawings = files
        .into_iter()
        .map(|file| DrawingSummary {
            slide_count: count_slides(app, &file.file_name),
            name: file.file_name,
            modified_at: file.modified_at,
        })
        .collect();
    Ok(DrawingList { drawings })
}

pub async fn describe(
    app: &AppHandle,
    params: GetDrawingParams,
) -> Result<DrawingView, ResponseError> {
    match run(app, DrawingJob::Describe(params)).await? {
        DrawingJobAnswer::Described(view) => Ok(view),
        other => Err(unexpected(other)),
    }
}

pub async fn apply_outline(
    app: &AppHandle,
    params: ApplyOutlineParams,
) -> Result<AppliedOutline, ResponseError> {
    match run(app, DrawingJob::ApplyOutline(params)).await? {
        DrawingJobAnswer::AppliedOutline(applied) => Ok(applied),
        other => Err(unexpected(other)),
    }
}

pub async fn update_slide(
    app: &AppHandle,
    params: UpdateSlideParams,
) -> Result<UpdatedSlide, ResponseError> {
    match run(app, DrawingJob::UpdateSlide(params)).await? {
        DrawingJobAnswer::UpdatedSlide(updated) => Ok(*updated),
        other => Err(unexpected(other)),
    }
}

pub async fn render(
    app: &AppHandle,
    params: RenderDrawingParams,
) -> Result<RenderedDrawing, ResponseError> {
    match run(app, DrawingJob::Render(params)).await? {
        DrawingJobAnswer::Rendered(image) => Ok(image),
        other => Err(unexpected(other)),
    }
}

/// Shows the drawing in the Draw window, and starts presenting or rehearsing if asked.
pub async fn open(
    app: &AppHandle,
    params: OpenDrawingParams,
) -> Result<OpenedDrawing, ResponseError> {
    let file_name = find_drawing(app, &params.drawing)?;
    crate::window::open_draw_window(app.clone(), Some(file_name.clone()))
        .await
        .map_err(internal)?;
    let presenting = params.present || params.rehearse;
    if presenting {
        let job = DrawingJob::Present(PresentParams {
            drawing: file_name.clone(),
            slide: params.slide,
            rehearse: params.rehearse,
        });
        run(app, job).await?;
    }
    Ok(OpenedDrawing {
        drawing: file_name,
        presenting,
        rehearsing: params.rehearse,
    })
}

pub(super) fn unexpected(answer: DrawingJobAnswer) -> ResponseError {
    internal(format!(
        "The window gave the wrong kind of answer: {answer:?}"
    ))
}

fn internal(error: String) -> ResponseError {
    ResponseError::new(ErrorCode::Internal, error)
}
