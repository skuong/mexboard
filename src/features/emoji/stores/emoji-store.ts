import type { SkinTone } from 'frimousse';
import { create } from 'zustand';
import { readEmojiSetting, saveEmojiSetting } from '@/features/emoji/lib/emoji-settings-file';

const RECENT_EMOJI_SETTING_KEY = 'emojiRecentlyUsed';
const SKIN_TONE_SETTING_KEY = 'emojiSkinTone';
const MAX_RECENT_EMOJIS = 24;
const SKIN_TONES: readonly SkinTone[] = [
	'none',
	'light',
	'medium-light',
	'medium',
	'medium-dark',
	'dark',
];

type EmojiState = {
	/** Pasted emoji, newest first, as pasted (with their skin tone). */
	recentEmojis: string[];
	skinTone: SkinTone;
	hydrateEmojiSettings: () => Promise<void>;
	addRecentEmoji: (emoji: string) => void;
	setSkinTone: (skinTone: SkinTone) => void;
};

const isSkinTone = (value: unknown): value is SkinTone =>
	SKIN_TONES.some((skinTone) => skinTone === value);

const toRecentEmojis = (value: unknown): string[] =>
	Array.isArray(value)
		? value
				.filter((emoji): emoji is string => typeof emoji === 'string')
				.slice(0, MAX_RECENT_EMOJIS)
		: [];

let hydration: Promise<void> | undefined;

export const useEmojiStore = create<EmojiState>()((set, get) => ({
	recentEmojis: [],
	skinTone: 'none',

	hydrateEmojiSettings: () => {
		hydration ??= (async () => {
			try {
				const [savedRecents, savedSkinTone] = await Promise.all([
					readEmojiSetting(RECENT_EMOJI_SETTING_KEY),
					readEmojiSetting(SKIN_TONE_SETTING_KEY),
				]);
				set((state) => ({
					recentEmojis: state.recentEmojis.length
						? state.recentEmojis
						: toRecentEmojis(savedRecents),
					skinTone: isSkinTone(savedSkinTone) ? savedSkinTone : state.skinTone,
				}));
			} catch {
				// The picker stays usable when saved settings can't be read.
			}
		})();
		return hydration;
	},

	addRecentEmoji: (emoji) => {
		const otherRecents = get().recentEmojis.filter((item) => item !== emoji);
		const recentEmojis = [emoji, ...otherRecents].slice(0, MAX_RECENT_EMOJIS);
		set({ recentEmojis });
		saveEmojiSetting(RECENT_EMOJI_SETTING_KEY, recentEmojis);
	},

	setSkinTone: (skinTone) => {
		set({ skinTone });
		saveEmojiSetting(SKIN_TONE_SETTING_KEY, skinTone);
	},
}));
