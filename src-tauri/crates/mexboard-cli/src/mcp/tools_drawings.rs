use mexboard_protocol::methods::drawing::{
    DrawingList, GetDrawing, GetDrawingParams, ListDrawings, OpenDrawing, OpenDrawingParams,
    OpenedDrawing,
};
use mexboard_protocol::methods::drawing_render::{RenderDrawing, RenderDrawingParams};
use mexboard_protocol::methods::drawing_view::DrawingView;
use mexboard_protocol::methods::Empty;
use rmcp::handler::server::wrapper::Parameters;
use rmcp::model::{CallToolResult, ContentBlock};
use rmcp::service::RequestContext;
use rmcp::{tool, tool_router, Json, RoleServer};

use super::app_call::call;
use super::server::MexboardServer;
use crate::commands::drawing::DRAWING_TIMEOUT_SECONDS;

#[tool_router(router = drawing_tools, vis = "pub(super)")]
impl MexboardServer {
    #[tool(
        description = "Lists the drawings in Mexboard's Draw window, newest change first, \
            with how many slides each has.",
        annotations(read_only_hint = true, open_world_hint = false)
    )]
    async fn list_drawings(
        &self,
        context: RequestContext<RoleServer>,
    ) -> Result<Json<DrawingList>, String> {
        call::<ListDrawings>(&self.options, &context, Empty::default())
            .await
            .map(Json)
    }

    #[tool(
        description = "Reads a drawing as slides: each slide's number, key, title, bullets, \
            cards, icons, Mermaid source, other text, notes and settings, and a revision to \
            pass to changes. Set includeElements to also get every element's place and size.",
        annotations(read_only_hint = true, open_world_hint = false)
    )]
    async fn get_drawing(
        &self,
        context: RequestContext<RoleServer>,
        Parameters(params): Parameters<GetDrawingParams>,
    ) -> Result<Json<DrawingView>, String> {
        call::<GetDrawing>(&self.slow_options(), &context, params)
            .await
            .map(Json)
    }

    #[tool(
        description = "A PNG of one slide or the whole drawing. Look at each slide you made \
            or changed, to check that text fits and diagrams read well, before you tell \
            the person it's done.",
        annotations(read_only_hint = true, open_world_hint = false)
    )]
    async fn render_drawing(
        &self,
        context: RequestContext<RoleServer>,
        Parameters(params): Parameters<RenderDrawingParams>,
    ) -> Result<CallToolResult, String> {
        let which = params
            .slide
            .clone()
            .map_or("the whole drawing".to_string(), |slide| {
                format!("slide {slide}")
            });
        let image = call::<RenderDrawing>(&self.slow_options(), &context, params).await?;
        let caption = format!("{which}, {} x {} pixels", image.width, image.height);
        Ok(CallToolResult::success(vec![
            ContentBlock::image(image.png_base64, "image/png"),
            ContentBlock::text(caption),
        ]))
    }

    #[tool(
        description = "Shows a drawing in the Draw window, or starts presenting it full \
            screen from a slide. Set rehearse to run through it alone in the presenter \
            view instead, timing each slide. Presenting and rehearsing take over the \
            person's screen, so do either only when they ask.",
        annotations(
            read_only_hint = false,
            destructive_hint = false,
            idempotent_hint = true,
            open_world_hint = false
        )
    )]
    async fn open_drawing(
        &self,
        context: RequestContext<RoleServer>,
        Parameters(params): Parameters<OpenDrawingParams>,
    ) -> Result<Json<OpenedDrawing>, String> {
        call::<OpenDrawing>(&self.slow_options(), &context, params)
            .await
            .map(Json)
    }
}

impl MexboardServer {
    /// Laying out slides and drawing pictures can take longer than other calls.
    pub(super) fn slow_options(&self) -> crate::args::GlobalOptions {
        self.options.with_timeout_at_least(DRAWING_TIMEOUT_SECONDS)
    }
}
