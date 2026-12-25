import { useHotkeys } from '@tanstack/react-hotkeys';
import type { RefObject } from 'react';
import { useIsClipboardListActive } from '@/features/clipboard/hooks/use-is-clipboard-list-active';
import { useToggleClipPin } from '@/features/clipboard/hooks/use-toggle-clip-pin';
import { usePinnedFilterStore } from '@/features/clipboard/stores/pinned-filter-store';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';

/**
 * While the clipboard tab shows: one shortcut (P by default) pins or unpins
 * the selected clip, or the top one when none is selected, and another
 * (Shift+P) shows only the pinned clips.
 */
export function usePinShortcuts(tabRef: RefObject<HTMLElement | null>) {
	const { hotkeys } = useHotkeysConfig();
	const isTabActive = useIsClipboardListActive(tabRef);
	const toggleClipPin = useToggleClipPin();
	const togglePinnedOnly = usePinnedFilterStore((state) => state.togglePinnedOnly);

	const toggleCurrentClipPin = () => {
		const clipId = useSelectedClipboardItemStore.getState().getSelectedOrFirstId();
		if (clipId !== null) void toggleClipPin(clipId);
	};

	useHotkeys(
		[
			{ hotkey: hotkeys.togglePin, callback: toggleCurrentClipPin },
			{ hotkey: hotkeys.togglePinnedOnly, callback: togglePinnedOnly },
		],
		{ enabled: isTabActive, ignoreInputs: true },
	);
}
