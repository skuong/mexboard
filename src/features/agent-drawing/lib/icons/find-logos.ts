import type { ThesvgIcon } from '@/bindings';
import { rankByWords, toWords } from '@/utils/rank-by-words';

const FILLER_WORDS = new Set(['logo', 'icon', 'brand']);

/** Logos whose name, short name or alias has every word of the query, best match first. */
export function rankLogos(catalog: readonly ThesvgIcon[], query: string): ThesvgIcon[] {
	const brandWords = toWords(query).filter((word) => !FILLER_WORDS.has(word));
	if (brandWords.length === 0) return [];
	const matching = catalog
		.filter((logo) => hasEveryWord(logo, brandWords))
		// "github" before "github-badge", when both are titled GitHub.
		.sort((a, b) => a.slug.length - b.slug.length);
	return rankByWords(matching, brandWords.join(' '), ({ title, slug, aliases }) => ({
		name: title,
		tags: [slug, ...aliases],
	}));
}

function hasEveryWord({ title, slug, aliases }: ThesvgIcon, words: string[]): boolean {
	const names = toWords([title, slug, ...aliases].join(' '));
	return words.every((word) =>
		names.some((name) => name === word || (word.length > 3 && name.startsWith(word))),
	);
}
