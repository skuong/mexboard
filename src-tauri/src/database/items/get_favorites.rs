use super::super::{Database, Result};
use crate::clipboard::PartialSelectClipboards;
use drizzle::core::expr::{alias, count, eq};
use drizzle::sqlite::prelude::*;

impl Database {
    /// One page of the favorites, newest first, plus how many there are.
    pub fn get_favorites(
        &self,
        limit: u8,
        offset: u32,
    ) -> Result<(Vec<PartialSelectClipboards>, u32)> {
        let drizzle = self.lock()?;
        let clipboards = &drizzle.schema.clipboards;

        let items: Vec<PartialSelectClipboards> = drizzle
            .db
            .select(PartialSelectClipboards::Select)
            .from(*clipboards)
            .r#where(eq(clipboards.is_favorite, true))
            .order_by(desc(clipboards.sort_order))
            .limit(usize::from(limit))
            .offset(offset as usize)
            .all()?;

        let (total,): (u32,) = drizzle
            .db
            .select((alias(count(clipboards.id), "total"),))
            .from(*clipboards)
            .r#where(eq(clipboards.is_favorite, true))
            .get()?;

        Ok((items, total))
    }
}

#[cfg(test)]
mod tests {
    use crate::database::structs::InsertTextDbParams;
    use crate::database::Database;

    #[test]
    fn lists_only_favorites() {
        let database = Database::in_memory().unwrap();
        let insert = |text: &str| {
            database
                .insert_text(InsertTextDbParams {
                    content: text.to_string(),
                    hash: blake3::hash(text.as_bytes()).as_bytes().to_vec(),
                })
                .unwrap()
        };
        insert("plain");
        let favorite = insert("favorite");
        database.toggle_is_favorite(favorite).unwrap();

        let (items, total) = database.get_favorites(10, 0).unwrap();
        assert_eq!(total, 1);
        assert_eq!(items[0].id, favorite);
    }
}
