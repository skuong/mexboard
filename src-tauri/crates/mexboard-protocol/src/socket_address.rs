use std::path::PathBuf;

pub const SOCKET_ADDRESS_ENV: &str = "MEXBOARD_CONTROL_SOCKET";

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ControlSocketAddress {
    UnixSocket(PathBuf),
    NamedPipe(String),
}

impl std::fmt::Display for ControlSocketAddress {
    fn fmt(&self, formatter: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::UnixSocket(path) => write!(formatter, "{}", path.display()),
            Self::NamedPipe(name) => write!(formatter, "{name}"),
        }
    }
}

pub fn control_socket_address() -> ControlSocketAddress {
    if let Some(custom) = std::env::var_os(SOCKET_ADDRESS_ENV).filter(|value| !value.is_empty()) {
        return platform::from_override(custom);
    }
    platform::default_address()
}

#[cfg(unix)]
mod platform {
    use super::ControlSocketAddress;
    use std::ffi::OsString;
    use std::path::PathBuf;

    pub fn from_override(custom: OsString) -> ControlSocketAddress {
        ControlSocketAddress::UnixSocket(PathBuf::from(custom))
    }

    pub fn default_address() -> ControlSocketAddress {
        let base = ["XDG_RUNTIME_DIR", "TMPDIR"]
            .iter()
            .filter_map(std::env::var_os)
            .find(|value| !value.is_empty())
            .map(PathBuf::from)
            .unwrap_or_else(|| PathBuf::from("/tmp"));
        let folder = if std::env::var_os("XDG_RUNTIME_DIR").is_some() {
            "mexboard".to_string()
        } else {
            format!("mexboard-{}", user_name())
        };
        ControlSocketAddress::UnixSocket(base.join(folder).join("control.sock"))
    }

    fn user_name() -> String {
        std::env::var("USER").unwrap_or_else(|_| "user".to_string())
    }
}

#[cfg(windows)]
mod platform {
    use super::ControlSocketAddress;
    use crate::is_microsoft_store_version;
    use std::ffi::OsString;

    pub fn from_override(custom: OsString) -> ControlSocketAddress {
        ControlSocketAddress::NamedPipe(custom.to_string_lossy().into_owned())
    }

    pub fn default_address() -> ControlSocketAddress {
        let user = std::env::var("USERNAME").unwrap_or_else(|_| "user".to_string());
        let app = if is_microsoft_store_version() {
            "mexboard-store"
        } else {
            "mexboard"
        };
        ControlSocketAddress::NamedPipe(format!(r"\\.\pipe\{app}-{user}"))
    }
}
