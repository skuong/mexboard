use mexboard_protocol::methods::settings::{
    GetSetting, ListSettings, ResetSetting, SetSetting, SetSettingParams, SettingInfo,
    SettingKeyParams, SettingList,
};
use mexboard_protocol::methods::Empty;
use rmcp::handler::server::wrapper::Parameters;
use rmcp::{tool, tool_router, Json, Peer, RoleServer};
use serde_json::Value;

use super::app_call::call;
use super::params::{SetSettingInput, SettingKeyInput};
use super::server::MexboardServer;

#[tool_router(router = settings_tools, vis = "pub(super)")]
impl MexboardServer {
    #[tool(
        description = "Lists every setting with its value, default, allowed values and \
            whether agents may change it.",
        annotations(read_only_hint = true, open_world_hint = false)
    )]
    async fn list_settings(&self, peer: Peer<RoleServer>) -> Result<Json<SettingList>, String> {
        call::<ListSettings>(&self.options, &peer, Empty::default())
            .await
            .map(Json)
    }

    #[tool(
        description = "Reads one setting.",
        annotations(read_only_hint = true, open_world_hint = false)
    )]
    async fn get_setting(
        &self,
        peer: Peer<RoleServer>,
        Parameters(input): Parameters<SettingKeyInput>,
    ) -> Result<Json<SettingInfo>, String> {
        let params = SettingKeyParams { key: input.key };
        call::<GetSetting>(&self.options, &peer, params)
            .await
            .map(Json)
    }

    #[tool(
        description = "Changes one setting. The app checks the value, and a shortcut \
            another app uses is refused.",
        annotations(
            read_only_hint = false,
            destructive_hint = false,
            idempotent_hint = true,
            open_world_hint = false
        )
    )]
    async fn set_setting(
        &self,
        peer: Peer<RoleServer>,
        Parameters(input): Parameters<SetSettingInput>,
    ) -> Result<Json<SettingInfo>, String> {
        let params = SetSettingParams {
            key: input.key,
            value: Value::String(input.value),
        };
        call::<SetSetting>(&self.options, &peer, params)
            .await
            .map(Json)
    }

    #[tool(
        description = "Puts one setting back to its default.",
        annotations(
            read_only_hint = false,
            destructive_hint = false,
            idempotent_hint = true,
            open_world_hint = false
        )
    )]
    async fn reset_setting(
        &self,
        peer: Peer<RoleServer>,
        Parameters(input): Parameters<SettingKeyInput>,
    ) -> Result<Json<SettingInfo>, String> {
        let params = SettingKeyParams { key: input.key };
        call::<ResetSetting>(&self.options, &peer, params)
            .await
            .map(Json)
    }
}
