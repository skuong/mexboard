use std::io::{Error, ErrorKind, Result};

use mexboard_protocol::{control_socket_address, ControlSocketAddress};
use tauri::AppHandle;
use tokio::net::windows::named_pipe::{NamedPipeServer, ServerOptions};

use super::connection;

/// A named pipe for each connection. Remote clients are refused; the pipe
/// name carries the user name and Windows gives only its creator write access.
pub async fn listen(app: AppHandle) -> Result<()> {
    let ControlSocketAddress::NamedPipe(name) = control_socket_address() else {
        return Err(Error::new(ErrorKind::InvalidInput, "expected a pipe name"));
    };
    let mut server = create_pipe(&name, true)?;
    log::info!("Control pipe listening at {name}");

    loop {
        server.connect().await?;
        let connected = std::mem::replace(&mut server, create_pipe(&name, false)?);
        let app = app.clone();
        tauri::async_runtime::spawn(async move {
            let (reader, writer) = tokio::io::split(connected);
            connection::serve(&app, reader, writer).await;
        });
    }
}

fn create_pipe(name: &str, is_first: bool) -> Result<NamedPipeServer> {
    ServerOptions::new()
        .first_pipe_instance(is_first)
        .reject_remote_clients(true)
        .create(name)
}
