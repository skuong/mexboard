import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { commands } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';

/** Pins a clip, or unpins a pinned one, and refreshes every place that shows it. */
export function useToggleClipPin() {
	const queryClient = useQueryClient();

	return useCallback(
		async (clipId: number) => {
			const { status } = await commands.toggleClipboardItemFavorite(clipId);
			if (status === 'error') return;
			void queryClient.invalidateQueries({ queryKey: [QUERY_KEY.CLIPBOARDS] });
			void queryClient.invalidateQueries({ queryKey: [QUERY_KEY.CLIPBOARD_ITEM, clipId] });
		},
		[queryClient],
	);
}
