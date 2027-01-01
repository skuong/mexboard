use mexboard_protocol::methods::icons::{FindIcons, FindIconsParams, FoundIcons};
use rmcp::handler::server::wrapper::Parameters;
use rmcp::service::RequestContext;
use rmcp::{tool, tool_router, Json, RoleServer};

use super::app_call::call;
use super::server::MexboardServer;

#[tool_router(router = icon_tools, vis = "pub(super)")]
impl MexboardServer {
    #[tool(
        description = "Finds icons for slides: Lucide icons, theSVG brand logos such as \
            GitHub or React, and items in the person's Excalidraw library. Ask for all the \
            icons you need in one call, one or two words each. Use a name it returns, such as \
            lucide:gauge, as an icon in apply_deck_outline. Leave the icon out when nothing \
            in the answer fits.",
        annotations(read_only_hint = true, open_world_hint = true)
    )]
    async fn find_icons(
        &self,
        context: RequestContext<RoleServer>,
        Parameters(params): Parameters<FindIconsParams>,
    ) -> Result<Json<FoundIcons>, String> {
        call::<FindIcons>(&self.slow_options(), &context, params)
            .await
            .map(Json)
    }
}
