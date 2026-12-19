use tauri::State;

use super::activity::{AgentActivity, AgentStep};

/// The agent steps Settings lists, newest first.
#[tauri::command]
#[specta::specta]
pub fn get_agent_activity(activity: State<'_, AgentActivity>) -> Vec<AgentStep> {
    activity.newest_first()
}

#[tauri::command]
#[specta::specta]
pub fn clear_agent_activity(activity: State<'_, AgentActivity>) {
    activity.clear();
}
