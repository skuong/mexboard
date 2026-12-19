use mexboard_protocol::methods::clip::ClipRef;
use mexboard_protocol::methods::clip_actions::{
    ClipParams, CopyClip, DeleteClip, PasteClip, SetFavorite, SetFavoriteParams,
};

use super::summary::label;
use crate::commands::Context;
use crate::error::CliResult;

pub fn copy(clip: ClipRef, context: &Context) -> CliResult<()> {
    let clip = context.connect()?.call::<CopyClip>(&ClipParams { clip })?;
    print_or_note(
        context,
        "mexboard.clip.copy/v1",
        &clip,
        &format!("Copied {}", label(&clip)),
    );
    Ok(())
}

pub fn paste(clip: ClipRef, context: &Context) -> CliResult<()> {
    context.connect()?.call::<PasteClip>(&ClipParams { clip })?;
    Ok(())
}

pub fn set_favorite(clip: ClipRef, is_favorite: bool, context: &Context) -> CliResult<()> {
    let params = SetFavoriteParams { clip, is_favorite };
    let clip = context.connect()?.call::<SetFavorite>(&params)?;
    // The app calls pinned clips favorites, so the message does too.
    let message = if is_favorite {
        format!("Added {} to favorites", label(&clip))
    } else {
        format!("Removed {} from favorites", label(&clip))
    };
    print_or_note(context, "mexboard.clip.pin/v1", &clip, &message);
    Ok(())
}

pub fn delete(clip: ClipRef, context: &Context) -> CliResult<()> {
    let clip = context
        .connect()?
        .call::<DeleteClip>(&ClipParams { clip })?;
    print_or_note(
        context,
        "mexboard.clip.delete/v1",
        &clip,
        &format!("Deleted {}", label(&clip)),
    );
    Ok(())
}

pub(super) fn print_or_note(
    context: &Context,
    schema: &str,
    value: &impl serde::Serialize,
    note: &str,
) {
    if context.output.is_json() {
        context.output.print_json(schema, value);
    } else {
        context.output.note(note);
    }
}
