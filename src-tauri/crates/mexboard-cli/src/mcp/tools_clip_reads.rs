use mexboard_protocol::methods::clip::{
    ClipPage, GetClip, GetClipParams, ListClips, ListClipsParams,
};
use rmcp::handler::server::wrapper::Parameters;
use rmcp::service::RequestContext;
use rmcp::{tool, tool_router, Json, RoleServer};

use super::app_call::call;
use super::clip_piece::ClipPiece;
use super::params::{GetClipInput, ListClipsInput};
use super::server::MexboardServer;
use super::tools_clip_changes::clip_ref;

#[tool_router(router = clip_read_tools, vis = "pub(super)")]
impl MexboardServer {
    #[tool(
        description = "Lists clips from the history, newest first, with a short preview. \
            Secret clips show only that they exist.",
        annotations(read_only_hint = true, open_world_hint = false)
    )]
    async fn list_clips(
        &self,
        context: RequestContext<RoleServer>,
        Parameters(input): Parameters<ListClipsInput>,
    ) -> Result<Json<ClipPage>, String> {
        let params = ListClipsParams {
            limit: input.limit,
            offset: input.offset.unwrap_or(0),
            search: input.search,
            favorites_only: input.favorites_only,
        };
        call::<ListClips>(&self.options, &context, params)
            .await
            .map(Json)
    }

    #[tool(
        description = "Reads one clip: text in pieces of up to 32 KB, or file paths. \
            Secret clips are never shown to agents.",
        annotations(read_only_hint = true, open_world_hint = false)
    )]
    async fn get_clip(
        &self,
        context: RequestContext<RoleServer>,
        Parameters(input): Parameters<GetClipInput>,
    ) -> Result<Json<ClipPiece>, String> {
        let params = GetClipParams {
            clip: clip_ref(&input.clip)?,
            reveal: false,
        };
        let clip = call::<GetClip>(&self.options, &context, params).await?;
        Ok(Json(ClipPiece::from_clip(clip, input.offset.unwrap_or(0))))
    }
}
