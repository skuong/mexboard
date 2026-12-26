import { useQuery } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import { runCommand } from '@/lib/run-command';

export function useCopiedFileDetails(id: number) {
	return useQuery({
		queryKey: [QUERY_KEY.COPIED_FILE_DETAILS, id],
		// The files can change on disk at any time, so read them each time the pane shows them.
		staleTime: 0,
		queryFn: () => runCommand(commands.describeCopiedFiles(id)),
	});
}
