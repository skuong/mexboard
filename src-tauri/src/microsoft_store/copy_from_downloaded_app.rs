use std::fs;
use std::path::Path;

use mexboard_protocol::{
    is_microsoft_store_version, DOWNLOADED_APP_IDENTIFIER, MICROSOFT_STORE_APP_IDENTIFIER,
};

use super::copy_database::copy_database;
use super::copy_files::copy_files_except_database;
use crate::database::initialization::DATABASE_FILE_NAME;

#[derive(Debug, PartialEq, Eq)]
pub enum CopyOutcome {
    NothingToCopy,
    Copied,
}

#[derive(Debug, thiserror::Error)]
pub enum CopyError {
    #[error("a file couldn't be copied: {0}")]
    File(#[from] std::io::Error),
    #[error("the history couldn't be copied: {0}")]
    Database(#[from] rusqlite::Error),
}

pub fn copy_from_downloaded_app_once() -> Result<CopyOutcome, CopyError> {
    if !is_microsoft_store_version() {
        return Ok(CopyOutcome::NothingToCopy);
    }
    let Some(roaming_app_data) = dirs::data_dir() else {
        return Ok(CopyOutcome::NothingToCopy);
    };
    copy_data_once(
        &roaming_app_data.join(DOWNLOADED_APP_IDENTIFIER),
        &roaming_app_data.join(MICROSOFT_STORE_APP_IDENTIFIER),
    )
}

fn copy_data_once(downloaded_app: &Path, store_app: &Path) -> Result<CopyOutcome, CopyError> {
    let store_app_started_before = store_app.exists();
    let downloaded_app_has_history = downloaded_app.join(DATABASE_FILE_NAME).is_file();
    if store_app_started_before || !downloaded_app_has_history {
        return Ok(CopyOutcome::NothingToCopy);
    }

    let unfinished_copy = store_app.with_extension(format!("unfinished-{}", std::process::id()));
    if let Err(error) = copy_data_then_rename(downloaded_app, &unfinished_copy, store_app) {
        let _ = fs::remove_dir_all(&unfinished_copy);
        return Err(error);
    }
    Ok(CopyOutcome::Copied)
}

fn copy_data_then_rename(
    downloaded_app: &Path,
    unfinished_copy: &Path,
    store_app: &Path,
) -> Result<(), CopyError> {
    copy_files_except_database(downloaded_app, unfinished_copy)?;
    copy_database(
        &downloaded_app.join(DATABASE_FILE_NAME),
        &unfinished_copy.join(DATABASE_FILE_NAME),
    )?;
    fs::rename(unfinished_copy, store_app)?;
    Ok(())
}

#[cfg(test)]
#[path = "copy_from_downloaded_app_tests.rs"]
mod tests;
