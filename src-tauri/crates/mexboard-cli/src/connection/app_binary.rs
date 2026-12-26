use std::path::{Path, PathBuf};

pub const APP_PATH_OVERRIDE_ENV: &str = "MEXBOARD_APP";

const APP_FILE_NAME: &str = if cfg!(windows) {
    "mexboard.exe"
} else {
    "mexboard"
};

pub fn find() -> PathBuf {
    path_from_environment()
        .or_else(installed_beside_mxb)
        .unwrap_or_else(|| PathBuf::from(APP_FILE_NAME))
}

fn path_from_environment() -> Option<PathBuf> {
    std::env::var_os(APP_PATH_OVERRIDE_ENV)
        .filter(|path| !path.is_empty())
        .map(PathBuf::from)
}

fn installed_beside_mxb() -> Option<PathBuf> {
    installed_beside(&std::env::current_exe().ok()?)
}

fn installed_beside(mxb: &Path) -> Option<PathBuf> {
    // On a Mac, `mxb` is the link's own path when it was started through a link.
    app_in_same_folder(mxb).or_else(|| app_in_same_folder(&mxb.canonicalize().ok()?))
}

fn app_in_same_folder(mxb: &Path) -> Option<PathBuf> {
    let app = mxb.with_file_name(APP_FILE_NAME);
    app.is_file().then_some(app)
}

#[cfg(all(test, unix))]
mod tests {
    use super::*;
    use std::fs;
    use std::os::unix::fs::symlink;

    #[test]
    fn finds_the_app_through_a_link_to_mxb() {
        let folder = std::env::temp_dir().join(format!("mxb-link-test-{}", std::process::id()));
        fs::create_dir_all(folder.join("installed")).unwrap();
        let installed = folder.join("installed").canonicalize().unwrap();
        fs::write(installed.join("mexboard"), "").unwrap();
        fs::write(installed.join("mxb"), "").unwrap();
        symlink(installed.join("mxb"), folder.join("mxb")).unwrap();

        let app = installed_beside(&folder.join("mxb"));

        fs::remove_dir_all(&folder).unwrap();
        assert_eq!(app, Some(installed.join("mexboard")));
    }
}
