//! The byte stream to the app: a Unix socket, or a named pipe on Windows.

use std::io::{Read, Write};
use std::time::Duration;

use mexboard_protocol::ControlSocketAddress;

pub type Streams = (Box<dyn Read>, Box<dyn Write>);

#[cfg(unix)]
pub fn connect(address: &ControlSocketAddress, timeout: Duration) -> std::io::Result<Streams> {
    use std::os::unix::net::UnixStream;

    let ControlSocketAddress::UnixSocket(path) = address else {
        return Err(std::io::ErrorKind::InvalidInput.into());
    };
    let stream = UnixStream::connect(path)?;
    stream.set_read_timeout(Some(timeout))?;
    stream.set_write_timeout(Some(timeout))?;
    Ok((Box::new(stream.try_clone()?), Box::new(stream)))
}

/// Pipes have no read timeout, so a call can wait for as long as the app
/// takes. The app answers every request, so this only matters if it hangs.
#[cfg(windows)]
pub fn connect(address: &ControlSocketAddress, _timeout: Duration) -> std::io::Result<Streams> {
    let ControlSocketAddress::NamedPipe(name) = address else {
        return Err(std::io::ErrorKind::InvalidInput.into());
    };
    let pipe = std::fs::OpenOptions::new()
        .read(true)
        .write(true)
        .open(name)?;
    Ok((Box::new(pipe.try_clone()?), Box::new(pipe)))
}
