pub fn file_name() -> String {
    std::env::var("VITE_SETTINGS_FILE_NAME").unwrap_or_else(|_| "settings.json".to_string())
}
