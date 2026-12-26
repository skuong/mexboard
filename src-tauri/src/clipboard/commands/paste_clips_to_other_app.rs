use crate::clipboard::history_item::{join_neighboring_texts, HistoryContent};
use crate::clipboard::ClipboardManager;
use crate::database::Database;
use crate::paste_sequence::PasteSequence;
use crate::utils::simulate_ctrl_v::{simulate_ctrl_v_after, FOCUS_DELAY};
use mexboard_protocol::methods::paste_clips::ClipSeparator;
use std::time::Duration;
use tauri::{AppHandle, Manager};

/// Gives the app underneath time to read one paste before the clipboard
/// changes to the next.
const DELAY_BETWEEN_PASTES: Duration = Duration::from_millis(300);

/// Hides Mexboard and pastes these clips, in this order, into the app
/// underneath. Text becomes one paste with `separator` between the clips.
/// Images and files can't be joined, so they are pasted one after another.
#[tauri::command]
#[specta::specta]
pub async fn paste_clips_to_other_app(
    ids: Vec<u32>,
    separator: ClipSeparator,
    app_handle: AppHandle,
) -> Result<(), String> {
    let contents = load_clips(&app_handle.state::<Database>(), &ids);
    if contents.is_empty() {
        return Err("None of these clips is in the history any more".into());
    }

    let sequence = app_handle.state::<PasteSequence>();
    // Pasting from the window ends any "paste in order" run.
    sequence.reset();
    if let Some(window) = app_handle.get_webview_window("main") {
        let _ = window.hide();
    }
    let mut delay = FOCUS_DELAY;
    for content in join_neighboring_texts(contents, separator.text()) {
        // Marked before writing, so the monitor doesn't save it as a new copy.
        sequence.mark_written(content.hash());
        content
            .write_to(&app_handle.state::<ClipboardManager>())
            .await?;
        simulate_ctrl_v_after(delay).await?;
        tokio::time::sleep(DELAY_BETWEEN_PASTES).await;
        delay = Duration::ZERO;
    }
    Ok(())
}

/// The clips that can still be read. One deleted in the meantime, by `mxb`
/// for example, doesn't hold back the others.
fn load_clips(database: &Database, ids: &[u32]) -> Vec<HistoryContent> {
    ids.iter()
        .filter_map(|id| {
            HistoryContent::load(database, *id)
                .inspect_err(|error| log::warn!("Left a clip out of the paste: {error}"))
                .ok()
        })
        .collect()
}
