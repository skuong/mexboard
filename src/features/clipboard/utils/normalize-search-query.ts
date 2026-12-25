/**
 * The invisible space that the Khmer keyboard's Space key types between words.
 * Some clips have it and some don't, so the search ignores it, as in Rust.
 */
export const ZERO_WIDTH_SPACE = '\u200b';

/**
 * Drops invisible spaces, trims the query and turns any run of spaces, tabs or
 * newlines into one space, so queries that search the same words share one
 * cache entry.
 */
export function normalizeSearchQuery(query: string): string {
	return query.split(ZERO_WIDTH_SPACE).join('').split(/\s+/).filter(Boolean).join(' ');
}
