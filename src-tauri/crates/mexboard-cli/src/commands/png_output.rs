use std::io::{IsTerminal, Write};
use std::path::Path;

use base64::Engine;
use mexboard_protocol::ErrorCode;

use crate::error::{CliError, CliResult};

/// Where a command writes a picture: a file, or stdout for `-`.
pub struct PngOutput<'a> {
    path: &'a Path,
}

impl<'a> PngOutput<'a> {
    pub fn to(path: &'a Path) -> CliResult<Self> {
        let output = Self { path };
        if output.is_stdout() && std::io::stdout().is_terminal() {
            return Err(CliError::new(
                ErrorCode::InvalidRequest,
                "A PNG can't be shown in a terminal.",
            )
            .with_hint("Pipe it somewhere, such as `| wl-copy`, or save it with -o picture.png."));
        }
        Ok(output)
    }

    pub fn is_stdout(&self) -> bool {
        self.path.as_os_str() == "-"
    }

    pub fn write(&self, png_base64: &str) -> CliResult<()> {
        let png = base64::engine::general_purpose::STANDARD
            .decode(png_base64)
            .map_err(|error| {
                CliError::internal(format!("The app sent a broken picture: {error}"))
            })?;
        if self.is_stdout() {
            return std::io::stdout()
                .write_all(&png)
                .map_err(|error| CliError::internal(error.to_string()));
        }
        std::fs::write(self.path, &png).map_err(|error| {
            CliError::internal(format!("Couldn't save {}: {error}", self.path.display()))
        })
    }
}
