use std::io::{Error, ErrorKind, Result};
use std::os::unix::fs::{DirBuilderExt, MetadataExt, PermissionsExt};
use std::path::Path;

use mexboard_protocol::{control_socket_address, ControlSocketAddress};
use tauri::AppHandle;
use tokio::net::{UnixListener, UnixStream};

use super::connection;

/// The group and everyone else may add or remove files.
const OTHERS_MAY_WRITE: u32 = 0o022;

pub async fn listen(app: AppHandle) -> Result<()> {
    let ControlSocketAddress::UnixSocket(path) = control_socket_address() else {
        return Err(Error::new(
            ErrorKind::InvalidInput,
            "expected a socket path",
        ));
    };
    prepare_private_folder(&path)?;
    remove_stale_socket(&path)?;
    let listener = UnixListener::bind(&path)?;
    std::fs::set_permissions(&path, std::fs::Permissions::from_mode(0o600))?;
    log::info!("Control socket listening at {}", path.display());

    loop {
        let (stream, _) = listener.accept().await?;
        if !is_same_user(&stream) {
            log::warn!("Refused a control socket connection from another user");
            continue;
        }
        let app = app.clone();
        tauri::async_runtime::spawn(async move {
            let (reader, writer) = stream.into_split();
            connection::serve(&app, reader, writer).await;
        });
    }
}

/// The socket's folder must belong to this user and be closed to others' writes,
/// so nobody can put their own socket in its place. A new folder is made
/// private, and a folder chosen with MEXBOARD_CONTROL_SOCKET is checked but
/// left as it is.
fn prepare_private_folder(socket: &Path) -> Result<()> {
    let folder = socket
        .parent()
        .ok_or_else(|| Error::new(ErrorKind::InvalidInput, "the socket path has no folder"))?;
    std::fs::DirBuilder::new()
        .recursive(true)
        .mode(0o700)
        .create(folder)?;
    let metadata = std::fs::metadata(folder)?;
    if metadata.uid() != current_user_id() {
        return Err(Error::new(
            ErrorKind::PermissionDenied,
            format!("{} belongs to another user", folder.display()),
        ));
    }
    if metadata.mode() & OTHERS_MAY_WRITE != 0 {
        return Err(Error::new(
            ErrorKind::PermissionDenied,
            format!("other users may write in {}", folder.display()),
        ));
    }
    Ok(())
}

/// A socket file left by a Mexboard that didn't exit cleanly is removed. One
/// that still answers belongs to a running Mexboard, which is left alone.
fn remove_stale_socket(socket: &Path) -> Result<()> {
    if !socket.exists() {
        return Ok(());
    }
    if std::os::unix::net::UnixStream::connect(socket).is_ok() {
        return Err(Error::new(
            ErrorKind::AddrInUse,
            "another Mexboard is already answering",
        ));
    }
    std::fs::remove_file(socket)
}

fn is_same_user(stream: &UnixStream) -> bool {
    stream
        .peer_cred()
        .is_ok_and(|credentials| credentials.uid() == current_user_id())
}

fn current_user_id() -> u32 {
    // SAFETY: geteuid has no preconditions and can't fail.
    unsafe { libc::geteuid() }
}
