use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use super::{Empty, Method};

pub struct RunDoctor;

impl Method for RunDoctor {
    const NAME: &'static str = "doctor.run";
    type Params = Empty;
    type Output = DoctorReport;
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
pub struct DoctorReport {
    pub checks: Vec<Check>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, JsonSchema, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum CheckStatus {
    Pass,
    Warn,
    Fail,
    #[schemars(description = "Doesn't apply here, such as a Wayland check on Windows.")]
    Skip,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
pub struct Check {
    #[schemars(
        description = "Such as `shortcuts.toggleWindow`. Stable, so scripts can look for it."
    )]
    pub id: String,
    pub title: String,
    pub status: CheckStatus,
    pub detail: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub fix: Option<String>,
}

impl Check {
    pub fn new(id: &str, title: &str, status: CheckStatus, detail: impl Into<String>) -> Self {
        Self {
            id: id.to_string(),
            title: title.to_string(),
            status,
            detail: detail.into(),
            fix: None,
        }
    }

    pub fn with_fix(mut self, fix: impl Into<String>) -> Self {
        self.fix = Some(fix.into());
        self
    }
}
