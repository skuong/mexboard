export type SearchTerms = { name: string; tags?: readonly string[] };

const NAME_IS_QUERY = 100;
const WORD_IN_NAME = 12;
const WORD_IS_TAG = 8;
const WORD_IN_TAG = 4;
const WORD_STARTS_TERM = 2;
const PER_EXTRA_NAME_WORD = -0.4;
const SHORTEST_PREFIX = 4;

/** Best matches first. Any word may match, so "speed up sync" still finds something. */
export function rankByWords<Item>(
	items: readonly Item[],
	query: string,
	getTerms: (item: Item) => SearchTerms,
): Item[] {
	const queryWords = toWords(query);
	return items
		.map((item) => ({ item, terms: getTerms(item) }))
		.map(({ item, terms }) => ({ item, name: terms.name, score: scoreTerms(terms, queryWords) }))
		.filter(({ score }) => score > 0)
		.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
		.map(({ item }) => item);
}

/** Lowercase words with a plural "s" dropped, so "users" finds "user". */
export function toWords(text: string): string[] {
	return text
		.toLowerCase()
		.split(/[^\p{Letter}\p{Mark}\p{Number}]+/u)
		.filter(Boolean)
		.map((word) => (/[^s]s$/.test(word) && word.length > 3 ? word.slice(0, -1) : word));
}

function scoreTerms({ name, tags = [] }: SearchTerms, queryWords: string[]): number {
	const nameWords = toWords(name);
	const tagWords = tags.map(toWords);
	if (queryWords.length > 0 && nameWords.join(' ') === queryWords.join(' ')) return NAME_IS_QUERY;
	const total = queryWords.reduce((sum, word) => sum + scoreWord(word, nameWords, tagWords), 0);
	return total > 0 ? total + PER_EXTRA_NAME_WORD * (nameWords.length - 1) : 0;
}

function scoreWord(word: string, nameWords: string[], tagWords: string[][]): number {
	if (nameWords.includes(word)) return WORD_IN_NAME;
	if (tagWords.some((words) => words.length === 1 && words[0] === word)) return WORD_IS_TAG;
	if (tagWords.some((words) => words.includes(word))) return WORD_IN_TAG;
	const startsTerm = [...nameWords, ...tagWords.flat()].some((term) => term.startsWith(word));
	return word.length >= SHORTEST_PREFIX && startsTerm ? WORD_STARTS_TERM : 0;
}
