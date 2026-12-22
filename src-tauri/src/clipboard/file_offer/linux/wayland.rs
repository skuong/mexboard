use super::offered_types::OfferedType;
use wl_clipboard_rs::copy::{MimeSource, MimeType, Options, Source};

/// Becomes the Wayland clipboard's owner and offers every type in
/// `offered_types`. A background thread answers paste requests until another
/// app takes over the clipboard.
pub fn copy(offered_types: Vec<OfferedType>) -> Result<(), String> {
    let sources = offered_types.into_iter().map(mime_source).collect();
    Options::new()
        .copy_multi(sources)
        .map_err(|error| error.to_string())
}

fn mime_source(offered: OfferedType) -> MimeSource {
    let (mime_type, data) = match offered {
        OfferedType::Exact { mime_type, data } => (MimeType::Specific(mime_type.into()), data),
        OfferedType::Text(text) => (MimeType::Text, text.into_bytes()),
    };
    MimeSource {
        source: Source::Bytes(data.into_boxed_slice()),
        mime_type,
    }
}
