use std::collections::VecDeque;
use std::sync::Mutex;

use serde::Serialize;
use tauri::{AppHandle, Emitter, Manager};

/// Settings shows this many of the newest steps.
const KEPT_STEPS: usize = 30;
/// Tells the window that the list changed.
const CHANGED_EVENT: &str = "agents::activity-changed";

/// One step an agent took. It names the step, never the clip or its text.
#[derive(Debug, Clone, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct AgentStep {
    /// Such as `Claude Code (mxb mcp 0.1.0)`.
    pub agent: String,
    /// The socket method, such as `clip.list`.
    pub method: String,
    /// When, in RFC 3339, such as `2026-12-19T02:07:00Z`.
    pub at: String,
}

/// The newest steps first. Kept in memory, so the list starts empty each launch.
#[derive(Default)]
pub struct AgentActivity {
    steps: Mutex<VecDeque<AgentStep>>,
}

impl AgentActivity {
    pub fn newest_first(&self) -> Vec<AgentStep> {
        self.lock().iter().cloned().collect()
    }

    pub fn clear(&self) {
        self.lock().clear();
    }

    fn push(&self, step: AgentStep) {
        let mut steps = self.lock();
        steps.push_front(step);
        steps.truncate(KEPT_STEPS);
    }

    fn lock(&self) -> std::sync::MutexGuard<'_, VecDeque<AgentStep>> {
        // A panic while holding the lock leaves only a list of steps behind.
        self.steps
            .lock()
            .unwrap_or_else(|poisoned| poisoned.into_inner())
    }
}

pub fn record(app: &AppHandle, agent: &str, method: &str) {
    app.state::<AgentActivity>().push(AgentStep {
        agent: agent.to_string(),
        method: method.to_string(),
        at: chrono::Utc::now().to_rfc3339_opts(chrono::SecondsFormat::Secs, true),
    });
    let _ = app.emit_to("main", CHANGED_EVENT, ());
}
