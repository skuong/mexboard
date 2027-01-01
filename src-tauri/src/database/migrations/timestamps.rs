use drizzle::sqlite::rusqlite::Drizzle;

const TIMESTAMPS_TO_MILLISECONDS: &str = "
    UPDATE clipboards
    SET created_at = CAST(CAST(ROUND((julianday(created_at) - 2440587.5) * 86400000) AS INTEGER) AS TEXT)
    WHERE created_at LIKE '____-__-__T%' AND julianday(created_at) IS NOT NULL;

    UPDATE clipboards
    SET updated_at = CAST(CAST(ROUND((julianday(updated_at) - 2440587.5) * 86400000) AS INTEGER) AS TEXT)
    WHERE updated_at LIKE '____-__-__T%' AND julianday(updated_at) IS NOT NULL;
";

pub(super) fn convert_to_milliseconds(db: &Drizzle) -> rusqlite::Result<()> {
    db.conn().execute_batch(TIMESTAMPS_TO_MILLISECONDS)
}

#[cfg(test)]
mod tests {
    use crate::database::Database;

    fn timestamps(database: &Database) -> Vec<(String, String)> {
        let drizzle = database.lock().unwrap();
        let mut statement = drizzle
            .db
            .conn()
            .prepare("SELECT created_at, updated_at FROM clipboards ORDER BY id")
            .unwrap();
        statement
            .query_map([], |row| Ok((row.get(0)?, row.get(1)?)))
            .unwrap()
            .map(Result::unwrap)
            .collect()
    }

    #[test]
    fn converts_rfc3339_timestamps_to_milliseconds() {
        let database = Database::in_memory().unwrap();
        {
            let drizzle = database.lock().unwrap();
            drizzle
                .db
                .conn()
                .execute_batch(
                    "INSERT INTO clipboards (sort_order, hash, is_favorite, is_color, is_secret, created_at, updated_at)
                     VALUES ('a0', x'01', 0, 0, 0, '2026-12-11T10:00:00.123456789+00:00', '2026-12-11T12:00:00+02:00'),
                            ('a1', x'02', 0, 0, 0, '1765447200000', '1765447200000');",
                )
                .unwrap();
            super::convert_to_milliseconds(&drizzle.db).unwrap();
            super::convert_to_milliseconds(&drizzle.db).unwrap();
        }

        assert_eq!(
            timestamps(&database),
            [
                ("1796983200123".to_string(), "1796983200000".to_string()),
                ("1765447200000".to_string(), "1765447200000".to_string()),
            ]
        );
    }
}
