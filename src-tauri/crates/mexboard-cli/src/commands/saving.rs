//! `mxb pause`, `mxb resume` and `mxb skip-next`.

use chrono::{DateTime, Local};
use clap::Args;
use mexboard_protocol::methods::saving::{ChangeSaving, SavingChange, SavingStatus};

use super::Context;
use crate::error::CliResult;
use crate::output::time;

#[derive(Debug, Args)]
pub struct PauseArgs {
    /// Start saving again on its own after this many minutes
    #[arg(short, long, value_parser = clap::value_parser!(u32).range(1..))]
    pub minutes: Option<u32>,
}

pub fn pause(args: &PauseArgs, context: &Context) -> CliResult<()> {
    let change = match args.minutes {
        Some(minutes) => SavingChange::PauseFor { minutes },
        None => SavingChange::PauseUntilResumed,
    };
    change_saving(change, context)
}

pub fn change_saving(change: SavingChange, context: &Context) -> CliResult<()> {
    let status = context.connect()?.call::<ChangeSaving>(&change)?;
    if context.output.is_json() {
        context.output.print_json("mexboard.saving/v1", &status);
    } else {
        context
            .output
            .note(&format!("Mexboard is {}.", describe(status)));
    }
    Ok(())
}

/// What Mexboard does with new copies, such as "paused until 10:45 PM".
pub fn describe(status: SavingStatus) -> String {
    match status {
        SavingStatus::Saving => "saving new copies".to_string(),
        SavingStatus::PausedUntil { until_ms } => match local_time(until_ms) {
            Some(until) => format!("paused until {}", time::clock(until, Local::now())),
            None => "paused".to_string(),
        },
        SavingStatus::PausedUntilResumed => "paused until you run `mxb resume`".to_string(),
        SavingStatus::SkippingNextCopy => "leaving out the next copy".to_string(),
    }
}

fn local_time(epoch_ms: f64) -> Option<DateTime<Local>> {
    DateTime::from_timestamp_millis(epoch_ms as i64).map(|utc| utc.with_timezone(&Local))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn says_when_a_pause_ends() {
        let in_a_minute = SavingChange::PauseFor { minutes: 1 }.into_status();
        let description = describe(in_a_minute);
        assert!(description.starts_with("paused until "), "{description}");
        assert!(description.ends_with('M'), "{description}");
    }
}
