use serde::Serialize;

#[allow(dead_code)]
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub enum PastePermission {
    NotNeeded,
    Granted,
    Missing,
}

#[tauri::command]
#[specta::specta]
pub fn get_paste_permission() -> PastePermission {
    platform::permission()
}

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
        show_system_prompt_that_lists_mexboard();
        std::process::Command::new("open")
            .arg(ACCESSIBILITY_SETTINGS)
            .spawn()
            .map(|_| ())
            .map_err(|error| format!("Failed to open System Settings: {error}"))
    }

    fn show_system_prompt_that_lists_mexboard() {
        let _ = enigo::Enigo::new(&enigo::Settings::default());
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
