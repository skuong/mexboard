use crate::is_microsoft_store_version;

pub const DOWNLOADED_APP_IDENTIFIER: &str = "com.mexboard";
pub const MICROSOFT_STORE_APP_IDENTIFIER: &str = "com.mexboard.store";

pub fn app_identifier() -> &'static str {
    if is_microsoft_store_version() {
        MICROSOFT_STORE_APP_IDENTIFIER
    } else {
        DOWNLOADED_APP_IDENTIFIER
    }
}

#[cfg(test)]
mod tests {
    use super::MICROSOFT_STORE_APP_IDENTIFIER;

    const PACKAGE_MANIFEST: &str =
        include_str!("../../../windows/microsoft-store/AppxManifest.template.xml");

    #[test]
    fn windows_shows_notifications_as_mexboards_because_the_package_has_the_same_identifier() {
        let application_id = format!(" Id=\"{MICROSOFT_STORE_APP_IDENTIFIER}\"");
        assert!(PACKAGE_MANIFEST.contains(&application_id));
    }
}
