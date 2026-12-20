import { useQuery } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { runSharingCommand } from '../lib/run-sharing-command';

export const drawingShareQueryKey = (fileName: string | null) =>
	['drawing-share', fileName] as const;

/** The drawing's share as the Share dialog shows it, or null when it isn't shared. */
export function useDrawingShare(fileName: string | null) {
	const server = useSyncServer();
	return useQuery({
		queryKey: drawingShareQueryKey(fileName),
		enabled: fileName !== null && server !== null,
		queryFn: () => {
			if (!fileName || !server) throw new Error('Sign in to share drawings.');
			return runSharingCommand(commands.getDrawingShare(server, fileName));
		},
	});
}
