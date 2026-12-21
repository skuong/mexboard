pub mod commands;
pub use commands::*;
mod error;
pub mod initialization;
mod items;
mod migrations;
pub mod structs;
mod utils;

use crate::schema::Schema;
use drizzle::sqlite::rusqlite::Drizzle;
pub use error::{Error, Result};
use rusqlite::Connection;
use std::path::Path;
use std::sync::{Mutex, MutexGuard};
pub(crate) use utils::*;

pub struct Database {
    drizzle: Mutex<DrizzleState>,
}

pub(crate) struct DrizzleState {
    pub(crate) db: Drizzle,
    pub(crate) schema: Schema,
}

impl Database {
    pub fn open(path: &Path) -> Result<Self> {
        Self::from_connection(Connection::open(path)?)
    }

    #[cfg(test)]
    pub fn in_memory() -> Result<Self> {
        Self::from_connection(Connection::open_in_memory()?)
    }

    fn from_connection(connection: Connection) -> Result<Self> {
        connection.execute_batch("PRAGMA journal_mode=WAL;")?;
        migrations::run_before_schema_push(&connection)?;
        let schema = Schema::new();
        let (db, _) = Drizzle::new(connection, ());
        db.push(&schema)?;
        migrations::run_after_schema_push(&db)?;
        Ok(Self {
            drizzle: Mutex::new(DrizzleState { db, schema }),
        })
    }

    fn lock(&self) -> Result<MutexGuard<'_, DrizzleState>> {
        self.drizzle.lock().map_err(|_| Error::LockPoisoned)
    }
}
