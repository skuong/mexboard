use super::super::utils::*;
use super::super::Database;
use super::sort_order::{key_above, top_item};
use crate::schema::*;
use drizzle::core::expr::*;

impl Database {
    /// Moves an item above all others. Returns `false` without writing when it
    /// is already on top, so re-reading an unchanged clipboard costs no write.
    pub fn move_to_top(&self, id: u32) -> Result<bool, String> {
        let drizzle = self.lock()?;
        let top = top_item(&drizzle)?;
        if top.as_ref().is_some_and(|top| top.id == id) {
            return Ok(false);
        }

        let sort_order = key_above(top.as_ref().map(|top| top.sort_order.as_str()))?;
        let now = timestamp_now();
        let clipboards = &drizzle.schema.clipboards;
        drizzle
            .db
            .update(*clipboards)
            .set(
                UpdateClipboards::default()
                    .with_sort_order(&sort_order)
                    .with_updated_at(&now),
            )
            .r#where(eq(clipboards.id, id))
            .execute()
            .map_err(error_to_string)?;

        Ok(true)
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

    fn ids_top_first(database: &Database) -> Vec<u32> {
        let (items, _) = database.get_all(100, 0).unwrap();
        items.into_iter().map(|item| item.id).collect()
    }

    #[test]
    fn newest_insert_is_on_top() {
        let database = Database::new(":memory:").unwrap();
        let first = insert(&database, "first");
        let second = insert(&database, "second");
        assert_eq!(ids_top_first(&database), [second, first]);
    }

    #[test]
    fn moves_an_older_item_to_the_top_once() {
        let database = Database::new(":memory:").unwrap();
        let first = insert(&database, "first");
        let second = insert(&database, "second");

        assert!(database.move_to_top(first).unwrap());
        assert_eq!(ids_top_first(&database), [first, second]);

        // Already on top: no write.
        assert!(!database.move_to_top(first).unwrap());
        assert_eq!(ids_top_first(&database), [first, second]);
    }

    #[test]
    fn new_items_still_land_above_a_moved_item() {
        let database = Database::new(":memory:").unwrap();
        let first = insert(&database, "first");
        let second = insert(&database, "second");
        database.move_to_top(first).unwrap();
        let third = insert(&database, "third");
        assert_eq!(ids_top_first(&database), [third, first, second]);
    }
}
