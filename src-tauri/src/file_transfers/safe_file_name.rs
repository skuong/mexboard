//! Names that are safe to save a received file under. The name came from
//! another of the user's devices, but it must never reach outside its folder.
//! Must match the phone app's safe-file-name.ts.

const MAX_NAME_LENGTH: usize = 120;
const UNSAFE: &[char] = &['/', '\\', ':', '*', '?', '"', '<', '>', '|'];

/// No folders, no hidden or reserved names, not too long.
pub fn safe_file_name(name: &str) -> String {
    let replaced: String = name
        .chars()
        .map(|character| {
            if UNSAFE.contains(&character) || character.is_control() {
                '_'
            } else {
                character
            }
        })
        .collect();
    let trimmed = replaced
        .trim_start_matches(|character: char| character == '.' || character.is_whitespace())
        .trim();
    let characters: Vec<char> = trimmed.chars().collect();
    let kept: String = characters[characters.len().saturating_sub(MAX_NAME_LENGTH)..]
        .iter()
        .collect();
    if kept.is_empty() {
        "file".into()
    } else {
        kept
    }
}

/// Adds " (2)", " (3)" before the extension until the name isn't taken.
pub fn unique_file_name(name: &str, is_taken: impl Fn(&str) -> bool) -> String {
    if !is_taken(name) {
        return name.to_owned();
    }
    let (stem, extension) = match name.rfind('.') {
        Some(dot) if dot > 0 => name.split_at(dot),
        _ => (name, ""),
    };
    (2..)
        .map(|copy| format!("{stem} ({copy}){extension}"))
        .find(|candidate| !is_taken(candidate))
        .expect("some numbered name is always free")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn keeps_a_plain_name() {
        assert_eq!(safe_file_name("Trip photo.jpg"), "Trip photo.jpg");
    }

    #[test]
    fn cannot_reach_another_folder() {
        assert_eq!(safe_file_name("../../.bashrc"), "_.._.bashrc");
        assert_eq!(safe_file_name("..\\evil.exe"), "_evil.exe");
        assert_eq!(safe_file_name("/etc/passwd"), "_etc_passwd");
    }

    #[test]
    fn hidden_and_empty_names_change() {
        assert_eq!(safe_file_name(".env"), "env");
        assert_eq!(safe_file_name(" .. "), "file");
    }

    #[test]
    fn long_names_keep_their_end() {
        let name = format!("{}.pdf", "a".repeat(200));
        let safe = safe_file_name(&name);
        assert_eq!(safe.chars().count(), MAX_NAME_LENGTH);
        assert!(safe.ends_with(".pdf"));
    }

    #[test]
    fn numbers_a_taken_name() {
        let taken = ["notes.txt", "notes (2).txt"];
        let free = unique_file_name("notes.txt", |name| taken.contains(&name));
        assert_eq!(free, "notes (3).txt");
        assert_eq!(
            unique_file_name("README", |name| name == "README"),
            "README (2)"
        );
    }
}
