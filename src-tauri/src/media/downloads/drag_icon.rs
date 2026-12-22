use std::path::Path;

const ICON_SIZE: u32 = 64;

/// Writes a thumbnail of the media's first frame, shown while dragging it,
/// or a blank 1x1 icon if it can't be decoded, so dragging still works.
pub fn write_drag_icon(media: &Path, icon: &Path) -> Result<(), String> {
    let thumbnail = image::ImageReader::open(media)
        .and_then(|reader| reader.with_guessed_format())
        .map_err(|error| error.to_string())
        .and_then(|reader| reader.decode().map_err(|error| error.to_string()))
        .map(|image| image.thumbnail(ICON_SIZE, ICON_SIZE));
    let saved = match thumbnail {
        Ok(thumbnail) => thumbnail.save(icon),
        Err(error) => {
            log::debug!("Using a blank drag icon for {}: {error}", media.display());
            image::RgbaImage::new(1, 1).save(icon)
        }
    };
    saved.map_err(|error| error.to_string())
}
