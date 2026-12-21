//! Changes to existing databases that the schema push can't make by itself.
//!
//! `PRAGMA user_version` records which one-time migrations have run, so a
//! launch doesn't scan the whole history to find out there's nothing to do.

mod images_table;
mod timestamps;

use drizzle::sqlite::rusqlite::Drizzle;
use rusqlite::Connection;

/// The `user_version` once every migration below has run.
const CURRENT_VERSION: i64 = 1;

/// Runs before the schema push, which would otherwise drop the old image
/// columns together with their data.
pub(super) fn run_before_schema_push(connection: &Connection) -> rusqlite::Result<()> {
    images_table::move_images_out_of_history(connection)
}

pub(super) fn run_after_schema_push(db: &Drizzle) -> rusqlite::Result<()> {
    let connection = db.conn();
    let version: i64 = connection.query_row("PRAGMA user_version", [], |row| row.get(0))?;
    if version < 1 {
        timestamps::convert_to_milliseconds(db)?;
    }
    if version < CURRENT_VERSION {
        connection.execute_batch(&format!("PRAGMA user_version = {CURRENT_VERSION}"))?;
    }
    Ok(())
}
