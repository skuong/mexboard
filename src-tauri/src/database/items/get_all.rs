use super::super::{Database, Result};
use crate::clipboard::PartialSelectClipboards;
use drizzle::core::expr::{alias, count};
use drizzle::sqlite::prelude::*;

impl Database {
    /// One page of the history, newest first, plus the total number of items.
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
