import { useQuery } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';

/** Whether each copied file of clip `id` is still there, with its size and date. */
export function useCopiedFileDetails(id: number) {
	return useQuery({
		queryKey: [QUERY_KEY.COPIED_FILE_DETAILS, id],
		// The files can change on disk at any time, so read them each time the pane shows them.
		staleTime: 0,
		queryFn: async () => {
			const result = await commands.describeCopiedFiles(id);
			if (result.status === 'error') throw new Error(result.error);
			return result.data;
		},
	});
}
