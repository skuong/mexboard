use rusqlite::Connection;

const MOVE_IMAGES_TO_THEIR_OWN_TABLE: &str = "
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

pub(super) fn move_images_out_of_history(connection: &Connection) -> rusqlite::Result<()> {
    if !history_has_image_column(connection)? {
        return Ok(());
    }
    let transaction = connection.unchecked_transaction()?;
    transaction.execute_batch(MOVE_IMAGES_TO_THEIR_OWN_TABLE)?;
    transaction.commit()?;
    reclaim_space_of_dropped_columns(connection)
}

fn reclaim_space_of_dropped_columns(connection: &Connection) -> rusqlite::Result<()> {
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

    const HISTORY_BEFORE_IMAGES_MOVED: &str = "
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
            .execute_batch(HISTORY_BEFORE_IMAGES_MOVED)
            .unwrap();
        path
    }

    #[test]
    fn moves_old_images_to_their_own_table_and_keeps_them_on_the_next_launch() {
        let path = old_database_file("moves-images");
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
