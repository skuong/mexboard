use mexboard_protocol::methods::drawing_rename::{
    RenameDrawing, RenameDrawingParams, RenamedDrawing,
};
use rmcp::handler::server::wrapper::Parameters;
use rmcp::service::RequestContext;
use rmcp::{tool, tool_router, Json, RoleServer};

use super::app_call::call;
use super::server::MexboardServer;

#[tool_router(router = drawing_name_tools, vis = "pub(super)")]
impl MexboardServer {
    #[tool(
        description = "Gives a drawing a new name, as the name at the bottom of the Draw \
            window does. Fails with DRAWING_NAME_TAKEN when another drawing has the name. \
            Rename only when the person asks, since they find drawings by name.",
        annotations(
            read_only_hint = false,
            destructive_hint = false,
            idempotent_hint = true,
            open_world_hint = false
        )
    )]
    async fn rename_drawing(
        &self,
        context: RequestContext<RoleServer>,
        Parameters(params): Parameters<RenameDrawingParams>,
    ) -> Result<Json<RenamedDrawing>, String> {
        call::<RenameDrawing>(&self.options, &context, params)
            .await
            .map(Json)
    }
}
