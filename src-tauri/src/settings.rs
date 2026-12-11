/// File name of the settings store. Shared with the frontend through the
/// `VITE_SETTINGS_FILE_NAME` variable (loaded from `.env` in development), so
/// both sides always open the same file.
pub fn file_name() -> String {
    std::env::var("VITE_SETTINGS_FILE_NAME").unwrap_or_else(|_| "settings.json".to_string())
}
