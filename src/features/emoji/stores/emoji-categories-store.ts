import type { EmojiData } from 'frimousse';
import { create } from 'zustand';

export type EmojiCategory = EmojiData['categories'][number];

type EmojiCategoriesState = {
	/** The groups the picker lists, in its order, for the category bar. */
	listedCategories: EmojiCategory[];
	setListedCategories: (data: EmojiData) => void;
};

export const useEmojiCategoriesStore = create<EmojiCategoriesState>()((set) => ({
	listedCategories: [],
	setListedCategories: ({ categories, emojis }) => {
		const usedIndexes = new Set(emojis.map((emoji) => emoji.category));
		set({ listedCategories: categories.filter((category) => usedIndexes.has(category.index)) });
	},
}));
