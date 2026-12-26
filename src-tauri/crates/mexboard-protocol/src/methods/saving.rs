//! Pausing and resuming the history. The app's windows use the same types.

use std::time::{Duration, SystemTime, UNIX_EPOCH};

use serde::{Deserialize, Serialize};

use super::Method;

pub struct ChangeSaving;

impl Method for ChangeSaving {
    const NAME: &'static str = "saving.change";
    type Params = SavingChange;
    type Output = SavingStatus;
}

/// Whether new copies go into the history right now.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum SavingStatus {
    Saving,
    /// Saving starts again on its own at `until_ms`, in milliseconds since the epoch.
    #[serde(rename_all = "camelCase")]
    PausedUntil {
        until_ms: f64,
    },
    PausedUntilResumed,
    /// Saving, except for the next new copy.
    SkippingNextCopy,
}

impl SavingStatus {
    pub fn paused_for(duration: Duration) -> Self {
        Self::PausedUntil {
            until_ms: to_epoch_ms(SystemTime::now() + duration),
        }
    }

    /// Whether a new copy can be saved, the next one aside.
    pub fn is_saving(self) -> bool {
        matches!(self, Self::Saving | Self::SkippingNextCopy)
    }

    pub fn has_pause_ended(self) -> bool {
        matches!(self, Self::PausedUntil { until_ms } if until_ms <= to_epoch_ms(SystemTime::now()))
    }
}

/// What the Settings row, the tray, `mexboard pause` and `mxb` can ask for.
#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum SavingChange {
    Resume,
    PauseFor { minutes: u32 },
    PauseUntilResumed,
    SkipNextCopy,
}

impl SavingChange {
    pub fn into_status(self) -> SavingStatus {
        match self {
            Self::Resume => SavingStatus::Saving,
            Self::PauseFor { minutes } => {
                SavingStatus::paused_for(Duration::from_secs(u64::from(minutes) * 60))
            }
            Self::PauseUntilResumed => SavingStatus::PausedUntilResumed,
            Self::SkipNextCopy => SavingStatus::SkippingNextCopy,
        }
    }
}

fn to_epoch_ms(time: SystemTime) -> f64 {
    time.duration_since(UNIX_EPOCH)
        .map_or(0.0, |since_epoch| since_epoch.as_millis() as f64)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_timed_pause_ends_once_its_time_has_passed() {
        assert!(!SavingChange::PauseFor { minutes: 15 }
            .into_status()
            .has_pause_ended());
        let ended = SavingStatus::PausedUntil {
            until_ms: to_epoch_ms(SystemTime::now()) - 1.0,
        };
        assert!(ended.has_pause_ended());
        assert!(!SavingStatus::PausedUntilResumed.has_pause_ended());
    }

    #[test]
    fn skipping_the_next_copy_still_counts_as_saving() {
        assert!(SavingStatus::SkippingNextCopy.is_saving());
        assert!(!SavingStatus::PausedUntilResumed.is_saving());
    }
}
