use mexboard_protocol::methods::paste_clips::ClipSeparator;
use mexboard_protocol::methods::settings::SettingType;
use serde_json::{json, Value};

use crate::shortcuts::GlobalShortcutAction;

/// The choices for clips per page. Matches the frontend's
/// `VITE_CLIPBOARD_PER_PAGE_LIMIT_OPTIONS` when that is set at build time.
const PER_PAGE_OPTIONS: &str = match option_env!("VITE_CLIPBOARD_PER_PAGE_LIMIT_OPTIONS") {
    Some(options) => options,
    None => "15,20,50",
};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SettingKey {
    ClipsPerPage,
    SavingNewCopies,
    ShownTabs,
    ToggleWindowShortcut,
    PasteInOrderShortcut,
    ConnectSyncAutomatically,
    CopyReceivedClips,
    AutoDownloadSmallFiles,
    ShareFilesDirectly,
    Theme,
    SkipMarkedPasswords,
    SaveDrawingsAutomatically,
    PastedClipsSeparator,
    DownloadFolder,
    FileManagerMenu,
}

/// The choices for the theme. `system` follows the desktop's light or dark.
pub const THEME_CHOICES: [&str; 3] = ["system", "light", "dark"];

impl SettingKey {
    const ALL: [Self; 15] = [
        Self::ClipsPerPage,
        Self::SavingNewCopies,
        Self::ShownTabs,
        Self::ToggleWindowShortcut,
        Self::PasteInOrderShortcut,
        Self::ConnectSyncAutomatically,
        Self::CopyReceivedClips,
        Self::AutoDownloadSmallFiles,
        Self::ShareFilesDirectly,
        Self::Theme,
        Self::SkipMarkedPasswords,
        Self::SaveDrawingsAutomatically,
        Self::PastedClipsSeparator,
        Self::DownloadFolder,
        Self::FileManagerMenu,
    ];

    /// The settings that do something on this system.
    pub fn available() -> impl Iterator<Item = Self> {
        Self::ALL
            .into_iter()
            .filter(|key| cfg!(target_os = "linux") || *key != Self::FileManagerMenu)
    }

    pub fn name(self) -> &'static str {
        match self {
            Self::ClipsPerPage => "clipboard.perPage",
            Self::SavingNewCopies => "clipboard.monitoring",
            Self::ShownTabs => "tabs.shown",
            Self::ToggleWindowShortcut => "shortcuts.toggleWindow",
            Self::PasteInOrderShortcut => "shortcuts.pasteInOrder",
            Self::ConnectSyncAutomatically => "sync.connectAutomatically",
            Self::CopyReceivedClips => "sync.copyReceivedClips",
            Self::AutoDownloadSmallFiles => "files.autoDownloadSmall",
            Self::ShareFilesDirectly => "files.shareDirectly",
            Self::Theme => "appearance.theme",
            Self::SkipMarkedPasswords => "clipboard.skipPasswords",
            Self::SaveDrawingsAutomatically => "drawings.saveAutomatically",
            Self::PastedClipsSeparator => "clipboard.pasteSeparator",
            Self::DownloadFolder => "files.downloadFolder",
            Self::FileManagerMenu => "files.fileManagerMenu",
        }
    }

    pub fn from_name(name: &str) -> Option<Self> {
        Self::available().find(|key| key.name() == name)
    }

    pub fn description(self) -> &'static str {
        match self {
            Self::ClipsPerPage => "Clips loaded at a time in the history",
            Self::SavingNewCopies => "Whether new copies are saved to the history",
            Self::ShownTabs => "Tabs in the tab bar, in order. Clipboard is always shown",
            Self::ToggleWindowShortcut => "Shortcut that shows or hides Mexboard",
            Self::PasteInOrderShortcut => "Shortcut that pastes the next older clip",
            Self::ConnectSyncAutomatically => "Connect to sync whenever you're signed in",
            Self::CopyReceivedClips => "Copy clips from your other devices as they arrive",
            Self::AutoDownloadSmallFiles => {
                "Download files under 25 MB from your devices on their own"
            }
            Self::ShareFilesDirectly => {
                "Send files straight to your phone, and take them from it, on the same network"
            }
            Self::Theme => "Light or dark look. system follows the desktop",
            Self::SkipMarkedPasswords => {
                "Leave out copies that password managers mark as passwords"
            }
            Self::SaveDrawingsAutomatically => "Save named drawings a moment after each change",
            Self::PastedClipsSeparator => "What goes between texts pasted together",
            Self::DownloadFolder => "Folder for files from your devices and for exports",
            Self::FileManagerMenu => "Send to device in COSMIC Files' right-click menu",
        }
    }

    pub fn value_type(self) -> SettingType {
        match self {
            Self::ClipsPerPage => SettingType::Number,
            Self::ShownTabs => SettingType::Tabs,
            Self::ToggleWindowShortcut | Self::PasteInOrderShortcut => SettingType::Shortcut,
            Self::Theme | Self::PastedClipsSeparator => SettingType::Choice,
            Self::DownloadFolder => SettingType::Folder,
            Self::SavingNewCopies
            | Self::ConnectSyncAutomatically
            | Self::CopyReceivedClips
            | Self::AutoDownloadSmallFiles
            | Self::ShareFilesDirectly
            | Self::SkipMarkedPasswords
            | Self::SaveDrawingsAutomatically
            | Self::FileManagerMenu => SettingType::Boolean,
        }
    }

    pub fn default_value(self) -> Value {
        match self {
            Self::ClipsPerPage => json!(per_page_options()[0]),
            Self::ShownTabs => json!(["clipboard"]),
            Self::Theme => json!(THEME_CHOICES[0]),
            Self::ToggleWindowShortcut | Self::PasteInOrderShortcut => {
                json!(self
                    .shortcut_action()
                    .map(GlobalShortcutAction::default_accelerator))
            }
            Self::SavingNewCopies
            | Self::ConnectSyncAutomatically
            | Self::CopyReceivedClips
            | Self::AutoDownloadSmallFiles
            | Self::SkipMarkedPasswords
            | Self::FileManagerMenu => {
                json!(true)
            }
            // Listening makes Windows and macOS ask about their firewall.
            Self::ShareFilesDirectly => json!(cfg!(target_os = "linux")),
            Self::SaveDrawingsAutomatically => json!(false),
            Self::PastedClipsSeparator => json!(ClipSeparator::default().name()),
            // Only the running app knows where the Downloads folder is.
            Self::DownloadFolder => Value::Null,
        }
    }

    pub fn allowed_values(self) -> Option<Vec<Value>> {
        match self {
            Self::ClipsPerPage => Some(per_page_options().into_iter().map(Value::from).collect()),
            Self::ShownTabs => Some(
                super::tabs::TAB_NAMES
                    .iter()
                    .map(|name| json!(name))
                    .collect(),
            ),
            Self::Theme => Some(THEME_CHOICES.iter().map(|choice| json!(choice)).collect()),
            Self::PastedClipsSeparator => Some(
                ClipSeparator::ALL
                    .iter()
                    .map(|separator| json!(separator.name()))
                    .collect(),
            ),
            _ => None,
        }
    }

    /// Pausing the history lasts until the app restarts, which always saves.
    pub fn kept_after_restart(self) -> bool {
        self != Self::SavingNewCopies
    }

    /// Whether an agent may change the setting. One that could weaken privacy,
    /// such as saving passwords, or put received files somewhere they run,
    /// answers false.
    pub fn agents_may_change(self) -> bool {
        match self {
            Self::ClipsPerPage
            | Self::SavingNewCopies
            | Self::ShownTabs
            | Self::ToggleWindowShortcut
            | Self::PasteInOrderShortcut
            | Self::ConnectSyncAutomatically
            | Self::CopyReceivedClips
            | Self::AutoDownloadSmallFiles
            | Self::Theme
            | Self::SaveDrawingsAutomatically
            | Self::PastedClipsSeparator
            | Self::FileManagerMenu => true,
            Self::SkipMarkedPasswords | Self::ShareFilesDirectly | Self::DownloadFolder => false,
        }
    }

    pub fn shortcut_action(self) -> Option<GlobalShortcutAction> {
        match self {
            Self::ToggleWindowShortcut => Some(GlobalShortcutAction::ToggleWindowVisibility),
            Self::PasteInOrderShortcut => Some(GlobalShortcutAction::PasteHistoryInOrder),
            _ => None,
        }
    }
}

pub fn per_page_options() -> Vec<u64> {
    let options: Vec<u64> = PER_PAGE_OPTIONS
        .split(',')
        .filter_map(|option| option.trim().parse().ok())
        .collect();
    if options.is_empty() {
        vec![15, 20, 50]
    } else {
        options
    }
}
