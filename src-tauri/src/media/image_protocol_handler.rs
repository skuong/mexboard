use crate::database::Database;
use tauri::{
    http::Request, http::Response, http::StatusCode, Manager, UriSchemeContext, UriSchemeResponder,
    Wry,
};

pub fn image_protocol_handler(
    context: UriSchemeContext<'_, Wry>,
    request: Request<Vec<u8>>,
    responder: UriSchemeResponder,
) {
    let app = context.app_handle();
    let db = app.state::<Database>();

    let path = request.uri().path();

    if path.starts_with("/drawing") {
        drawing_thumbnail(app, request.uri().query().unwrap_or(""), responder);
        return;
    }

    if !path.starts_with("/preview") {
        responder.respond(status_response(StatusCode::NOT_FOUND));
        return;
    }

    let query = request.uri().query().unwrap_or("");
    let id_result = url::form_urlencoded::parse(query.as_bytes())
        .find(|(key, _)| key == "id")
        .map(|(_, value)| value.parse::<u32>());

    let id = match id_result {
        Some(Ok(parsed_id)) => parsed_id,
        _ => {
            responder.respond(
                Response::builder()
                    .status(StatusCode::BAD_REQUEST)
                    .body(Vec::new())
                    .unwrap(),
            );
            return;
        }
    };

    match db.get_image_by_id(id) {
        Ok(Some(image_bytes)) => {
            responder.respond(
                Response::builder()
                    .header("Content-Type", "image/webp")
                    .body(image_bytes)
                    .unwrap(),
            );
        }
        Ok(None) => {
            responder.respond(
                Response::builder()
                    .status(StatusCode::NOT_FOUND)
                    .body(Vec::new())
                    .unwrap(),
            );
        }
        Err(_) => {
            responder.respond(
                Response::builder()
                    .status(StatusCode::INTERNAL_SERVER_ERROR)
                    .body(Vec::new())
                    .unwrap(),
            );
        }
    }
}

fn status_response(status: StatusCode) -> Response<Vec<u8>> {
    Response::builder().status(status).body(Vec::new()).unwrap()
}

/// Serves a saved drawing's preview: `/drawing?name=<file name>`. Any other
/// query parameter (e.g. `v=<modified time>`) is only there to bust the cache.
fn drawing_thumbnail(app: &tauri::AppHandle, query: &str, responder: UriSchemeResponder) {
    let Some(name) = url::form_urlencoded::parse(query.as_bytes())
        .find(|(key, _)| key == "name")
        .map(|(_, value)| value.into_owned())
    else {
        responder.respond(status_response(StatusCode::BAD_REQUEST));
        return;
    };
    let response = match crate::window::thumbnail_path(app, &name) {
        Err(_) => status_response(StatusCode::BAD_REQUEST),
        Ok(path) => match std::fs::read(path) {
            Ok(bytes) => Response::builder()
                .header("Content-Type", "image/png")
                .body(bytes)
                .unwrap(),
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => {
                status_response(StatusCode::NOT_FOUND)
            }
            Err(_) => status_response(StatusCode::INTERNAL_SERVER_ERROR),
        },
    };
    responder.respond(response);
}
