mod images_table;
mod timestamps;

use drizzle::sqlite::rusqlite::Drizzle;
use rusqlite::Connection;

const LATEST_USER_VERSION: i64 = 1;

pub(super) fn run_before_schema_push(connection: &Connection) -> rusqlite::Result<()> {
    images_table::move_images_out_of_history(connection)
}

pub(super) fn run_after_schema_push(db: &Drizzle) -> rusqlite::Result<()> {
    let connection = db.conn();
    let version: i64 = connection.query_row("PRAGMA user_version", [], |row| row.get(0))?;
    if version < 1 {
        timestamps::convert_to_milliseconds(db)?;
    }
    if version < LATEST_USER_VERSION {
        connection.execute_batch(&format!("PRAGMA user_version = {LATEST_USER_VERSION}"))?;
    }
    Ok(())
}
