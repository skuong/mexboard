use super::super::{Database, Result};
use super::delete_orphaned_images::delete_orphaned_images;
use drizzle::core::expr::{alias, count, eq};

/// How many items a clear would delete and keep.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ClearCounts {
    pub deleted: u32,
    pub kept: u32,
}

impl Database {
    /// What `clear_history` would do, without doing it.
    pub fn count_clear(&self, include_favorites: bool) -> Result<ClearCounts> {
        let drizzle = self.lock()?;
        let clipboards = &drizzle.schema.clipboards;
        let (favorites,): (u32,) = drizzle
            .db
            .select((alias(count(clipboards.id), "total"),))
            .from(*clipboards)
            .r#where(eq(clipboards.is_favorite, true))
            .get()?;
        let (total,): (u32,) = drizzle
            .db
            .select((alias(count(clipboards.id), "total"),))
            .from(*clipboards)
            .get()?;
        Ok(if include_favorites {
            ClearCounts {
                deleted: total,
                kept: 0,
            }
        } else {
            ClearCounts {
                deleted: total - favorites,
                kept: favorites,
            }
        })
    }

    /// Deletes the history, keeping favorites unless `include_favorites`.
    pub fn clear_history(&self, include_favorites: bool) -> Result<ClearCounts> {
        let counts = self.count_clear(include_favorites)?;
        if include_favorites {
            self.clear()?;
            return Ok(counts);
        }
        let drizzle = self.lock()?;
        let transaction = drizzle.db.conn().unchecked_transaction()?;
        let clipboards = &drizzle.schema.clipboards;
        drizzle
            .db
            .delete(*clipboards)
            .r#where(eq(clipboards.is_favorite, false))
            .execute()?;
        delete_orphaned_images(&drizzle)?;
        transaction.commit()?;
        Ok(counts)
    }
}

#[cfg(test)]
mod tests {
    use super::ClearCounts;
    use crate::database::structs::InsertTextDbParams;
    use crate::database::Database;

    fn database_with_one_favorite() -> Database {
        let database = Database::in_memory().unwrap();
        for text in ["one", "two", "three"] {
            database
                .insert_text(InsertTextDbParams {
                    content: text.to_string(),
                    hash: blake3::hash(text.as_bytes()).as_bytes().to_vec(),
                })
                .unwrap();
        }
        let (items, _) = database.get_all(1, 0).unwrap();
        database.toggle_is_favorite(items[0].id).unwrap();
        database
    }

    #[test]
    fn keeps_favorites_by_default() {
        let database = database_with_one_favorite();
        let counts = database.clear_history(false).unwrap();
        assert_eq!(
            counts,
            ClearCounts {
                deleted: 2,
                kept: 1
            }
        );
        assert_eq!(database.get_all(10, 0).unwrap().1, 1);
    }

    #[test]
    fn counts_without_deleting() {
        let database = database_with_one_favorite();
        assert_eq!(
            database.count_clear(true).unwrap(),
            ClearCounts {
                deleted: 3,
                kept: 0
            }
        );
        assert_eq!(database.get_all(10, 0).unwrap().1, 3);
    }
}
