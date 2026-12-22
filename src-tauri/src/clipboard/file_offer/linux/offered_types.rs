use crate::clipboard::file_offer::{FileOffer, WebCopy};
use std::path::PathBuf;

/// One form of the clipboard's contents.
#[derive(Debug, PartialEq)]
pub enum OfferedType {
    /// Data under one MIME type, such as `text/uri-list`.
    Exact {
        mime_type: &'static str,
        data: Vec<u8>,
    },
    /// Text under all the names apps ask for it by (`text/plain`,
    /// `UTF8_STRING` and so on).
    Text(String),
}

const PORTAL_TRANSFER_MIME: &str = "application/vnd.portal.filetransfer";
const URI_LIST_MIME: &str = "text/uri-list";
/// What GNOME's and COSMIC's file managers read to paste copied files.
const GNOME_COPIED_FILES_MIME: &str = "x-special/gnome-copied-files";
const HTML_MIME: &str = "text/html";

/// Every form of `offer`, in the order apps should prefer them.
pub fn for_offer(
    offer: &FileOffer<'_>,
    portal_transfer_key: Option<&str>,
) -> Result<Vec<OfferedType>, String> {
    let file_uris = file_uris(offer.paths)?;
    let mut offered_types = Vec::with_capacity(5);
    if let Some(key) = portal_transfer_key {
        offered_types.push(exact(PORTAL_TRANSFER_MIME, key.to_string()));
    }
    // RFC 2483 ends every line of a URI list with CRLF.
    let uri_list: String = file_uris.iter().map(|uri| format!("{uri}\r\n")).collect();
    offered_types.push(exact(URI_LIST_MIME, uri_list));
    offered_types.push(exact(
        GNOME_COPIED_FILES_MIME,
        format!("copy\n{}", file_uris.join("\n")),
    ));
    if let Some(web_copy) = &offer.web_copy {
        offered_types.push(exact(HTML_MIME, html_image(web_copy)));
        offered_types.push(OfferedType::Text(web_copy.url.to_string()));
    }
    Ok(offered_types)
}

fn exact(mime_type: &'static str, text: String) -> OfferedType {
    OfferedType::Exact {
        mime_type,
        data: text.into_bytes(),
    }
}

fn file_uris(paths: &[PathBuf]) -> Result<Vec<String>, String> {
    paths
        .iter()
        .map(|path| {
            let absolute_path = std::fs::canonicalize(path)
                .map_err(|error| format!("Can't find {}: {error}", path.display()))?;
            url::Url::from_file_path(&absolute_path)
                .map(String::from)
                .map_err(|()| format!("Not a file path: {}", absolute_path.display()))
        })
        .collect()
}

fn html_image(web_copy: &WebCopy<'_>) -> String {
    format!(
        r#"<meta charset="utf-8"><img src="{}" alt="{}">"#,
        escape_html(web_copy.url),
        escape_html(web_copy.title)
    )
}

fn escape_html(text: &str) -> String {
    text.replace('&', "&amp;")
        .replace('"', "&quot;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
}

#[cfg(test)]
#[path = "offered_types_tests.rs"]
mod tests;
