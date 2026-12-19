use rmcp::handler::server::router::tool::ToolRouter;
use rmcp::model::{
    GetPromptRequestParams, GetPromptResponse, Implementation, ListPromptsResult,
    ListResourcesResult, PaginatedRequestParams, ReadResourceRequestParams, ReadResourceResponse,
    ServerCapabilities, ServerConfig,
};
use rmcp::service::RequestContext;
use rmcp::{tool_handler, ErrorData, RoleServer, ServerHandler};

use super::{prompts, resources};
use crate::args::GlobalOptions;

/// The MCP server. Its tools live in the `tools_*` files beside it.
#[derive(Clone)]
pub struct MexboardServer {
    pub(super) options: GlobalOptions,
    tool_router: ToolRouter<Self>,
}

impl MexboardServer {
    pub fn new(options: GlobalOptions) -> Self {
        Self {
            options,
            tool_router: Self::app_tools()
                + Self::clip_read_tools()
                + Self::clip_change_tools()
                + Self::settings_tools(),
        }
    }
}

#[tool_handler(router = self.tool_router)]
impl ServerHandler for MexboardServer {
    fn get_info(&self) -> ServerConfig {
        let capabilities = ServerCapabilities::builder()
            .enable_tools()
            .enable_resources()
            .enable_prompts()
            .build();
        let instructions = format!(
            "{} Read {} for the rules and worked tasks.",
            resources::about_mexboard(),
            resources::GUIDE_URI
        );
        ServerConfig::new(capabilities)
            .with_server_info(
                Implementation::new("mexboard", env!("CARGO_PKG_VERSION")).with_title("Mexboard"),
            )
            .with_instructions(instructions)
    }

    async fn list_resources(
        &self,
        _request: Option<PaginatedRequestParams>,
        _context: RequestContext<RoleServer>,
    ) -> Result<ListResourcesResult, ErrorData> {
        Ok(ListResourcesResult::with_all_items(resources::list()))
    }

    async fn read_resource(
        &self,
        request: ReadResourceRequestParams,
        _context: RequestContext<RoleServer>,
    ) -> Result<ReadResourceResponse, ErrorData> {
        resources::read(&request.uri)
            .map(Into::into)
            .ok_or_else(|| {
                ErrorData::resource_not_found(format!("No resource {}", request.uri), None)
            })
    }

    async fn list_prompts(
        &self,
        _request: Option<PaginatedRequestParams>,
        _context: RequestContext<RoleServer>,
    ) -> Result<ListPromptsResult, ErrorData> {
        Ok(ListPromptsResult::with_all_items(prompts::list()))
    }

    async fn get_prompt(
        &self,
        request: GetPromptRequestParams,
        _context: RequestContext<RoleServer>,
    ) -> Result<GetPromptResponse, ErrorData> {
        prompts::get(&request.name)
            .map(Into::into)
            .ok_or_else(|| ErrorData::invalid_params(format!("No prompt {}", request.name), None))
    }
}
