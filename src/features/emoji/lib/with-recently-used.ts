import type { EmojiData } from 'frimousse';

export const RECENTLY_USED_CATEGORY_INDEX = -1;

type EmojiEntry = EmojiData['emojis'][number];

const VARIATION_SELECTOR = /\uFE0F/g;
const withoutVariationSelector = (emoji: string) => emoji.replace(VARIATION_SELECTOR, '');

function entriesByEverySpelling(entries: EmojiEntry[]): Map<string, EmojiEntry> {
	const entryBySpelling = new Map<string, EmojiEntry>();
	for (const entry of entries) {
		for (const spelling of [entry.emoji, ...Object.values(entry.skins ?? {})]) {
			entryBySpelling.set(spelling, entry);
			entryBySpelling.set(withoutVariationSelector(spelling), entry);
		}
	}
	return entryBySpelling;
}

export function withRecentlyUsed(data: EmojiData, recentEmojis: string[]): EmojiData {
	const entryBySpelling = entriesByEverySpelling(data.emojis);
	const recentEntries = new Set(
		recentEmojis
			.map(
				(emoji) =>
					entryBySpelling.get(emoji) ?? entryBySpelling.get(withoutVariationSelector(emoji)),
			)
			.filter((entry) => entry !== undefined),
	);
	if (recentEntries.size === 0) return data;

	const recentlyUsed = [...recentEntries].map((entry) => ({
		...entry,
		category: RECENTLY_USED_CATEGORY_INDEX,
	}));
	return {
		...data,
		emojis: [...recentlyUsed, ...data.emojis],
		categories: [
			{ index: RECENTLY_USED_CATEGORY_INDEX, label: 'Recently used' },
			...data.categories,
		],
	};
}
