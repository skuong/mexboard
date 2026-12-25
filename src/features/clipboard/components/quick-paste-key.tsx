import { useFormatForDisplay, useHotkeyHint } from '@tanstack/react-hotkeys';
import { Kbd } from '@/components/ui/kbd';
import { useIsPickingClips } from '@/features/clip-picking/stores/picked-clips-store';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';
import {
	QUICK_PASTE_COUNT,
	quickPasteHotkey,
} from '@/features/clipboard/hooks/use-quick-paste-shortcuts';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import { cn } from '@/utils/cn';

/**
 * The quick paste shortcut on one of the top nine clip cards, such as Ctrl 3.
 * It shows only while the user holds Ctrl (Cmd on macOS), so the list stays calm.
 */
export function QuickPasteKey() {
	const item = useClipboardItem();
	const position = useSelectedClipboardItemStore((state) => state.listedIds.indexOf(item.id) + 1);
	const isSelected = useSelectedClipboardItemStore((state) => state.selectedId === item.id);
	const isPicking = useIsPickingClips();
	const hasShortcut = position > 0 && position <= QUICK_PASTE_COUNT;
	const hotkey = hasShortcut ? quickPasteHotkey(position) : null;
	const isHintShowing = useHotkeyHint(hotkey);
	const formatForDisplay = useFormatForDisplay();

	if (!hotkey || !isHintShowing) return null;
	return (
		<Kbd
			className={cn(
				'absolute top-2.5 right-1.5 bg-background/90 shadow-sm',
				!isPicking && item.is_favorite && 'right-10',
				!isPicking && isSelected && 'right-18',
			)}
		>
			{formatForDisplay(hotkey)}
		</Kbd>
	);
}
