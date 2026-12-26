use serde::{Deserialize, Serialize};

use super::{Empty, Method};

/// Opens Mexboard's Send dialog with these files. Nothing is sent until the
/// person picks devices there.
pub struct OpenSendDialog;

impl Method for OpenSendDialog {
    const NAME: &'static str = "files.openSendDialog";
    type Params = OpenSendDialogParams;
    type Output = Empty;
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
pub struct OpenSendDialogParams {
    /// Absolute paths, because the app runs in another folder than its client.
    pub paths: Vec<String>,
}
