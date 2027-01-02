use std::path::Path;
use std::time::Duration;

use rusqlite::backup::Backup;
use rusqlite::{Connection, OpenFlags};

const ALL_PAGES_IN_ONE_STEP: i32 = i32::MAX;
const WAIT_WHILE_LOCKED: Duration = Duration::from_millis(50);

pub fn copy_database(from: &Path, to: &Path) -> rusqlite::Result<()> {
    let original = Connection::open_with_flags(from, OpenFlags::SQLITE_OPEN_READ_ONLY)?;
    let mut copy = Connection::open(to)?;
    let backup = Backup::new(&original, &mut copy)?;
    backup.run_to_completion(ALL_PAGES_IN_ONE_STEP, WAIT_WHILE_LOCKED, None)
}
