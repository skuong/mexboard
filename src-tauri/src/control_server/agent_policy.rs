use mexboard_protocol::methods::app::{Hello, PasteNext};
use mexboard_protocol::methods::clip_actions::{ClearClips, PasteClip};
use mexboard_protocol::methods::paste_clips::PasteClips;
use mexboard_protocol::methods::settings::{ResetSetting, SetSetting, SettingKeyParams};
use mexboard_protocol::{ErrorCode, Method, ResponseError};
use serde_json::Value;
use tauri::AppHandle;

use super::caller::Caller;
use crate::agent_access;
use crate::settings_registry::definitions::SettingKey;

const NOT_FOR_AGENTS: [&str; 4] = [
    ClearClips::NAME,
    PasteClip::NAME,
    PasteClips::NAME,
    PasteNext::NAME,
];

pub fn check(
    app: &AppHandle,
    caller: &Caller,
    method: &str,
    params: &Value,
) -> Result<(), ResponseError> {
    if !caller.is_agent() || method == Hello::NAME {
        return Ok(());
    }
    if !agent_access::is_allowed(app) {
        return Err(ResponseError::new(
            ErrorCode::AgentsTurnedOff,
            "Agents can't use Mexboard right now.",
        )
        .with_hint("Turn on \"Let agents use Mexboard\" in Mexboard's Settings, under Agents."));
    }
    if NOT_FOR_AGENTS.contains(&method) || changes_a_locked_setting(method, params) {
        return Err(ResponseError::new(
            ErrorCode::NotAllowedForAgents,
            format!("Agents may not use {method}."),
        )
        .with_hint("Ask the person to do this in Mexboard or with mxb in a terminal."));
    }
    agent_access::activity::record(app, &caller.name, method);
    Ok(())
}

fn changes_a_locked_setting(method: &str, params: &Value) -> bool {
    if method != SetSetting::NAME && method != ResetSetting::NAME {
        return false;
    }
    serde_json::from_value::<SettingKeyParams>(params.clone())
        .ok()
        .and_then(|params| SettingKey::from_name(&params.key))
        .is_some_and(|key| !key.agents_may_change())
}
