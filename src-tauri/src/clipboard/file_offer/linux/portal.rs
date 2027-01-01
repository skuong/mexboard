use dbus::arg::{OwnedFd, PropMap, RefArg, Variant};
use dbus::blocking::Connection;
use std::os::fd::IntoRawFd;
use std::os::unix::fs::OpenOptionsExt;
use std::path::{Path, PathBuf};
use std::sync::{Mutex, PoisonError};
use std::time::Duration;

const PORTAL_SERVICE: &str = "org.freedesktop.portal.Documents";
const PORTAL_PATH: &str = "/org/freedesktop/portal/documents";
const FILE_TRANSFER_INTERFACE: &str = "org.freedesktop.portal.FileTransfer";
const CALL_TIMEOUT: Duration = Duration::from_secs(3);
const FILES_PER_CALL: usize = 16;

struct PortalSession {
    connection: Connection,
    transfer_key: Option<String>,
}

static SESSION: Mutex<Option<PortalSession>> = Mutex::new(None);

pub fn share_files(paths: &[PathBuf]) -> Result<String, String> {
    let mut session_slot = SESSION.lock().unwrap_or_else(PoisonError::into_inner);
    let session = match session_slot.as_mut() {
        Some(session) => session,
        None => session_slot.insert(PortalSession {
            connection: Connection::new_session().map_err(|error| error.to_string())?,
            transfer_key: None,
        }),
    };
    let proxy = session
        .connection
        .with_proxy(PORTAL_SERVICE, PORTAL_PATH, CALL_TIMEOUT);

    if let Some(previous_key) = session.transfer_key.take() {
        let stopped: Result<(), dbus::Error> =
            proxy.method_call(FILE_TRANSFER_INTERFACE, "StopTransfer", (previous_key,));
        if let Err(error) = stopped {
            log::debug!("Couldn't stop the previous file transfer: {error}");
        }
    }

    let (key,): (String,) = proxy
        .method_call(
            FILE_TRANSFER_INTERFACE,
            "StartTransfer",
            (transfer_options(),),
        )
        .map_err(|error| error.to_string())?;
    for chunk in paths.chunks(FILES_PER_CALL) {
        let file_descriptors = chunk
            .iter()
            .map(|path| open_for_portal(path))
            .collect::<Result<Vec<_>, _>>()?;
        let () = proxy
            .method_call(
                FILE_TRANSFER_INTERFACE,
                "AddFiles",
                (key.as_str(), file_descriptors, PropMap::new()),
            )
            .map_err(|error| error.to_string())?;
    }
    session.transfer_key = Some(key.clone());
    Ok(key)
}

fn transfer_options() -> PropMap {
    let mut options = PropMap::new();
    options.insert(
        "writable".into(),
        Variant(Box::new(false) as Box<dyn RefArg>),
    );
    options.insert(
        "autostop".into(),
        Variant(Box::new(false) as Box<dyn RefArg>),
    );
    options
}

fn open_for_portal(path: &Path) -> Result<OwnedFd, String> {
    let file = std::fs::OpenOptions::new()
        .read(true)
        .custom_flags(libc::O_PATH | libc::O_CLOEXEC)
        .open(path)
        .map_err(|error| format!("Can't open {}: {error}", path.display()))?;
    // SAFETY: the descriptor was just opened and is owned by nothing else, so
    // `OwnedFd` closing it exactly once is sound.
    Ok(unsafe { OwnedFd::new(file.into_raw_fd()) })
}
