import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { commands } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';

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
