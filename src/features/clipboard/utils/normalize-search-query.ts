export const ZERO_WIDTH_SPACE = '\u200b';

export function normalizeSearchQuery(query: string): string {
	return query.split(ZERO_WIDTH_SPACE).join('').split(/\s+/).filter(Boolean).join(' ');
}
