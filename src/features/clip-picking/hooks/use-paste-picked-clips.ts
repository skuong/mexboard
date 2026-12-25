import { useCallback } from 'react';
import { commands } from '@/bindings';
import { useClipSeparator } from '@/features/clip-picking/hooks/use-clip-separator';
import { CLIP_SEPARATORS } from '@/features/clip-picking/lib/clip-separator';
import { usePickedClipsStore } from '@/features/clip-picking/stores/picked-clips-store';

/** Pastes the picked clips together, in the order they were picked, into the app the user came from. */
export function usePastePickedClips() {
	const { separator } = useClipSeparator();

	return useCallback(() => {
		const { pickedIds } = usePickedClipsStore.getState();
		const [firstId, ...otherIds] = pickedIds;
		if (firstId === undefined) return;
		// A single clip pastes as it does outside a selection, which also moves it to the top.
		if (otherIds.length === 0) void commands.pasteClipboardToOtherApp(firstId);
		else void commands.pasteClipsToOtherApp(pickedIds, CLIP_SEPARATORS[separator].text);
	}, [separator]);
}
