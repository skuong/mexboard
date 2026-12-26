use std::path::Path;

const EXTENSION: &str = "excalidraw";
const INVALID_CHARS: &[char] = &['/', '\\', ':', '*', '?', '"', '<', '>', '|'];

pub(super) fn has_drawing_extension(path: &Path) -> bool {
    path.extension()
        .and_then(|ext| ext.to_str())
        .is_some_and(|ext| ext.eq_ignore_ascii_case(EXTENSION))
}

pub(crate) fn safe_file_name(file_name: &str) -> Result<String, String> {
    let invalid = || "Enter a valid drawing name".to_string();
    let name = file_name.trim();
    if name
        .chars()
        .any(|c| INVALID_CHARS.contains(&c) || c.is_control())
    {
        return Err(invalid());
    }
    // Keep an existing extension's casing so files created elsewhere round-trip.
    let (stem, extension) = if has_drawing_extension(Path::new(name)) {
        name.split_at(name.len() - EXTENSION.len() - 1)
    } else {
        (name, ".excalidraw")
    };
    let stem = stem.trim();
    if stem.is_empty() || stem == "." || stem == ".." {
        return Err(invalid());
    }
    Ok(format!("{stem}{extension}"))
}

#[cfg(test)]
mod tests {
    use super::safe_file_name;

    #[test]
    fn adds_extension_and_trims() {
        assert_eq!(safe_file_name(" sketch ").unwrap(), "sketch.excalidraw");
        assert_eq!(
            safe_file_name("sketch.excalidraw").unwrap(),
            "sketch.excalidraw"
        );
    }

    #[test]
    fn keeps_existing_extension_casing() {
        assert_eq!(safe_file_name("Foo.EXCALIDRAW").unwrap(), "Foo.EXCALIDRAW");
    }

    #[test]
    fn rejects_unsafe_names() {
        for name in [
            "",
            " ",
            ".",
            "..",
            "../x",
            "a/b",
            "a\\b",
            "a:b",
            "a*b",
            "a?b",
            "..excalidraw",
            "x\0y",
        ] {
            assert!(safe_file_name(name).is_err(), "{name:?} should be rejected");
        }
    }
}
