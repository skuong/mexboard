//! Sends the `drawing.*` methods to their handlers.

use mexboard_protocol::methods::drawing::{GetDrawing, ListDrawings, OpenDrawing};
use mexboard_protocol::methods::drawing_changes::{ApplyOutline, UpdateSlide};
use mexboard_protocol::methods::drawing_rename::RenameDrawing;
use mexboard_protocol::methods::drawing_render::RenderDrawing;
use mexboard_protocol::{ErrorCode, Method, ResponseError};
use serde_json::Value;
use tauri::AppHandle;

use super::handlers::{drawing_names, drawings};
use super::router::{parse, reply};

const METHODS: [&str; 7] = [
    ListDrawings::NAME,
    GetDrawing::NAME,
    ApplyOutline::NAME,
    UpdateSlide::NAME,
    RenderDrawing::NAME,
    OpenDrawing::NAME,
    RenameDrawing::NAME,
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
        ListDrawings::NAME => reply::<ListDrawings>(drawings::list(app)?),
        GetDrawing::NAME => {
            reply::<GetDrawing>(drawings::describe(app, parse::<GetDrawing>(params)?).await?)
        }
        ApplyOutline::NAME => reply::<ApplyOutline>(
            drawings::apply_outline(app, parse::<ApplyOutline>(params)?).await?,
        ),
        UpdateSlide::NAME => {
            reply::<UpdateSlide>(drawings::update_slide(app, parse::<UpdateSlide>(params)?).await?)
        }
        RenderDrawing::NAME => {
            reply::<RenderDrawing>(drawings::render(app, parse::<RenderDrawing>(params)?).await?)
        }
        OpenDrawing::NAME => {
            reply::<OpenDrawing>(drawings::open(app, parse::<OpenDrawing>(params)?).await?)
        }
        RenameDrawing::NAME => {
            reply::<RenameDrawing>(drawing_names::rename(app, parse::<RenameDrawing>(params)?)?)
        }
        other => Err(ResponseError::new(
            ErrorCode::UnknownMethod,
            format!("There's no drawing method named {other}."),
        )),
    }
}
