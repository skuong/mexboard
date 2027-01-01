import { useQuery } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import { runCommand } from '@/lib/run-command';

const READ_AGAIN_EACH_TIME_SHOWN = 0;

export function useCopiedFileDetails(id: number) {
	return useQuery({
		queryKey: [QUERY_KEY.COPIED_FILE_DETAILS, id],
		staleTime: READ_AGAIN_EACH_TIME_SHOWN,
		queryFn: () => runCommand(commands.describeCopiedFiles(id)),
	});
}
