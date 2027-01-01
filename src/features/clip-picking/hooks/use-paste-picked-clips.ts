import { useCallback } from 'react';
import { commands } from '@/bindings';
import { useClipSeparator } from '@/features/clip-picking/hooks/use-clip-separator';
import { usePickedClipsStore } from '@/features/clip-picking/stores/picked-clips-store';

export function usePastePickedClips() {
	const { separator } = useClipSeparator();

	return useCallback(() => {
		const { pickedIds } = usePickedClipsStore.getState();
		const [firstId, ...otherIds] = pickedIds;
		if (firstId === undefined) return;
		if (otherIds.length === 0) void commands.pasteClipboardToOtherApp(firstId);
		else void commands.pasteClipsToOtherApp(pickedIds, separator);
	}, [separator]);
}
