/// The invisible space that the Khmer keyboard's Space key types between words.
/// Some clips have it and some don't, so the search ignores it on both sides.
pub(super) const ZERO_WIDTH_SPACE: &str = "\u{200b}";

/// Splits what the user typed into words, dropping extra spaces, with English
/// letters lowercased. Other letters are kept as typed, because SQLite's
/// `LOWER`, which the search compares against, only lowercases English
/// letters too. An item matches when it contains every one of these words.
pub(super) fn search_words(query: &str) -> Vec<String> {
    query
        .replace(ZERO_WIDTH_SPACE, "")
        .split_whitespace()
        .map(str::to_ascii_lowercase)
        .collect()
}

#[cfg(test)]
mod tests {
    use super::search_words;

    #[test]
    fn splits_on_any_whitespace_and_lowercases() {
        assert_eq!(
            search_words("  Git\tPUSH \n origin "),
            ["git", "push", "origin"]
        );
    }

    #[test]
    fn keeps_other_letters_as_typed() {
        assert_eq!(search_words("ÉCOLE"), ["École"]);
    }

    #[test]
    fn drops_the_invisible_spaces_khmer_keyboards_type() {
        assert_eq!(search_words("ភ្នំ\u{200b}ពេញ"), ["ភ្នំពេញ"]);
    }

    #[test]
    fn blank_query_has_no_words() {
        assert!(search_words("   ").is_empty());
        assert!(search_words("\u{200b}").is_empty());
    }
}
