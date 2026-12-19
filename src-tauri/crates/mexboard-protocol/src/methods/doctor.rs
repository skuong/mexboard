//! Checks that find out why something isn't working, each with its fix.

use serde::{Deserialize, Serialize};

use super::{Empty, Method};

pub struct RunDoctor;

impl Method for RunDoctor {
    const NAME: &'static str = "doctor.run";
    type Params = Empty;
    type Output = DoctorReport;
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
pub struct DoctorReport {
    pub checks: Vec<Check>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase")]
pub enum CheckStatus {
    Pass,
    Warn,
    Fail,
    /// Doesn't apply here, such as a Wayland check on Windows.
    Skip,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
pub struct Check {
    /// Such as `shortcuts.toggleWindow`. Stable, so scripts can look for it.
    pub id: String,
    pub title: String,
    pub status: CheckStatus,
    /// What was found, in one sentence.
    pub detail: String,
    /// What to do when it doesn't pass.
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
