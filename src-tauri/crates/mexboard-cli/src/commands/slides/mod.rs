mod apply;
mod set;

use clap::Subcommand;

use super::Context;
use crate::error::CliResult;

#[derive(Debug, Subcommand)]
pub enum SlidesCommand {
    #[command(about = "Make or update slides from a deck outline in JSON")]
    Apply(apply::ApplyArgs),
    #[command(about = "Change one slide's name, notes, transition, visibility or place")]
    Set(set::SetArgs),
}

pub fn run(command: SlidesCommand, context: &Context) -> CliResult<()> {
    match command {
        SlidesCommand::Apply(args) => apply::run(&args, context),
        SlidesCommand::Set(args) => set::run(&args, context),
    }
}
