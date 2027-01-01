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
mod tools_slide_guide;
mod tools_slides;

use rmcp::{transport::stdio, ServiceExt};

use crate::error::{CliError, CliResult};
use crate::global_options::GlobalOptions;
pub use resources::{AGENT_GUIDE, DECK_OUTLINE_GUIDE, SLIDE_DESIGN_GUIDE};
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
