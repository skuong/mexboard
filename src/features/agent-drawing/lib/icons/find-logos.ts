import type { ThesvgIcon } from '@/bindings';
import { rankByWords, toWords } from '@/utils/rank-by-words';

const FILLER_WORDS = new Set(['logo', 'icon', 'brand']);

const shortestSlugFirst = (a: ThesvgIcon, b: ThesvgIcon) => a.slug.length - b.slug.length;

export function rankLogos(catalog: readonly ThesvgIcon[], query: string): ThesvgIcon[] {
	const brandWords = toWords(query).filter((word) => !FILLER_WORDS.has(word));
	if (brandWords.length === 0) return [];
	const matching = catalog.filter((logo) => hasEveryWord(logo, brandWords)).sort(shortestSlugFirst);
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
