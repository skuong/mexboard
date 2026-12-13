//! The name other devices see when this computer asks for the sync key, so
//! the approval prompt says which device is asking, such as "Pop!_OS 26.04".

/// Names this computer by its system and version.
pub fn this_device_name() -> String {
    system_name().unwrap_or_else(|| FALLBACK_NAME.to_string())
}

#[cfg(target_os = "linux")]
const FALLBACK_NAME: &str = "Linux computer";
#[cfg(target_os = "windows")]
const FALLBACK_NAME: &str = "Windows PC";
#[cfg(not(any(target_os = "linux", target_os = "windows")))]
const FALLBACK_NAME: &str = "Mac";

/// Such as "Pop!_OS 26.04", from the distribution's own release file.
#[cfg(target_os = "linux")]
fn system_name() -> Option<String> {
    let release = std::fs::read_to_string("/etc/os-release").ok()?;
    name_from_os_release(&release)
}

/// Such as "Windows 11 Home".
#[cfg(target_os = "windows")]
fn system_name() -> Option<String> {
    os_info::get().edition().map(str::to_string)
}

/// Such as "Mac with macOS 15".
#[cfg(not(any(target_os = "linux", target_os = "windows")))]
fn system_name() -> Option<String> {
    match os_info::get().version() {
        os_info::Version::Semantic(major, _, _) => Some(format!("Mac with macOS {major}")),
        _ => None,
    }
}

/// Joins `NAME` and `VERSION_ID` from an os-release file.
#[cfg(any(target_os = "linux", test))]
fn name_from_os_release(release: &str) -> Option<String> {
    let name = os_release_value(release, "NAME")?;
    Some(match os_release_value(release, "VERSION_ID") {
        Some(version) => format!("{name} {version}"),
        None => name,
    })
}

#[cfg(any(target_os = "linux", test))]
fn os_release_value(release: &str, key: &str) -> Option<String> {
    let prefix = format!("{key}=");
    let value = release
        .lines()
        .find_map(|line| line.strip_prefix(&prefix))?;
    let value = value.trim().trim_matches('"').trim();
    (!value.is_empty()).then(|| value.to_string())
}

#[cfg(test)]
mod tests {
    use super::name_from_os_release;

    #[test]
    fn names_a_linux_computer_by_its_distribution_and_version() {
        let release = "NAME=\"Pop!_OS\"\nVERSION=\"26.04 LTS\"\nVERSION_ID=\"26.04\"\n";
        assert_eq!(
            name_from_os_release(release).as_deref(),
            Some("Pop!_OS 26.04")
        );
    }

    #[test]
    fn leaves_out_a_missing_version() {
        let release = "NAME=Arch Linux\nID=arch\n";
        assert_eq!(name_from_os_release(release).as_deref(), Some("Arch Linux"));
    }
}
