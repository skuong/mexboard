//! Media (GIFs from the GIF tab) downloaded so they can be pasted or dragged
//! into other apps as files.

mod drag_icon;
mod fetch;
mod file_name;
mod folder;

pub use drag_icon::write_drag_icon;
pub use fetch::fetch_to_file;
pub use file_name::{file_extension, file_stem};
pub use folder::{media_download_folder, remove_old_downloads};
