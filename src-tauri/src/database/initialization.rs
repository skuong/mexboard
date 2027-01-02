use crate::database::Database;
use tauri::{App, Manager};

pub const DATABASE_FILE_NAME: &str = "clipboards.db";

pub fn init(app: &App) -> Result<Database, Box<dyn std::error::Error>> {
    let app_data_dir = app.path().app_data_dir()?;
    std::fs::create_dir_all(&app_data_dir)?;
    Ok(Database::open(&app_data_dir.join(DATABASE_FILE_NAME))?)
}
