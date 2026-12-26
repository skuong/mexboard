//! Talking to the running app over its control socket.

mod app_binary;
mod client;
mod errors;
mod start_app;
mod transport;

use std::io::{BufRead, BufReader, Read, Write};
use std::time::{Duration, Instant};

use mexboard_protocol::methods::app::{Hello, HelloParams};

pub use self::client::Client;
use mexboard_protocol::{
    control_socket_address, ErrorCode, Method, Request, Response, MAX_MESSAGE_BYTES,
    PROTOCOL_VERSION,
};

use self::errors::{is_timeout, lost_connection, no_answer_in_time, not_running_error};
use crate::args::GlobalOptions;
use crate::error::{CliError, CliResult};

/// Whether to start Mexboard when it isn't running.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum WhenNotRunning {
    StartIt,
    Fail,
}

/// One connection to the app, after the version handshake.
pub struct AppConnection {
    reader: BufReader<Box<dyn Read>>,
    writer: Box<dyn Write>,
    next_id: u64,
    verbose: bool,
    pub app_version: String,
}

impl AppConnection {
    /// Connects for the command line, starting the app first unless
    /// `--no-start` or `policy` says not to.
    pub fn open(options: &GlobalOptions, policy: WhenNotRunning) -> CliResult<Self> {
        Self::open_as(options, policy, &Client::command_line())
    }

    /// Connects on behalf of `client`, which the app may hold to tighter rules.
    pub fn open_as(
        options: &GlobalOptions,
        policy: WhenNotRunning,
        client: &Client,
    ) -> CliResult<Self> {
        let address = control_socket_address();
        let timeout = Duration::from_secs(options.timeout.max(1));
        let streams = match transport::connect(&address, timeout) {
            Ok(streams) => streams,
            Err(_) if policy == WhenNotRunning::StartIt && !options.no_start => {
                start_app::start_and_wait(&address, timeout)?
            }
            Err(_) => return Err(not_running_error(options.no_start)),
        };
        let (reader, writer) = streams;
        let mut connection = Self {
            reader: BufReader::new(reader),
            writer,
            next_id: 1,
            verbose: options.verbose,
            app_version: String::new(),
        };
        connection.say_hello(client)?;
        Ok(connection)
    }

    /// Calls one method and waits for its answer.
    pub fn call<M: Method>(&mut self, params: &M::Params) -> CliResult<M::Output> {
        let started = Instant::now();
        let id = self.next_id;
        self.next_id += 1;
        let params = serde_json::to_value(params).map_err(|e| CliError::internal(e.to_string()))?;
        let mut line = serde_json::to_string(&Request::new(id, M::NAME, params))
            .map_err(|e| CliError::internal(e.to_string()))?;
        line.push('\n');
        self.writer
            .write_all(line.as_bytes())
            .and_then(|()| self.writer.flush())
            .map_err(lost_connection)?;

        let response = self.read_response()?;
        if self.verbose {
            eprintln!(
                "mxb: {} answered in {} ms",
                M::NAME,
                started.elapsed().as_millis()
            );
        }
        if let Some(error) = response.error {
            return Err(error.into());
        }
        let result = response.result.unwrap_or(serde_json::Value::Null);
        serde_json::from_value(result).map_err(|error| {
            CliError::new(
                ErrorCode::ProtocolMismatch,
                format!("The app's answer to {} didn't fit: {error}", M::NAME),
            )
            .with_hint("Update mxb and Mexboard to the same version.")
        })
    }

    fn read_response(&mut self) -> CliResult<Response> {
        let mut line = String::new();
        let mut limited = (&mut self.reader).take(MAX_MESSAGE_BYTES as u64);
        match limited.read_line(&mut line) {
            Ok(0) => return Err(lost_connection(std::io::ErrorKind::UnexpectedEof.into())),
            Ok(_) => {}
            Err(error) if is_timeout(&error) => return Err(no_answer_in_time()),
            Err(error) => return Err(lost_connection(error)),
        }
        serde_json::from_str(&line).map_err(|error| {
            CliError::internal(format!("The app sent a message mxb can't read: {error}"))
        })
    }

    fn say_hello(&mut self, client: &Client) -> CliResult<()> {
        let hello = self.call::<Hello>(&HelloParams {
            protocol_version: PROTOCOL_VERSION,
            client: client.name.clone(),
            client_kind: client.kind,
        })?;
        if hello.protocol_version != PROTOCOL_VERSION {
            return Err(CliError::new(
                ErrorCode::ProtocolMismatch,
                format!(
                    "mxb speaks version {PROTOCOL_VERSION} and Mexboard {} speaks version {}.",
                    hello.app_version, hello.protocol_version
                ),
            )
            .with_hint("Update mxb and Mexboard to the same release."));
        }
        self.app_version = hello.app_version;
        Ok(())
    }
}
