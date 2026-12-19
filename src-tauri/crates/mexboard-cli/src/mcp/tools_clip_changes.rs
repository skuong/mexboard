use mexboard_protocol::methods::clip::{ClipRef, ClipSummary};
use mexboard_protocol::methods::clip_actions::{
    AddClip, AddClipParams, ClipParams, CopyClip, DeleteClip, SetFavorite, SetFavoriteParams,
};
use rmcp::handler::server::wrapper::Parameters;
use rmcp::{tool, tool_router, Json, Peer, RoleServer};

use super::app_call::call;
use super::params::{AddClipInput, ClipInput, PinClipInput};
use super::server::MexboardServer;
use crate::clip_ref::parse_clip_ref;

#[tool_router(router = clip_change_tools, vis = "pub(super)")]
impl MexboardServer {
    #[tool(
        description = "Copies text to the system clipboard, so it's saved as the newest clip.",
        annotations(
            read_only_hint = false,
            destructive_hint = false,
            open_world_hint = false
        )
    )]
    async fn add_clip(
        &self,
        peer: Peer<RoleServer>,
        Parameters(input): Parameters<AddClipInput>,
    ) -> Result<Json<ClipSummary>, String> {
        let params = AddClipParams { text: input.text };
        call::<AddClip>(&self.options, &peer, params)
            .await
            .map(Json)
    }

    #[tool(
        description = "Copies an older clip back to the system clipboard, ready to paste.",
        annotations(
            read_only_hint = false,
            destructive_hint = false,
            open_world_hint = false
        )
    )]
    async fn copy_clip(
        &self,
        peer: Peer<RoleServer>,
        Parameters(input): Parameters<ClipInput>,
    ) -> Result<Json<ClipSummary>, String> {
        let params = ClipParams {
            clip: clip_ref(&input.clip)?,
        };
        call::<CopyClip>(&self.options, &peer, params)
            .await
            .map(Json)
    }

    #[tool(
        description = "Adds a clip to favorites, or removes it. Clearing the history keeps favorites.",
        annotations(
            read_only_hint = false,
            destructive_hint = false,
            idempotent_hint = true,
            open_world_hint = false
        )
    )]
    async fn pin_clip(
        &self,
        peer: Peer<RoleServer>,
        Parameters(input): Parameters<PinClipInput>,
    ) -> Result<Json<ClipSummary>, String> {
        let params = SetFavoriteParams {
            clip: clip_ref(&input.clip)?,
            is_favorite: input.pinned,
        };
        call::<SetFavorite>(&self.options, &peer, params)
            .await
            .map(Json)
    }

    #[tool(
        description = "Deletes one clip from the history. This can't be undone, so check \
            with the person first.",
        annotations(
            read_only_hint = false,
            destructive_hint = true,
            open_world_hint = false
        )
    )]
    async fn delete_clip(
        &self,
        peer: Peer<RoleServer>,
        Parameters(input): Parameters<ClipInput>,
    ) -> Result<Json<ClipSummary>, String> {
        let params = ClipParams {
            clip: clip_ref(&input.clip)?,
        };
        call::<DeleteClip>(&self.options, &peer, params)
            .await
            .map(Json)
    }
}

pub(super) fn clip_ref(text: &str) -> Result<ClipRef, String> {
    parse_clip_ref(text).map_err(|message| format!("INVALID_REQUEST: {message}"))
}
