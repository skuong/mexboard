use mexboard_protocol::methods::drawing::{GetDrawing, GetDrawingParams};
use rmcp::model::{ReadResourceResponse, ReadResourceResult, ResourceContents};
use rmcp::service::RequestContext;
use rmcp::{ErrorData, RoleServer};

use super::app_call::call;
use super::server::MexboardServer;

impl MexboardServer {
    /// A `mexboard://drawings/{name}` resource: the drawing as get_drawing reads it.
    pub(super) async fn read_drawing(
        &self,
        uri: &str,
        drawing: String,
        context: &RequestContext<RoleServer>,
    ) -> Result<ReadResourceResponse, ErrorData> {
        let params = GetDrawingParams {
            drawing,
            include_elements: false,
        };
        let view = call::<GetDrawing>(&self.slow_options(), context, params)
            .await
            .map_err(|error| ErrorData::resource_not_found(error, None))?;
        let json = serde_json::to_string_pretty(&view)
            .map_err(|error| ErrorData::internal_error(error.to_string(), None))?;
        let contents = ResourceContents::text(json, uri).with_mime_type("application/json");
        Ok(ReadResourceResult::new(vec![contents]).into())
    }
}
