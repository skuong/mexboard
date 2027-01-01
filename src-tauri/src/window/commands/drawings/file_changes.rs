use std::path::{Path, PathBuf};

pub(crate) fn write_atomically(path: &Path, bytes: &[u8]) -> Result<(), String> {
    let mut temp_name = path.as_os_str().to_owned();
    temp_name.push(".tmp");
    let temp_path = PathBuf::from(temp_name);
    std::fs::write(&temp_path, bytes).map_err(|error| error.to_string())?;
    std::fs::rename(&temp_path, path).map_err(|error| {
        let _ = std::fs::remove_file(&temp_path);
        error.to_string()
    })
}

pub(super) fn remove_if_exists(path: &Path) -> Result<(), String> {
    match std::fs::remove_file(path) {
        Ok(()) => Ok(()),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(()),
        Err(error) => Err(error.to_string()),
    }
}

#[cfg(test)]
mod tests {
    use super::write_atomically;

    #[test]
    fn replaces_the_old_file_and_leaves_no_half_written_one() {
        let folder = std::env::temp_dir().join(format!("mexboard-write-{}", std::process::id()));
        std::fs::create_dir_all(&folder).unwrap();
        let drawing = folder.join("Notes.excalidraw");
        std::fs::write(&drawing, b"old").unwrap();

        write_atomically(&drawing, b"new").unwrap();

        assert_eq!(std::fs::read(&drawing).unwrap(), b"new");
        assert_eq!(std::fs::read_dir(&folder).unwrap().count(), 1);
        std::fs::remove_dir_all(&folder).unwrap();
    }
}
