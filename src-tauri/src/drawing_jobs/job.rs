//! What the app asks a window to do with a drawing, and what it answers.
//! Exported to TypeScript, so both sides use the same shapes.

use mexboard_protocol::methods::drawing::GetDrawingParams;
use mexboard_protocol::methods::drawing_changes::{
    AppliedOutline, ApplyOutlineParams, UpdateSlideParams, UpdatedSlide,
};
use mexboard_protocol::methods::drawing_render::{RenderDrawingParams, RenderedDrawing};
use mexboard_protocol::methods::drawing_view::DrawingView;
use mexboard_protocol::methods::icons::{FindIconsParams, FoundIcons};
use mexboard_protocol::methods::library::{
    AddLibraryParams, AddedLibrary, FindLibrariesParams, FoundLibraries,
};
use mexboard_protocol::methods::library_items::{
    LibraryItemList, ListLibraryItemsParams, RenderLibraryItemsParams, RenderedLibraryItems,
};
use serde::{Deserialize, Serialize};

use super::job_error::DrawingJobError;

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
    FindIcons(FindIconsParams),
    FindLibraries(FindLibrariesParams),
    /// Goes to the Draw window while it's open, which shows the new items at once.
    AddLibrary(AddLibraryParams),
    ListLibraryItems(ListLibraryItemsParams),
    RenderLibraryItems(RenderLibraryItemsParams),
}

#[derive(Debug, Clone, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct PresentParams {
    pub drawing: String,
    pub slide: Option<String>,
    pub rehearse: bool,
}

impl DrawingJob {
    /// The drawing the job is about, or None for icons and libraries.
    pub fn drawing(&self) -> Option<&str> {
        match self {
            Self::Describe(params) => Some(&params.drawing),
            Self::ApplyOutline(params) => Some(&params.drawing),
            Self::UpdateSlide(params) => Some(&params.drawing),
            Self::Render(params) => Some(&params.drawing),
            Self::Present(params) => Some(&params.drawing),
            Self::FindIcons(_)
            | Self::FindLibraries(_)
            | Self::AddLibrary(_)
            | Self::ListLibraryItems(_)
            | Self::RenderLibraryItems(_) => None,
        }
    }

    /// The same job, naming the drawing by its checked file name.
    pub fn for_file(mut self, file_name: String) -> Self {
        match &mut self {
            Self::Describe(params) => params.drawing = file_name,
            Self::ApplyOutline(params) => params.drawing = file_name,
            Self::UpdateSlide(params) => params.drawing = file_name,
            Self::Render(params) => params.drawing = file_name,
            Self::Present(params) => params.drawing = file_name,
            Self::FindIcons(_)
            | Self::FindLibraries(_)
            | Self::AddLibrary(_)
            | Self::ListLibraryItems(_)
            | Self::RenderLibraryItems(_) => {}
        }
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
    UpdatedSlide(Box<UpdatedSlide>),
    Rendered(RenderedDrawing),
    Presenting,
    FoundIcons(FoundIcons),
    FoundLibraries(FoundLibraries),
    AddedLibrary(AddedLibrary),
    ListedLibraryItems(LibraryItemList),
    RenderedLibraryItems(RenderedLibraryItems),
}
