use chrono::{NaiveDate, Utc};
use std::sync::Mutex;
use tauri::AppHandle;
use tauri_plugin_notification::NotificationExt;

pub const DAILY_LIMIT_REASON: &str = "daily-limit";

#[derive(Default)]
pub struct DailyLimitNotice {
    last_shown_on: Mutex<Option<NaiveDate>>,
}

impl DailyLimitNotice {
    pub fn show_once_a_day(&self, app: &AppHandle) {
        if !self.is_first_on(Utc::now().date_naive()) {
            return;
        }
        let shown = app
            .notification()
            .builder()
            .title("Today's synced clips are used up")
            .body("Clips you copy now stay on this computer. Syncing starts again at midnight UTC.")
            .show();
        if let Err(error) = shown {
            log::warn!("Could not say that the daily clip limit is reached: {error}");
        }
    }

    fn is_first_on(&self, day: NaiveDate) -> bool {
        let mut last_shown_on = self
            .last_shown_on
            .lock()
            .unwrap_or_else(|poisoned| poisoned.into_inner());
        last_shown_on.replace(day) != Some(day)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn many_refused_clips_make_one_notice_a_day() {
        let notice = DailyLimitNotice::default();
        let monday = NaiveDate::from_ymd_opt(2027, 2, 15).unwrap();
        assert!(notice.is_first_on(monday));
        assert!(!notice.is_first_on(monday));
        assert!(notice.is_first_on(monday.succ_opt().unwrap()));
    }
}
