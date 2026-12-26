use serde::Serialize;
use std::fs;
use std::io::ErrorKind;
use std::path::{Path, PathBuf};

/// Every Mac terminal looks in this folder, and `add_link.applescript` creates it.
const LINK_PATH: &str = "/usr/local/bin/mxb";

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub enum MxbLinkStatus {
    Ready,
    NotSetUp,
    /// Something other than Mexboard put an `mxb` where the link goes.
    OtherProgram,
    /// Mexboard runs from a place that goes away, such as its opened download.
    AppNotInstalled,
}

pub struct MxbLink {
    path: PathBuf,
    pub bundled_mxb: PathBuf,
}

impl MxbLink {
    /// `None` where no link is needed, or when this build has no `mxb` in it.
    pub fn for_this_app() -> Option<Self> {
        if !cfg!(target_os = "macos") {
            return None;
        }
        let bundled_mxb = std::env::current_exe().ok()?.with_file_name("mxb");
        bundled_mxb.is_file().then(|| Self {
            path: PathBuf::from(LINK_PATH),
            bundled_mxb,
        })
    }

    pub fn status(&self) -> MxbLinkStatus {
        match fs::read_link(&self.path) {
            Ok(target) if target == self.bundled_mxb => MxbLinkStatus::Ready,
            Ok(target) if is_in_a_mac_app(&target) => self.status_without_link(),
            Err(error) if error.kind() == ErrorKind::NotFound => self.status_without_link(),
            _ => MxbLinkStatus::OtherProgram,
        }
    }

    fn status_without_link(&self) -> MxbLinkStatus {
        if is_temporary(&self.bundled_mxb) {
            MxbLinkStatus::AppNotInstalled
        } else {
            MxbLinkStatus::NotSetUp
        }
    }
}

/// Such a link was made for a Mexboard that has since moved, so it can be replaced.
fn is_in_a_mac_app(target: &Path) -> bool {
    target.ends_with("Contents/MacOS/mxb")
}

/// macOS runs an app opened straight from a download out of a random
/// AppTranslocation folder, and an opened .dmg is under /Volumes.
fn is_temporary(bundled_mxb: &Path) -> bool {
    bundled_mxb.starts_with("/Volumes")
        || bundled_mxb
            .components()
            .any(|part| part.as_os_str() == "AppTranslocation")
}

#[cfg(all(test, unix))]
mod tests {
    use super::*;
    use std::os::unix::fs::symlink;

    const INSTALLED_MXB: &str = "/Applications/Mexboard.app/Contents/MacOS/mxb";

    fn link_in_new_folder(name: &str, bundled_mxb: &str) -> MxbLink {
        let folder = std::env::temp_dir().join(format!("{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&folder);
        fs::create_dir_all(&folder).unwrap();
        MxbLink {
            path: folder.join("mxb"),
            bundled_mxb: PathBuf::from(bundled_mxb),
        }
    }

    #[test]
    fn is_ready_only_when_the_link_leads_to_this_app() {
        let link = link_in_new_folder("mxb-ready", INSTALLED_MXB);
        assert_eq!(link.status(), MxbLinkStatus::NotSetUp);

        symlink(INSTALLED_MXB, &link.path).unwrap();
        assert_eq!(link.status(), MxbLinkStatus::Ready);
    }

    #[test]
    fn a_link_to_a_mexboard_that_moved_can_be_set_up_again() {
        let link = link_in_new_folder("mxb-moved", INSTALLED_MXB);
        symlink(
            "/Users/dara/Desktop/Mexboard.app/Contents/MacOS/mxb",
            &link.path,
        )
        .unwrap();
        assert_eq!(link.status(), MxbLinkStatus::NotSetUp);
    }

    #[test]
    fn never_replaces_another_program() {
        let file = link_in_new_folder("mxb-other-file", INSTALLED_MXB);
        fs::write(&file.path, "another program").unwrap();
        assert_eq!(file.status(), MxbLinkStatus::OtherProgram);

        let other_link = link_in_new_folder("mxb-other-link", INSTALLED_MXB);
        symlink("/opt/homebrew/Cellar/mxb/1.0/bin/mxb", &other_link.path).unwrap();
        assert_eq!(other_link.status(), MxbLinkStatus::OtherProgram);
    }

    #[test]
    fn asks_to_install_an_app_opened_from_its_download() {
        for bundled_mxb in [
            "/Volumes/Mexboard/Mexboard.app/Contents/MacOS/mxb",
            "/private/var/folders/x/T/AppTranslocation/A1/d/Mexboard.app/Contents/MacOS/mxb",
        ] {
            let link = link_in_new_folder("mxb-download", bundled_mxb);
            assert_eq!(link.status(), MxbLinkStatus::AppNotInstalled);
        }
    }
}
