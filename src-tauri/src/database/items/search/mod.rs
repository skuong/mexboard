#[cfg(test)]
mod tests;
mod words;

use super::super::{Database, Result};
use crate::clipboard::PartialSelectClipboards;
use drizzle::core::expr::{alias, and, coalesce, count, eq, gt, instr, lower, replace};
use drizzle::sqlite::prelude::*;
use words::{search_words, ZERO_WIDTH_SPACE};

/// Which items a search looks through.
#[derive(PartialEq)]
enum SearchScope {
    History,
    Favorites,
}

impl Database {
    /// One page of the items whose text contains every word of `query`,
    /// newest first, plus how many items match in total.
    ///
    /// Matching ignores case for English letters only, because SQLite's
    /// `LOWER` leaves other letters as they are. Images have no text, so they
    /// never match. A blank query matches nothing. The invisible spaces in
    /// Khmer text make no difference.
    pub fn search(
        &self,
        query: &str,
        limit: u8,
        offset: u32,
    ) -> Result<(Vec<PartialSelectClipboards>, u32)> {
        self.search_in(SearchScope::History, query, limit, offset)
    }

    /// Like [`Database::search`], looking through the favorites only.
    pub fn search_favorites(
        &self,
        query: &str,
        limit: u8,
        offset: u32,
    ) -> Result<(Vec<PartialSelectClipboards>, u32)> {
        self.search_in(SearchScope::Favorites, query, limit, offset)
    }

    fn search_in(
        &self,
        scope: SearchScope,
        query: &str,
        limit: u8,
        offset: u32,
    ) -> Result<(Vec<PartialSelectClipboards>, u32)> {
        let words = search_words(query);
        let Some((first_word, other_words)) = words.split_first() else {
            return Ok((Vec::new(), 0));
        };

        let drizzle = self.lock()?;
        let clipboards = &drizzle.schema.clipboards;
        let searchable_text = || {
            let text = coalesce(clipboards.content, "");
            lower(replace(text, ZERO_WIDTH_SPACE, ""))
        };
        let contains = |word: &str| gt(instr(searchable_text(), word.to_string()), 0);
        let mut matches = other_words
            .iter()
            .fold(contains(first_word), |all, word| and(all, contains(word)));
        if scope == SearchScope::Favorites {
            matches = and(matches, eq(clipboards.is_favorite, true));
        }

        let items: Vec<PartialSelectClipboards> = drizzle
            .db
            .select(PartialSelectClipboards::Select)
            .from(*clipboards)
            .r#where(matches.clone())
            .order_by(desc(clipboards.sort_order))
            .limit(usize::from(limit))
            .offset(offset as usize)
            .all()?;

        let (total,): (u32,) = drizzle
            .db
            .select((alias(count(clipboards.id), "total"),))
            .from(*clipboards)
            .r#where(matches)
            .get()?;

        Ok((items, total))
    }
}
