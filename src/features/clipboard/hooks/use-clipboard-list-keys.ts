import { useHotkeys } from '@tanstack/react-hotkeys';
import type { RefObject } from 'react';
import { usePastePickedClips } from '@/features/clip-picking/hooks/use-paste-picked-clips';
import { isPickingClips } from '@/features/clip-picking/stores/picked-clips-store';
import { useIsClipboardListActive } from '@/features/clipboard/hooks/use-is-clipboard-list-active';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import { isButtonFocusedByKeyboard } from '@/features/clipboard/utils/clipboard-list-key-target';
import { pasteSelectedOrFirstClip } from '@/features/clipboard/utils/paste-selected-or-first-clip';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';

export function useClipboardListKeys(listRef: RefObject<HTMLElement | null>) {
	const { hotkeys } = useHotkeysConfig();
	const isListActive = useIsClipboardListActive(listRef);
	const stepSelection = useSelectedClipboardItemStore((state) => state.stepSelection);
	const pastePickedClips = usePastePickedClips();

	useHotkeys(
		[
			{
				hotkey: { default: hotkeys.selectNextClip, alternates: ['ArrowDown'] },
				callback: () => stepSelection('next'),
			},
			{
				hotkey: { default: hotkeys.selectPreviousClip, alternates: ['ArrowUp'] },
				callback: () => stepSelection('previous'),
			},
			{
				hotkey: 'Enter',
				callback: () => (isPickingClips() ? pastePickedClips() : pasteSelectedOrFirstClip()),
				options: { enabled: () => isListActive() && !isButtonFocusedByKeyboard() },
			},
		],
		{ enabled: isListActive },
	);
}
