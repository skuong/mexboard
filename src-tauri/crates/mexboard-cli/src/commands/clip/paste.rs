use clap::builder::{PossibleValuesParser, TypedValueParser};
use clap::Args;
use mexboard_protocol::methods::clip::ClipRef;
use mexboard_protocol::methods::clip_actions::{ClipParams, PasteClip};
use mexboard_protocol::methods::paste_clips::{ClipSeparator, PasteClips, PasteClipsParams};

use crate::clip_ref::parse_clip_ref;
use crate::commands::Context;
use crate::error::CliResult;

/// Images and files are pasted one after another, which takes a moment each.
const SECONDS_PER_CLIP: u64 = 2;

#[derive(Debug, Args)]
#[command(after_help = "Examples:\n  mxb clip paste @1\n  mxb clip paste 4 7 9 --separator comma")]
pub struct PasteArgs {
    /// Clip ids, such as 412, or places in the history, such as @1
    #[arg(required = true, value_name = "CLIP", value_parser = parse_clip_ref)]
    pub clips: Vec<ClipRef>,
    /// What goes between texts. Uses your last choice in Mexboard's window
    /// when left out
    #[arg(short, long, value_parser = separator_name())]
    pub separator: Option<ClipSeparator>,
}

fn separator_name() -> impl TypedValueParser<Value = ClipSeparator> {
    PossibleValuesParser::new(ClipSeparator::ALL.map(ClipSeparator::name))
        .try_map(|name| ClipSeparator::from_name(&name).ok_or("unknown separator"))
}

pub fn run(args: &PasteArgs, context: &Context) -> CliResult<()> {
    if let [clip] = args.clips[..] {
        context.connect()?.call::<PasteClip>(&ClipParams { clip })?;
        return Ok(());
    }
    let params = PasteClipsParams {
        clips: args.clips.clone(),
        separator: args.separator,
    };
    context
        .connect_with_timeout(args.clips.len() as u64 * SECONDS_PER_CLIP)?
        .call::<PasteClips>(&params)?;
    Ok(())
}
