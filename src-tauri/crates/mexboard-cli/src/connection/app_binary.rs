//! Finding the Mexboard app that belongs to this `mxb`.

use std::path::{Path, PathBuf};

/// Overrides which app binary mxb starts.
pub const APP_PATH_ENV: &str = "MEXBOARD_APP";

const FILE_NAME: &str = if cfg!(windows) {
    "mexboard.exe"
} else {
    "mexboard"
};

/// The app from [`APP_PATH_ENV`], the one installed next to mxb, or
/// `mexboard` from the PATH.
pub fn find() -> PathBuf {
    if let Some(path) = std::env::var_os(APP_PATH_ENV).filter(|path| !path.is_empty()) {
        return PathBuf::from(path);
    }
    std::env::current_exe()
        .ok()
        .and_then(|mxb| find_beside(&mxb))
        .unwrap_or_else(|| PathBuf::from(FILE_NAME))
}

/// The app in the same folder as `mxb`. When `mxb` is a link, such as
/// `/usr/local/bin/mxb` on a Mac, also looks beside the file it leads to.
fn find_beside(mxb: &Path) -> Option<PathBuf> {
    let link_target = std::fs::canonicalize(mxb).ok();
    [Some(mxb.to_path_buf()), link_target]
        .into_iter()
        .flatten()
        .map(|mxb| mxb.with_file_name(FILE_NAME))
        .find(|app| app.is_file())
}

#[cfg(all(test, unix))]
mod tests {
    use super::*;
    use std::fs;
    use std::os::unix::fs::symlink;

    #[test]
    fn finds_the_app_beside_mxb_and_through_a_link() {
        let root = std::env::temp_dir().join(format!("mxb-app-binary-{}", std::process::id()));
        let (app_folder, link_folder) = (root.join("app"), root.join("bin"));
        fs::create_dir_all(&app_folder).unwrap();
        fs::create_dir_all(&link_folder).unwrap();
        // The temporary folder can itself be behind a link, as on macOS.
        let app_folder = fs::canonicalize(app_folder).unwrap();
        let app = app_folder.join(FILE_NAME);
        let mxb = app_folder.join("mxb");
        let link = link_folder.join("mxb");
        fs::write(&app, "").unwrap();
        fs::write(&mxb, "").unwrap();
        symlink(&mxb, &link).unwrap();

        let (beside_mxb, through_link) = (find_beside(&mxb), find_beside(&link));
        fs::remove_file(&app).unwrap();
        let without_app = find_beside(&link);
        fs::remove_dir_all(&root).unwrap();

        assert_eq!(beside_mxb, Some(app.clone()));
        assert_eq!(through_link, Some(app));
        assert_eq!(without_app, None);
    }
}
