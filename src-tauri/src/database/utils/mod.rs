/// Milliseconds since the Unix epoch, as stored in `created_at` / `updated_at`.
/// The frontend reads these with `Number(...)`.
pub fn timestamp_now() -> String {
    let duration = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap_or_default();
    duration.as_millis().to_string()
}
