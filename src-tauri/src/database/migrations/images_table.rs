use rusqlite::Connection;

/// Older versions kept each image and its preview in `clipboards`, before the
/// columns every history query reads, so SQLite stepped over image data to
/// read them. This moves them to `clipboard_images`, created here with the
/// same definition the schema push uses.
const MOVE_IMAGES: &str = "
    CREATE TABLE IF NOT EXISTS `clipboard_images` (
        `clipboard_id` INTEGER PRIMARY KEY,
        `image` BLOB NOT NULL,
        `image_preview` BLOB
    );

    INSERT INTO clipboard_images (clipboard_id, image, image_preview)
    SELECT id, image, image_preview FROM clipboards WHERE image IS NOT NULL;

    ALTER TABLE clipboards DROP COLUMN image;
    ALTER TABLE clipboards DROP COLUMN image_preview;
";

/// Does nothing for new databases and ones that were already moved.
pub(super) fn move_images_out_of_history(connection: &Connection) -> rusqlite::Result<()> {
    if !history_has_image_column(connection)? {
        return Ok(());
    }
    let transaction = connection.unchecked_transaction()?;
    transaction.execute_batch(MOVE_IMAGES)?;
    transaction.commit()?;
    // Gives back the space the old columns held. Runs once, so the slow
    // rewrite of the file happens only on the first launch after updating.
    connection.execute_batch("VACUUM")
}

fn history_has_image_column(connection: &Connection) -> rusqlite::Result<bool> {
    let mut statement =
        connection.prepare("SELECT 1 FROM pragma_table_info('clipboards') WHERE name = 'image'")?;
    statement.exists([])
}

#[cfg(test)]
mod tests {
    use crate::database::Database;
    use std::path::PathBuf;

    /// The `clipboards` table as older versions created it.
    const OLD_HISTORY: &str = "
        CREATE TABLE `clipboards` (
            `id` INTEGER PRIMARY KEY AUTOINCREMENT,
            `sort_order` TEXT NOT NULL UNIQUE,
            `content` TEXT,
            `image` BLOB,
            `image_preview` BLOB,
            `width` INTEGER,
            `height` INTEGER,
            `hash` BLOB NOT NULL UNIQUE,
            `mime` TEXT,
            `source_app` TEXT,
            `is_favorite` INTEGER NOT NULL,
            `note` TEXT,
            `detected_date` TEXT,
            `is_color` INTEGER NOT NULL,
            `kv` TEXT,
            `is_secret` INTEGER NOT NULL,
            `created_at` TEXT NOT NULL,
            `updated_at` TEXT NOT NULL
        );
        INSERT INTO clipboards (sort_order, content, image, image_preview, width, height, hash,
                                is_favorite, is_color, is_secret, created_at, updated_at)
        VALUES ('a0', 'some text', NULL, NULL, NULL, NULL, x'01', 0, 0, 0, '1', '1'),
               ('a1', NULL, x'AAAA', x'BB', 2, 1, x'02', 0, 0, 0, '2', '2');
    ";

    fn old_database_file(name: &str) -> PathBuf {
        let path = std::env::temp_dir().join(format!("mexboard-{name}-{}.db", std::process::id()));
        let _ = std::fs::remove_file(&path);
        rusqlite::Connection::open(&path)
            .unwrap()
            .execute_batch(OLD_HISTORY)
            .unwrap();
        path
    }

    #[test]
    fn moves_old_images_to_their_own_table() {
        let path = old_database_file("moves-images");
        // Opening twice also checks that a second launch keeps the images.
        drop(Database::open(&path).unwrap());
        let database = Database::open(&path).unwrap();

        assert_eq!(database.get_image_by_id(2).unwrap(), Some(vec![0xAA, 0xAA]));
        assert_eq!(database.get_preview_by_id(2).unwrap(), Some(vec![0xBB]));
        assert_eq!(database.get_image_by_id(1).unwrap(), None);
        let (items, total) = database.get_all(10, 0).unwrap();
        assert_eq!(total, 2);
        assert!(items
            .iter()
            .any(|item| item.content.as_deref() == Some("some text")));

        let drizzle = database.lock().unwrap();
        assert!(!super::history_has_image_column(drizzle.db.conn()).unwrap());
        drop(drizzle);
        drop(database);
        let _ = std::fs::remove_file(&path);
    }
}
