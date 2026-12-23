import { EMOJIBASE_URL } from 'virtual:emojibase-url';
import { defaultEmojiDataResolver, type EmojiDataResolver } from 'frimousse';
import { useCallback } from 'react';
import { withRecentlyUsed } from '@/features/emoji/lib/with-recently-used';
import { useEmojiCategoriesStore } from '@/features/emoji/stores/emoji-categories-store';
import { useEmojiStore } from '@/features/emoji/stores/emoji-store';

/**
 * Loads the full Emojibase list shipped with the app, with the recently used
 * emoji in front, and tells the category bar which groups it lists.
 */
export function useEmojiDataResolver(): EmojiDataResolver {
	const recentEmojis = useEmojiStore((state) => state.recentEmojis);
	const setListedCategories = useEmojiCategoriesStore((state) => state.setListedCategories);

	return useCallback(
		async (locale, options) => {
			const data = await defaultEmojiDataResolver(locale, {
				...options,
				emojibaseUrl: EMOJIBASE_URL,
			});
			const listedData = withRecentlyUsed(data, recentEmojis);
			setListedCategories(listedData);
			return listedData;
		},
		[recentEmojis, setListedCategories],
	);
}
