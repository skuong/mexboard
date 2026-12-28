//! `mxb mcp`: an MCP server on stdin and stdout, started by an AI agent.
//!
//! Each tool call opens its own connection to the app, as an agent, so the
//! app applies the agent rules and a restart of Mexboard doesn't break the
//! server. Nothing but MCP messages may go to stdout.

mod app_call;
mod clip_piece;
mod params;
mod prompts;
mod resource_drawing;
mod resources;
mod server;
mod tools_app;
mod tools_clip_changes;
mod tools_clip_reads;
mod tools_drawing_names;
mod tools_drawings;
mod tools_icons;
mod tools_library;
mod tools_saving;
mod tools_settings;
mod tools_slides;

use rmcp::{transport::stdio, ServiceExt};

use crate::args::GlobalOptions;
use crate::error::{CliError, CliResult};
pub use resources::{AGENT_GUIDE, DECK_OUTLINE_GUIDE};
use server::MexboardServer;

pub fn run(options: &GlobalOptions) -> CliResult<()> {
    let runtime = tokio::runtime::Builder::new_current_thread()
        .enable_all()
        .build()
        .map_err(|error| CliError::internal(format!("Couldn't start the MCP server: {error}")))?;
    runtime.block_on(async {
        let service = MexboardServer::new(options.clone())
            .serve(stdio())
            .await
            .map_err(|error| CliError::internal(format!("The MCP handshake failed: {error}")))?;
        service
            .waiting()
            .await
            .map_err(|error| CliError::internal(format!("The MCP server stopped: {error}")))?;
        Ok(())
    })
}
