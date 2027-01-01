use mexboard_protocol::methods::icons::{FindIconsParams, FoundIcons};
use mexboard_protocol::methods::library::{
    AddLibraryParams, AddedLibrary, FindLibrariesParams, FoundLibraries,
};
use mexboard_protocol::methods::library_items::{
    LibraryItemList, ListLibraryItemsParams, RenderLibraryItemsParams, RenderedLibraryItems,
};
use mexboard_protocol::ResponseError;
use tauri::AppHandle;

use super::drawings::unexpected;
use crate::drawing_jobs::job::{DrawingJob, DrawingJobAnswer};
use crate::drawing_jobs::run;

pub async fn find_icons(
    app: &AppHandle,
    params: FindIconsParams,
) -> Result<FoundIcons, ResponseError> {
    match run(app, DrawingJob::FindIcons(params)).await? {
        DrawingJobAnswer::FoundIcons(found) => Ok(found),
        other => Err(unexpected(other)),
    }
}

pub async fn find_libraries(
    app: &AppHandle,
    params: FindLibrariesParams,
) -> Result<FoundLibraries, ResponseError> {
    match run(app, DrawingJob::FindLibraries(params)).await? {
        DrawingJobAnswer::FoundLibraries(found) => Ok(found),
        other => Err(unexpected(other)),
    }
}

pub async fn add_library(
    app: &AppHandle,
    params: AddLibraryParams,
) -> Result<AddedLibrary, ResponseError> {
    match run(app, DrawingJob::AddLibrary(params)).await? {
        DrawingJobAnswer::AddedLibrary(added) => Ok(added),
        other => Err(unexpected(other)),
    }
}

pub async fn list_items(
    app: &AppHandle,
    params: ListLibraryItemsParams,
) -> Result<LibraryItemList, ResponseError> {
    match run(app, DrawingJob::ListLibraryItems(params)).await? {
        DrawingJobAnswer::ListedLibraryItems(list) => Ok(list),
        other => Err(unexpected(other)),
    }
}

pub async fn render_items(
    app: &AppHandle,
    params: RenderLibraryItemsParams,
) -> Result<RenderedLibraryItems, ResponseError> {
    match run(app, DrawingJob::RenderLibraryItems(params)).await? {
        DrawingJobAnswer::RenderedLibraryItems(picture) => Ok(picture),
        other => Err(unexpected(other)),
    }
}
