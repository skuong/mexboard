use std::path::{Path, PathBuf};
use std::process::{Command, Output};

pub struct Computer {
    folder: PathBuf,
    socket: PathBuf,
}

impl Computer {
    pub fn with_mexboard_running(name: &str, socket: &Path) -> Self {
        Self {
            folder: new_folder(name),
            socket: socket.to_path_buf(),
        }
    }

    pub fn with_mexboard_closed(name: &str) -> Self {
        let folder = new_folder(name);
        let socket = folder.join("nobody-listens.sock");
        Self { folder, socket }
    }

    pub fn save_settings(&self, json: &str) {
        for folder in [
            ".local/share/com.mexboard",
            "Library/Application Support/com.mexboard",
        ] {
            let folder = self.folder.join(folder);
            std::fs::create_dir_all(&folder).unwrap();
            std::fs::write(folder.join("settings.json"), json).unwrap();
        }
    }

    pub fn mxb(&self, arguments: &[&str]) -> Output {
        Command::new(env!("CARGO_BIN_EXE_mxb"))
            .args(arguments)
            .env("HOME", &self.folder)
            .env_remove("XDG_DATA_HOME")
            .env("MEXBOARD_CONTROL_SOCKET", &self.socket)
            .env("MEXBOARD_APP", self.folder.join("no-app-here"))
            .output()
            .unwrap()
    }
}

impl Drop for Computer {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.folder);
    }
}

fn new_folder(name: &str) -> PathBuf {
    let folder = std::env::temp_dir().join(format!("mxb-off-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&folder);
    std::fs::create_dir(&folder).unwrap();
    folder
}
