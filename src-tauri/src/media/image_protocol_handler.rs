use crate::database::Database;
use tauri::{
    http::Request, http::Response, http::StatusCode, Manager, UriSchemeContext, UriSchemeResponder,
    Wry,
};

/// Serves images to the webview on the `image://` scheme:
/// - `/preview?id=<clipboard id>`: an image item's preview, as WebP
/// - `/drawing?name=<file name>`: a saved drawing's preview, as PNG
pub fn image_protocol_handler(
    context: UriSchemeContext<'_, Wry>,
    request: Request<Vec<u8>>,
    responder: UriSchemeResponder,
) {
    let app = context.app_handle();
    let query = request.uri().query().unwrap_or("");
    match request.uri().path() {
        "/preview" => clipboard_preview(app, query, responder),
        "/drawing" => drawing_thumbnail(app, query, responder),
        _ => responder.respond(status_response(StatusCode::NOT_FOUND)),
    }
}

fn clipboard_preview(app: &tauri::AppHandle, query: &str, responder: UriSchemeResponder) {
    let Some(Ok(id)) = query_param(query, "id").map(|id| id.parse::<u32>()) else {
        responder.respond(status_response(StatusCode::BAD_REQUEST));
        return;
    };
    let response = match app.state::<Database>().get_preview_by_id(id) {
        Ok(Some(bytes)) => image_response("image/webp", bytes),
        Ok(None) => status_response(StatusCode::NOT_FOUND),
        Err(error) => {
            log::error!("Failed to load the preview of clipboard item {id}: {error}");
            status_response(StatusCode::INTERNAL_SERVER_ERROR)
        }
    };
    responder.respond(response);
}

fn query_param(query: &str, name: &str) -> Option<String> {
    url::form_urlencoded::parse(query.as_bytes())
        .find(|(key, _)| key == name)
        .map(|(_, value)| value.into_owned())
}

fn image_response(content_type: &str, bytes: Vec<u8>) -> Response<Vec<u8>> {
    Response::builder()
        .header("Content-Type", content_type)
        .body(bytes)
        .expect("a static content type is a valid header")
}

fn status_response(status: StatusCode) -> Response<Vec<u8>> {
    Response::builder()
        .status(status)
        .body(Vec::new())
        .expect("an empty body with a status is always valid")
}

/// Serves a saved drawing's preview: `/drawing?name=<file name>`. Any other
/// query parameter (e.g. `v=<modified time>`) is only there to bust the cache.
fn drawing_thumbnail(app: &tauri::AppHandle, query: &str, responder: UriSchemeResponder) {
    let Some(name) = query_param(query, "name") else {
        responder.respond(status_response(StatusCode::BAD_REQUEST));
        return;
    };
    let response = match crate::window::thumbnail_path(app, &name) {
        Err(_) => status_response(StatusCode::BAD_REQUEST),
        Ok(path) => match std::fs::read(path) {
            Ok(bytes) => image_response("image/png", bytes),
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => {
                status_response(StatusCode::NOT_FOUND)
            }
            Err(error) => {
                log::error!("Failed to read the preview of drawing {name}: {error}");
                status_response(StatusCode::INTERNAL_SERVER_ERROR)
            }
        },
    };
    responder.respond(response);
}
