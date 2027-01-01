use mexboard_protocol::methods::settings::{GetSetting, SettingKeyParams};
use rmcp::service::RequestContext;
use rmcp::{tool, tool_router, Json, RoleServer};
use schemars::JsonSchema;
use serde::Serialize;

use super::app_call::call;
use super::resources::SLIDE_DESIGN_GUIDE;
use super::server::MexboardServer;

const PERSONS_RULES_SETTING: &str = "agents.slideRules";

#[derive(Debug, Serialize, JsonSchema)]
#[serde(rename_all = "camelCase")]
pub struct SlideGuide {
    #[schemars(description = "The rules the person wrote themselves. They come before the guide.")]
    #[serde(skip_serializing_if = "Option::is_none")]
    persons_rules: Option<String>,
    guide: &'static str,
}

#[tool_router(router = slide_guide_tools, vis = "pub(super)")]
impl MexboardServer {
    #[tool(
        description = "The rules for good slides in Mexboard: the person's own slide rules, \
            which come first, and the design guide. Call this before you plan or make slides.",
        annotations(read_only_hint = true, open_world_hint = false)
    )]
    async fn get_slide_guide(
        &self,
        context: RequestContext<RoleServer>,
    ) -> Result<Json<SlideGuide>, String> {
        let params = SettingKeyParams {
            key: PERSONS_RULES_SETTING.to_string(),
        };
        let setting = call::<GetSetting>(&self.options, &context, params).await?;
        Ok(Json(SlideGuide {
            persons_rules: setting
                .value
                .as_str()
                .map(str::trim)
                .filter(|rules| !rules.is_empty())
                .map(String::from),
            guide: SLIDE_DESIGN_GUIDE,
        }))
    }
}
