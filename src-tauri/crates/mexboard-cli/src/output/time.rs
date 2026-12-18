use chrono::{DateTime, Utc};

/// "2m ago" for people at a terminal.
pub fn relative(milliseconds: i64, now: DateTime<Utc>) -> String {
    let seconds = (now.timestamp_millis() - milliseconds).max(0) / 1000;
    match seconds {
        0..=59 => "just now".to_string(),
        60..=3_599 => format!("{}m ago", seconds / 60),
        3_600..=86_399 => format!("{}h ago", seconds / 3_600),
        _ => format!("{}d ago", seconds / 86_400),
    }
}

/// An RFC 3339 time such as `2026-12-18T15:05:00Z`, for scripts.
pub fn iso(milliseconds: i64) -> String {
    DateTime::<Utc>::from_timestamp_millis(milliseconds)
        .map(|time| time.to_rfc3339_opts(chrono::SecondsFormat::Secs, true))
        .unwrap_or_default()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn says_how_long_ago() {
        let now = DateTime::<Utc>::from_timestamp_millis(10_000_000).unwrap();
        assert_eq!(relative(10_000_000 - 30_000, now), "just now");
        assert_eq!(relative(10_000_000 - 120_000, now), "2m ago");
        assert_eq!(relative(10_000_000 - 7_200_000, now), "2h ago");
    }

    #[test]
    fn formats_rfc_3339() {
        assert_eq!(iso(0), "1970-01-01T00:00:00Z");
    }
}
