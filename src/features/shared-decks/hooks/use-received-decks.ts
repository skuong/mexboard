import { useQuery } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { runCommand } from '@/lib/run-command';

export const RECEIVED_DECKS_QUERY_KEY = ['received-decks'] as const;

/** Decks other people shared with this account. */
export function useReceivedDecks() {
	const server = useSyncServer();
	return useQuery({
		queryKey: RECEIVED_DECKS_QUERY_KEY,
		enabled: server !== null,
		refetchOnWindowFocus: true,
		queryFn: () => {
			if (!server) throw new Error('Sign in to see drawings shared with you.');
			return runCommand(commands.listReceivedDecks(server));
		},
	});
}
