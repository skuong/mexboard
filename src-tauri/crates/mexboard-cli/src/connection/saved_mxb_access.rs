use std::path::Path;

use mexboard_protocol::{mxb_turned_off, MXB_ALLOWED_FIELD};
use serde_json::{Map, Value};

use crate::app_folders;
use crate::error::CliResult;

const SETTINGS_FILE_NAME: &str = "settings.json";

pub fn refuse_if_off() -> CliResult<()> {
    match saved_settings(&app_folders::data_folder()) {
        Some(settings) if !allows_mxb(&settings) => Err(mxb_turned_off().into()),
        _ => Ok(()),
    }
}

fn saved_settings(data_folder: &Path) -> Option<Map<String, Value>> {
    let text = std::fs::read_to_string(data_folder.join(SETTINGS_FILE_NAME)).ok()?;
    serde_json::from_str(&text).ok()
}

fn allows_mxb(settings: &Map<String, Value>) -> bool {
    settings
        .get(MXB_ALLOWED_FIELD)
        .and_then(Value::as_bool)
        .unwrap_or(false)
}
