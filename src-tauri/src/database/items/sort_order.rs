use crate::database::DrizzleState;
use drizzle::sqlite::prelude::*;
use jittered_fractional_indexing::{generate_key_between, Options};

use super::super::utils::*;

/// Jitter only guards against two writers picking the same key at once. All
/// writes here go through one mutex, so 16 bits is plenty and keeps keys short.
const JITTER_BITS: u32 = 16;

/// The item currently at the top of the history.
pub(super) struct TopItem {
    pub id: u32,
    pub sort_order: String,
}

/// The item at the top of the history, or `None` when the history is empty.
pub(super) fn top_item(drizzle: &DrizzleState) -> Result<Option<TopItem>, String> {
    let clipboards = &drizzle.schema.clipboards;
    let rows: Vec<(u32, String)> = drizzle
        .db
        .select((clipboards.id, clipboards.sort_order))
        .from(*clipboards)
        .order_by(desc(clipboards.sort_order))
        .limit(1)
        .all()
        .map_err(error_to_string)?;
    Ok(rows
        .into_iter()
        .next()
        .map(|(id, sort_order)| TopItem { id, sort_order }))
}

/// A new sort order above every existing item, for putting an item on top.
pub(super) fn sort_order_above_top(drizzle: &DrizzleState) -> Result<String, String> {
    let top = top_item(drizzle)?;
    key_above(top.as_ref().map(|top| top.sort_order.as_str()))
}

/// A key above `current_top`, or a first key when there is nothing yet.
pub(super) fn key_above(current_top: Option<&str>) -> Result<String, String> {
    let options = Options {
        jitter_bits: JITTER_BITS,
        ..Options::default()
    };
    generate_key_between(current_top, None, options).map_err(error_to_string)
}

#[cfg(test)]
mod tests {
    use super::key_above;

    #[test]
    fn makes_a_first_key() {
        assert!(!key_above(None).unwrap().is_empty());
    }

    #[test]
    fn each_key_sorts_above_the_previous_one() {
        // `sort_order` uses SQLite's default BINARY collation, which orders
        // these ASCII keys exactly like Rust's string comparison.
        let mut top = key_above(None).unwrap();
        for _ in 0..1_000 {
            let next = key_above(Some(&top)).unwrap();
            assert!(next > top, "{next:?} should sort above {top:?}");
            top = next;
        }
    }

    #[test]
    fn rejects_an_invalid_current_top() {
        assert!(key_above(Some("not a key!")).is_err());
    }
}
