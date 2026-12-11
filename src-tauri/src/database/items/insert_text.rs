use super::super::structs::InsertTextDbParams;
use super::super::{Database, Result};
use super::sort_order::sort_order_above_top;
use crate::clipboard::OnlyIdSelectClipboards;
use crate::schema::InsertClipboards;
use chrono::Utc;

impl Database {
    /// Adds text to the top of the history and returns its id.
    pub fn insert_text(&self, params: InsertTextDbParams) -> Result<u32> {
        let drizzle = self.lock()?;
        let sort_order = sort_order_above_top(&drizzle)?;
        let now = Utc::now().to_rfc3339();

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
            .with_content(params.content)])
            .returning(OnlyIdSelectClipboards::Select)
            .get()?;

        Ok(clipboard.id)
    }
}
