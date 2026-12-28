//! Icons and Excalidraw libraries, which agents put on slides.

use mexboard_protocol::methods::icons::FindIcons;
use mexboard_protocol::methods::library::{AddLibrary, FindLibraries};
use mexboard_protocol::methods::library_items::{ListLibraryItems, RenderLibraryItems};
use mexboard_protocol::{ErrorCode, Method, ResponseError};
use serde_json::Value;
use tauri::AppHandle;

use super::handlers::libraries;
use super::router::{parse, reply};

const METHODS: [&str; 5] = [
    FindIcons::NAME,
    FindLibraries::NAME,
    AddLibrary::NAME,
    ListLibraryItems::NAME,
    RenderLibraryItems::NAME,
];

pub fn handles(method: &str) -> bool {
    METHODS.contains(&method)
}

pub async fn dispatch(
    app: &AppHandle,
    method: &str,
    params: Value,
) -> Result<Value, ResponseError> {
    match method {
        FindIcons::NAME => {
            reply::<FindIcons>(libraries::find_icons(app, parse::<FindIcons>(params)?).await?)
        }
        FindLibraries::NAME => reply::<FindLibraries>(
            libraries::find_libraries(app, parse::<FindLibraries>(params)?).await?,
        ),
        AddLibrary::NAME => {
            reply::<AddLibrary>(libraries::add_library(app, parse::<AddLibrary>(params)?).await?)
        }
        ListLibraryItems::NAME => reply::<ListLibraryItems>(
            libraries::list_items(app, parse::<ListLibraryItems>(params)?).await?,
        ),
        RenderLibraryItems::NAME => reply::<RenderLibraryItems>(
            libraries::render_items(app, parse::<RenderLibraryItems>(params)?).await?,
        ),
        other => Err(ResponseError::new(
            ErrorCode::UnknownMethod,
            format!("There's no icon or library method named {other}."),
        )),
    }
}
