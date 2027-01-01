use crate::clipboard::history_item::{join_neighboring_texts, HistoryContent};
use crate::clipboard::ClipboardManager;
use crate::database::Database;
use crate::paste_sequence::PasteSequence;
use crate::utils::simulate_ctrl_v::{simulate_ctrl_v_after, FOCUS_DELAY};
use mexboard_protocol::methods::paste_clips::ClipSeparator;
use std::time::Duration;
use tauri::{AppHandle, Manager};

const DELAY_BETWEEN_PASTES: Duration = Duration::from_millis(300);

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
    sequence.end_run();
    if let Some(window) = app_handle.get_webview_window("main") {
        let _ = window.hide();
    }
    let mut delay = FOCUS_DELAY;
    for content in join_neighboring_texts(contents, separator.text()) {
        sequence.mark_own_write(content.hash());
        content
            .write_to(&app_handle.state::<ClipboardManager>())
            .await?;
        simulate_ctrl_v_after(delay).await?;
        tokio::time::sleep(DELAY_BETWEEN_PASTES).await;
        delay = Duration::ZERO;
    }
    Ok(())
}

fn load_clips(database: &Database, ids: &[u32]) -> Vec<HistoryContent> {
    ids.iter()
        .filter_map(|id| {
            HistoryContent::load(database, *id)
                .inspect_err(|error| log::warn!("Left a clip out of the paste: {error}"))
                .ok()
        })
        .collect()
}
