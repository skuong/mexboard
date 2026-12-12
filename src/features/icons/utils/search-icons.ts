/**
 * Keeps the icons whose search terms contain every word of the query, with
 * exact and prefix name matches first. An empty query keeps every icon.
 */
export function searchIcons<Icon>(
	icons: readonly Icon[],
	query: string,
	getName: (icon: Icon) => string,
	getOtherSearchTerms: (icon: Icon) => readonly string[],
): Icon[] {
	const queryWords = normalize(query).split(/\s+/).filter(Boolean);
	if (queryWords.length === 0) return [...icons];

	const wholeQuery = queryWords.join(' ');
	const exactMatches: Icon[] = [];
	const prefixMatches: Icon[] = [];
	const otherMatches: Icon[] = [];

	for (const icon of icons) {
		const name = normalize(getName(icon));
		const searchTerms = [name, ...getOtherSearchTerms(icon).map(normalize)];
		const matchesEveryWord = queryWords.every((word) =>
			searchTerms.some((term) => term.includes(word)),
		);
		if (!matchesEveryWord) continue;

		if (name === wholeQuery) exactMatches.push(icon);
		else if (name.startsWith(wholeQuery)) prefixMatches.push(icon);
		else otherMatches.push(icon);
	}

	return [...exactMatches, ...prefixMatches, ...otherMatches];
}

/** Lowercases and treats dashes and underscores as spaces, so "arrow-up" matches "arrow up". */
function normalize(text: string): string {
	return text.toLocaleLowerCase().replace(/[-_]+/g, ' ').trim();
}
