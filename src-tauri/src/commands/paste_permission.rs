use serde::Serialize;

/// Whether Mexboard may press keys in other apps, which pasting needs.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub enum PastePermission {
    /// This system asks for no permission.
    NotNeeded,
    #[cfg_attr(not(target_os = "macos"), allow(dead_code))]
    Granted,
    /// macOS: Mexboard isn't allowed under Privacy & Security > Accessibility.
    #[cfg_attr(not(target_os = "macos"), allow(dead_code))]
    Missing,
}

#[tauri::command]
#[specta::specta]
pub fn get_paste_permission() -> PastePermission {
    platform::permission()
}

/// Asks for the permission and opens the settings page where it's granted.
#[tauri::command]
#[specta::specta]
pub fn open_paste_permission_settings() -> Result<(), String> {
    platform::open_settings()
}

#[cfg(target_os = "macos")]
mod platform {
    use super::PastePermission;

    const ACCESSIBILITY_SETTINGS: &str =
        "x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility";

    #[link(name = "ApplicationServices", kind = "framework")]
    extern "C" {
        fn AXIsProcessTrusted() -> bool;
    }

    pub fn permission() -> PastePermission {
        // SAFETY: takes no arguments and only reads the process's trust state.
        if unsafe { AXIsProcessTrusted() } {
            PastePermission::Granted
        } else {
            PastePermission::Missing
        }
    }

    pub fn open_settings() -> Result<(), String> {
        // Creating an enigo connection shows the system's own prompt, which
        // also adds Mexboard to the Accessibility list.
        let _ = enigo::Enigo::new(&enigo::Settings::default());
        std::process::Command::new("open")
            .arg(ACCESSIBILITY_SETTINGS)
            .spawn()
            .map(|_| ())
            .map_err(|error| format!("Failed to open System Settings: {error}"))
    }
}

#[cfg(not(target_os = "macos"))]
mod platform {
    use super::PastePermission;

    pub fn permission() -> PastePermission {
        PastePermission::NotNeeded
    }

    pub fn open_settings() -> Result<(), String> {
        Ok(())
    }
}
