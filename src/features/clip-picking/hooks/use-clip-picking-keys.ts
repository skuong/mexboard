import { type HotkeyChord, useHotkeys } from '@tanstack/react-hotkeys';
import type { RefObject } from 'react';
import { pickWhileStepping, toggleCurrentPick } from '@/features/clip-picking/lib/pick-clips';
import {
	isPickingClips,
	usePickedClipsStore,
} from '@/features/clip-picking/stores/picked-clips-store';
import { useIsClipboardListActive } from '@/features/clipboard/hooks/use-is-clipboard-list-active';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';

function withShift(hotkey: HotkeyChord): HotkeyChord[] {
	return hotkey.includes('Shift') ? [] : [`Shift+${hotkey}` as HotkeyChord];
}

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
