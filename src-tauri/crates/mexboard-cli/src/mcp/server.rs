use rmcp::handler::server::router::tool::ToolRouter;
use rmcp::model::{
    GetPromptRequestParams, GetPromptResponse, Implementation, ListPromptsResult,
    ListResourceTemplatesResult, ListResourcesResult, PaginatedRequestParams,
    ReadResourceRequestParams, ReadResourceResponse, ServerCapabilities, ServerConfig,
};
use rmcp::service::RequestContext;
use rmcp::{tool_handler, ErrorData, RoleServer, ServerHandler};

use super::{prompts, resources};
use crate::global_options::GlobalOptions;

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
                + Self::saving_tools()
                + Self::settings_tools()
                + Self::drawing_tools()
                + Self::drawing_name_tools()
                + Self::slide_guide_tools()
                + Self::slide_tools()
                + Self::icon_tools()
                + Self::library_tools(),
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
            "{} Read {} for the rules and worked tasks. Before you make slides, call \
             get_slide_guide.",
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

    async fn list_resource_templates(
        &self,
        _request: Option<PaginatedRequestParams>,
        _context: RequestContext<RoleServer>,
    ) -> Result<ListResourceTemplatesResult, ErrorData> {
        Ok(ListResourceTemplatesResult::with_all_items(
            resources::templates(),
        ))
    }

    async fn read_resource(
        &self,
        request: ReadResourceRequestParams,
        context: RequestContext<RoleServer>,
    ) -> Result<ReadResourceResponse, ErrorData> {
        if let Some(bundled) = resources::read_bundled(&request.uri) {
            return Ok(bundled.into());
        }
        match resources::drawing_name(&request.uri) {
            Some(drawing) => self.read_drawing(&request.uri, drawing, &context).await,
            None => Err(ErrorData::resource_not_found(
                format!("No resource {}", request.uri),
                None,
            )),
        }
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
        prompts::get(&request.name, request.arguments.as_ref())
            .map(Into::into)
            .ok_or_else(|| ErrorData::invalid_params(format!("No prompt {}", request.name), None))
    }
}
