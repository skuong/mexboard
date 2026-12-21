use super::super::{Database, Result};

impl Database {
    /// Deletes every item and image.
    pub fn clear(&self) -> Result<()> {
        let drizzle = self.lock()?;
        let transaction = drizzle.db.conn().unchecked_transaction()?;
        drizzle
            .db
            .delete(drizzle.schema.clipboard_images)
            .execute()?;
        drizzle.db.delete(drizzle.schema.clipboards).execute()?;
        transaction.commit()?;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use crate::database::structs::InsertTextDbParams;
    use crate::database::Database;

    #[test]
    fn removes_every_item() {
        let database = Database::in_memory().unwrap();
        database
            .insert_text(InsertTextDbParams {
                content: "Test clipboard item".to_string(),
                hash: vec![1, 2, 3],
            })
            .unwrap();
        assert_eq!(database.get_all(10, 0).unwrap().1, 1);

        database.clear().unwrap();

        let (items, count) = database.get_all(10, 0).unwrap();
        assert_eq!(count, 0);
        assert!(items.is_empty());
    }
}
