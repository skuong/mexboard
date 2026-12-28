//! The fonts installed on this computer, for Drawing's font menu.

mod commands;
mod font_file_protocol;
mod writing_systems;

pub use commands::*;
pub use font_file_protocol::font_file_protocol_handler;

use fontdb::Database;
use std::sync::{Arc, RwLock};

/// The fonts as they were when last listed.
#[derive(Default)]
pub struct InstalledFonts(RwLock<Option<Arc<Database>>>);

impl InstalledFonts {
    fn scan(&self) -> Arc<Database> {
        let mut fonts = Database::new();
        fonts.load_system_fonts();
        let fonts = Arc::new(fonts);
        *self.0.write().unwrap() = Some(fonts.clone());
        fonts
    }

    fn last_scan(&self) -> Arc<Database> {
        let last_scan = self.0.read().unwrap().clone();
        last_scan.unwrap_or_else(|| self.scan())
    }
}
