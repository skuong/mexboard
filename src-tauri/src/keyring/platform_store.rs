use keyring_core::set_default_store;

/// Saves secrets in the operating system's keyring: Keychain on macOS, the
/// Credential Manager on Windows and the Secret Service on Linux. Call it
/// once at startup, before any other keyring call.
pub fn use_platform_store() -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        let store = apple_native_keyring_store::keychain::Store::new()
            .map_err(|error| error.to_string())?;
        set_default_store(store);
    }

    #[cfg(target_os = "windows")]
    {
        let store =
            windows_native_keyring_store::Store::new().map_err(|error| error.to_string())?;
        set_default_store(store);
    }

    #[cfg(target_os = "linux")]
    {
        let store =
            zbus_secret_service_keyring_store::Store::new().map_err(|error| error.to_string())?;
        set_default_store(store);
    }

    Ok(())
}
