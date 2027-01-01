use std::collections::VecDeque;
use std::sync::Mutex;

use serde::Serialize;
use tauri::{AppHandle, Emitter, Manager};

const KEPT_STEPS: usize = 30;
const CHANGED_EVENT: &str = "agents::activity-changed";

#[derive(Debug, Clone, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct AgentStep {
    pub agent: String,
    pub method: String,
    pub at: String,
}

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
