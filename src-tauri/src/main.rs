#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod agent_access;
mod cli;
mod clipboard;
mod commands;
mod control_server;
mod crypto;
mod database;
mod deep_link;
mod desktop_shortcuts;
mod devices;
mod downloads;
mod drawing_jobs;
mod file_manager_menus;
mod file_transfers;
#[cfg(all(target_os = "linux", target_env = "gnu"))]
mod freed_memory;
mod icons;
mod installed_fonts;
mod keyring;
mod klipy;
mod link_preview;
mod logging;
mod media;
mod microsoft_store;
mod mxb_access;
mod mxb_link;
mod paste_sequence;
mod public_decks;
mod relay;
mod schema;
mod settings;
mod settings_registry;
mod shared_decks;
mod shortcuts;
mod sync_encryption;
mod system_theme;
mod tray;
mod utils;
mod websocket;
mod window;

use clipboard::ClipboardManager;
use commands::create_command_builder;
use media::image_protocol_handler;
use mexboard_protocol::{app_identifier, is_microsoft_store_version};
use std::path::Path;
use tauri::Manager;
use tauri_plugin_store::StoreExt;
use websocket::WebSocketState;

fn main() {
    #[cfg(target_os = "linux")]
    cli::activation_token::pass_on_as_argument();

    #[cfg(all(target_os = "linux", target_env = "gnu"))]
    freed_memory::give_large_blocks_back_when_freed();

    dotenvy::from_path(".env").ok();

    let command_builder = create_command_builder();

    #[cfg(debug_assertions)]
    command_builder
        .export(
            specta_typescript::Typescript::default(),
            concat!(env!("CARGO_MANIFEST_DIR"), "/../src/bindings.ts"),
        )
        .expect("failed to export specta bindings");

    let copy_outcome = microsoft_store::copy_from_downloaded_app_once();

    let mut context = tauri::generate_context!();
    context.config_mut().identifier = app_identifier().to_string();

    tauri::Builder::default()
        .register_asynchronous_uri_scheme_protocol("image", |context, request, responder| {
            image_protocol_handler(context, request, responder);
        })
        .register_asynchronous_uri_scheme_protocol(
            "installed-font",
            installed_fonts::font_file_protocol_handler,
        )
        .plugin(tauri_plugin_cli::init())
        .plugin(logging::plugin())
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_single_instance::init(|app, args, cwd| {
            cli::handle_cli_args(app, Some(args), Path::new(&cwd));
        }))
        .plugin(tauri_plugin_deep_link::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_os::init())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, shortcut, event| {
                    shortcuts::handle(app, shortcut, event);
                })
                .build(),
        )
        .plugin(tauri_plugin_drag::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .manage(ClipboardManager::default())
        .manage(clipboard::monitoring::MonitorState::default())
        .manage(agent_access::activity::AgentActivity::default())
        .manage(drawing_jobs::DrawingJobs::default())
        .manage(installed_fonts::InstalledFonts::default())
        .manage(shortcuts::RegisteredShortcuts::default())
        .manage(paste_sequence::PasteSequence::default())
        .manage(WebSocketState::default())
        .manage(sync_encryption::SyncEncryptionState::default())
        .manage(file_transfers::FileTransfersState::default())
        .manage(file_transfers::OpenOffers::default())
        .manage(file_transfers::SendRequests::default())
        .manage(relay::RelayReplayGuard::default())
        .setup(move |app| {
            cli::handle_cli_args(
                app.handle(),
                None,
                &std::env::current_dir().unwrap_or_default(),
            );
            microsoft_store::report_copy_outcome(app.handle(), &copy_outcome);
            if !is_microsoft_store_version() {
                app.handle()
                    .plugin(tauri_plugin_updater::Builder::new().build())?;
            }
            keyring::use_platform_store()?;
            app.store(settings::file_name())?;

            app.manage(database::initialization::init(app)?);

            tray::setup(app)?;
            window::setup(app);

            clipboard::monitoring::restore_saved_pause(app.handle());
            clipboard::monitoring::start(app.handle());

            control_server::start(app.handle());

            shortcuts::register(app.handle());
            desktop_shortcuts::start(app.handle());

            system_theme::watch(app.handle());

            deep_link::register_all(app.handle());
            deep_link::handle_links(app.handle());

            file_manager_menus::sync(app.handle());

            Ok(())
        })
        .invoke_handler(command_builder.invoke_handler())
        .run(context)
        .expect("error while running tauri application");
}
