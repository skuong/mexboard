use super::super::{Database, Result};
use crate::clipboard::PartialSelectClipboards;
use drizzle::core::expr::{alias, count};
use drizzle::sqlite::prelude::*;

impl Database {
    pub fn get_all(&self, limit: u8, offset: u32) -> Result<(Vec<PartialSelectClipboards>, u32)> {
        let drizzle = self.lock()?;
        let clipboards = &drizzle.schema.clipboards;

        let items: Vec<PartialSelectClipboards> = drizzle
            .db
            .select(PartialSelectClipboards::Select)
            .from(*clipboards)
            .order_by(desc(clipboards.sort_order))
            .limit(usize::from(limit))
            .offset(offset as usize)
            .all()?;

        let (total,): (u32,) = drizzle
            .db
            .select((alias(count(clipboards.id), "total"),))
            .from(*clipboards)
            .get()?;

        Ok((items, total))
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

    fn listed_ids(database: &Database, limit: u8, offset: u32) -> Vec<u32> {
        let (items, _) = database.get_all(limit, offset).unwrap();
        items.into_iter().map(|item| item.id).collect()
    }

    #[test]
    fn lists_favorites_in_time_order_with_the_rest() {
        let database = Database::in_memory().unwrap();
        let oldest_favorite = insert(&database, "oldest favorite");
        let old = insert(&database, "old");
        let newer_favorite = insert(&database, "newer favorite");
        let newest = insert(&database, "newest");
        database.toggle_is_favorite(oldest_favorite).unwrap();
        database.toggle_is_favorite(newer_favorite).unwrap();

        assert_eq!(
            listed_ids(&database, 10, 0),
            [newest, newer_favorite, old, oldest_favorite]
        );
    }

    #[test]
    fn pages_follow_the_same_order() {
        let database = Database::in_memory().unwrap();
        let favorite = insert(&database, "favorite");
        let old = insert(&database, "old");
        let newest = insert(&database, "newest");
        database.toggle_is_favorite(favorite).unwrap();

        assert_eq!(listed_ids(&database, 2, 0), [newest, old]);
        assert_eq!(listed_ids(&database, 2, 2), [favorite]);
        assert_eq!(database.get_all(2, 2).unwrap().1, 3);
    }

    #[test]
    fn an_empty_history_has_no_items() {
        let database = Database::in_memory().unwrap();
        let (items, total) = database.get_all(10, 0).unwrap();
        assert!(items.is_empty());
        assert_eq!(total, 0);
    }
}
