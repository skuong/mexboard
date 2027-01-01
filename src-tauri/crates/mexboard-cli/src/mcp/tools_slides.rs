use mexboard_protocol::methods::drawing_changes::{
    AppliedOutline, ApplyOutline, ApplyOutlineParams, UpdateSlide, UpdateSlideParams, UpdatedSlide,
};
use rmcp::handler::server::wrapper::Parameters;
use rmcp::service::RequestContext;
use rmcp::{tool, tool_router, Json, RoleServer};

use super::app_call::call;
use super::server::MexboardServer;

#[tool_router(router = slide_tools, vis = "pub(super)")]
impl MexboardServer {
    #[tool(
        description = "Makes or updates slides from a deck outline. Give each slide a key \
            and a title, plus bullets, cards, a chart, one big number, two or three sides, \
            steps, a labeled picture or a Mermaid diagram; Mexboard lays out 16:9 frames in \
            the theme you pick. When none of those shows the idea, place shapes, text and \
            arrows yourself in shapes. Titles, bullets and cards can have an icon: a Lucide icon, a \
            theSVG logo or an Excalidraw library item, named as find_icons returns it. Applying again updates the slides with the \
            same keys, so fix a slide by changing its entry and applying again. Makes the \
            drawing if none has that name. Before the first outline, call get_slide_guide for \
            the design rules and read mexboard://docs/deck-outline for the format. The answer \
            lists what to fix in designProblems: fix those entries and apply again until \
            it's empty, then look at each slide with render_drawing.",
        annotations(
            read_only_hint = false,
            destructive_hint = false,
            idempotent_hint = true,
            open_world_hint = false
        )
    )]
    async fn apply_deck_outline(
        &self,
        context: RequestContext<RoleServer>,
        Parameters(params): Parameters<ApplyOutlineParams>,
    ) -> Result<Json<AppliedOutline>, String> {
        call::<ApplyOutline>(&self.slow_options(), &context, params)
            .await
            .map(Json)
    }

    #[tool(
        description = "Changes one slide's name, speaker notes, transition and its duration \
            and easing, or hidden state, or moves it to another place in the deck. Works on \
            any slide, including ones a person drew. Only the fields you give change.",
        annotations(
            read_only_hint = false,
            destructive_hint = false,
            idempotent_hint = true,
            open_world_hint = false
        )
    )]
    async fn update_slide(
        &self,
        context: RequestContext<RoleServer>,
        Parameters(params): Parameters<UpdateSlideParams>,
    ) -> Result<Json<UpdatedSlide>, String> {
        call::<UpdateSlide>(&self.slow_options(), &context, params)
            .await
            .map(Json)
    }
}
