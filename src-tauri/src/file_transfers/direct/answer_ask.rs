use std::path::PathBuf;
use std::sync::Arc;

use tauri::{AppHandle, Manager};

use super::certificate::TransferCertificate;
use super::listener::{listen, serve_transfer};
use super::local_addresses::local_addresses;
use super::messages::{DirectAnswer, DirectAsk, DirectDecision, DirectEndpoint};
use super::session::DirectSession;
use super::transfer_saver::{ExpectedFile, TransferSaver};
use super::window_card::{show_end, WindowCard};
use crate::downloads::received_files_folder;
use crate::file_transfers::auto_download_setting::downloads_small_files;
use crate::file_transfers::limits::fits_limits;
use crate::file_transfers::open_offer::open_offer;
use crate::file_transfers::protocol::FileOffer;
use crate::file_transfers::publish::publish;
use crate::file_transfers::state::{FileTransfersState, IncomingEntry};
use crate::file_transfers::views::IncomingStatus;
use crate::relay::send_relay;
use crate::settings_registry::{self, SettingKey};
use crate::sync_encryption::SyncEncryptionState;
use crate::websocket::sync_device_id;

type DeclineReason = Box<dyn std::error::Error + Send + Sync>;

pub fn answer_ask(app: &AppHandle, sender_named_by_server: &str, ask: DirectAsk) {
    let is_for_this_device = sync_device_id(app).is_ok_and(|id| id == ask.to_device_id);
    if !is_for_this_device || sender_named_by_server != ask.from_device_id {
        return log::warn!("Ignored a direct transfer meant for other devices");
    }
    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        let decision = match start_receiving(&app, &ask).await {
            Ok(endpoint) => DirectDecision::Accept(endpoint),
            Err(reason) => {
                log::info!("Declined a direct transfer: {reason}");
                DirectDecision::Decline
            }
        };
        let answer = DirectAnswer {
            from_device_id: ask.to_device_id,
            to_device_id: ask.from_device_id.clone(),
            transfer_id: ask.transfer.id,
            decision,
        };
        let body = serde_json::to_value(answer).expect("an answer always serializes");
        if let Err(error) = send_relay(&app, body, Some(&[ask.from_device_id])).await {
            log::warn!("Could not answer a direct transfer: {error}");
        }
    });
}

async fn start_receiving(
    app: &AppHandle,
    ask: &DirectAsk,
) -> Result<DirectEndpoint, DeclineReason> {
    ensure_user_allows_it(app)?;
    let entry = open_transfer(app, ask)?;
    let folder = received_files_folder(app)?;
    tokio::fs::create_dir_all(&folder).await?;

    let listener = listen().await?;
    let port = listener.local_addr()?.port();
    let certificate = TransferCertificate::generate()?;

    let card = WindowCard::new(app, &entry);
    let saver = saver_for(&entry, folder);
    if !app.state::<FileTransfersState>().add_incoming(entry) {
        return Err("the transfer is already listed".into());
    }
    publish(app);

    let (session, token) = DirectSession::new(saver, Box::new(card));
    let endpoint = DirectEndpoint {
        addresses: local_addresses(),
        port,
        certificate_sha256: certificate.fingerprint,
        token,
    };
    let (app, id) = (app.clone(), ask.transfer.id.clone());
    tauri::async_runtime::spawn(async move {
        let end = serve_transfer(listener, certificate.acceptor, Arc::new(session)).await;
        show_end(&app, &id, end);
    });
    Ok(endpoint)
}

fn ensure_user_allows_it(app: &AppHandle) -> Result<(), DeclineReason> {
    if !settings_registry::is_on(app, SettingKey::ReceiveFilesDirectly) {
        return Err("the setting is off".into());
    }
    // Direct files save without asking. A user who wants to be asked gets the
    // server's offer instead.
    if !downloads_small_files(app) {
        return Err("files wait for the user here".into());
    }
    Ok(())
}

fn open_transfer(app: &AppHandle, ask: &DirectAsk) -> Result<IncomingEntry, DeclineReason> {
    let key = app
        .state::<SyncEncryptionState>()
        .usable_key()
        .ok_or("this computer has no key")?;
    let now = chrono::Utc::now().timestamp_millis();
    let offer = FileOffer {
        id: ask.transfer.id.clone(),
        from_device_id: ask.from_device_id.clone(),
        sealed_manifest: ask.transfer.sealed_manifest.clone(),
        files: ask.transfer.files.clone(),
        created_at: now,
        expires_at: now,
    };
    let mut entry = open_offer(&key, &offer).ok_or("the files' description can't be trusted")?;
    if !fits_limits(entry.view.files.iter().map(|file| file.size as u64)) {
        return Err("the files are too large or too many".into());
    }
    entry.view.status = IncomingStatus::Downloading;
    entry.view.is_direct = true;
    Ok(entry)
}

fn saver_for(entry: &IncomingEntry, folder: PathBuf) -> TransferSaver {
    let files = entry.view.files.iter().zip(&entry.files);
    let expected_files = files.map(|(file, offered)| ExpectedFile {
        name: file.name.clone(),
        size: file.size as u64,
        offered: *offered,
    });
    TransferSaver::new(entry.view.id.clone(), folder, expected_files.collect())
}
