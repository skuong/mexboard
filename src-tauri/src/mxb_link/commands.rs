use tauri::command;

use super::administrator;
use super::link::{MxbLink, MxbLinkStatus};

#[command]
#[specta::specta]
pub fn mxb_link_status() -> Option<MxbLinkStatus> {
    MxbLink::for_this_app().map(|link| link.status())
}

#[command]
#[specta::specta]
pub async fn add_mxb_link() -> Result<Option<MxbLinkStatus>, String> {
    if let Some(link) = MxbLink::for_this_app() {
        if link.status() == MxbLinkStatus::NotSetUp {
            administrator::add_link(&link.bundled_mxb).await?;
        }
    }
    Ok(mxb_link_status())
}

#[command]
#[specta::specta]
pub async fn remove_mxb_link() -> Result<Option<MxbLinkStatus>, String> {
    if mxb_link_status() == Some(MxbLinkStatus::Ready) {
        administrator::remove_link().await?;
    }
    Ok(mxb_link_status())
}
