use std::io::{BufRead, BufReader, Write};
use std::os::unix::net::{UnixListener, UnixStream};
use std::path::PathBuf;
use std::thread;

use mexboard_protocol::methods::app::{Hello, HelloOutput};
use mexboard_protocol::{mxb_turned_off, Method, Request, Response, PROTOCOL_VERSION};
use serde_json::json;

pub struct TurnedOffApp {
    pub socket: PathBuf,
}

impl TurnedOffApp {
    pub fn start(name: &str) -> Self {
        let socket =
            std::env::temp_dir().join(format!("mxb-off-{name}-{}.sock", std::process::id()));
        let _ = std::fs::remove_file(&socket);
        let listener = UnixListener::bind(&socket).unwrap();
        thread::spawn(move || {
            for connection in listener.incoming() {
                refuse_all_but_hello(connection.unwrap());
            }
        });
        Self { socket }
    }
}

impl Drop for TurnedOffApp {
    fn drop(&mut self) {
        let _ = std::fs::remove_file(&self.socket);
    }
}

fn refuse_all_but_hello(connection: UnixStream) {
    let mut writer = connection.try_clone().unwrap();
    for line in BufReader::new(connection).lines() {
        let request: Request = serde_json::from_str(&line.unwrap()).unwrap();
        let response = if request.method == Hello::NAME {
            let hello = HelloOutput {
                protocol_version: PROTOCOL_VERSION,
                app_version: "1.0.0".to_string(),
            };
            Response::success(request.id, json!(hello))
        } else {
            Response::failure(Some(request.id), mxb_turned_off())
        };
        writeln!(writer, "{}", serde_json::to_string(&response).unwrap()).unwrap();
    }
}
