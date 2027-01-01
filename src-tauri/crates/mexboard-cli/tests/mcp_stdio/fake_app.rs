use std::io::{BufRead, BufReader, Write};
use std::os::unix::net::{UnixListener, UnixStream};
use std::path::PathBuf;
use std::sync::mpsc::{channel, Receiver, Sender};
use std::thread;

use mexboard_protocol::methods::app::{Hello, HelloOutput};
use mexboard_protocol::methods::saving::{ChangeSaving, SavingStatus};
use mexboard_protocol::methods::settings::{GetSetting, SettingInfo, SettingType};
use mexboard_protocol::{ErrorCode, Method, Request, Response, ResponseError, PROTOCOL_VERSION};
use serde_json::json;

pub const PERSONS_SLIDE_RULES: &str = "Use our brand words.";

pub struct FakeApp {
    pub socket: PathBuf,
    pub requests: Receiver<Request>,
}

impl FakeApp {
    pub fn start(name: &str) -> Self {
        let socket = std::env::temp_dir().join(format!("mxb-{name}-{}.sock", std::process::id()));
        let _ = std::fs::remove_file(&socket);
        let listener = UnixListener::bind(&socket).unwrap();
        let (sender, requests) = channel();
        thread::spawn(move || {
            for connection in listener.incoming() {
                answer_requests(connection.unwrap(), &sender);
            }
        });
        Self { socket, requests }
    }
}

impl Drop for FakeApp {
    fn drop(&mut self) {
        let _ = std::fs::remove_file(&self.socket);
    }
}

fn answer_requests(connection: UnixStream, requests: &Sender<Request>) {
    let mut writer = connection.try_clone().unwrap();
    for line in BufReader::new(connection).lines() {
        let request: Request = serde_json::from_str(&line.unwrap()).unwrap();
        let response = answer(&request);
        requests.send(request).unwrap();
        writeln!(writer, "{}", serde_json::to_string(&response).unwrap()).unwrap();
    }
}

fn answer(request: &Request) -> Response {
    match request.method.as_str() {
        Hello::NAME => Response::success(
            request.id,
            json!(HelloOutput {
                protocol_version: PROTOCOL_VERSION,
                app_version: "1.0.0".to_string(),
            }),
        ),
        ChangeSaving::NAME => {
            Response::success(request.id, json!(SavingStatus::PausedUntilResumed))
        }
        GetSetting::NAME => Response::success(
            request.id,
            json!(SettingInfo {
                key: "agents.slideRules".to_string(),
                description: "The person's slide rules".to_string(),
                value_type: SettingType::Text,
                value: json!(PERSONS_SLIDE_RULES),
                default_value: json!(""),
                allowed_values: None,
                kept_after_restart: true,
                agents_may_change: false,
            }),
        ),
        _ => Response::failure(
            Some(request.id),
            ResponseError::new(ErrorCode::UnknownMethod, "The fake app can't do that."),
        ),
    }
}
