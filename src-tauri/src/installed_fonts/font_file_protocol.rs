use fontdb::{Database, Family, Query, ID};
use tauri::http::{Request, Response, StatusCode};
use tauri::{Manager, UriSchemeContext, UriSchemeResponder, Wry};

use super::InstalledFonts;

const FONT_COLLECTION_SIGNATURE: &[u8] = b"ttcf";

/// Serves an installed font's file on `installed-font://localhost/?family=<name>`.
/// On macOS a canvas can't draw with fonts people installed themselves unless
/// the page loads their files.
pub fn font_file_protocol_handler(
    context: UriSchemeContext<'_, Wry>,
    request: Request<Vec<u8>>,
    responder: UriSchemeResponder,
) {
    let app = context.app_handle().clone();
    tauri::async_runtime::spawn_blocking(move || {
        let fonts = app.state::<InstalledFonts>().last_scan();
        let file = requested_family(&request).and_then(|family| font_file(&fonts, &family));
        responder.respond(font_response(file));
    });
}

fn requested_family(request: &Request<Vec<u8>>) -> Option<String> {
    url::form_urlencoded::parse(request.uri().query()?.as_bytes())
        .find(|(key, _)| key == "family")
        .map(|(_, family)| family.into_owned())
}

/// The family's regular style, or None when the family isn't installed or shares
/// its file with other fonts, which a page can't load.
fn font_file(fonts: &Database, family: &str) -> Option<Vec<u8>> {
    let regular_style = Query {
        families: &[Family::Name(family)],
        ..Query::default()
    };
    let regular = fonts.query(&regular_style)?;
    read_face(fonts, regular).filter(|file| !file.starts_with(FONT_COLLECTION_SIGNATURE))
}

fn read_face(fonts: &Database, face: ID) -> Option<Vec<u8>> {
    fonts.with_face_data(face, |file, _| file.to_vec())
}

fn font_response(file: Option<Vec<u8>>) -> Response<Vec<u8>> {
    let status = match file {
        Some(_) => StatusCode::OK,
        None => StatusCode::NOT_FOUND,
    };
    Response::builder()
        .status(status)
        .header("Content-Type", "font/sfnt")
        .header("Access-Control-Allow-Origin", app_origin())
        .body(file.unwrap_or_default())
        .expect("static headers are always valid")
}

/// Only Mexboard's own pages may read the files, not sites it opens in a window.
fn app_origin() -> &'static str {
    if tauri::is_dev() {
        "http://localhost:1420"
    } else {
        "tauri://localhost"
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_the_family_from_the_address() {
        let request = Request::builder()
            .uri("installed-font://localhost/?family=Khmer%20OS%20Battambang")
            .body(Vec::new())
            .unwrap();
        assert_eq!(
            requested_family(&request).as_deref(),
            Some("Khmer OS Battambang")
        );
    }

    #[test]
    fn has_no_file_for_a_font_that_is_not_installed() {
        assert_eq!(font_file(&Database::new(), "Khmer OS Battambang"), None);
        assert_eq!(font_response(None).status(), StatusCode::NOT_FOUND);
    }
}
