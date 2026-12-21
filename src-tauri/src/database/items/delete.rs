use super::super::{Database, Result};
use drizzle::core::expr::eq;

impl Database {
    /// Deletes an item and its image. Deleting an item that doesn't exist is
    /// not an error.
    pub fn delete(&self, id: u32) -> Result<()> {
        let drizzle = self.lock()?;
        let transaction = drizzle.db.conn().unchecked_transaction()?;
        let images = &drizzle.schema.clipboard_images;
        drizzle
            .db
            .delete(*images)
            .r#where(eq(images.clipboard_id, id))
            .execute()?;
        let clipboards = &drizzle.schema.clipboards;
        drizzle
            .db
            .delete(*clipboards)
            .r#where(eq(clipboards.id, id))
            .execute()?;
        transaction.commit()?;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use crate::database::structs::InsertImageDbParams;
    use crate::database::Database;

    fn database_with_image() -> (Database, u32) {
        let database = Database::in_memory().unwrap();
        let id = database
            .insert_image(InsertImageDbParams {
                hash: vec![7],
                image: vec![255; 2 * 2 * 4],
                width: 2,
                height: 2,
            })
            .unwrap();
        (database, id)
    }

    #[test]
    fn saves_the_image_and_its_preview() {
        let (database, id) = database_with_image();
        assert!(database.get_image_by_id(id).unwrap().is_some());
        assert!(database.get_preview_by_id(id).unwrap().is_some());
    }

    #[test]
    fn deleting_an_item_deletes_its_image() {
        let (database, id) = database_with_image();
        database.delete(id).unwrap();
        assert_eq!(database.get_image_by_id(id).unwrap(), None);
    }

    #[test]
    fn clearing_the_history_deletes_unfavorited_images() {
        let (database, id) = database_with_image();
        database.clear_history(false).unwrap();
        assert_eq!(database.get_image_by_id(id).unwrap(), None);
    }
}
