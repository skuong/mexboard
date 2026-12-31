mod clipboard;
mod media;
mod paste_permission;
mod session_token;
mod shortcuts;
mod system;

pub use clipboard::*;
pub use media::*;
pub use paste_permission::*;
pub use session_token::*;
pub use shortcuts::*;
pub use system::*;

use crate::agent_access::commands::*;
use crate::clipboard::copied_file_details::*;
use crate::clipboard::paste_clipboard_to_other_app::*;
use crate::clipboard::paste_clips_to_other_app::*;
use crate::clipboard::write_clipboard_item_to_system_clipboard::*;
use crate::database::*;
use crate::desktop_shortcuts::commands::*;
use crate::devices::*;
use crate::downloads::commands::*;
use crate::drawing_jobs::commands::*;
use crate::file_manager_menus::commands::*;
use crate::file_transfers::commands::*;
use crate::icons::thesvg::*;
use crate::installed_fonts::*;
use crate::klipy::*;
use crate::link_preview::*;
use crate::mxb_link::commands::*;
use crate::paste_sequence::commands::*;
use crate::public_decks::library_copy::*;
use crate::public_decks::publication_commands::*;
use crate::public_decks::template_drawing::*;
use crate::relay::commands::*;
use crate::shared_decks::received_commands::*;
use crate::shared_decks::share_commands::*;
use crate::shared_decks::share_member_commands::*;
use crate::shortcuts::press_check::*;
use crate::sync_encryption::commands::*;
use crate::system_theme::*;
use crate::websocket::*;
use crate::window::*;
use tauri_specta::{collect_commands, Builder};

pub fn create_command_builder() -> Builder<tauri::Wry> {
    Builder::new()
        .commands(collect_commands![
            paste_clipboard_to_other_app,
            paste_clips_to_other_app,
            line_up_clips_to_paste,
            write_clipboard_item_to_system_clipboard,
            open_draw_window,
            open_shared_deck_window,
            open_templates,
            list_drawings,
            read_drawing,
            drawing_exists,
            save_drawing,
            save_drawing_content,
            rename_drawing,
            delete_drawing,
            save_presentation_export,
            read_clipboard,
            read_clipboard_image,
            write_clipboard,
            write_files_to_clipboard,
            paste_emoji_to_other_app,
            paste_text_to_other_app,
            reinitialize_clipboard,
            get_saving_status,
            change_saving,
            get_agent_activity,
            clear_agent_activity,
            finish_drawing_job,
            report_drawing_jobs_ready,
            report_open_drawing,
            is_wayland_session,
            is_cosmic_data_control_enabled,
            restart_app,
            leave_app,
            refresh_hidden_window,
            get_system_theme,
            list_installed_fonts,
            get_thesvg_icons,
            get_thesvg_icon_svg,
            download_media,
            get_trending_gifs,
            search_gifs,
            paste_gif_to_other_app,
            set_global_shortcut,
            get_global_shortcut_status,
            set_shortcut_press_check,
            add_desktop_shortcut,
            remove_desktop_shortcut,
            bind_portal_shortcuts,
            configure_portal_shortcuts,
            get_paste_permission,
            open_paste_permission_settings,
            get_session_token,
            save_session_token,
            delete_session_token,
            is_websocket_connected,
            connect_websocket,
            disconnect_websocket,
            send_text_via_websocket,
            send_relay_message,
            prepare_sync_encryption,
            get_sync_encryption_status,
            ask_for_sync_key,
            current_sync_key_request,
            check_sync_key_request,
            confirm_approved_sync_key,
            reject_approved_sync_key,
            list_sync_key_requests,
            approve_sync_key_request,
            deny_sync_key_request,
            reset_sync_key,
            turn_off_sync_encryption,
            register_this_device,
            start_file_transfers,
            list_file_transfers,
            send_files_to_devices,
            take_send_requests,
            file_manager_menu_is_on,
            set_file_manager_menu,
            mxb_link_status,
            add_mxb_link,
            remove_mxb_link,
            download_offered_files,
            decline_offered_files,
            cancel_file_transfer,
            dismiss_file_transfer,
            download_folder,
            choose_download_folder,
            reset_download_folder,
            get_drawing_share,
            share_drawing,
            send_drawing_update,
            stop_sharing_drawing,
            change_share_role,
            remove_share_person,
            list_received_decks,
            open_received_deck,
            save_received_deck_copy,
            leave_received_deck,
            get_drawing_publication,
            remember_drawing_publication,
            forget_drawing_publication,
            copy_library_deck,
            create_drawing_from_template,
            // Start: Database
            get_all_clipboard_items,
            get_pinned_clipboard_items,
            search_clipboard_items,
            bump_clipboard_item,
            clear_clipboard,
            delete_clipboard_item,
            get_clipboard_item,
            open_preview_space,
            close_preview_space,
            describe_copied_files,
            load_link_preview,
            toggle_clipboard_item_favorite,
            // End: Database
        ])
        // Sent to the windows as events, so not named by any command.
        .typ::<crate::drawing_jobs::job::DrawingJobRequest>()
}
