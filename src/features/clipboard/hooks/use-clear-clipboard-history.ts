import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { commands } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';

export const useClearClipboardHistory = () => {
	const queryClient = useQueryClient();
	return useCallback(async () => {
		const result = await commands.clearClipboard();
		if (result.status === 'error') throw new Error("Couldn't clear your history. Try again.");
		await queryClient.invalidateQueries({ queryKey: [QUERY_KEY.CLIPBOARDS] });
	}, [queryClient]);
};
