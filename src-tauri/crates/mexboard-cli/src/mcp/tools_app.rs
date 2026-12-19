use mexboard_protocol::methods::app::{AppStatus, Status};
use mexboard_protocol::methods::doctor::{DoctorReport, RunDoctor};
use mexboard_protocol::methods::Empty;
use rmcp::{tool, tool_router, Json, Peer, RoleServer};

use super::app_call::call;
use super::server::MexboardServer;

#[tool_router(router = app_tools, vis = "pub(super)")]
impl MexboardServer {
    #[tool(
        description = "What Mexboard is doing: version, sync, encryption state, clip count \
            and folders. Call this first.",
        annotations(read_only_hint = true, open_world_hint = false)
    )]
    async fn get_status(&self, peer: Peer<RoleServer>) -> Result<Json<AppStatus>, String> {
        call::<Status>(&self.options, &peer, Empty::default())
            .await
            .map(Json)
    }

    #[tool(
        description = "Runs every health check (history, clipboard, shortcuts, paste \
            permission, sync) and gives each one's result and fix.",
        annotations(read_only_hint = true, open_world_hint = false)
    )]
    async fn run_doctor(&self, peer: Peer<RoleServer>) -> Result<Json<DoctorReport>, String> {
        call::<RunDoctor>(&self.options, &peer, Empty::default())
            .await
            .map(Json)
    }
}
