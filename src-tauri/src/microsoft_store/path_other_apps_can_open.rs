use std::path::{Path, PathBuf};

use mexboard_protocol::microsoft_store_package_name;

struct AppDataFolders {
    local: PathBuf,
    roaming: PathBuf,
}

pub fn path_other_apps_can_open(path: PathBuf) -> PathBuf {
    match path_in_package_cache(&path) {
        Some(path_in_cache) => path_in_cache,
        None => path,
    }
}

fn path_in_package_cache(path: &Path) -> Option<PathBuf> {
    let package_name = microsoft_store_package_name()?;
    let app_data = AppDataFolders {
        local: dirs::data_local_dir()?,
        roaming: dirs::data_dir()?,
    };
    translate_to_package_cache(path, &app_data, &package_name)
}

fn translate_to_package_cache(
    path: &Path,
    app_data: &AppDataFolders,
    package_name: &str,
) -> Option<PathBuf> {
    let package_folder = app_data.local.join("Packages").join(package_name);
    let package_cache = package_folder.join("LocalCache");

    if let Ok(path_in_roaming) = path.strip_prefix(&app_data.roaming) {
        return Some(package_cache.join("Roaming").join(path_in_roaming));
    }
    if let Ok(path_in_local) = path.strip_prefix(&app_data.local) {
        return Some(package_cache.join("Local").join(path_in_local));
    }
    None
}

#[cfg(test)]
mod tests {
    use super::{translate_to_package_cache, AppDataFolders};
    use std::path::{Path, PathBuf};

    const PACKAGE_CACHE: &str = "AppData/Local/Packages/Mexboard_1a2b/LocalCache";

    fn translated(path: &str) -> Option<PathBuf> {
        let app_data = AppDataFolders {
            local: PathBuf::from("AppData/Local"),
            roaming: PathBuf::from("AppData/Roaming"),
        };
        translate_to_package_cache(Path::new(path), &app_data, "Mexboard_1a2b")
    }

    #[test]
    fn finds_where_windows_keeps_the_app_data_of_a_package() {
        let cases = [
            ("AppData/Local/mexboard/media", "Local/mexboard/media"),
            (
                "AppData/Roaming/com.mexboard.store",
                "Roaming/com.mexboard.store",
            ),
        ];
        for (path, path_in_cache) in cases {
            assert_eq!(
                translated(path),
                Some(Path::new(PACKAGE_CACHE).join(path_in_cache))
            );
        }
    }

    #[test]
    fn a_path_outside_app_data_has_no_other_place() {
        assert_eq!(translated("Downloads/photo.png"), None);
    }
}
