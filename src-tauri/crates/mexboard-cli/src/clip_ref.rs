use mexboard_protocol::methods::clip::ClipRef;

/// Reads a clip given on the command line: an id such as `412`, or a place
/// in the history such as `@1` for the newest.
pub fn parse_clip_ref(text: &str) -> Result<ClipRef, String> {
    if let Some(position) = text.strip_prefix('@') {
        return match position.parse::<u32>() {
            Ok(0) | Err(_) => Err(format!(
                "`{text}` isn't a place in the history. Use @1 for the newest clip."
            )),
            Ok(position) => Ok(ClipRef::Position(position)),
        };
    }
    text.parse::<u32>().map(ClipRef::Id).map_err(|_| {
        format!("`{text}` isn't a clip. Use its id, such as 412, or @1 for the newest.")
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_ids_and_places() {
        assert_eq!(parse_clip_ref("412"), Ok(ClipRef::Id(412)));
        assert_eq!(parse_clip_ref("@1"), Ok(ClipRef::Position(1)));
    }

    #[test]
    fn rejects_place_zero_and_words() {
        assert!(parse_clip_ref("@0").is_err());
        assert!(parse_clip_ref("newest").is_err());
    }
}
