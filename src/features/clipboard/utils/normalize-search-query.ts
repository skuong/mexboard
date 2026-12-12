/**
 * Trims the query and turns any run of spaces, tabs or newlines into one space,
 * so queries that search the same words share one cache entry.
 */
export function normalizeSearchQuery(query: string): string {
	return query.trim().split(/\s+/).filter(Boolean).join(' ');
}
