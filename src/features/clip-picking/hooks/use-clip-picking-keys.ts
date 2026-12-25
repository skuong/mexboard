import { type HotkeyChord, useHotkeys } from '@tanstack/react-hotkeys';
import type { RefObject } from 'react';
import { pickWhileStepping, toggleCurrentPick } from '@/features/clip-picking/lib/pick-clips';
import {
	isPickingClips,
	usePickedClipsStore,
} from '@/features/clip-picking/stores/picked-clips-store';
import { useIsClipboardListActive } from '@/features/clipboard/hooks/use-is-clipboard-list-active';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';

/** The same key with Shift, or nothing when the user's shortcut already uses Shift. */
function withShift(hotkey: HotkeyChord): HotkeyChord[] {
	return hotkey.includes('Shift') ? [] : [`Shift+${hotkey}` as HotkeyChord];
}

/**
 * While the clipboard tab shows: X (by default) or Shift+Enter picks or
 * unpicks the selected clip, the keys that move through the list pick clips
 * on the way while Shift is held, and Escape drops every pick.
 */
export function useClipPickingKeys(tabRef: RefObject<HTMLElement | null>) {
	const { hotkeys } = useHotkeysConfig();
	const isTabActive = useIsClipboardListActive(tabRef);
	const clearPicks = usePickedClipsStore((state) => state.clearPicks);

	useHotkeys(
		[
			{
				hotkey: { default: hotkeys.togglePick, alternates: ['Shift+Enter'] },
				callback: toggleCurrentPick,
			},
			{
				hotkey: { default: 'Shift+ArrowDown', alternates: withShift(hotkeys.selectNextClip) },
				callback: () => pickWhileStepping('next'),
			},
			{
				hotkey: { default: 'Shift+ArrowUp', alternates: withShift(hotkeys.selectPreviousClip) },
				callback: () => pickWhileStepping('previous'),
			},
			{
				hotkey: 'Escape',
				callback: clearPicks,
				options: { enabled: () => isTabActive() && isPickingClips() },
			},
		],
		{ enabled: isTabActive, ignoreInputs: true },
	);
}
