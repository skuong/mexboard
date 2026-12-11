use crate::database::DrizzleState;
use drizzle::sqlite::prelude::*;
use jittered_fractional_indexing::{generate_key_between, Options};

use super::super::utils::*;

/// Jitter only guards against two writers picking the same key at once. All
/// writes here go through one mutex, so 16 bits is plenty and keeps keys short.
const JITTER_BITS: u32 = 16;

/// The sort order of the item at the top of the history, or `None` when the
/// history is empty.
fn top_sort_order(drizzle: &DrizzleState) -> Result<Option<String>, String> {
    let clipboards = &drizzle.schema.clipboards;
    let rows: Vec<(String,)> = drizzle
        .db
        .select((clipboards.sort_order,))
        .from(*clipboards)
        .order_by(desc(clipboards.sort_order))
        .limit(1)
        .all()
        .map_err(error_to_string)?;
    Ok(rows.into_iter().next().map(|(sort_order,)| sort_order))
}

/// A new sort order above every existing item, for putting an item on top.
pub(super) fn sort_order_above_top(drizzle: &DrizzleState) -> Result<String, String> {
    key_above(top_sort_order(drizzle)?.as_deref())
}

/// A key above `current_top`, or a first key when there is nothing yet.
fn key_above(current_top: Option<&str>) -> Result<String, String> {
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
