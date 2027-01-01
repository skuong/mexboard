use serde::{Deserialize, Serialize};

use super::{Empty, Method};

pub struct OpenSendDialog;

impl Method for OpenSendDialog {
    const NAME: &'static str = "files.openSendDialog";
    type Params = OpenSendDialogParams;
    type Output = Empty;
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
pub struct OpenSendDialogParams {
    pub paths: Vec<String>,
}
