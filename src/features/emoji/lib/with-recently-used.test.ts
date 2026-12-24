import type { EmojiData } from 'frimousse';
import { describe, expect, it } from 'vitest';
import {
	RECENTLY_USED_CATEGORY_INDEX,
	withRecentlyUsed,
} from '@/features/emoji/lib/with-recently-used';

const thumbsUp = {
	emoji: '👍',
	category: 1,
	label: 'Thumbs up',
	version: 0.6,
	tags: ['like'],
	skins: {
		light: '👍🏻',
		'medium-light': '👍🏼',
		medium: '👍🏽',
		'medium-dark': '👍🏾',
		dark: '👍🏿',
	},
};
const redHeart = { emoji: '❤️', category: 8, label: 'Red heart', version: 0.6, tags: ['love'] };

const data: EmojiData = {
	locale: 'en',
	emojis: [thumbsUp, redHeart],
	categories: [
		{ index: 1, label: 'People & body' },
		{ index: 8, label: 'Symbols' },
	],
	skinTones: { light: '', 'medium-light': '', medium: '', 'medium-dark': '', dark: '' },
};

describe('withRecentlyUsed', () => {
	it('leaves the data as it is when nothing was pasted', () => {
		expect(withRecentlyUsed(data, [])).toBe(data);
	});

	it('lists recent emoji first, newest first, in a group of their own', () => {
		const listed = withRecentlyUsed(data, ['❤️', '👍']);

		expect(listed.categories[0]).toEqual({
			index: RECENTLY_USED_CATEGORY_INDEX,
			label: 'Recently used',
		});
		expect(listed.emojis.slice(0, 2).map(({ emoji, category }) => [emoji, category])).toEqual([
			['❤️', RECENTLY_USED_CATEGORY_INDEX],
			['👍', RECENTLY_USED_CATEGORY_INDEX],
		]);
		expect(listed.emojis).toHaveLength(4);
	});

	it('finds an emoji pasted with a skin tone or without its variation selector, once', () => {
		const listed = withRecentlyUsed(data, ['👍🏽', '👍', '❤', '🦄']);
		const recent = listed.emojis.filter((entry) => entry.category === RECENTLY_USED_CATEGORY_INDEX);

		expect(recent.map((entry) => entry.emoji)).toEqual(['👍', '❤️']);
	});
});
