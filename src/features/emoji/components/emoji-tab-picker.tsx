import { useHotkey } from '@tanstack/react-hotkeys';
import type { Emoji } from 'frimousse';
import { CornerDownLeft } from 'lucide-react';
import { useCallback, useEffect, useRef } from 'react';
import { commands } from '@/bindings';
import {
	EmojiPicker,
	EmojiPickerContent,
	EmojiPickerFooter,
	EmojiPickerSearch,
} from '@/components/ui/emoji-picker';
import { InputGroupAddon } from '@/components/ui/input-group';
import { Kbd } from '@/components/ui/kbd';
import { useClearSearchWhenWindowHides } from '@/features/clipboard/hooks/use-clear-search-when-window-hides';
import { EmojiCategoryBar } from '@/features/emoji/components/emoji-category-bar';
import { EmojiSkinToneMenu } from '@/features/emoji/components/emoji-skin-tone-menu';
import { useEmojiDataResolver } from '@/features/emoji/hooks/use-emoji-data-resolver';
import { pickerViewportOf } from '@/features/emoji/lib/emoji-picker-viewport';
import { useEmojiSearchQueryStore } from '@/features/emoji/stores/emoji-search-query-store';
import { useEmojiStore } from '@/features/emoji/stores/emoji-store';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';
import { useSearchBoxEscape } from '@/hooks/use-search-box-escape';

const COLUMNS = 8;

/** The Emoji tab: search, arrow keys and Enter, or a click, paste an emoji into the app in front. */
export function EmojiTabPicker() {
	const searchInputRef = useRef<HTMLInputElement>(null);
	const { hotkeys } = useHotkeysConfig();
	useHotkey(hotkeys.search, () => searchInputRef.current?.focus(), { ignoreInputs: true });

	const { searchQuery, setSearchQuery } = useEmojiSearchQueryStore();
	const clearSearch = useCallback(() => setSearchQuery(''), [setSearchQuery]);
	useClearSearchWhenWindowHides(clearSearch);

	const showFullListFromTop = () => {
		clearSearch();
		pickerViewportOf(searchInputRef.current)?.scrollTo({ top: 0 });
	};
	useSearchBoxEscape({
		searchInputRef,
		hasText: searchQuery !== '',
		clearSearch: showFullListFromTop,
	});

	const { recentEmojis, skinTone, hydrateEmojiSettings, addRecentEmoji } = useEmojiStore();
	useEffect(() => {
		void hydrateEmojiSettings();
	}, [hydrateEmojiSettings]);
	const resolveEmojiData = useEmojiDataResolver();

	const pasteEmoji = async ({ emoji }: Emoji) => {
		const result = await commands.pasteEmojiToOtherApp(emoji);
		if (result.status === 'ok') addRecentEmoji(emoji);
	};

	return (
		<EmojiPicker
			// The picker reads its emoji list once, so it starts over to show new recent emoji.
			key={recentEmojis.join(' ')}
			columns={COLUMNS}
			skinTone={skinTone}
			resolveEmojiData={resolveEmojiData}
			onEmojiSelect={(emoji) => void pasteEmoji(emoji)}
			className="px-4"
		>
			<EmojiPickerSearch
				ref={searchInputRef}
				autoFocus
				placeholder="Search emoji…"
				aria-label="Search emoji"
				value={searchQuery}
				onChange={(event) => {
					setSearchQuery(event.target.value);
					pickerViewportOf(event.currentTarget)?.scrollTo({ top: 0 });
				}}
				className="mt-1 mb-1 border-none ring-2 ring-muted"
			>
				<InputGroupAddon align="inline-end">
					<EmojiSkinToneMenu />
				</InputGroupAddon>
			</EmojiPickerSearch>
			<EmojiPickerContent />
			<EmojiCategoryBar />
			<EmojiPickerFooter>
				<span className="flex items-center gap-1.5 text-xs text-muted-foreground">
					<Kbd>
						<CornerDownLeft />
					</Kbd>
					Paste
				</span>
			</EmojiPickerFooter>
		</EmojiPicker>
	);
}
