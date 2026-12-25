use super::super::{Database, Result};
use super::sort_order::top_item;
use crate::clipboard::PartialSelectClipboards;
use drizzle::core::expr::{alias, count, eq};
use drizzle::sqlite::prelude::*;

impl Database {
    /// One page of the history as the window lists it, plus the total number
    /// of items: the newest item, then the favorites, then the rest. Favorites
    /// and the rest are each newest first.
    pub fn get_all_pinned_first(
        &self,
        limit: u8,
        offset: u32,
    ) -> Result<(Vec<PartialSelectClipboards>, u32)> {
        let drizzle = self.lock()?;
        let Some(newest) = top_item(&drizzle)? else {
            return Ok((Vec::new(), 0));
        };
        let clipboards = &drizzle.schema.clipboards;

        let items: Vec<PartialSelectClipboards> = drizzle
            .db
            .select(PartialSelectClipboards::Select)
            .from(*clipboards)
            .order_by([
                desc(eq(clipboards.id, newest.id)),
                desc(clipboards.is_favorite),
                desc(clipboards.sort_order),
            ])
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
        let (items, _) = database.get_all_pinned_first(limit, offset).unwrap();
        items.into_iter().map(|item| item.id).collect()
    }

    #[test]
    fn lists_favorites_under_the_newest_item() {
        let database = Database::in_memory().unwrap();
        let oldest_pin = insert(&database, "oldest pin");
        let old = insert(&database, "old");
        let newer_pin = insert(&database, "newer pin");
        let newest = insert(&database, "newest");
        database.toggle_is_favorite(oldest_pin).unwrap();
        database.toggle_is_favorite(newer_pin).unwrap();

        assert_eq!(
            listed_ids(&database, 10, 0),
            [newest, newer_pin, oldest_pin, old]
        );
    }

    #[test]
    fn keeps_a_favorite_on_top_when_it_is_the_newest() {
        let database = Database::in_memory().unwrap();
        let older_pin = insert(&database, "older pin");
        let old = insert(&database, "old");
        let newest_pin = insert(&database, "newest pin");
        database.toggle_is_favorite(older_pin).unwrap();
        database.toggle_is_favorite(newest_pin).unwrap();

        assert_eq!(listed_ids(&database, 10, 0), [newest_pin, older_pin, old]);
    }

    #[test]
    fn pages_follow_the_same_order() {
        let database = Database::in_memory().unwrap();
        let pin = insert(&database, "pin");
        let old = insert(&database, "old");
        let newest = insert(&database, "newest");
        database.toggle_is_favorite(pin).unwrap();

        assert_eq!(listed_ids(&database, 2, 0), [newest, pin]);
        assert_eq!(listed_ids(&database, 2, 2), [old]);
        assert_eq!(database.get_all_pinned_first(2, 2).unwrap().1, 3);
    }

    #[test]
    fn an_empty_history_has_no_items() {
        let database = Database::in_memory().unwrap();
        let (items, total) = database.get_all_pinned_first(10, 0).unwrap();
        assert!(items.is_empty());
        assert_eq!(total, 0);
    }
}
