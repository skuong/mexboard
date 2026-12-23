//! What the app asks a window to do with a drawing, and what it answers.
//! Exported to TypeScript, so both sides use the same shapes.

use mexboard_protocol::methods::drawing::GetDrawingParams;
use mexboard_protocol::methods::drawing_changes::{
    AppliedOutline, ApplyOutlineParams, UpdateSlideParams, UpdatedSlide,
};
use mexboard_protocol::methods::drawing_render::{RenderDrawingParams, RenderedDrawing};
use mexboard_protocol::methods::drawing_view::DrawingView;
use mexboard_protocol::{ErrorCode, ResponseError};
use serde::{Deserialize, Serialize};

/// Event that hands a job to a window.
pub const JOB_EVENT: &str = "agent-drawing::job";

#[derive(Debug, Clone, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct DrawingJobRequest {
    pub job_id: u32,
    pub job: DrawingJob,
}

#[derive(Debug, Clone, Serialize, specta::Type)]
#[serde(tag = "kind", content = "params", rename_all = "camelCase")]
pub enum DrawingJob {
    Describe(GetDrawingParams),
    ApplyOutline(ApplyOutlineParams),
    UpdateSlide(UpdateSlideParams),
    Render(RenderDrawingParams),
    /// Only sent to the Draw window, once it shows the drawing.
    Present(PresentParams),
}

#[derive(Debug, Clone, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct PresentParams {
    pub drawing: String,
    pub slide: Option<String>,
    pub rehearse: bool,
}

impl DrawingJob {
    /// The drawing the job is about, as the client named it.
    pub fn drawing(&self) -> &str {
        match self {
            Self::Describe(params) => &params.drawing,
            Self::ApplyOutline(params) => &params.drawing,
            Self::UpdateSlide(params) => &params.drawing,
            Self::Render(params) => &params.drawing,
            Self::Present(params) => &params.drawing,
        }
    }

    /// The same job, naming the drawing by its checked file name.
    pub fn for_file(mut self, file_name: String) -> Self {
        let drawing = match &mut self {
            Self::Describe(params) => &mut params.drawing,
            Self::ApplyOutline(params) => &mut params.drawing,
            Self::UpdateSlide(params) => &mut params.drawing,
            Self::Render(params) => &mut params.drawing,
            Self::Present(params) => &mut params.drawing,
        };
        *drawing = file_name;
        self
    }
}

#[derive(Debug, Clone, Deserialize, specta::Type)]
#[serde(tag = "status", rename_all = "camelCase")]
pub enum DrawingJobOutcome {
    Done { answer: Box<DrawingJobAnswer> },
    Failed { error: DrawingJobError },
}

#[derive(Debug, Clone, Deserialize, specta::Type)]
#[serde(tag = "kind", content = "value", rename_all = "camelCase")]
pub enum DrawingJobAnswer {
    Described(DrawingView),
    AppliedOutline(AppliedOutline),
    UpdatedSlide(UpdatedSlide),
    Rendered(RenderedDrawing),
    Presenting,
}

#[derive(Debug, Clone, Deserialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct DrawingJobError {
    pub code: DrawingJobErrorCode,
    pub message: String,
    pub hint: Option<String>,
}

/// The errors a window may report. Each maps to one protocol error code.
#[derive(Debug, Clone, Copy, Deserialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub enum DrawingJobErrorCode {
    DrawingNotFound,
    SlideNotFound,
    DrawingChanged,
    DiagramNotUnderstood,
    InvalidRequest,
    Internal,
}

impl From<DrawingJobError> for ResponseError {
    fn from(error: DrawingJobError) -> Self {
        let code = match error.code {
            DrawingJobErrorCode::DrawingNotFound => ErrorCode::DrawingNotFound,
            DrawingJobErrorCode::SlideNotFound => ErrorCode::SlideNotFound,
            DrawingJobErrorCode::DrawingChanged => ErrorCode::DrawingChanged,
            DrawingJobErrorCode::DiagramNotUnderstood => ErrorCode::DiagramNotUnderstood,
            DrawingJobErrorCode::InvalidRequest => ErrorCode::InvalidRequest,
            DrawingJobErrorCode::Internal => ErrorCode::Internal,
        };
        let response = ResponseError::new(code, error.message);
        match error.hint {
            Some(hint) => response.with_hint(hint),
            None => response,
        }
    }
}
