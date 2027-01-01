use std::path::Path;

const ICON_SIZE: u32 = 64;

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

#[cfg(test)]
mod tests {
    use super::write_drag_icon;

    #[test]
    fn media_that_cannot_be_decoded_can_still_be_dragged_with_a_blank_icon() {
        let folder = std::env::temp_dir().join(format!("mexboard-icon-{}", std::process::id()));
        std::fs::create_dir_all(&folder).unwrap();
        let (media, icon) = (folder.join("clip.mp4"), folder.join("icon.png"));
        std::fs::write(&media, b"not a picture").unwrap();

        write_drag_icon(&media, &icon).unwrap();

        assert_eq!(image::image_dimensions(&icon).unwrap(), (1, 1));
        std::fs::remove_dir_all(&folder).unwrap();
    }
}
