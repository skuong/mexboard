use super::super::structs::InsertFilesDbParams;
use super::super::{timestamp_now, Database, Result};
use super::sort_order::sort_order_above_top;
use crate::clipboard::copied_files::COPIED_FILES_MIME;
use crate::clipboard::OnlyIdSelectClipboards;
use crate::schema::InsertClipboards;

impl Database {
    /// Adds copied files to the top of the history and returns the item's id.
    pub fn insert_files(&self, params: InsertFilesDbParams) -> Result<u32> {
        let drizzle = self.lock()?;
        let sort_order = sort_order_above_top(&drizzle)?;
        let now = timestamp_now();

        let clipboard: OnlyIdSelectClipboards = drizzle
            .db
            .insert(drizzle.schema.clipboards)
            .values([InsertClipboards::new(
                sort_order,
                params.hash,
                false,
                false,
                false,
                now.clone(),
                now,
            )
            .with_content(params.paths)
            .with_mime(COPIED_FILES_MIME.to_string())])
            .returning(OnlyIdSelectClipboards::Select)
            .get()?;

        Ok(clipboard.id)
    }
}
