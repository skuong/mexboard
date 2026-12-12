use super::super::{Database, Result};
use drizzle::core::expr::eq;
use drizzle::sqlite::prelude::*;

impl Database {
    /// Ids of up to `limit` items, newest first, leaving out items marked
    /// secret.
    pub fn newest_ids_without_secrets(&self, limit: usize) -> Result<Vec<u32>> {
        let drizzle = self.lock()?;
        let clipboards = &drizzle.schema.clipboards;
        let rows: Vec<(u32,)> = drizzle
            .db
            .select((clipboards.id,))
            .from(*clipboards)
            .r#where(eq(clipboards.is_secret, false))
            .order_by(desc(clipboards.sort_order))
            .limit(limit)
            .all()?;
        Ok(rows.into_iter().map(|(id,)| id).collect())
    }
}

#[cfg(test)]
mod tests {
    use crate::database::structs::InsertTextDbParams;
    use crate::database::Database;

    fn insert(database: &Database, text: &str) -> u32 {
        database
            .insert_text(InsertTextDbParams {
                content: text.to_string(),
                hash: blake3::hash(text.as_bytes()).as_bytes().to_vec(),
            })
            .unwrap()
    }

    #[test]
    fn lists_newest_first_up_to_the_limit() {
        let database = Database::in_memory().unwrap();
        let first = insert(&database, "first");
        let second = insert(&database, "second");
        let third = insert(&database, "third");
        assert_eq!(
            database.newest_ids_without_secrets(10).unwrap(),
            [third, second, first]
        );
        assert_eq!(
            database.newest_ids_without_secrets(2).unwrap(),
            [third, second]
        );
    }

    #[test]
    fn follows_items_moved_to_the_top() {
        let database = Database::in_memory().unwrap();
        let first = insert(&database, "first");
        let second = insert(&database, "second");
        database.move_to_top(first).unwrap();
        assert_eq!(
            database.newest_ids_without_secrets(10).unwrap(),
            [first, second]
        );
    }
}
