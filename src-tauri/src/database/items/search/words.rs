pub(super) const ZERO_WIDTH_SPACE: &str = "\u{200b}";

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
