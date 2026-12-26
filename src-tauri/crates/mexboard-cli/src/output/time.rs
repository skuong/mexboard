use chrono::{DateTime, TimeZone, Utc};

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

/// "10:45 PM", or "Dec 27, 2026, 10:45 PM" on another day than `now`.
pub fn clock<Zone: TimeZone>(time: DateTime<Zone>, now: DateTime<Zone>) -> String
where
    Zone::Offset: std::fmt::Display,
{
    let format = if time.date_naive() == now.date_naive() {
        "%-I:%M %p"
    } else {
        "%b %-d, %Y, %-I:%M %p"
    };
    time.format(format).to_string()
}

#[cfg(test)]
mod tests {
    use super::*;
    use chrono::TimeDelta;

    #[test]
    fn says_how_long_ago() {
        let now = DateTime::<Utc>::from_timestamp_millis(10_000_000).unwrap();
        assert_eq!(relative(10_000_000 - 30_000, now), "just now");
        assert_eq!(relative(10_000_000 - 120_000, now), "2m ago");
        assert_eq!(relative(10_000_000 - 7_200_000, now), "2h ago");
    }

    #[test]
    fn gives_the_day_only_when_it_is_not_today() {
        let now = Utc.with_ymd_and_hms(2026, 12, 26, 22, 30, 0).unwrap();
        assert_eq!(clock(now + TimeDelta::minutes(15), now), "10:45 PM");
        assert_eq!(
            clock(now + TimeDelta::hours(2), now),
            "Dec 27, 2026, 12:30 AM"
        );
    }

    #[test]
    fn formats_rfc_3339() {
        assert_eq!(iso(0), "1970-01-01T00:00:00Z");
    }
}
